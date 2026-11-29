import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, PipelineStage, Types } from 'mongoose';
import { MerchantStatus } from '../common/enums.js';
import { idOrSlugFilter } from '../common/utils.js';
import { Merchant, MerchantDocument } from './schemas/merchant.schema.js';

const PUBLIC_MERCHANT_FIELDS = {
  name: 1,
  nameAr: 1,
  slug: 1,
  description: 1,
  city: 1,
  phone: 1,
  email: 1,
  website: 1,
  type: 1,
  status: 1,
  createdAt: 1,
  updatedAt: 1,
};

@Injectable()
export class MerchantsService {
  constructor(
    @InjectModel(Merchant.name) private merchantModel: Model<MerchantDocument>,
  ) {}

  async getApprovedMerchantIds(): Promise<Types.ObjectId[]> {
    const merchants = await this.merchantModel
      .find({ status: MerchantStatus.Approved })
      .select('_id')
      .lean()
      .exec();
    return merchants.map((merchant) => merchant._id);
  }

  async findPublic(): Promise<Record<string, unknown>[]> {
    const pipeline: PipelineStage[] = [
      ...this.publicPipeline({ status: MerchantStatus.Approved }),
      { $sort: { name: 1 } },
    ];
    return this.merchantModel.aggregate(pipeline).exec();
  }

  async findPublicByIdOrSlug(idOrSlug: string): Promise<Record<string, unknown>> {
    const pipeline: PipelineStage[] = [
      ...this.publicPipeline({
        ...idOrSlugFilter(idOrSlug),
        status: MerchantStatus.Approved,
      }),
      { $limit: 1 },
    ];
    const [merchant] = await this.merchantModel.aggregate(pipeline).exec();
    if (!merchant) {
      throw new NotFoundException('Merchant not found');
    }
    return merchant;
  }

  private publicPipeline(match: Record<string, unknown>): PipelineStage[] {
    return [
      { $match: match },
      {
        $lookup: {
          from: 'offers',
          let: { merchantId: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: { $eq: ['$merchant', '$$merchantId'] },
                status: 'active',
              },
            },
            { $count: 'count' },
          ],
          as: 'offerStats',
        },
      },
      {
        $addFields: {
          activeOfferCount: {
            $ifNull: [{ $arrayElemAt: ['$offerStats.count', 0] }, 0],
          },
        },
      },
      {
        $project: {
          ...PUBLIC_MERCHANT_FIELDS,
          activeOfferCount: 1,
        },
      },
    ];
  }
}
