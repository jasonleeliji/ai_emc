// ai_emc/backend/src/modules/space/space.controller.ts
import { Body, Controller, Param, ParseUUIDPipe, Post, Req, UseGuards, Get, NotFoundException } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateDrawingDto } from './dto/create-drawing.dto';
import { DrawingDto } from './dto/drawing.dto';
import { SpaceService } from './space.service';
import { ParseResultDto } from './dto/parse-result.dto';
import { VerifyContourDto } from './dto/verify-contour.dto';
import { MergeContoursDto } from './dto/merge-contours.dto';
import { SplitContourDto } from './dto/split-contour.dto';
import { ContourDto } from './dto/contour.dto';

@ApiTags('Space & Drawing')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller()
export class SpaceController {
  constructor(private readonly spaceService: SpaceService) {}

  @Post('projects/:projectId/drawings')
  @ApiOperation({ summary: 'Register an uploaded drawing and queue it for parsing' })
  @ApiResponse({ status: 201, type: DrawingDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  public async registerDrawing(
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Body() dto: CreateDrawingDto,
    @Req() req,
  ): Promise<DrawingDto> {
    const userId = req.user.id;
    return await this.spaceService.createDrawingAndEnqueueParse(projectId, userId, dto);
  }

  // ... existing method

  @Get('drawings/:drawingId/parse-result')
  @ApiOperation({ summary: 'Get the status and results of a drawing parsing task' })
  @ApiResponse({ status: 200, type: ParseResultDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Drawing not found' })
  public async getParseResult(
    @Param('drawingId', ParseUUIDPipe) drawingId: string,
  ): Promise<ParseResultDto> {
    return await this.spaceService.getParseResult(drawingId);
  }

  @Post('contours/:id/verify')
  @ApiOperation({ summary: 'Verify a contour and assign room info' })
  @ApiResponse({ status: 200, type: ContourDto })
  public async verifyContour(
    @Param('id', ParseUUIDPipe) contourId: string,
    @Body() dto: VerifyContourDto,
    @Req() req,
  ): Promise<ContourDto> {
    return await this.spaceService.verifyContour(contourId, dto, req.user.id);
  }

  @Post('contours/merge') // Using a general endpoint for action
  @ApiOperation({ summary: 'Merge multiple contours into a new one' })
  @ApiResponse({ status: 201, type: ContourDto })
  public async mergeContours(
    @Body() dto: MergeContoursDto,
    @Req() req,
  ): Promise<ContourDto> {
    return await this.spaceService.mergeContours(dto, req.user.id);
  }
  
  @Post('contours/:id/split')
  @ApiOperation({ summary: 'Split a contour into multiple new ones' })
  @ApiResponse({ status: 201, type: [ContourDto] })
  public async splitContour(
    @Param('id', ParseUUIDPipe) contourId: string,
    @Body() dto: SplitContourDto,
    @Req() req,
  ): Promise<ContourDto[]> {
    return await this.spaceService.splitContour(contourId, dto, req.user.id);
  }
}