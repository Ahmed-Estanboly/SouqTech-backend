import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Types } from 'mongoose';
import { Request } from 'express';
import { UserStatus } from '../enums.js';
import { AuthUser } from '../decorators/current-user.decorator.js';
import { UsersService } from '../../users/users.service.js';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const token = this.extractToken(request);
    if (!token) {
      throw new UnauthorizedException('Missing bearer token');
    }
    let payload: { sub: string; role: string };
    try {
      payload = await this.jwtService.verifyAsync<{
        sub: string;
        role: string;
      }>(token);
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }

    if (!Types.ObjectId.isValid(payload.sub)) {
      throw new UnauthorizedException('Invalid or expired token');
    }

    let user;
    try {
      user = await this.usersService.findById(payload.sub);
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }
    if (user.status === UserStatus.Suspended) {
      throw new ForbiddenException('Account suspended');
    }

    (request as Request & { user: AuthUser }).user = {
      userId: payload.sub,
      role: user.role,
    };
    return true;
  }

  private extractToken(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
