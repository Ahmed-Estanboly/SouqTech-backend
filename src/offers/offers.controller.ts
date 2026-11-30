import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { OffersService } from './offers.service.js';
import { PublicOffersQueryDto } from './dto/public-offers-query.dto.js';
import { MerchantOfferDto } from './dto/merchant-offer.dto.js';
import { UpdateOfferDto } from './dto/update-offer.dto.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { AuthUser } from '../common/decorators/current-user.decorator.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { UserRole } from '../common/enums.js';
import { PaginationDto } from '../common/dto/pagination.dto.js';

@ApiTags('offers')
@Controller('offers')
export class OffersController {
  constructor(private readonly offersService: OffersService) {}

  @Get('mine')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.Merchant)
  @ApiOperation({
    summary: 'List the current merchant’s offers (paginated, all statuses)',
  })
  mine(@CurrentUser() user: AuthUser, @Query() query: PaginationDto) {
    return this.offersService.listMine(user, query);
  }

  @Get()
  @ApiOperation({
    summary:
      'List active offers for a product from approved merchants (comparison)',
  })
  findAll(@Query() query: PublicOffersQueryDto) {
    if (!query.product) {
      return this.offersService.listActiveOffers(query);
    }
    return this.offersService.findActiveForProduct(query.product, query);
  }

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.Merchant)
  @ApiOperation({ summary: 'Create an offer for one of your products' })
  create(@CurrentUser() user: AuthUser, @Body() dto: MerchantOfferDto) {
    return this.offersService.createForUser(user, dto);
  }

  @Patch(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.Merchant)
  @ApiOperation({
    summary: 'Edit or deactivate your own offer (status: inactive)',
  })
  update(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: UpdateOfferDto,
  ) {
    return this.offersService.updateForUser(user, id, dto);
  }
}
