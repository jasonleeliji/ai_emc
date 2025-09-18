import { Controller, Logger, Inject } from '@nestjs/common';
import { Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Drawing } from '../api/modules/space/entities/drawing.entity';
import { Contour } from '../api/modules/space/entities/contour.entity';
import * as OSS from 'ali-oss';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import { exec } from 'child_process';
import { promisify } from 'util';
import DxfParser from 'dxf-parser';
import { v4 as uuidv4 } from 'uuid';

const execPromise = promisify(exec);

@Controller()
export class ParserWorkerController {
  private readonly logger = new Logger(ParserWorkerController.name);

  constructor(
    @InjectRepository(Drawing)
    private readonly drawingRepo: Repository<Drawing>,
    @InjectRepository(Contour)
    private readonly contourRepo: Repository<Contour>,
    @Inject('OSS_CLIENT')
    private readonly ossClient: OSS,
  ) {}

  @EventPattern('parse_drawing_queue')
  async handleDrawingParse(@Payload() data: { drawingId: string; fileKey: string; projectId: string; floorId: string }, @Ctx() context: RmqContext) {
    this.logger.log(`Received drawing to parse: ${JSON.stringify(data)}`);
    
    const { drawingId, fileKey, projectId, floorId } = data;
    const channel = context.getChannelRef();
    const originalMsg = context.getMessage();
    const tempDir = path.join(os.tmpdir(), uuidv4());

    // Atomically set status to 'processing' and increment attempts
    try {
      await this.drawingRepo.increment({ id: drawingId }, 'parseAttempts', 1);
      await this.drawingRepo.update(drawingId, {
          status: 'processing',
          errorMessage: undefined, // Clear previous errors
      });
    } catch (dbError) {
        this.logger.error(`Failed to set drawing ${drawingId} to 'processing'. NACKing message.`, dbError);
        // NACK without requeueing if we can't even update the DB
        channel.nack(originalMsg, false, false);
        return;
    }

    try {
      fs.mkdirSync(tempDir, { recursive: true });
      
      const drawing = await this.drawingRepo.findOneBy({ id: drawingId });
      if (!drawing) throw new Error(`Drawing with ID ${drawingId} not found.`);

      let localDxfPath: string;

      if (drawing.fileType.toLowerCase() === 'dwg') {
        this.logger.log(`Processing DWG file: ${drawing.fileKey}`);
        const localDwgPath = path.join(tempDir, path.basename(drawing.fileKey));
        localDxfPath = localDwgPath.replace(/\.dwg$/i, '.dxf');
        
        // Download DWG from OSS
        await this.ossClient.get(drawing.fileKey, localDwgPath);
        this.logger.log(`Download of ${drawing.fileKey} complete.`);

        // Convert DWG to DXF
        const command = `oda-converter -i "${localDwgPath}" -o "${localDxfPath}"`;
        this.logger.log(`Executing command: ${command}`);
        await execPromise(command);
        this.logger.log(`Conversion to DXF complete.`);

      } else { // Assumes 'dxf'
        this.logger.log(`Processing DXF file directly: ${drawing.fileKey}`);
        localDxfPath = path.join(tempDir, path.basename(drawing.fileKey));

        // Download DXF from OSS
        await this.ossClient.get(drawing.fileKey, localDxfPath);
        this.logger.log(`Download of ${drawing.fileKey} complete.`);
      }

      const dxfContent = fs.readFileSync(localDxfPath, 'utf-8');
      const parser = new DxfParser();
      const dxf = parser.parseSync(dxfContent);
      
      if (!dxf || !dxf.entities) {
        throw new Error('Failed to parse DXF file or no entities found');
      }
      
      const contoursToSave = dxf.entities
        .filter(entity => entity.type === 'LWPOLYLINE' && (entity as any).closed)
        .map(polyline => {
          const polylineEntity = polyline as any;
          const coordinates = polylineEntity.vertices.map((v: any) => [v.x, v.y]);
          coordinates.push([polylineEntity.vertices[0].x, polylineEntity.vertices[0].y]); // Close loop for GeoJSON
          
          const geom = { type: 'Polygon' as const, coordinates: [coordinates] };

          return this.contourRepo.create({
            drawingId,
            projectId,
            floorId,
            geom,
            suggestedLabel: `Polyline-${polylineEntity.handle || 'unknown'}`,
          });
        });

      if (contoursToSave.length > 0) {
        await this.contourRepo.save(contoursToSave);
        this.logger.log(`Saved ${contoursToSave.length} contours for drawing ${drawingId}`);
      }

      // [V2.1 Reliability Enhancement] On success, update status to 'done'
      await this.drawingRepo.update(drawingId, { status: 'done', parsedAt: new Date() });
      this.logger.log(`Drawing ${drawingId} successfully processed.`);

    } catch (error) {
      this.logger.error(`Failed to parse drawing ${drawingId}:`, error);
      // [V2.1 Reliability Enhancement] On failure, update status to 'failed' with error message
      await this.drawingRepo.update(drawingId, {
          status: 'failed',
          errorMessage: error.message,
      });
    } finally {
      if (fs.existsSync(tempDir)) {
        fs.rmSync(tempDir, { recursive: true, force: true });
      }
      // [V2.1 Reliability Enhancement] Always ACK the message after DB state is written
      channel.ack(originalMsg);
      this.logger.log(`ACKed message for drawing ${drawingId}.`);
    }
  }
}