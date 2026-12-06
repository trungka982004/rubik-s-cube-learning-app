import type { UserRole } from '@cubilingo/shared';
import { type ExecutionContext, createParamDecorator } from '@nestjs/common';

export interface RequestUser {
  id: string;
  email: string;
  username: string;
  role: UserRole;
}

export const CurrentUser = createParamDecorator(
  (
    data: keyof RequestUser | undefined,
    ctx: ExecutionContext
  ): RequestUser | string | undefined => {
    const request = ctx.switchToHttp().getRequest<{ user?: RequestUser }>();
    const user = request.user;
    if (!user) return undefined;
    return data ? user[data] : user;
  }
);
