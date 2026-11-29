import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { AvailabilityStatus, OfferCondition, OfferStatus } from '../../common/enums.js';

export type OfferDocument = HydratedDocument<Offer>;

@Schema({ timestamps: true, collection: 'offers' })
export class Offer {
  @Prop({ type: Types.ObjectId, ref: 'Product', required: true, index: true })
  product: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Merchant', required: true, index: true })
  merchant: Types.ObjectId;

  @Prop({ required: true, min: 0 })
  price: number;

  @Prop({ required: true, uppercase: true, trim: true, default: 'USD' })
  currency: string;

  @Prop({
    type: String,
    enum: Object.values(OfferCondition),
    required: true,
  })
  condition: OfferCondition;

  @Prop({
    type: String,
    enum: Object.values(AvailabilityStatus),
    default: AvailabilityStatus.Available,
  })
  availability: AvailabilityStatus;

  @Prop({
    type: String,
    enum: Object.values(OfferStatus),
    default: OfferStatus.Active,
    index: true,
  })
  status: OfferStatus;

  @Prop({ min: 0 })
  quantity?: number;

  @Prop()
  description?: string;

  @Prop({ trim: true })
  contactPhone?: string;

  @Prop({ trim: true })
  url?: string;
}

export const OfferSchema = SchemaFactory.createForClass(Offer);

OfferSchema.index({ product: 1, merchant: 1 }, { unique: true });
OfferSchema.index({ product: 1, status: 1 });
OfferSchema.index({ merchant: 1, status: 1 });
