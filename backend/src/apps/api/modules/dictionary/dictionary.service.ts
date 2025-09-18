// ai_emc/backend/src/apps/api/modules/dictionary/dictionary.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DeviceType } from '../device/entities/device-type.entity';
import { CreateDeviceTypeDto } from './dto/create-device-type.dto';

@Injectable()
export class DictionaryService {
  constructor(
    @InjectRepository(DeviceType)
    private readonly deviceTypeRepo: Repository<DeviceType>,
  ) {}

  async createDeviceType(dto: CreateDeviceTypeDto): Promise<DeviceType> {
    const newType = this.deviceTypeRepo.create(dto);
    return this.deviceTypeRepo.save(newType);
  }

  async listDeviceTypes(): Promise<DeviceType[]> {
    return this.deviceTypeRepo.find();
  }

  async updateDeviceType(id: string, dto: Partial<CreateDeviceTypeDto>): Promise<DeviceType> {
    const deviceType = await this.deviceTypeRepo.findOneBy({ id });
    if (!deviceType) {
      throw new NotFoundException(`DeviceType with ID ${id} not found.`);
    }
    
    Object.assign(deviceType, dto);
    return this.deviceTypeRepo.save(deviceType);
  }
}