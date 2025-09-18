// ai_emc/backend/src/apps/api/modules/space/entities/contour.entity.ts
import type { Geometry } from 'geojson';
import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

@Entity({ name: 'contours' })
export class Contour {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  drawingId: string;

  @Column({ type: 'uuid' })
  projectId: string;

  @Column({ type: 'uuid' })
  floorId: string;

  @Column({
    type: 'geometry',
    spatialFeatureType: 'Polygon', // Define the geometry type
    nullable: false,
  })
  geom: Geometry;

  @Column({ type: 'text', nullable: true })
  suggestedLabel?: string;

  @Column({ type: 'numeric', precision: 5, scale: 4, default: 0.0 })
  confidenceScore: number;

  @Column({ type: 'boolean', default: false })
  verified: boolean;

  @Column({ type: 'uuid', nullable: true })
  verifiedBy?: string;

  @Column({ type: 'timestamptz', nullable: true })
  verifiedAt?: Date;

  @Column({ type: 'varchar', length: 64, nullable: true })
  roomCode?: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  roomName?: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}