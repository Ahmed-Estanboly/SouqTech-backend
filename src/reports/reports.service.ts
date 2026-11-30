import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Report, ReportDocument } from './schemas/report.schema.js';
import { Product, ProductDocument } from '../catalog/schemas/product.schema.js';
import { Merchant, MerchantDocument } from '../merchants/schemas/merchant.schema.js';

export interface CreateReportInput {
  type: 'product' | 'merchant' | 'offer';
  targetId: string;
  reason: string;
}

@Injectable()
export class ReportsService {
  constructor(
    @InjectModel(Report.name)
    private reportModel: Model<ReportDocument>,
    @InjectModel(Product.name)
    private productModel: Model<ProductDocument>,
    @InjectModel(Merchant.name)
    private merchantModel: Model<MerchantDocument>,
  ) {}

  async create(userId: string, input: CreateReportInput): Promise<Record<string, unknown>> {
    if (!Types.ObjectId.isValid(input.targetId)) {
      throw new BadRequestException('Invalid targetId');
    }
    const targetOid = new Types.ObjectId(input.targetId);
    if (input.type === 'product') {
      const exists = await this.productModel.exists({ _id: targetOid });
      if (!exists) throw new NotFoundException('Product not found');
    } else if (input.type === 'merchant') {
      const exists = await this.merchantModel.exists({ _id: targetOid });
      if (!exists) throw new NotFoundException('Merchant not found');
    }
    const report = await this.reportModel.create({
      user: new Types.ObjectId(userId),
      type: input.type,
      targetId: targetOid,
      reason: input.reason.trim(),
    });
    return {
      id: report._id.toString(),
      type: report.type,
      targetId: report.targetId.toString(),
      reason: report.reason,
      status: report.status,
      createdAt: (report as unknown as { createdAt?: Date }).createdAt,
    };
  }

  async listMine(userId: string): Promise<Record<string, unknown>[]> {
    return this.reportModel
      .find({ user: new Types.ObjectId(userId) })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean()
      .exec() as unknown as Promise<Record<string, unknown>[]>;
  }
}
