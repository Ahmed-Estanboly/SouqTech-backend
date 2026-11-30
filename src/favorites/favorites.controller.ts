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
import { IsMongoId } from 'class-validator';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { AuthUser } from '../common/decorators/current-user.decorator.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { FavoritesService } from './favorites.service.js';

class AddFavoriteDto {
  @IsMongoId()
  productId: string;
}

@ApiTags('favorites')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('favorites')
export class FavoritesController {
  constructor(private readonly favoritesService: FavoritesService) {}

  @Get()
  @ApiOperation({ summary: 'List the current user’s favorite products' })
  list(@CurrentUser() user: AuthUser) {
    return this.favoritesService.list(user.userId);
  }

  @Post()
  @ApiOperation({ summary: 'Add a product to favorites (idempotent)' })
  add(@CurrentUser() user: AuthUser, @Body() dto: AddFavoriteDto) {
    return this.favoritesService.add(user.userId, dto.productId);
  }

  @Delete(':productId')
  @ApiOperation({ summary: 'Remove a product from favorites' })
  remove(@CurrentUser() user: AuthUser, @Param('productId') productId: string) {
    return this.favoritesService.remove(user.userId, productId);
  }
}
