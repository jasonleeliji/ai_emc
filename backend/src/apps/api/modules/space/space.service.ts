// ai_emc/backend/src/modules/space/space.service.ts
import { Inject, Injectable, Logger, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateDrawingDto } from './dto/create-drawing.dto';
import { DrawingDto } from './dto/drawing.dto';
import { Building } from './entities/building.entity';
import { Drawing } from './entities/drawing.entity';
import { Floor } from './entities/floor.entity';
import { Contour } from './entities/contour.entity';
import { ParseResultDto } from './dto/parse-result.dto';
import { ContourDto } from './dto/contour.dto';
import { VerifyContourDto } from './dto/verify-contour.dto';
import { MergeContoursDto } from './dto/merge-contours.dto';
import { SplitContourDto } from './dto/split-contour.dto';

@Injectable()
export class SpaceService {
  private readonly logger = new Logger(SpaceService.name);

  constructor(
    @InjectRepository(Building)
    private readonly buildingRepo: Repository<Building>,
    @InjectRepository(Floor)
    private readonly floorRepo: Repository<Floor>,
    @InjectRepository(Drawing)
    private readonly drawingRepo: Repository<Drawing>,
    @InjectRepository(Contour) // <-- INJECT Contour Repository
    private readonly contourRepo: Repository<Contour>,
    @Inject('PARSE_SERVICE') private readonly parseClient: ClientProxy,
  ) {}

  public async createDrawingAndEnqueueParse(
    projectId: string,
    userId: string,
    dto: CreateDrawingDto,
  ): Promise<DrawingDto> {
    // Step 1: Find or create Building
    let building = await this.buildingRepo.findOneBy({ projectId, name: dto.buildingName });
    if (!building) {
      building = await this.buildingRepo.save({ projectId, name: dto.buildingName });
    }

    // Step 2: Find or create Floor
    let floor = await this.floorRepo.findOneBy({ buildingId: building.id, name: dto.floorName });
    if (!floor) {
      floor = await this.floorRepo.save({
        projectId,
        buildingId: building.id,
        name: dto.floorName,
      });
    }

    // Step 3: Create Drawing record
    const drawing = await this.drawingRepo.save({
      projectId,
      buildingId: building.id,
      floorId: floor.id,
      fileKey: dto.fileKey,
      fileName: dto.fileName,
      fileType: dto.fileType,
      uploadedBy: userId,
    });

    // Step 4: Enqueue parse task
    const message = {
      drawingId: drawing.id,
      fileKey: drawing.fileKey,
      projectId: drawing.projectId,
      floorId: drawing.floorId, // <-- ADD THIS
    };
    this.parseClient.emit('parse_drawing_queue', message);
    this.logger.log(`Drawing ID ${drawing.id} sent to parse_drawing_queue`);
    
    return {
      drawingId: drawing.id,
      status: drawing.status,
      message: 'Drawing uploaded and queued for parsing.',
    };
  }

  // ... existing method

  public async getParseResult(drawingId: string): Promise<ParseResultDto> {
    const drawing = await this.drawingRepo.findOneBy({ id: drawingId });
    if (!drawing) {
      throw new NotFoundException(`Drawing with ID ${drawingId} not found`);
    }

    const contours = await this.contourRepo.findBy({ drawingId });

    return {
      status: drawing.status as any,
      results: contours.map(c => ({
        id: c.id,
        drawingId: c.drawingId,
        geom: c.geom,
        suggestedLabel: c.suggestedLabel,
        confidenceScore: c.confidenceScore,
        verified: c.verified,
        roomCode: c.roomCode,
        roomName: c.roomName,
      })),
    };
  }

  private mapContourToDto(contour: Contour): ContourDto {
    return {
      id: contour.id,
      drawingId: contour.drawingId,
      geom: contour.geom,
      suggestedLabel: contour.suggestedLabel,
      confidenceScore: contour.confidenceScore,
      verified: contour.verified,
      roomCode: contour.roomCode,
      roomName: contour.roomName,
    };
  }

