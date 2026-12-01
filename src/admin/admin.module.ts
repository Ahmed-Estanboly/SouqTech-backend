import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MerchantsModule } from '../merchants/merchants.module.js';
import { UsersModule } from '../users/users.module.js';
import { Compatibility, CompatibilitySchema } from '../compatibility/schemas/compatibility.schema.js';
import { Product, ProductSchema } from '../catalog/schemas/product.schema.js';
import { DeviceModel, DeviceModelSchema } from '../catalog/schemas/device-model.schema.js';
import { User, UserSchema } from '../users/schemas/user.schema.js';
import { Offer, OfferSchema } from '../offers/schemas/offer.schema.js';
import { Report, ReportSchema } from '../reports/schemas/report.schema.js';
import { Category, CategorySchema } from '../categories/schemas/category.schema.js';
import { AdminController } from './admin.controller.js';
import { AdminService } from './admin.service.js';
import { AuditModule } from '../audit/audit.module.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Compatibility.name, schema: CompatibilitySchema },
      { name: Product.name, schema: ProductSchema },
      { name: DeviceModel.name, schema: DeviceModelSchema },
      { name: User.name, schema: UserSchema },
      { name: Offer.name, schema: OfferSchema },
      { name: Report.name, schema: ReportSchema },
      { name: Category.name, schema: CategorySchema },
    ]),
    MerchantsModule,
    UsersModule,
    AuditModule,
  ],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
