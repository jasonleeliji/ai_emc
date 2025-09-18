// ai_emc/backend/src/apps/api/modules/ai/entities/ai-raw-result.entity.ts
import { Column, Entity, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity({ name: 'ai_raw_results' })
export class AiRawResult {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  aiTaskId: string;

  @Column({ type: 'varchar' })
  sourceType: 'ocr' | 'asr';

  @Column({ type: 'text' })
  fileKey: string;

  @Column({ type: 'text' })
  rawText: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}