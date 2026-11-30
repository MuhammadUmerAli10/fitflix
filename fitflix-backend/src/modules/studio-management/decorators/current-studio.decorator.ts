import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type {
  StudioContext,
  RequestWithStudio,
} from '../guards/studio-staff.guard.js';

/**
 * Decorator to extract studio context from request
 * Must be used with StudioStaffGuard
 */
export const CurrentStudio = createParamDecorator(
  (data: keyof StudioContext | undefined, ctx: ExecutionContext): unknown => {
    const request = ctx.switchToHttp().getRequest<RequestWithStudio>();
    const studio = request.studio;

    if (!studio) {
      throw new Error(
        'CurrentStudio decorator must be used with StudioStaffGuard',
      );
    }

    return data ? studio[data] : studio;
  },
);
