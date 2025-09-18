// ai_emc/backend/src/apps/api/modules/device/entities/device-change-log.entity.ts
import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'device_change_logs' })
export class DeviceChangeLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  deviceId: string;

  @Column({ type: 'uuid' })
  changedBy: string;

  @Column({ type: 'varchar', length: 64 })
  changeType: string; // create | update | delete

  @Column({ type: 'jsonb', nullable: true })
  diff?: any; // Snapshot or diff of the change

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}