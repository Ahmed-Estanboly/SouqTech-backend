import {
  ArrayMinSize,
  IsArray,
  IsMongoId,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { AuthUser } from '../common/decorators/current-user.decorator.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { ComparisonsService } from './comparisons.service.js';

class SaveComparisonDto {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  name?: string;

  @IsArray()
  @ArrayMinSize(1)
  @IsMongoId({ each: true })
  productIds: string[];
}

@ApiTags('comparisons')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('comparisons')
export class ComparisonsController {
  constructor(private readonly comparisonsService: ComparisonsService) {}

  @Get()
  @ApiOperation({ summary: 'List saved product comparisons for the current user' })
  list(@CurrentUser() user: AuthUser) {
    return this.comparisonsService.list(user.userId);
  }

  @Post()
  @ApiOperation({ summary: 'Save a product comparison' })
  create(@CurrentUser() user: AuthUser, @Body() dto: SaveComparisonDto) {
    return this.comparisonsService.create(user.userId, dto.name, dto.productIds);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a saved comparison' })
  remove(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.comparisonsService.remove(user.userId, id);
  }
}
