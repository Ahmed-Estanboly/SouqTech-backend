import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { UserRole } from '../enums.js';

export interface AuthUser {
  userId: string;
  role: UserRole;
}

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthUser => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);
