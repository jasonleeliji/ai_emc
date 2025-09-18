// ai_emc/backend/src/modules/space/entities/floor.entity.ts
import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'floors' })
export class Floor {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  buildingId: string;

  @Column({ type: 'uuid' })
  projectId: string; // Denormalized for easier querying

  @Column({ type: 'varchar', length: 64 })
  name: string; // e.g., 'F1', 'B1'

  @Column({ type: 'int', nullable: true })
  floorIndex?: number; // For ordering

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}