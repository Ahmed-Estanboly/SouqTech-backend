import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User, UserDocument } from './schemas/user.schema.js';
import { UserRole, UserStatus } from '../common/enums.js';
import { CreateUserDto } from './dto/create-user.dto.js';

export interface PublicUser {
  id: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  fullName?: string;
  phone?: string;
  createdAt?: Date;
}

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  async create(dto: CreateUserDto): Promise<PublicUser> {
    const exists = await this.userModel.exists({ email: dto.email });
    if (exists) {
      throw new ConflictException('Email already registered');
    }
    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.userModel.create({
      email: dto.email,
      passwordHash,
      role: dto.role ?? UserRole.Customer,
      status: dto.status ?? UserStatus.Active,
      fullName: dto.fullName,
      phone: dto.phone,
    });
    return this.toPublic(user);
  }

  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel
      .findOne({ email: email.toLowerCase().trim() })
      .select('+passwordHash')
      .exec();
  }

  async findByResetToken(tokenHash: string): Promise<UserDocument | null> {
    return this.userModel
      .findOne({
        passwordResetToken: tokenHash,
        passwordResetExpires: { $gt: new Date() },
      })
      .select('+passwordHash')
      .exec();
  }

  async setPasswordReset(
    userId: string,
    tokenHash: string,
    expires: Date,
  ): Promise<void> {
    await this.userModel.updateOne(
      { _id: new Types.ObjectId(userId) },
      { $set: { passwordResetToken: tokenHash, passwordResetExpires: expires } },
    );
  }

  async clearPasswordReset(userId: string): Promise<void> {
    await this.userModel.updateOne(
      { _id: new Types.ObjectId(userId) },
      { $unset: { passwordResetToken: '', passwordResetExpires: '' } },
    );
  }

  async updatePassword(userId: string, passwordHash: string): Promise<void> {
    await this.userModel.updateOne(
      { _id: new Types.ObjectId(userId) },
      {
        $set: { passwordHash },
        $unset: { passwordResetToken: '', passwordResetExpires: '' },
      },
    );
  }

  async grantMerchantRole(userId: string): Promise<void> {
    if (!Types.ObjectId.isValid(userId)) {
      return;
    }
    await this.userModel.updateOne(
      { _id: new Types.ObjectId(userId), role: { $ne: UserRole.Admin } },
      { $set: { role: UserRole.Merchant } },
    );
  }

  async findById(id: string): Promise<PublicUser> {
    const user = await this.userModel.findById(id).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return this.toPublic(user);
  }

  toPublic(user: UserDocument): PublicUser {
    return {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
      status: user.status,
      fullName: user.fullName,
      phone: user.phone,
      createdAt: (user as unknown as { createdAt?: Date }).createdAt,
    };
  }
}
