// ai_emc/backend/src/apps/api/modules/device/entities/device-type.entity.ts
import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'device_types' })
export class DeviceType {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 64, unique: true })
  code: string; // e.g., 'AHU', 'CHILLER'

  @Column({ type: 'varchar', length: 255 })
  displayName: string;

  @Column({ type: 'jsonb', nullable: true })
  schema?: any; // Optional params schema

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}