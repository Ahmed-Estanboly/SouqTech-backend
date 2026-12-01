import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Compatibility, CompatibilityDocument } from './schemas/compatibility.schema.js';
import { CompatibilityQueryDto } from './dto/compatibility-query.dto.js';
import { CompatibilityStatus } from '../common/enums.js';
import { PaginatedResult } from '../common/dto/pagination.dto.js';

const PART_FIELDS = 'name nameAr slug brand partNumber type';
const DEVICE_MODEL_FIELDS = 'brand brandAr family model modelAr modelNumber';

const EVIDENCE_RANK: Record<CompatibilityStatus, number> = {
  [CompatibilityStatus.Confirmed]: 0,
  [CompatibilityStatus.MerchantReported]: 1,
  [CompatibilityStatus.CommunityReported]: 2,
  [CompatibilityStatus.Unknown]: 3,
};

@Injectable()
export class CompatibilityService {
  constructor(
    @InjectModel(Compatibility.name)
    private compatibilityModel: Model<CompatibilityDocument>,
  ) {}

  async lookup(
    query: CompatibilityQueryDto,
  ): Promise<PaginatedResult<Record<string, unknown>>> {
    if (!query.deviceModelId && !query.partId) {
      throw new BadRequestException(
        'Provide deviceModelId and/or partId',
      );
    }
    const page = query.page ?? 1;
    const limit = Math.min(query.limit ?? 20, 100);
    const filter: Record<string, unknown> = {};
    if (query.deviceModelId) {
      filter.deviceModel = new Types.ObjectId(query.deviceModelId);
    }
    if (query.partId) {
      filter.part = new Types.ObjectId(query.partId);
    }
    const [docs, total] = await Promise.all([
      this.compatibilityModel
        .find(filter)
        .populate({ path: 'part', select: PART_FIELDS })
        .populate({ path: 'deviceModel', select: DEVICE_MODEL_FIELDS })
        .sort({ updatedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean()
        .exec(),
      this.compatibilityModel.countDocuments(filter).exec(),
    ]);
    return {
      data: this.byEvidenceStrength(docs).map((doc) =>
        this.serialize(doc as unknown as Record<string, unknown>),
      ),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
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
      .sort({ updatedAt: -1 })
      .limit(100)
      .lean()
      .exec();
    if (docs.length === 0) {
      throw new NotFoundException('No compatible parts found for this device model');
    }
    return this.byEvidenceStrength(docs).map((doc) =>
      this.serialize(doc as unknown as Record<string, unknown>),
    );
  }

  private byEvidenceStrength<T extends { status: CompatibilityStatus }>(
    docs: T[],
  ): T[] {
    return [...docs].sort(
      (a, b) =>
        (EVIDENCE_RANK[a.status] ?? 99) - (EVIDENCE_RANK[b.status] ?? 99),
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
