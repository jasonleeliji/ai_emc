// ai_emc/backend/src/apps/api/modules/survey/entities/survey-task.entity.ts
import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

@Entity({ name: 'survey_tasks' })
export class SurveyTask {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  projectId: string;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'jsonb', nullable: true })
  scope?: any; // { buildingIds?: uuid[], floorIds?: uuid[], customGeo?: GeoJSON }

  @Column({ type: 'varchar', length: 32, default: 'pending' })
  status: string; // pending | in_progress | completed

  @Column({ type: 'uuid' })
  createdBy: string;

  @Column({ type: 'uuid', array: true, nullable: true })
  assignedTo?: string[]; // array of user ids

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}