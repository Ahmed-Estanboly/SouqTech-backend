import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { createHash, randomBytes } from 'crypto';
import * as bcrypt from 'bcrypt';
import { UsersService, PublicUser } from '../users/users.service.js';
import { UserStatus, UserRole } from '../common/enums.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { ForgotPasswordDto, ResetPasswordDto } from './dto/password-reset.dto.js';

@Injectable()
export class AuthService {
  private static readonly DUMMY_HASH = bcrypt.hashSync(
    'timing-safe-dummy-password',
    10,
  );

  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(dto: RegisterDto): Promise<PublicUser> {
    return this.usersService.create({
      email: dto.email,
      password: dto.password,
      fullName: dto.fullName,
      phone: dto.phone,
      role: UserRole.Customer,
    });
  }

  async login(dto: LoginDto): Promise<{
    accessToken: string;
    user: PublicUser;
  }> {
    const user = await this.usersService.findByEmail(dto.email);
    const passwordMatches = await bcrypt.compare(
      dto.password,
      user?.passwordHash ?? AuthService.DUMMY_HASH,
    );
    if (!user || !passwordMatches) {
      throw new UnauthorizedException('Invalid credentials');
    }
    if (user.status === UserStatus.Suspended) {
      throw new ForbiddenException('Account suspended');
    }
    const accessToken = await this.jwtService.signAsync({
      sub: user._id.toString(),
      role: user.role,
    });
    return { accessToken, user: this.usersService.toPublic(user) };
  }

  async forgotPassword(dto: ForgotPasswordDto): Promise<{
    message: string;
    devToken?: string;
  }> {
    const message =
      'If an account exists for this email, a password reset token has been generated.';
    const user = await this.usersService.findByEmail(dto.email);
    if (!user || user.status === UserStatus.Suspended) {
      return { message };
    }
    const token = randomBytes(32).toString('hex');
    const tokenHash = createHash('sha256').update(token).digest('hex');
    const expires = new Date(Date.now() + 60 * 60 * 1000);
    await this.usersService.setPasswordReset(user._id.toString(), tokenHash, expires);
    const isProduction =
      this.configService.get<string>('NODE_ENV') === 'production';
    return { message, ...(isProduction ? {} : { devToken: token }) };
  }

  async resetPassword(dto: ResetPasswordDto): Promise<{ message: string }> {
    const tokenHash = createHash('sha256').update(dto.token).digest('hex');
    const user = await this.usersService.findByResetToken(tokenHash);
    if (!user) {
      throw new BadRequestException('Invalid or expired reset token');
    }
    const passwordHash = await bcrypt.hash(dto.password, 10);
    await this.usersService.updatePassword(user._id.toString(), passwordHash);
    return { message: 'Password updated successfully' };
  }

  async me(userId: string): Promise<PublicUser> {
    const user = await this.usersService.findById(userId);
    if (user.status === UserStatus.Suspended) {
      throw new ForbiddenException('Account suspended');
    }
    return user;
  }
}
