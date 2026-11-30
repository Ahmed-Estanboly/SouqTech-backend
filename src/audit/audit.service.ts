import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { AuditLog, AuditLogDocument } from './schemas/audit-log.schema.js';
import { PaginatedResult } from '../common/dto/pagination.dto.js';
import { escapeRegExp } from '../common/utils.js';

export interface AuditEntry {
  actor?: string;
  action: string;
  entityId?: string;
  meta?: Record<string, unknown>;
}

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(
    @InjectModel(AuditLog.name)
    private auditLogModel: Model<AuditLogDocument>,
  ) {}

  log(entry: AuditEntry): void {
    const doc: Record<string, unknown> = {
      action: entry.action,
      meta: entry.meta,
    };
    if (entry.actor && Types.ObjectId.isValid(entry.actor)) {
      doc.actor = new Types.ObjectId(entry.actor);
    }
    if (entry.entityId && Types.ObjectId.isValid(entry.entityId)) {
      doc.entityId = new Types.ObjectId(entry.entityId);
    }
    this.auditLogModel
      .create(doc)
      .catch((error: unknown) =>
        this.logger.warn(`Failed to write audit log: ${String(error)}`),
      );
  }

  async list(query: {
    page?: number;
    limit?: number;
    entityType?: string;
    actorId?: string;
  } = {}): Promise<PaginatedResult<Record<string, unknown>>> {
    const page = query.page ?? 1;
    const limit = Math.min(query.limit ?? 50, 200);
    const filter: Record<string, unknown> = {};
    if (query.actorId) {
      filter.actor = new Types.ObjectId(query.actorId);
    }
    if (query.entityType) {
      // Actions are namespaced as "<entity>.<verb>" (e.g. offer.created).
      filter.action = new RegExp(
        `^${escapeRegExp(query.entityType.trim())}\\.`,
        'i',
      );
    }
    const [data, total] = await Promise.all([
      this.auditLogModel
        .find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('actor', 'email fullName role')
        .lean()
        .exec(),
      this.auditLogModel.countDocuments(filter).exec(),
    ]);
    return {
      data: data as unknown as Record<string, unknown>[],
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }
}
