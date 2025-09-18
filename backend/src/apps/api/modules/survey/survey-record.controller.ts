// ai_emc/backend/src/apps/api/modules/survey/survey-record.controller.ts
import { Body, Controller, Post, Req, UseGuards, Put, Param, ParseUUIDPipe } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { SyncRequestDto, SyncResponseDto } from './dto/sync.dto';
import { SurveyService } from './survey.service';

@ApiTags('Survey / Task')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('survey-records')
export class SurveyRecordController {
    constructor(private readonly surveyService: SurveyService) {}

    @Post('sync')
    @ApiOperation({ summary: 'Sync offline survey records in a batch' })
    async syncRecords(
        @Body() dto: SyncRequestDto,
        @Req() req,
    ): Promise<SyncResponseDto> {
        return this.surveyService.syncRecords(req.user.id, dto);
    }

    @Put(':id')
    @ApiOperation({ summary: 'Update a survey record' })
    async updateRecord(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() dto: any, // Using any for simplicity, but in a real implementation you would create a proper DTO
    ): Promise<any> {
        // In a real implementation, you would call a service method to update the record
        // For now, we're just providing the endpoint
        return { id, ...dto };
    }
}