import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { MerchantsService } from '../merchants/merchants.service.js';
import { UsersService } from '../users/users.service.js';
import { AuditService } from '../audit/audit.service.js';
import { MerchantStatus, ProductType } from '../common/enums.js';
import { PaginatedResult } from '../common/dto/pagination.dto.js';
import { SetMerchantStatusDto } from './dto/set-merchant-status.dto.js';
import { CreateCompatibilityDto } from '../compatibility/dto/create-compatibility.dto.js';
import { ReviewCompatibilityDto } from './dto/review-compatibility.dto.js';
import { ListMerchantsQueryDto } from './dto/list-merchants-query.dto.js';
import { ListCompatibilitiesQueryDto } from './dto/list-compatibilities-query.dto.js';
import {
  Compatibility,
  CompatibilityDocument,
} from '../compatibility/schemas/compatibility.schema.js';
import { Product, ProductDocument } from '../catalog/schemas/product.schema.js';
import {
  DeviceModel,
  DeviceModelDocument,
} from '../catalog/schemas/device-model.schema.js';
import { AuthUser } from '../common/decorators/current-user.decorator.js';

const COMPAT_POPULATE = [
  { path: 'part', select: 'name nameAr slug brand partNumber type' },
  {
    path: 'deviceModel',
    select: 'brand brandAr family model modelAr modelNumber',
  },
];

@Injectable()
export class AdminService {
  constructor(
    private readonly merchantsService: MerchantsService,
    private readonly usersService: UsersService,
    @InjectModel(Compatibility.name)
    private compatibilityModel: Model<CompatibilityDocument>,
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
    @InjectModel(DeviceModel.name)
    private deviceModelModel: Model<DeviceModelDocument>,
    private readonly auditService: AuditService,
  ) {}

  listMerchants(query: ListMerchantsQueryDto) {
    return this.merchantsService.listForAdmin(query);
  }

  async setMerchantStatus(
    id: string,
    dto: SetMerchantStatusDto,
    admin: AuthUser,
  ) {
    const merchant = await this.merchantsService.setStatus(
      id,
      dto.status,
      dto.reason,
    );
    if (dto.status === MerchantStatus.Approved && merchant.owner) {
      await this.usersService.grantMerchantRole(
        (merchant.owner as Types.ObjectId).toString(),
      );
    }
    this.auditService.log({
      actor: admin.userId,
      action: 'merchant.status_changed',
      entityId: id,
      meta: { status: dto.status, reason: dto.reason },
    });
    return merchant;
  }

  listAuditLogs(limit?: number) {
    return this.auditService.list(limit);
  }

  async listCompatibilities(
    query: ListCompatibilitiesQueryDto,
  ): Promise<PaginatedResult<Record<string, unknown>>> {
    const page = query.page ?? 1;
    const limit = Math.min(query.limit ?? 20, 100);
    const filter = query.status ? { status: query.status } : {};
    const [data, total] = await Promise.all([
      this.compatibilityModel
        .find(filter)
        .populate(COMPAT_POPULATE)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean()
        .exec(),
      this.compatibilityModel.countDocuments(filter).exec(),
    ]);
    return {
      data: data as unknown as Record<string, unknown>[],
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async createCompatibility(dto: CreateCompatibilityDto, admin: AuthUser) {
    const part = await this.productModel.findById(dto.partId).exec();
    if (!part || part.type !== ProductType.SparePart) {
      throw new BadRequestException('partId must reference a spare part product');
    }
    const deviceModel = await this.deviceModelModel
      .findById(dto.deviceModelId)
      .exec();
    if (!deviceModel) {
      throw new NotFoundException('Device model not found');
    }
    try {
      const doc = await this.compatibilityModel.create({
        part: new Types.ObjectId(dto.partId),
        deviceModel: new Types.ObjectId(dto.deviceModelId),
        status: dto.status,
        source: dto.source,
        reportedByMerchant: dto.reportedByMerchantId
          ? new Types.ObjectId(dto.reportedByMerchantId)
          : undefined,
        notes: dto.notes,
      });
      this.auditService.log({
        actor: admin.userId,
        action: 'compatibility.created',
        entityId: doc._id.toString(),
        meta: { partId: dto.partId, deviceModelId: dto.deviceModelId, status: dto.status },
      });
      return this.compatibilityModel
        .findById(doc._id)
        .populate(COMPAT_POPULATE)
        .lean()
        .exec();
    } catch (error) {
      if ((error as { code?: number }).code === 11000) {
        throw new BadRequestException(
          'A compatibility record already exists for this part and device model',
        );
      }
      throw error;
    }
  }

  async reviewCompatibility(
    id: string,
    dto: ReviewCompatibilityDto,
    admin: AuthUser,
  ): Promise<Record<string, unknown>> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Compatibility record not found');
    }
    const doc = await this.compatibilityModel.findById(id).exec();
    if (!doc) {
      throw new NotFoundException('Compatibility record not found');
    }
    doc.status = dto.status;
    doc.reviewedBy = new Types.ObjectId(admin.userId);
    doc.reviewedAt = new Date();
    if (dto.notes !== undefined) doc.notes = dto.notes;
    await doc.save();
    this.auditService.log({
      actor: admin.userId,
      action: 'compatibility.reviewed',
      entityId: doc._id.toString(),
      meta: { status: dto.status },
    });
    const populated = await this.compatibilityModel
      .findById(doc._id)
      .populate(COMPAT_POPULATE)
      .lean()
      .exec();
    return populated as unknown as Record<string, unknown>;
  }
}
