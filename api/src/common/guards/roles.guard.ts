import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    // Supports JWT-populated req.user or fallback header for local/API testing
    const userRole =
      request.user?.role || (request.headers['x-user-role'] as string);

    if (!userRole || !requiredRoles.includes(userRole.toUpperCase())) {
      throw new ForbiddenException(
        `Access denied. Requires one of roles: ${requiredRoles.join(', ')}`,
      );
    }

    return true;
  }
}
