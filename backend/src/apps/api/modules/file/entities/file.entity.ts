// ai_emc/backend/src/modules/file/entities/file.entity.ts

import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity({ name: 'files' })
export class File {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', nullable: true })
  projectId?: string;

  @Column({ type: 'text', unique: true })
  fileKey: string; // The key/path in the OSS bucket

  @Column({ type: 'varchar', length: 255, nullable: true })
  fileName?: string;

  @Column({ type: 'varchar', length: 128, nullable: true })
  fileType?: string; // MIME type

  @Column({ type: 'bigint', nullable: true })
  size?: number;

  @Column({ type: 'varchar', length: 64, nullable: true })
  referenceType?: string; // 'device', 'survey', 'drawing', etc.

  @Column({ type: 'uuid', nullable: true })
  referenceId?: string;

  @Column({ type: 'uuid', nullable: true })
  ownerId?: string;

  @Column({ type: 'timestamptz', nullable: true })
  capturedAt?: Date;

  @Column({ type: 'varchar', length: 32, default: 'pending' })
  status: 'pending' | 'confirmed'; // pending | confirmed

  @CreateDateColumn({ type: 'timestamptz'})
  createdAt: Date;
}