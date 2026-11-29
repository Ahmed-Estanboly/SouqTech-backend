import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { OfferSort } from '../common/enums.js';
import { idOrSlugFilter } from '../common/utils.js';
import { MerchantsService } from '../merchants/merchants.service.js';
import { Product, ProductDocument } from '../catalog/schemas/product.schema.js';
import { Offer, OfferDocument } from './schemas/offer.schema.js';
import { PublicOffersQueryDto } from './dto/public-offers-query.dto.js';

const MERCHANT_PUBLIC_FIELDS =
  'name nameAr slug description city phone email website type';

@Injectable()
export class OffersService {
  constructor(
    @InjectModel(Offer.name) private offerModel: Model<OfferDocument>,
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
    private readonly merchantsService: MerchantsService,
  ) {}

  async findActiveForProduct(
    productRef: string | Types.ObjectId,
    query: Pick<
      PublicOffersQueryDto,
      'condition' | 'availability' | 'sort'
    > = {},
  ): Promise<Record<string, unknown>[]> {
    const productFilter =
      typeof productRef === 'string'
        ? idOrSlugFilter(productRef)
        : { _id: productRef };
    const product = await this.productModel
      .findOne(productFilter)
      .select('_id isActive')
      .lean()
      .exec();
    if (!product || !product.isActive) {
      throw new NotFoundException('Product not found');
    }

    const approvedMerchantIds =
      await this.merchantsService.getApprovedMerchantIds();

    const filter: Record<string, unknown> = {
      product: product._id,
      status: 'active',
      merchant: { $in: approvedMerchantIds },
    };
    if (query.condition) filter.condition = query.condition;
    if (query.availability) filter.availability = query.availability;

    const sort = this.sortSpec(query.sort);

    const offers = await this.offerModel
      .find(filter)
      .sort(sort)
      .populate({ path: 'merchant', select: MERCHANT_PUBLIC_FIELDS })
      .lean()
      .exec();

    return offers.map((offer) => {
      const { _id, __v, ...rest } = offer as unknown as Record<
        string,
        unknown
      > & { _id: unknown; __v?: number };
      return { id: _id, ...rest };
    });
  }

  private sortSpec(sort?: OfferSort): Record<string, 1 | -1> {
    switch (sort) {
      case OfferSort.PriceDesc:
        return { price: -1, updatedAt: -1 };
      case OfferSort.Newest:
        return { updatedAt: -1, price: 1 };
      case OfferSort.PriceAsc:
      default:
        return { price: 1, updatedAt: -1 };
    }
  }
}
