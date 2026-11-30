import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type DeviceModelDocument = HydratedDocument<DeviceModel>;

@Schema({ timestamps: true, collection: 'device_models' })
export class DeviceModel {
  @Prop({ required: true, trim: true, index: true })
  brand: string;

  @Prop({ trim: true })
  brandAr?: string;

  @Prop({ trim: true })
  family?: string;

  @Prop({ required: true, trim: true })
  model: string;

  @Prop({ trim: true })
  modelAr?: string;

  @Prop({ trim: true, index: true })
  modelNumber?: string;

  @Prop({ type: [String], default: [] })
  aliases: string[];

  @Prop({ type: Types.ObjectId, ref: 'Category' })
  category?: Types.ObjectId;

  @Prop({ type: Object })
  specifications?: Record<string, string | number | boolean>;

  @Prop({ trim: true })
  catalogCode?: string;

  @Prop({ min: 1990, max: 2100 })
  year?: number;

  @Prop({ type: [String], default: [] })
  images: string[];

  @Prop({ default: true })
  isActive: boolean;
}

export const DeviceModelSchema = SchemaFactory.createForClass(DeviceModel);

DeviceModelSchema.index(
  {
    brand: 'text',
    model: 'text',
    modelNumber: 'text',
    aliases: 'text',
  },
  { name: 'device_model_search_text' },
);
