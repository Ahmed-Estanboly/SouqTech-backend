import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, PipelineStage } from 'mongoose';
import { idOrSlugFilter } from '../common/utils.js';
import { Category, CategoryDocument } from './schemas/category.schema.js';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectModel(Category.name) private categoryModel: Model<CategoryDocument>,
  ) {}

  async findAll(): Promise<Record<string, unknown>[]> {
    const pipeline: PipelineStage[] = [
      ...this.withProductCount(),
      { $sort: { name: 1 } },
    ];
    return this.categoryModel.aggregate(pipeline).exec();
  }

  async findOne(idOrSlug: string): Promise<Record<string, unknown>> {
    const pipeline: PipelineStage[] = [
      { $match: idOrSlugFilter(idOrSlug) },
      ...this.withProductCount(),
      { $limit: 1 },
    ];
    const [category] = await this.categoryModel.aggregate(pipeline).exec();
    if (!category) {
      throw new NotFoundException('Category not found');
    }

    const children = await this.categoryModel
      .find({ parent: category._id })
      .sort({ name: 1 })
      .select('name nameAr slug productTypes comparisonGroup images blurb')
      .lean()
      .exec();

    return { ...category, children };
  }

  private withProductCount(): PipelineStage[] {
    return [
      {
        $lookup: {
          from: 'products',
          let: { categoryId: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: { $eq: ['$category', '$$categoryId'] },
                isActive: true,
              },
            },
            { $count: 'count' },
          ],
          as: 'productStats',
        },
      },
      {
        $addFields: {
          productCount: {
            $ifNull: [{ $arrayElemAt: ['$productStats.count', 0] }, 0],
          },
        },
      },
      { $unset: 'productStats' },
    ];
  }
}
