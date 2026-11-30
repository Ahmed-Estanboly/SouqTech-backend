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
import { User, UserDocument } from '../users/schemas/user.schema.js';
import { Offer, OfferDocument } from '../offers/schemas/offer.schema.js';
import { Report, ReportDocument } from '../reports/schemas/report.schema.js';
import { escapeRegExp } from '../common/utils.js';
import { ListUsersQueryDto } from './dto/list-users-query.dto.js';
import { ListProductsQueryDto } from './dto/list-products-query.dto.js';
import { ListDeviceModelsQueryDto } from './dto/list-device-models-query.dto.js';
import { ListOffersQueryDto } from './dto/list-offers-query.dto.js';
import { ListReportsQueryDto } from './dto/list-reports-query.dto.js';
import { ListAuditLogsQueryDto } from './dto/list-audit-logs-query.dto.js';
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
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Offer.name) private offerModel: Model<OfferDocument>,
    @InjectModel(Report.name) private reportModel: Model<ReportDocument>,
    private readonly auditService: AuditService,
  ) {}

  listMerchants(query: ListMerchantsQueryDto) {
    return this.merchantsService.listForAdmin(query);
  }

  async listUsers(
    query: ListUsersQueryDto,
  ): Promise<PaginatedResult<Record<string, unknown>>> {
    const page = query.page ?? 1;
    const limit = Math.min(query.limit ?? 20, 100);
    const filter: Record<string, unknown> = {};
    if (query.role) filter.role = query.role;
    if (query.status) filter.status = query.status;
    if (query.q) {
      const regex = new RegExp(escapeRegExp(query.q.trim()), 'i');
      filter.$or = [{ email: regex }, { fullName: regex }];
    }
    const [data, total] = await Promise.all([
      this.userModel
        .find(filter)
        .select('-passwordHash -passwordResetToken -passwordResetExpires')
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean()
        .exec(),
      this.userModel.countDocuments(filter).exec(),
    ]);
    return {
      data: data as unknown as Record<string, unknown>[],
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async listProducts(
    query: ListProductsQueryDto,
  ): Promise<PaginatedResult<Record<string, unknown>>> {
    const page = query.page ?? 1;
    const limit = Math.min(query.limit ?? 20, 100);
    const filter: Record<string, unknown> = {};
    if (query.type) filter.type = query.type;
    if (query.isActive !== undefined) filter.isActive = query.isActive;
    if (query.q) {
      const regex = new RegExp(escapeRegExp(query.q.trim()), 'i');
      filter.$or = [
        { name: regex },
        { nameAr: regex },
        { slug: regex },
        { brand: regex },
        { modelNumber: regex },
        { partNumber: regex },
        { catalogCode: regex },
        { aliases: regex },
      ];
    }
    const [data, total] = await Promise.all([
      this.productModel
        .find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean()
        .exec(),
      this.productModel.countDocuments(filter).exec(),
    ]);
    return {
      data: data as unknown as Record<string, unknown>[],
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async listDeviceModels(
    query: ListDeviceModelsQueryDto,
  ): Promise<PaginatedResult<Record<string, unknown>>> {
    const page = query.page ?? 1;
    const limit = Math.min(query.limit ?? 20, 100);
    const [data, total] = await Promise.all([
      this.deviceModelModel
        .find()
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean()
        .exec(),
      this.deviceModelModel.countDocuments().exec(),
    ]);
    return {
      data: data as unknown as Record<string, unknown>[],
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async listOffers(
    query: ListOffersQueryDto,
  ): Promise<PaginatedResult<Record<string, unknown>>> {
    const page = query.page ?? 1;
    const limit = Math.min(query.limit ?? 20, 100);
    const filter: Record<string, unknown> = {};
    if (query.status) filter.status = query.status;
    if (query.merchantId) {
      if (!Types.ObjectId.isValid(query.merchantId)) {
        return { data: [], total: 0, page, limit, totalPages: 0 };
      }
      filter.merchant = new Types.ObjectId(query.merchantId);
    }
    const [data, total] = await Promise.all([
      this.offerModel
        .find(filter)
        .sort({ updatedAt: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate({
          path: 'merchant',
          select: 'name nameAr slug status',
        })
        .populate({
          path: 'product',
          select: 'name nameAr slug type',
        })
        .lean()
        .exec(),
      this.offerModel.countDocuments(filter).exec(),
    ]);
    return {
      data: data as unknown as Record<string, unknown>[],
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async listReports(
    query: ListReportsQueryDto,
  ): Promise<PaginatedResult<Record<string, unknown>>> {
    const page = query.page ?? 1;
    const limit = Math.min(query.limit ?? 20, 100);
    const filter: Record<string, unknown> = {};
    if (query.status) filter.status = query.status;
    const [data, total] = await Promise.all([
      this.reportModel
        .find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate({ path: 'user', select: 'email fullName role' })
        .lean()
        .exec(),
      this.reportModel.countDocuments(filter).exec(),
    ]);
    return {
      data: data as unknown as Record<string, unknown>[],
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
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

  listAuditLogs(query: ListAuditLogsQueryDto) {
    return this.auditService.list(query);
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
