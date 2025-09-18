// ai_emc/backend/src/apps/api/modules/survey/entities/survey-record.entity.ts
import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, Unique } from 'typeorm';

@Entity({ name: 'survey_records' })
@Unique(['clientId', 'clientRecordId'])
export class SurveyRecord {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  projectId: string;

  @Column({ type: 'uuid' })
  taskId: string;

  @Column({ type: 'varchar', length: 255 })
  clientRecordId: string; // client-side id for idempotency

  @Column({ type: 'varchar', length: 255 })
  clientId: string; // device id

  @Column({ type: 'uuid', nullable: true })
  roomId?: string;

  @Column({ type: 'uuid', nullable: true })
  deviceId?: string; // if record linked to a new or existing device

  @Column({ type: 'jsonb' })
  rawPayload: any; // full structured data from client form

  @Column({ type: 'jsonb', nullable: true })
  attachments?: any; // list of attachment metadata

  @Column({ type: 'uuid' })
  submittedBy: string;

  @Column({ type: 'timestamptz' })
  submittedAt: Date;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}