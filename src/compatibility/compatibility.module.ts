import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Compatibility, CompatibilitySchema } from './schemas/compatibility.schema.js';
import { Product, ProductSchema } from '../catalog/schemas/product.schema.js';
import { DeviceModel, DeviceModelSchema } from '../catalog/schemas/device-model.schema.js';
import { CompatibilityController } from './compatibility.controller.js';
import { CompatibilityService } from './compatibility.service.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Compatibility.name, schema: CompatibilitySchema },
      { name: Product.name, schema: ProductSchema },
      { name: DeviceModel.name, schema: DeviceModelSchema },
    ]),
  ],
  controllers: [CompatibilityController],
  providers: [CompatibilityService],
  exports: [CompatibilityService],
})
export class CompatibilityModule {}
