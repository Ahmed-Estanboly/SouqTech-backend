import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Favorite, FavoriteDocument } from './schemas/favorite.schema.js';
import { Product, ProductDocument } from '../catalog/schemas/product.schema.js';

@Injectable()
export class FavoritesService {
  constructor(
    @InjectModel(Favorite.name)
    private favoriteModel: Model<FavoriteDocument>,
    @InjectModel(Product.name)
    private productModel: Model<ProductDocument>,
  ) {}

  async list(userId: string): Promise<Record<string, unknown>[]> {
    const favorites = await this.favoriteModel
      .find({ user: new Types.ObjectId(userId) })
      .populate({
        path: 'product',
        match: { isActive: true },
        select:
          'name nameAr slug brand brandAr category type modelNumber partNumber catalogCode images summary released comparisonGroup specifications specs',
      })
      .sort({ createdAt: -1 })
      .lean()
      .exec();
    return favorites
      .filter((fav) => fav.product)
      .map((fav) => ({
        id: fav._id.toString(),
        product: fav.product,
        createdAt: (fav as unknown as { createdAt?: Date }).createdAt,
      })) as unknown as Record<string, unknown>[];
  }

  async add(userId: string, productId: string): Promise<Record<string, unknown>> {
    if (!Types.ObjectId.isValid(productId)) {
      throw new NotFoundException('Product not found');
    }
    const product = await this.productModel
      .findOne({ _id: new Types.ObjectId(productId), isActive: true })
      .select('_id')
      .exec();
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    const favorite = await this.favoriteModel
      .findOneAndUpdate(
        { user: new Types.ObjectId(userId), product: product._id },
        { $setOnInsert: { user: new Types.ObjectId(userId), product: product._id } },
        { upsert: true, new: true },
      )
      .exec();
    return { id: favorite._id.toString(), productId: productId };
  }

  async remove(userId: string, productId: string): Promise<{ removed: boolean }> {
    if (!Types.ObjectId.isValid(productId)) {
      return { removed: false };
    }
    const result = await this.favoriteModel
      .deleteOne({
        user: new Types.ObjectId(userId),
        product: new Types.ObjectId(productId),
      })
      .exec();
    return { removed: result.deletedCount > 0 };
  }
}
