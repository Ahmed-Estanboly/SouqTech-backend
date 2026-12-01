import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { MerchantsService } from '../merchants/merchants.service.js';
import { UsersService } from '../users/users.service.js';
import { AuditService } from '../audit/audit.service.js';
import {
  MerchantStatus,
  ProductType,
  UserRole,
  UserStatus,
} from '../common/enums.js';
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
import { UpdateUserDto } from './dto/update-user.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';
import { UpdateOfferStatusDto } from './dto/update-offer-status.dto.js';
import { UpdateReportStatusDto } from './dto/update-report-status.dto.js';
import {
  Category,
  CategoryDocument,
} from '../categories/schemas/category.schema.js';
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
    @InjectModel(Category.name) private categoryModel: Model<CategoryDocument>,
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

  async updateUser(
    id: string,
    dto: UpdateUserDto,
    admin: AuthUser,
  ): Promise<Record<string, unknown>> {
    if (
      dto.role === undefined &&
      dto.status === undefined &&
      dto.fullName === undefined
    ) {
      throw new BadRequestException('Provide at least one field to update');
    }
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('User not found');
    }
    if (dto.role !== undefined && id === admin.userId) {
      throw new BadRequestException('You cannot modify your own role');
    }
    const target = await this.userModel.findById(id).exec();
    if (!target) {
      throw new NotFoundException('User not found');
    }

    const losesAdmin =
      target.role === UserRole.Admin &&
      ((dto.role !== undefined && dto.role !== UserRole.Admin) ||
        dto.status === UserStatus.Suspended);
    if (losesAdmin) {
      const otherAdmins = await this.userModel.countDocuments({
        role: UserRole.Admin,
        status: UserStatus.Active,
        _id: { $ne: target._id },
      });
      if (otherAdmins === 0) {
        throw new BadRequestException(
          'Cannot demote or suspend the last remaining admin',
        );
      }
    }

    if (dto.role !== undefined) target.role = dto.role;
    if (dto.status !== undefined) target.status = dto.status;
    if (dto.fullName !== undefined) target.fullName = dto.fullName;
    await target.save();

    this.auditService.log({
      actor: admin.userId,
      action: 'user.updated',
      entityId: id,
      meta: { role: dto.role, status: dto.status, fullName: dto.fullName },
    });

    const fresh = await this.userModel
      .findById(id)
      .select('-passwordHash -passwordResetToken -passwordResetExpires')
      .lean()
      .exec();
    return fresh as unknown as Record<string, unknown>;
  }

  async updateProduct(
    id: string,
    dto: UpdateProductDto,
    admin: AuthUser,
  ): Promise<Record<string, unknown>> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Product not found');
    }
    if (dto.isActive === undefined) {
      throw new BadRequestException('Provide isActive');
    }
    const product = await this.productModel
      .findByIdAndUpdate(
        id,
        { $set: { isActive: dto.isActive } },
        { new: true },
      )
      .lean()
      .exec();
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    this.auditService.log({
      actor: admin.userId,
      action: 'product.updated',
      entityId: id,
      meta: { isActive: dto.isActive },
    });
    return product as unknown as Record<string, unknown>;
  }

  async createCategory(
    dto: CreateCategoryDto,
    admin: AuthUser,
  ): Promise<Record<string, unknown>> {
    const doc = new this.categoryModel({
      name: dto.name,
      nameAr: dto.nameAr,
      slug: dto.slug.toLowerCase(),
      parent: dto.parentId ? new Types.ObjectId(dto.parentId) : undefined,
      productTypes: dto.productTypes,
    });
    try {
      await doc.save();
    } catch (error) {
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictException('A category with this slug already exists');
      }
      throw error;
    }
    this.auditService.log({
      actor: admin.userId,
      action: 'category.created',
      entityId: doc._id.toString(),
      meta: { slug: dto.slug },
    });
    return doc.toObject() as unknown as Record<string, unknown>;
  }

  async updateCategory(
    id: string,
    dto: UpdateCategoryDto,
    admin: AuthUser,
  ): Promise<Record<string, unknown>> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Category not found');
    }
    const $set: Record<string, unknown> = {};
    if (dto.name !== undefined) $set.name = dto.name;
    if (dto.nameAr !== undefined) $set.nameAr = dto.nameAr;
    if (dto.slug !== undefined) $set.slug = dto.slug.toLowerCase();
    if (dto.productTypes !== undefined) $set.productTypes = dto.productTypes;
    if (Object.keys($set).length === 0) {
      throw new BadRequestException('Provide at least one field to update');
    }
    let category;
    try {
      category = await this.categoryModel
        .findByIdAndUpdate(id, { $set }, { new: true })
        .lean()
        .exec();
    } catch (error) {
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictException('A category with this slug already exists');
      }
      throw error;
    }
    if (!category) {
      throw new NotFoundException('Category not found');
    }
    this.auditService.log({
      actor: admin.userId,
      action: 'category.updated',
      entityId: id,
      meta: { fields: Object.keys($set) },
    });
    return category as unknown as Record<string, unknown>;
  }

  async updateOfferStatus(
    id: string,
    dto: UpdateOfferStatusDto,
    admin: AuthUser,
  ): Promise<Record<string, unknown>> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Offer not found');
    }
    const offer = await this.offerModel
      .findByIdAndUpdate(id, { $set: { status: dto.status } }, { new: true })
      .lean()
      .exec();
    if (!offer) {
      throw new NotFoundException('Offer not found');
    }
    this.auditService.log({
      actor: admin.userId,
      action: 'offer.status_changed',
      entityId: id,
      meta: { status: dto.status },
    });
    return offer as unknown as Record<string, unknown>;
  }

  async updateReportStatus(
    id: string,
    dto: UpdateReportStatusDto,
    admin: AuthUser,
  ): Promise<Record<string, unknown>> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Report not found');
    }
    const report = await this.reportModel
      .findByIdAndUpdate(id, { $set: { status: dto.status } }, { new: true })
      .lean()
      .exec();
    if (!report) {
      throw new NotFoundException('Report not found');
    }
    this.auditService.log({
      actor: admin.userId,
      action: 'report.status_changed',
      entityId: id,
      meta: { status: dto.status },
    });
    return report as unknown as Record<string, unknown>;
  }
}
