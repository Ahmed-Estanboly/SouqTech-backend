import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  SavedComparison,
  SavedComparisonDocument,
} from './schemas/saved-comparison.schema.js';
import { Product, ProductDocument } from '../catalog/schemas/product.schema.js';

const PRODUCT_SELECT =
  'name nameAr slug brand brandAr category type modelNumber partNumber catalogCode images summary released comparisonGroup specifications specs';

@Injectable()
export class ComparisonsService {
  constructor(
    @InjectModel(SavedComparison.name)
    private comparisonModel: Model<SavedComparisonDocument>,
    @InjectModel(Product.name)
    private productModel: Model<ProductDocument>,
  ) {}

  async list(userId: string): Promise<Record<string, unknown>[]> {
    const comparisons = await this.comparisonModel
      .find({ user: new Types.ObjectId(userId) })
      .sort({ createdAt: -1 })
      .limit(100)
      .populate({ path: 'productIds', select: PRODUCT_SELECT, match: { isActive: true } })
      .lean()
      .exec();
    return comparisons as unknown as Record<string, unknown>[];
  }

  async create(
    userId: string,
    name: string | undefined,
    productIds: string[],
  ): Promise<Record<string, unknown>> {
    if (!productIds.length) {
      throw new BadRequestException('productIds must not be empty');
    }
    const oids = productIds.map((id) => {
      if (!Types.ObjectId.isValid(id)) {
        throw new BadRequestException(`Invalid productId: ${id}`);
      }
      return new Types.ObjectId(id);
    });
    const found = await this.productModel
      .countDocuments({ _id: { $in: oids }, isActive: true })
      .exec();
    if (found !== oids.length) {
      throw new NotFoundException('One or more products not found');
    }
    const comparison = await this.comparisonModel.create({
      user: new Types.ObjectId(userId),
      name: name?.trim() || undefined,
      productIds: oids,
    });
    return this.serialize(comparison);
  }

  async remove(userId: string, id: string): Promise<{ removed: boolean }> {
    if (!Types.ObjectId.isValid(id)) {
      return { removed: false };
    }
    const result = await this.comparisonModel
      .deleteOne({ _id: new Types.ObjectId(id), user: new Types.ObjectId(userId) })
      .exec();
    return { removed: result.deletedCount > 0 };
  }

  private serialize(doc: SavedComparisonDocument): Record<string, unknown> {
    return {
      id: doc._id.toString(),
      name: doc.name,
      productIds: doc.productIds.map((id) => id.toString()),
      createdAt: (doc as unknown as { createdAt?: Date }).createdAt,
    };
  }
}
