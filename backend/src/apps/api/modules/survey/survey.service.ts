// ai_emc/backend/src/apps/api/modules/survey/survey.service.ts
import { Injectable, Logger, NotFoundException } from '@nestjs/common'; // Add Logger
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm'; // Add DataSource
import { DeviceService } from '../device/device.service';
import { SyncRequestDto, SyncResponseDto } from './dto/sync.dto';
import { SurveyRecord } from './entities/survey-record.entity';
import { CreateSurveyTaskDto } from './dto/create-survey-task.dto';
import { SurveyTaskDto } from './dto/survey-task.dto';
import { SurveyTask } from './entities/survey-task.entity';
import { ClientProxy } from '@nestjs/microservices';
import { Inject } from '@nestjs/common';
import { Device } from '../device/entities/device.entity';

@Injectable()
export class SurveyService {
  private readonly logger = new Logger(SurveyService.name);

  constructor(
    @InjectRepository(SurveyTask)
    private readonly taskRepo: Repository<SurveyTask>,
    @InjectRepository(SurveyRecord) // <-- ADD
    private readonly recordRepo: Repository<SurveyRecord>,
    @InjectRepository(Device) // <-- ADD
    private readonly deviceRepo: Repository<Device>,
    private readonly deviceService: DeviceService, // <-- ADD
    private readonly dataSource: DataSource, // <-- ADD
    @Inject('AI_DISPATCH_SERVICE') private readonly aiDispatchClient: ClientProxy, // <-- ADD
  ) {}

  private mapTaskToDto(task: SurveyTask): SurveyTaskDto {
    return {
      id: task.id,
      projectId: task.projectId,
      title: task.title,
      description: task.description,
      scope: task.scope,
      status: task.status,
      createdBy: task.createdBy,
      assignedTo: task.assignedTo,
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
    };
  }

  async createTask(
    projectId: string,
    userId: string,
    dto: CreateSurveyTaskDto,
  ): Promise<SurveyTaskDto> {
    const task = this.taskRepo.create({
      ...dto,
      projectId,
      createdBy: userId,
    });
    const savedTask = await this.taskRepo.save(task);
    return this.mapTaskToDto(savedTask);
  }

  async findTaskById(taskId: string): Promise<SurveyTaskDto> {
    const task = await this.taskRepo.findOneBy({ id: taskId });
    if (!task) {
      throw new NotFoundException(`SurveyTask with ID ${taskId} not found.`);
    }
    return this.mapTaskToDto(task);
  }

  async findTasksByProject(projectId: string): Promise<SurveyTaskDto[]> {
      const tasks = await this.taskRepo.findBy({ projectId });
      return tasks.map(this.mapTaskToDto);
  }

  async syncRecords(
    userId: string,
    dto: SyncRequestDto,
  ): Promise<SyncResponseDto> {
    const { clientId, records } = dto;
    const accepted: string[] = [];
    const rejected: { clientRecordId: string; reason: string }[] = [];

    for (const record of records) {
      const queryRunner = this.dataSource.createQueryRunner();
      await queryRunner.connect();
      await queryRunner.startTransaction();

      try {
        // 1. Idempotency Check: See if this record already exists
        const existingRecord = await queryRunner.manager.findOneBy(SurveyRecord, {
          clientId,
          clientRecordId: record.clientRecordId,
        });

        if (existingRecord) {
          accepted.push(record.clientRecordId);
          await queryRunner.commitTransaction(); // Commit to release the lock
          continue; // Skip to the next record
        }
        
        // 2. Validation
        const task = await queryRunner.manager.findOneBy(SurveyTask, { id: record.taskId });
        if (!task || task.projectId !== record.projectId) {
            throw new Error(`Task ID ${record.taskId} is invalid or does not belong to project ${record.projectId}.`);
        }

        // 3. [REVISED LOGIC] Ensure device context
        let deviceId = record.deviceId; // The client MUST provide a deviceId now.
        if (!deviceId && record.deviceCreation) {
            // If it's a new device, create it first to get an ID.
            const newDevice = await this.deviceService.createDevice(
              record.projectId,
              userId,
              record.deviceCreation,
            );
            deviceId = newDevice.id;
        }
        if (!deviceId) {
            throw new Error(`SurveyRecord with clientRecordId ${record.clientRecordId} must be associated with a device.`);
        }

        // 4. Insert survey_records
        const newRecord = await queryRunner.manager.save(SurveyRecord, {
            projectId: record.projectId,
            taskId: record.taskId,
            clientRecordId: record.clientRecordId,
            clientId,
            roomId: record.roomId,
            deviceId: deviceId, // Ensure deviceId is saved
            rawPayload: record.rawPayload, // This is now for non-schema, ad-hoc notes
            attachments: record.attachments,
            submittedBy: userId,
            submittedAt: record.submittedAt,
        });

        // 5. [REVISED LOGIC] Automatically trigger a UNIFIED AI task
        const attachmentsToProcess = newRecord.attachments?.filter(
            att => att.tag === 'nameplate_photo' || att.tag === 'surveyor_voice_memo'
        );
        if (attachmentsToProcess && attachmentsToProcess.length > 0) {
            const device = await queryRunner.manager.findOne(Device, { where: { id: deviceId } });
            if (device) {
                const aiPayload = {
                    surveyRecordId: newRecord.id,
                    attachmentsToProcess,
                    context: { 
                        // Pass deviceId AND deviceTypeId for the LLM to fetch the schema
                        deviceId: deviceId,
                        deviceTypeId: device.deviceTypeId
                    }
                };
                this.aiDispatchClient.emit('ai_dispatch_queue', aiPayload);
            }
        }

        await queryRunner.commitTransaction();
        accepted.push(record.clientRecordId);

      } catch (error) {
        await queryRunner.rollbackTransaction();
        rejected.push({ clientRecordId: record.clientRecordId, reason: error.message });
      } finally {
        await queryRunner.release();
      }
    }
    return { accepted, rejected };
  }
}