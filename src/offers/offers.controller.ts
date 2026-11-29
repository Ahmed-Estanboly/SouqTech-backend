import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { OffersService } from './offers.service.js';
import { PublicOffersQueryDto } from './dto/public-offers-query.dto.js';

@ApiTags('offers')
@Controller('offers')
export class OffersController {
  constructor(private readonly offersService: OffersService) {}

  @Get()
  @ApiOperation({
    summary:
      'List active offers for a product from approved merchants (comparison)',
  })
  findAll(@Query() query: PublicOffersQueryDto) {
    return this.offersService.findActiveForProduct(query.product, query);
  }
}
