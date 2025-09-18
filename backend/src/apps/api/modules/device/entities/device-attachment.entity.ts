// ai_emc/backend/src/apps/api/modules/device/entities/device-attachment.entity.ts
import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'device_attachments' })
export class DeviceAttachment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  deviceId: string;

  @Column({ type: 'text' })
  fileKey: string;

  @Column({ type: 'varchar', length: 64, nullable: true })
  fileType?: string; // e.g., 'image/jpeg'

  @Column({ type: 'timestamptz', nullable: true })
  capturedAt?: Date;

  @Column({ type: 'uuid', nullable: true })
  capturedBy?: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}