import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Product, ProductSchema } from '../catalog/schemas/product.schema.js';
import {
  SavedComparison,
  SavedComparisonSchema,
} from './schemas/saved-comparison.schema.js';
import { ComparisonsAliasController } from './comparisons-alias.controller.js';
import { ComparisonsController } from './comparisons.controller.js';
import { ComparisonsService } from './comparisons.service.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: SavedComparison.name, schema: SavedComparisonSchema },
      { name: Product.name, schema: ProductSchema },
    ]),
  ],
  controllers: [ComparisonsController, ComparisonsAliasController],
  providers: [ComparisonsService],
})
export class ComparisonsModule {}
