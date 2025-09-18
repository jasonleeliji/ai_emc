// ai_emc/backend/src/apps/api/modules/ai/entities/ai-task.entity.ts
import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

@Entity({ name: 'ai_tasks' })
export class AiTask {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar' })
  taskType: 'survey_analysis';

  @Column({ type: 'varchar', default: 'pending' })
  status: 'pending' | 'processing' | 'processing_ocr' | 'ready_for_llm' | 'processing_llm' | 'done' | 'failed';
  
  @Column({ type: 'jsonb' })
  payload: any; // { surveyRecordId, attachmentsToProcess, context }

  @Column({ type: 'jsonb', nullable: true })
  structuredResult?: any;

  @Column({ type: 'text', nullable: true })
  error?: string;
  
  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
  
  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}