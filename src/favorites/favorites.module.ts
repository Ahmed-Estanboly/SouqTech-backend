import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Product, ProductSchema } from '../catalog/schemas/product.schema.js';
import { Favorite, FavoriteSchema } from './schemas/favorite.schema.js';
import { FavoritesAliasController } from './favorites-alias.controller.js';
import { FavoritesController } from './favorites.controller.js';
import { FavoritesService } from './favorites.service.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Favorite.name, schema: FavoriteSchema },
      { name: Product.name, schema: ProductSchema },
    ]),
  ],
  controllers: [FavoritesController, FavoritesAliasController],
  providers: [FavoritesService],
})
export class FavoritesModule {}
