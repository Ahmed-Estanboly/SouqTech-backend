import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import {
  CompatibilitySource,
  CompatibilityStatus,
} from '../../common/enums.js';

export type CompatibilityDocument = HydratedDocument<Compatibility>;

@Schema({ timestamps: true, collection: 'compatibilities' })
export class Compatibility {
  @Prop({ type: Types.ObjectId, ref: 'Product', required: true, index: true })
  part: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'DeviceModel', required: true, index: true })
  deviceModel: Types.ObjectId;

  @Prop({
    type: String,
    enum: Object.values(CompatibilityStatus),
    required: true,
  })
  status: CompatibilityStatus;

  @Prop({
    type: String,
    enum: Object.values(CompatibilitySource),
    default: CompatibilitySource.Merchant,
  })
  source: CompatibilitySource;

  @Prop({ type: Types.ObjectId, ref: 'Merchant' })
  reportedByMerchant?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  reviewedBy?: Types.ObjectId;

  @Prop()
  reviewedAt?: Date;

  @Prop()
  notes?: string;
}

export const CompatibilitySchema = SchemaFactory.createForClass(Compatibility);

CompatibilitySchema.index({ part: 1, deviceModel: 1 }, { unique: true });
CompatibilitySchema.index({ deviceModel: 1, status: 1 });
