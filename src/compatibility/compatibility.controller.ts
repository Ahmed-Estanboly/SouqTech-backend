import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CompatibilityService } from './compatibility.service.js';
import { CompatibilityQueryDto } from './dto/compatibility-query.dto.js';

@ApiTags('compatibility')
@Controller('compatibility')
export class CompatibilityController {
  constructor(
    private readonly compatibilityService: CompatibilityService,
  ) {}

  @Get()
  @ApiOperation({
    summary:
      'Look up part ↔ device-model compatibility (filter by deviceModelId and/or partId)',
  })
  lookup(@Query() query: CompatibilityQueryDto) {
    return this.compatibilityService.lookup(query);
  }

  @Get('device-models/:deviceModelId/parts')
  @ApiOperation({
    summary: 'List parts compatible with a device model, with evidence status',
  })
  partsForDeviceModel(@Param('deviceModelId') deviceModelId: string) {
    return this.compatibilityService.partsForDeviceModel(deviceModelId);
  }
}
