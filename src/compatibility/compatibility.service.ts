import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Compatibility, CompatibilityDocument } from './schemas/compatibility.schema.js';
import { CompatibilityQueryDto } from './dto/compatibility-query.dto.js';

const PART_FIELDS = 'name nameAr slug brand partNumber type';
const DEVICE_MODEL_FIELDS = 'brand brandAr family model modelAr modelNumber';

@Injectable()
export class CompatibilityService {
  constructor(
    @InjectModel(Compatibility.name)
    private compatibilityModel: Model<CompatibilityDocument>,
  ) {}

  async lookup(query: CompatibilityQueryDto): Promise<Record<string, unknown>[]> {
    if (!query.deviceModelId && !query.partId) {
      throw new BadRequestException(
        'Provide deviceModelId and/or partId',
      );
    }
    const filter: Record<string, unknown> = {};
    if (query.deviceModelId) {
      filter.deviceModel = new Types.ObjectId(query.deviceModelId);
    }
    if (query.partId) {
      filter.part = new Types.ObjectId(query.partId);
    }
    const docs = await this.compatibilityModel
      .find(filter)
      .populate({ path: 'part', select: PART_FIELDS })
      .populate({ path: 'deviceModel', select: DEVICE_MODEL_FIELDS })
      .sort({ status: 1, updatedAt: -1 })
      .lean()
      .exec();
    return docs.map((doc) =>
      this.serialize(doc as unknown as Record<string, unknown>),
    );
  }

  async partsForDeviceModel(
    deviceModelId: string,
  ): Promise<Record<string, unknown>[]> {
    if (!Types.ObjectId.isValid(deviceModelId)) {
      throw new NotFoundException('Device model not found');
    }
    const docs = await this.compatibilityModel
      .find({ deviceModel: new Types.ObjectId(deviceModelId) })
      .populate({ path: 'part', select: PART_FIELDS })
      .sort({ status: 1, updatedAt: -1 })
      .lean()
      .exec();
    if (docs.length === 0) {
      throw new NotFoundException('No compatible parts found for this device model');
    }
    return docs.map((doc) =>
      this.serialize(doc as unknown as Record<string, unknown>),
    );
  }

  private serialize(doc: Record<string, unknown>): Record<string, unknown> {
    const { _id, __v, ...rest } = doc as Record<string, unknown> & {
      _id: unknown;
      __v?: number;
    };
    return { id: _id, ...rest };
  }
}
