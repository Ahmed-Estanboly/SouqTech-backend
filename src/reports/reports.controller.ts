import {
  Body,
  Controller,
  Get,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  IsIn,
  IsMongoId,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { AuthUser } from '../common/decorators/current-user.decorator.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { ReportsService } from './reports.service.js';

class CreateReportDto {
  @IsOptional()
  @IsIn(['product', 'merchant', 'offer'])
  type?: 'product' | 'merchant' | 'offer';

  @IsOptional()
  @IsIn(['product', 'merchant', 'offer'])
  entityType?: 'product' | 'merchant' | 'offer';

  @IsOptional()
  @IsMongoId()
  targetId?: string;

  @IsOptional()
  @IsMongoId()
  entityId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  subject?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  detail?: string;

  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(2000)
  reason?: string;
}

@ApiTags('reports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('mine')
  @ApiOperation({ summary: 'List reports submitted by the current user' })
  listMine(@CurrentUser() user: AuthUser) {
    return this.reportsService.listMine(user.userId);
  }

  @Post()
  @ApiOperation({ summary: 'Submit a report about a product, merchant, or offer' })
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateReportDto) {
    return this.reportsService.create(user.userId, dto);
  }
}
