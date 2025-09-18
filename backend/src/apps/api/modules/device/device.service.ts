// ai_emc/backend/src/apps/api/modules/device/device.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsWhere } from 'typeorm';
import { CreateDeviceDto } from './dto/create-device.dto';
import { DeviceDto } from './dto/device.dto';
import { Device } from './entities/device.entity';
import { DeviceAttachment } from './entities/device-attachment.entity';
import { DeviceType } from './entities/device-type.entity';
// We will create UpdateDeviceDto in a future step if needed. For now, we reuse parts of CreateDeviceDto.

@Injectable()
export class DeviceService {
  constructor(
    @InjectRepository(Device)
    private readonly deviceRepo: Repository<Device>,
    @InjectRepository(DeviceType)
    private readonly deviceTypeRepo: Repository<DeviceType>,
    @InjectRepository(DeviceAttachment)
    private readonly attachmentRepo: Repository<DeviceAttachment>,
  ) {}

  private mapDeviceToDto(device: Device): DeviceDto {
    return {
      id: device.id,
      projectId: device.projectId,
      deviceTypeId: device.deviceTypeId,
      roomId: device.roomId,
      position: device.position as any,
      serialNo: device.serialNo,
      model: device.model,
      vendor: device.vendor,
      params: device.params,
      status: device.status,
      createdAt: device.createdAt,
      updatedAt: device.updatedAt,
    };
  }

  async createDevice(
    projectId: string,
    userId: string,
    dto: CreateDeviceDto,
  ): Promise<DeviceDto> {
    // Validate deviceType exists
    const deviceType = await this.deviceTypeRepo.findOneBy({ id: dto.deviceTypeId });
    if (!deviceType) {
      throw new NotFoundException(`DeviceType with ID ${dto.deviceTypeId} not found.`);
    }

    // TODO: Validate roomId belongs to projectId in a real implementation

    const device = this.deviceRepo.create({
      ...dto,
      projectId,
      createdBy: userId,
    });
    const savedDevice = await this.deviceRepo.save(device);

    if (dto.attachments && dto.attachments.length > 0) {
      const attachments = dto.attachments.map(att => this.attachmentRepo.create({
        deviceId: savedDevice.id,
        fileKey: att.fileKey,
        fileType: att.type,
        capturedBy: userId,
      }));
      await this.attachmentRepo.save(attachments);
    }

    return this.mapDeviceToDto(savedDevice);
  }

  async findDevicesByProject(
    projectId: string,
    filters?: { deviceTypeId?: string; status?: string }
  ): Promise<DeviceDto[]> {
    const where: FindOptionsWhere<Device> = { projectId, isDeleted: false };
    
    if (filters?.deviceTypeId) {
      where.deviceTypeId = filters.deviceTypeId;
    }
    
    if (filters?.status) {
      where.status = filters.status;
    }
    
    const devices = await this.deviceRepo.find({ where });
    return devices.map(device => this.mapDeviceToDto(device));
  }

  async findDeviceById(deviceId: string): Promise<DeviceDto> {
    const device = await this.deviceRepo.findOneBy({ id: deviceId, isDeleted: false });
    if (!device) {
      throw new NotFoundException(`Device with ID ${deviceId} not found.`);
    }
    return this.mapDeviceToDto(device);
  }

  async updateDevice(deviceId: string, dto: Partial<CreateDeviceDto>): Promise<DeviceDto> {
    const device = await this.deviceRepo.findOneBy({ id: deviceId, isDeleted: false });
    if (!device) {
      throw new NotFoundException(`Device with ID ${deviceId} not found.`);
    }

    Object.assign(device, dto);
    const updatedDevice = await this.deviceRepo.save(device);
    return this.mapDeviceToDto(updatedDevice);
  }

  async softDeleteDevice(deviceId: string): Promise<void> {
    const device = await this.deviceRepo.findOneBy({ id: deviceId });
    if (!device) {
      throw new NotFoundException(`Device with ID ${deviceId} not found.`);
    }
    device.isDeleted = true;
    await this.deviceRepo.save(device);
  }
}
