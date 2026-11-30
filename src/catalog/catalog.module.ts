import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MerchantsModule } from '../merchants/merchants.module.js';
import { OffersModule } from '../offers/offers.module.js';
import { Product, ProductSchema } from './schemas/product.schema.js';
import { DeviceModel, DeviceModelSchema } from './schemas/device-model.schema.js';
import {
  Compatibility,
  CompatibilitySchema,
} from '../compatibility/schemas/compatibility.schema.js';
import { CatalogController } from './catalog.controller.js';
import { CatalogService } from './catalog.service.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Product.name, schema: ProductSchema },
      { name: DeviceModel.name, schema: DeviceModelSchema },
      { name: Compatibility.name, schema: CompatibilitySchema },
    ]),
    MerchantsModule,
    OffersModule,
  ],
  controllers: [CatalogController],
  providers: [CatalogService],
  exports: [CatalogService],
})
export class CatalogModule {}