  public async verifyContour(
    contourId: string,
    dto: VerifyContourDto,
    userId: string,
  ): Promise<ContourDto> {
    const contour = await this.contourRepo.findOneBy({ id: contourId });
    if (!contour) {
      throw new NotFoundException(`Contour with ID ${contourId} not found`);
    }
    if (contour.verified) {
      throw new ConflictException(`Contour ${contourId} has already been verified.`);
    }

    contour.verified = true;
    contour.verifiedBy = userId;
    contour.verifiedAt = new Date();
    contour.roomCode = dto.roomCode;
    contour.roomName = dto.roomName;

    const updatedContour = await this.contourRepo.save(contour);
    return this.mapContourToDto(updatedContour);
  }

  public async mergeContours(
    dto: MergeContoursDto,
    userId: string,
  ): Promise<ContourDto> {
    const { contourIds } = dto;
    if (contourIds.length < 2) {
      throw new BadRequestException('At least two contours are required to merge.');
    }
    
    const contoursToMerge = await this.contourRepo.findByIds(contourIds);
    if (contoursToMerge.length !== contourIds.length) {
      throw new NotFoundException('One or more contours not found.');
    }

    // --- Database-level geometry operation required here ---
    // In a real implementation, you would run a native SQL query like:
    // const mergedGeom = await this.contourRepo.query(
    //   `SELECT ST_AsGeoJSON(ST_Union(geom)) FROM contours WHERE id = ANY($1)`,
    //   [contourIds]
    // );
    // For now, we simulate by taking the first contour's geometry.
    this.logger.warn('Simulating merge. In production, use ST_Union SQL function.');
    const firstContour = contoursToMerge[0];

    // Create a new contour with the merged geometry
    const newContour = this.contourRepo.create({
      projectId: firstContour.projectId,
      drawingId: firstContour.drawingId,
      floorId: firstContour.floorId,
      geom: firstContour.geom, // Replace with mergedGeom in real implementation
      suggestedLabel: 'Merged Room',
    });
    const savedContour = await this.contourRepo.save(newContour);

    // Soft-delete or mark old contours as merged
    await this.contourRepo.remove(contoursToMerge);
    this.logger.log(`Removed ${contoursToMerge.length} old contours.`);

    return this.mapContourToDto(savedContour);
  }

  public async splitContour(
    contourId: string,
    dto: SplitContourDto,
    userId: string,
  ): Promise<ContourDto[]> {
    const contourToSplit = await this.contourRepo.findOneBy({ id: contourId });
    if (!contourToSplit) {
      throw new NotFoundException(`Contour with ID ${contourId} not found`);
    }

    // --- Database-level geometry operation required here ---
    // This is a very complex operation. A real implementation would run SQL like:
    // const newGeometries = await this.contourRepo.query(
    //   `SELECT ST_AsGeoJSON(elem) FROM (SELECT (ST_Dump(ST_Split(geom, ST_GeomFromGeoJSON($1)))).geom AS elem FROM contours WHERE id = $2) AS dump`,
    //   [JSON.stringify(dto.splitGeometry), contourId]
    // );
    // For now, we simulate by creating two dummy polygons.
    this.logger.warn('Simulating split. In production, use ST_Split SQL function.');
    const dummyGeom1: any = { type: 'Polygon', coordinates: [[[0,0], [0,1], [1,1], [1,0], [0,0]]] };
    const dummyGeom2: any = { type: 'Polygon', coordinates: [[[2,2], [2,3], [3,3], [3,2], [2,2]]] };
    const newGeometries = [dummyGeom1, dummyGeom2];

    const newContours = newGeometries.map(geom => this.contourRepo.create({
      projectId: contourToSplit.projectId,
      drawingId: contourToSplit.drawingId,
      floorId: contourToSplit.floorId,
      geom: geom,
    }));

    const savedContours = await this.contourRepo.save(newContours);

    // Soft-delete or remove the original contour
    await this.contourRepo.remove(contourToSplit);

    return savedContours.map(c => this.mapContourToDto(c));
  }
}