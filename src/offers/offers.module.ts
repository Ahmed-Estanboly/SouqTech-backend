import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MerchantsModule } from '../merchants/merchants.module.js';
import { AuditModule } from '../audit/audit.module.js';
import { Product, ProductSchema } from '../catalog/schemas/product.schema.js';
import { Offer, OfferSchema } from './schemas/offer.schema.js';
import { OffersController } from './offers.controller.js';
import { OffersService } from './offers.service.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Offer.name, schema: OfferSchema },
      { name: Product.name, schema: ProductSchema },
    ]),
    MerchantsModule,
    AuditModule,
  ],
  controllers: [OffersController],
  providers: [OffersService],
  exports: [OffersService],
})
export class OffersModule {}
