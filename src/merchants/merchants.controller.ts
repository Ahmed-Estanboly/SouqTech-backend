import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { MerchantsService } from './merchants.service.js';
import { ApplyMerchantDto } from './dto/apply-merchant.dto.js';
import { MerchantQueryDto } from './dto/merchant-query.dto.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { AuthUser } from '../common/decorators/current-user.decorator.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';

@ApiTags('merchants')
@Controller('merchants')
export class MerchantsController {
  constructor(private readonly merchantsService: MerchantsService) {}

  @Post('applications')
  @ApiBearerAuth()
  @Throttle({ default: { ttl: 3_600_000, limit: 5 } })
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: 'Submit a merchant application (becomes pending review)',
  })
  apply(@CurrentUser() user: AuthUser, @Body() dto: ApplyMerchantDto) {
    return this.merchantsService.apply(user.userId, dto);
  }

  @Get('applications/me')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'List the current user’s merchant applications' })
  myApplications(@CurrentUser() user: AuthUser) {
    return this.merchantsService.listMine(user.userId);
  }

  @Get('me')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: 'List the current user’s merchant profiles (any status)',
  })
  mine(@CurrentUser() user: AuthUser) {
    return this.merchantsService.listMine(user.userId);
  }

  @Get()
  @ApiOperation({
    summary: 'List approved merchants (public directory, paginated)',
  })
  findAll(@Query() query: MerchantQueryDto) {
    return this.merchantsService.findPublic(query);
  }

  @Get(':idOrSlug')
  @ApiOperation({ summary: 'Get a public merchant profile by id or slug' })
  findOne(@Param('idOrSlug') idOrSlug: string) {
    return this.merchantsService.findPublicByIdOrSlug(idOrSlug);
  }
}
