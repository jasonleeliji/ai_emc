import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Device } from './entities/device.entity';
import { DeviceAttachment } from './entities/device-attachment.entity';
import { DeviceChangeLog } from './entities/device-change-log.entity';
import { DeviceType } from './entities/device-type.entity';
import { DeviceController } from './device.controller';
import { DeviceService } from './device.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Device,
      DeviceType,
      DeviceAttachment,
      DeviceChangeLog,
    ]),
  ],
  controllers: [DeviceController],
  providers: [DeviceService],
  exports: [DeviceService],
})
export class DeviceModule {}