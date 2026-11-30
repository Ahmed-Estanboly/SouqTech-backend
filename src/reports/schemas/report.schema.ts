import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type ReportDocument = HydratedDocument<Report>;

@Schema({ timestamps: true, collection: 'reports' })
export class Report {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  user: Types.ObjectId;

  @Prop({ required: true, enum: ['product', 'merchant', 'offer'] })
  type: string;

  @Prop({ type: Types.ObjectId, required: true })
  targetId: Types.ObjectId;

  @Prop({ required: true, trim: true })
  reason: string;

  @Prop({ default: 'open', enum: ['open', 'reviewed', 'resolved', 'dismissed'] })
  status: string;
}

export const ReportSchema = SchemaFactory.createForClass(Report);
ReportSchema.index({ user: 1, createdAt: -1 });
