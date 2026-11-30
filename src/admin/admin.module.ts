import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MerchantsModule } from '../merchants/merchants.module.js';
import { UsersModule } from '../users/users.module.js';
import { Compatibility, CompatibilitySchema } from '../compatibility/schemas/compatibility.schema.js';
import { Product, ProductSchema } from '../catalog/schemas/product.schema.js';
import { DeviceModel, DeviceModelSchema } from '../catalog/schemas/device-model.schema.js';
import { AdminController } from './admin.controller.js';
import { AdminService } from './admin.service.js';
import { AuditModule } from '../audit/audit.module.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Compatibility.name, schema: CompatibilitySchema },
      { name: Product.name, schema: ProductSchema },
      { name: DeviceModel.name, schema: DeviceModelSchema },
    ]),
    MerchantsModule,
    UsersModule,
    AuditModule,
  ],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
