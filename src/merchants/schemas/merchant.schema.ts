import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { MerchantStatus, MerchantType } from '../../common/enums.js';

export type MerchantDocument = HydratedDocument<Merchant>;

@Schema({ timestamps: true, collection: 'merchants' })
export class Merchant {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  owner: Types.ObjectId;

  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ trim: true })
  nameAr?: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  slug: string;

  @Prop()
  description?: string;

  @Prop({ trim: true })
  city?: string;

  @Prop({ trim: true })
  phone?: string;

  @Prop({ lowercase: true, trim: true })
  email?: string;

  @Prop({ trim: true })
  website?: string;

  @Prop({
    type: String,
    enum: Object.values(MerchantType),
    default: MerchantType.Store,
  })
  type: MerchantType;

  @Prop({
    type: String,
    enum: Object.values(MerchantStatus),
    default: MerchantStatus.Pending,
    index: true,
  })
  status: MerchantStatus;

  @Prop({ trim: true })
  statusReason?: string;
}

export const MerchantSchema = SchemaFactory.createForClass(Merchant);
