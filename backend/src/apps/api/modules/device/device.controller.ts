// ai_emc/backend/src/apps/api/modules/device/device.controller.ts
import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Post, Put, Req, UseGuards, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateDeviceDto } from './dto/create-device.dto';
import { DeviceDto } from './dto/device.dto';
import { DeviceService } from './device.service';

@ApiTags('Device')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller()
export class DeviceController {
  constructor(private readonly deviceService: DeviceService) {}

  @Post('projects/:projectId/devices')
  @ApiOperation({ summary: 'Create a new device in a project' })
  async createDevice(
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Body() dto: CreateDeviceDto,
    @Req() req,
  ): Promise<DeviceDto> {
    return this.deviceService.createDevice(projectId, req.user.id, dto);
  }

  @Get('projects/:projectId/devices')
  @ApiOperation({ summary: 'List devices in a project with optional filters' })
  async getDevicesByProject(
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Query('deviceTypeId') deviceTypeId?: string,
    @Query('status') status?: string,
  ): Promise<DeviceDto[]> {
    return this.deviceService.findDevicesByProject(projectId, { deviceTypeId, status });
  }

  @Get('devices/:id')
  @ApiOperation({ summary: 'Get device details by ID' })
  async getDevice(@Param('id', ParseUUIDPipe) id: string): Promise<DeviceDto> {
    return this.deviceService.findDeviceById(id);
  }

  @Put('devices/:id')
  @ApiOperation({ summary: 'Update a device' })
  async updateDevice(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CreateDeviceDto, // Reusing DTO for simplicity
  ): Promise<DeviceDto> {
    return this.deviceService.updateDevice(id, dto);
  }

  @Delete('devices/:id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Soft delete a device' })
  async deleteDevice(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.deviceService.softDeleteDevice(id);
  }
}