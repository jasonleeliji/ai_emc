import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

@Entity({ name: 'drawings' })
export class Drawing {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  projectId: string;

  @Column({ type: 'uuid' })
  buildingId: string;

  @Column({ type: 'uuid' })
  floorId: string;

  @Column({ type: 'text' })
  fileKey: string; // OSS path

  @Column({ type: 'varchar', length: 255 })
  fileName: string;

  @Column({ type: 'varchar', length: 20 })
  fileType: string; // 'dwg' or 'dxf'

  @Column({ type: 'varchar', length: 32, default: 'uploaded' })
  status: 'uploaded' | 'queued' | 'processing' | 'done' | 'failed';

  @Column({ type: 'int', default: 0 })
  parseAttempts: number;

  @Column({ type: 'text', nullable: true })
  errorMessage?: string;

  @Column({ type: 'uuid' })
  uploadedBy: string;

  @CreateDateColumn({ type: 'timestamptz' })
  uploadedAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  parsedAt?: Date;
}