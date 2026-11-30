import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { MerchantStatus, MerchantType } from '../../common/enums.js';

export type MerchantDocument = HydratedDocument<Merchant>;

@Schema({ _id: false })
class MerchantService {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ trim: true })
  description?: string;

  @Prop({ required: true, min: 0 })
  price: number;

  @Prop({ uppercase: true, trim: true, default: 'USD' })
  currency: string;

  @Prop({ trim: true })
  unit?: string;

  @Prop({ trim: true })
  turnaround?: string;

  @Prop({ default: true })
  isActive: boolean;
}

const MerchantServiceSchema = SchemaFactory.createForClass(MerchantService);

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

  @Prop({ trim: true })
  district?: string;

  @Prop({ trim: true })
  address?: string;

  @Prop({ type: [String], default: [] })
  specialties: string[];

  @Prop({ default: false })
  verified: boolean;

  @Prop({ type: [MerchantServiceSchema], default: [] })
  services: MerchantService[];
}

export const MerchantSchema = SchemaFactory.createForClass(Merchant);
