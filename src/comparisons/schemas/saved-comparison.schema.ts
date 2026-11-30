import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type SavedComparisonDocument = HydratedDocument<SavedComparison>;

@Schema({ timestamps: true, collection: 'saved_comparisons' })
export class SavedComparison {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  user: Types.ObjectId;

  @Prop({ trim: true })
  name?: string;

  @Prop({ type: [Types.ObjectId], ref: 'Product', required: true })
  productIds: Types.ObjectId[];
}

export const SavedComparisonSchema =
  SchemaFactory.createForClass(SavedComparison);
SavedComparisonSchema.index({ user: 1, createdAt: -1 });
