import { Controller, Get, Param } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { MerchantsService } from './merchants.service.js';

@ApiTags('merchants')
@Controller('merchants')
export class MerchantsController {
  constructor(private readonly merchantsService: MerchantsService) {}

  @Get()
  @ApiOperation({ summary: 'List approved merchants (public directory)' })
  findAll() {
    return this.merchantsService.findPublic();
  }

  @Get(':idOrSlug')
  @ApiOperation({ summary: 'Get a public merchant profile by id or slug' })
  findOne(@Param('idOrSlug') idOrSlug: string) {
    return this.merchantsService.findPublicByIdOrSlug(idOrSlug);
  }
}
