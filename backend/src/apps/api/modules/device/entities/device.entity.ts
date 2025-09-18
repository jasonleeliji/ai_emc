// ai_emc/backend/src/apps/api/modules/device/entities/device.entity.ts
import type { Geometry } from 'geojson';
import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

@Entity({ name: 'devices' })
export class Device {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  projectId: string;

  @Column({ type: 'uuid' })
  deviceTypeId: string;

  @Column({ type: 'uuid', nullable: true })
  roomId?: string; // Corresponds to a verified Contour's ID

  @Column({
    type: 'geometry',
    spatialFeatureType: 'Point',
    nullable: true,
  })
  position?: Geometry; // GeoJSON Point

  @Column({ type: 'varchar', length: 128, nullable: true })
  serialNo?: string;

  @Column({ type: 'varchar', length: 128, nullable: true })
  model?: string;

  @Column({ type: 'varchar', length: 128, nullable: true })
  vendor?: string;

  @Column({ type: 'jsonb', nullable: true })
  params?: any; // Device-specific parameters

  @Column({ type: 'varchar', length: 32, default: 'active' })
  status: string; // active, inactive, decommissioned

  @Column({ type: 'boolean', default: false })
  isDeleted: boolean;

  @Column({ type: 'uuid' })
  createdBy: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
