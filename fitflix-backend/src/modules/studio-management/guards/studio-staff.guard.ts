import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { AuthenticatedUser } from '../../auth/strategies/jwt.strategy.js';

export interface StudioContext {
  studioId: string;
  staffId: string;
  staffRole: 'OWNER' | 'ADMIN' | 'TRAINER';
  studio: {
    id: string;
    name: string;
    slug: string;
    status: string;
  };
}

export interface RequestWithStudio extends Request {
  user: AuthenticatedUser;
  studio: StudioContext;
}

@Injectable()
export class StudioStaffGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<RequestWithStudio>();
    const user = request.user;

    if (!user) {
      throw new UnauthorizedException('Authentication required');
    }

    // Check if user is STUDIO_STAFF role
    if (user.role !== 'STUDIO_STAFF') {
      throw new ForbiddenException({
        code: 'FORBIDDEN',
        message: 'Only studio staff can access this resource',
      });
    }

    // Find the user's active studio staff record
    const studioStaff = await this.prisma.studioStaff.findFirst({
      where: {
        userId: user.id,
        isActive: true,
      },
      include: {
        studio: {
          select: {
            id: true,
            name: true,
            slug: true,
            status: true,
          },
        },
      },
    });

    if (!studioStaff) {
      throw new ForbiddenException({
        code: 'FORBIDDEN',
        message: 'No active studio association found',
      });
    }

    // Check if studio is in a state that allows management
    if (studioStaff.studio.status === 'SUSPENDED') {
      throw new ForbiddenException({
        code: 'STUDIO_SUSPENDED',
        message: 'This studio has been suspended',
      });
    }

    if (studioStaff.studio.status === 'PENDING_APPROVAL') {
      throw new ForbiddenException({
        code: 'STUDIO_PENDING_APPROVAL',
        message: 'This studio is pending approval by FitFlix',
      });
    }

    // Attach studio context to request
    request.studio = {
      studioId: studioStaff.studioId,
      staffId: studioStaff.id,
      staffRole: studioStaff.role,
      studio: studioStaff.studio,
    };

    return true;
  }
}
