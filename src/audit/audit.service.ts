import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { AuditLog, AuditLogDocument } from './schemas/audit-log.schema.js';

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

  async list(limit = 50): Promise<Record<string, unknown>[]> {
    return this.auditLogModel
      .find()
      .sort({ createdAt: -1 })
      .limit(Math.min(limit, 200))
      .populate('actor', 'email fullName role')
      .lean()
      .exec() as unknown as Promise<Record<string, unknown>[]>;
  }
}
