import { Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { AuthUser } from '../common/decorators/current-user.decorator.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { FavoritesService } from './favorites.service.js';

@ApiTags('users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('users/me/favorites')
export class FavoritesAliasController {
  constructor(private readonly favoritesService: FavoritesService) {}

  @Get()
  @ApiOperation({ summary: 'List the current user’s favorite products' })
  list(@CurrentUser() user: AuthUser) {
    return this.favoritesService.list(user.userId);
  }

  @Post(':productId')
  @ApiOperation({ summary: 'Add a product to favorites (idempotent)' })
  add(@CurrentUser() user: AuthUser, @Param('productId') productId: string) {
    return this.favoritesService.add(user.userId, productId);
  }

  @Delete(':productId')
  @ApiOperation({ summary: 'Remove a product from favorites' })
  remove(@CurrentUser() user: AuthUser, @Param('productId') productId: string) {
    return this.favoritesService.remove(user.userId, productId);
  }
}
