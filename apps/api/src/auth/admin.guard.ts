import { ForbiddenException, Injectable, type CanActivate, type ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IS_ADMIN_ONLY, type AuthenticatedRequest } from './access.decorators.js';

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const adminOnly = this.reflector.getAllAndOverride<boolean>(IS_ADMIN_ONLY, [context.getHandler(), context.getClass()]);
    const { user } = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (adminOnly && user?.role !== 'admin') throw new ForbiddenException('Only admins can do this');
    return true;
  }
}
