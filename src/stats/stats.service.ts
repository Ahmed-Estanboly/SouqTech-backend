import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Product, ProductDocument } from '../catalog/schemas/product.schema.js';
import {
  DeviceModel,
  DeviceModelDocument,
} from '../catalog/schemas/device-model.schema.js';
import {
  Category,
  CategoryDocument,
} from '../categories/schemas/category.schema.js';
import {
  Merchant,
  MerchantDocument,
} from '../merchants/schemas/merchant.schema.js';
import { Offer, OfferDocument } from '../offers/schemas/offer.schema.js';
import { User, UserDocument } from '../users/schemas/user.schema.js';
import {
  Compatibility,
  CompatibilityDocument,
} from '../compatibility/schemas/compatibility.schema.js';
import { Report, ReportDocument } from '../reports/schemas/report.schema.js';
import {
  CompatibilityStatus,
  MerchantStatus,
  OfferStatus,
  ProductType,
  UserRole,
  UserStatus,
} from '../common/enums.js';

@Injectable()
export class StatsService {
  constructor(
    @InjectModel(Product.name)
    private productModel: Model<ProductDocument>,
    @InjectModel(DeviceModel.name)
    private deviceModelModel: Model<DeviceModelDocument>,
    @InjectModel(Category.name)
    private categoryModel: Model<CategoryDocument>,
    @InjectModel(Merchant.name)
    private merchantModel: Model<MerchantDocument>,
    @InjectModel(Offer.name)
    private offerModel: Model<OfferDocument>,
    @InjectModel(User.name)
    private userModel: Model<UserDocument>,
    @InjectModel(Compatibility.name)
    private compatibilityModel: Model<CompatibilityDocument>,
    @InjectModel(Report.name)
    private reportModel: Model<ReportDocument>,
  ) {}

  async publicStats(): Promise<Record<string, unknown>> {
    const [
      totalProducts,
      totalDevices,
      totalSpareParts,
      totalDeviceModels,
      totalMerchants,
      totalOffers,
      totalCategories,
    ] = await Promise.all([
      this.productModel.countDocuments({ isActive: true }),
      this.productModel.countDocuments({
        isActive: true,
        type: ProductType.Device,
      }),
      this.productModel.countDocuments({
        isActive: true,
        type: ProductType.SparePart,
      }),
      this.deviceModelModel.countDocuments({ isActive: true }),
      this.merchantModel.countDocuments({ status: MerchantStatus.Approved }),
      this.offerModel.countDocuments({ status: OfferStatus.Active }),
      this.categoryModel.countDocuments(),
    ]);
    return {
      totalProducts,
      totalDevices,
      totalSpareParts,
      totalDeviceModels,
      totalMerchants,
      totalOffers,
      totalCategories,
    };
  }

  async adminStats(): Promise<Record<string, unknown>> {
    const [
      usersByRole,
      usersByStatus,
      merchantsByStatus,
      productsByType,
      activeProducts,
      inactiveProducts,
      offersByStatus,
      compatibilitiesByStatus,
      reportsByStatus,
      totalDeviceModels,
      totalCategories,
    ] = await Promise.all([
      this.groupCounts(this.userModel, 'role'),
      this.groupCounts(this.userModel, 'status'),
      this.groupCounts(this.merchantModel, 'status'),
      this.groupCounts(this.productModel, 'type'),
      this.productModel.countDocuments({ isActive: true }),
      this.productModel.countDocuments({ isActive: false }),
      this.groupCounts(this.offerModel, 'status'),
      this.groupCounts(this.compatibilityModel, 'status'),
      this.groupCounts(this.reportModel, 'status'),
      this.deviceModelModel.countDocuments(),
      this.categoryModel.countDocuments(),
    ]);
    return {
      users: { byRole: usersByRole, byStatus: usersByStatus },
      merchants: { byStatus: merchantsByStatus },
      products: {
        active: activeProducts,
        inactive: inactiveProducts,
        byType: productsByType,
      },
      offers: { byStatus: offersByStatus },
      compatibilities: { byStatus: compatibilitiesByStatus },
      reports: { byStatus: reportsByStatus },
      deviceModels: { total: totalDeviceModels },
      categories: { total: totalCategories },
    };
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private async groupCounts(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    model: Model<any>,
    field: string,
  ): Promise<Record<string, number>> {
    const rows = await model
      .aggregate<{ _id: string; count: number }>([
        { $group: { _id: `$${field}`, count: { $sum: 1 } } },
      ])
      .exec();
    return Object.fromEntries(rows.map((r) => [r._id ?? 'unknown', r.count]));
  }
}
