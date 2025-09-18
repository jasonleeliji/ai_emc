// ai_emc/backend/src/apps/api/modules/dictionary/dictionary.controller.ts
import { Body, Controller, Get, Post, Put, UseGuards, Param, ParseUUIDPipe } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { DeviceType } from '../device/entities/device-type.entity';
import { DictionaryService } from './dictionary.service';
import { CreateDeviceTypeDto } from './dto/create-device-type.dto';

@ApiTags('System Config & Dictionary')
@Controller('dicts')
export class DictionaryController {
  constructor(private readonly dictionaryService: DictionaryService) {}

  @Get('device-types')
  @ApiOperation({ summary: 'List all device types' })
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async listDeviceTypes(): Promise<DeviceType[]> {
    return this.dictionaryService.listDeviceTypes();
  }

  @Post('device-types')
  @ApiOperation({ summary: 'Create a new device type (Admin only)' })
  @Roles('admin')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth()
  async createDeviceType(@Body() dto: CreateDeviceTypeDto): Promise<DeviceType> {
    return this.dictionaryService.createDeviceType(dto);
  }

  @Put('device-types/:id')
  @ApiOperation({ summary: 'Update a device type (Admin only)' })
  @Roles('admin')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth()
  async updateDeviceType(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CreateDeviceTypeDto
  ): Promise<DeviceType> {
    return this.dictionaryService.updateDeviceType(id, dto);
  }
}