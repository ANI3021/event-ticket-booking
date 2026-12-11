import { createParamDecorator, SetMetadata, type ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import type { PublicUser } from './auth.types.js';

export type AuthenticatedRequest = Request & { user: PublicUser };

export const IS_PUBLIC = 'isPublic';
export const IS_ADMIN_ONLY = 'isAdminOnly';

/** Opens a route to visitors. Every other route needs a valid token. */
export const Public = () => SetMetadata(IS_PUBLIC, true);

export const AdminOnly = () => SetMetadata(IS_ADMIN_ONLY, true);

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext) => context.switchToHttp().getRequest<AuthenticatedRequest>().user,
);
