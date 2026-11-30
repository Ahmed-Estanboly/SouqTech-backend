import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Product, ProductSchema } from '../catalog/schemas/product.schema.js';
import { Merchant, MerchantSchema } from '../merchants/schemas/merchant.schema.js';
import { Report, ReportSchema } from './schemas/report.schema.js';
import { ReportsController } from './reports.controller.js';
import { ReportsService } from './reports.service.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Report.name, schema: ReportSchema },
      { name: Product.name, schema: ProductSchema },
      { name: Merchant.name, schema: MerchantSchema },
    ]),
  ],
  controllers: [ReportsController],
  providers: [ReportsService],
})
export class ReportsModule {}
