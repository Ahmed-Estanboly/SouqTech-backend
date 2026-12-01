import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Product, ProductSchema } from '../catalog/schemas/product.schema.js';
import {
  DeviceModel,
  DeviceModelSchema,
} from '../catalog/schemas/device-model.schema.js';
import {
  Category,
  CategorySchema,
} from '../categories/schemas/category.schema.js';
import {
  Merchant,
  MerchantSchema,
} from '../merchants/schemas/merchant.schema.js';
import { Offer, OfferSchema } from '../offers/schemas/offer.schema.js';
import { User, UserSchema } from '../users/schemas/user.schema.js';
import {
  Compatibility,
  CompatibilitySchema,
} from '../compatibility/schemas/compatibility.schema.js';
import { Report, ReportSchema } from '../reports/schemas/report.schema.js';
import { StatsController } from './stats.controller.js';
import { StatsService } from './stats.service.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Product.name, schema: ProductSchema },
      { name: DeviceModel.name, schema: DeviceModelSchema },
      { name: Category.name, schema: CategorySchema },
      { name: Merchant.name, schema: MerchantSchema },
      { name: Offer.name, schema: OfferSchema },
      { name: User.name, schema: UserSchema },
      { name: Compatibility.name, schema: CompatibilitySchema },
      { name: Report.name, schema: ReportSchema },
    ]),
  ],
  controllers: [StatsController],
  providers: [StatsService],
})
export class StatsModule {}
