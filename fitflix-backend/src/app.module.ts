import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { LoggingMiddleware } from './common/middleware/logging.middleware.js';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { ConfigModule } from './config/config.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { HealthModule } from './modules/health/health.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { UsersModule } from './modules/users/users.module.js';
import { EmailModule } from './modules/email/email.module.js';
import { StudiosModule } from './modules/studios/studios.module.js';
import { ClassesModule } from './modules/classes/classes.module.js';
import { InstructorsModule } from './modules/instructors/instructors.module.js';
import { StudioManagementModule } from './modules/studio-management/studio-management.module.js';
import { LedgerModule } from './modules/ledger/ledger.module.js';
import { BookingsModule } from './modules/bookings/bookings.module.js';
import { JwtAuthGuard } from './modules/auth/guards/jwt-auth.guard.js';

@Module({
  imports: [
    ConfigModule,
    PrismaModule,

    // SECURITY: Rate limiting protects against brute-force and DoS attacks
    // Default: 60 requests per minute for authenticated routes
    // Auth endpoints have custom limits via @Throttle decorator
    ThrottlerModule.forRoot([
      {
        name: 'default',
        ttl: 60000, // 1 minute
        limit: 60,
      },
    ]),

    // Core modules
    EmailModule,
    AuthModule,
    UsersModule,
    HealthModule,

    // Catalog & Discovery
    StudiosModule,
    ClassesModule,
    InstructorsModule,
    StudioManagementModule,

    // Credits & Booking
    LedgerModule,
    BookingsModule,
  ],
  controllers: [],
  providers: [
    // SECURITY: Global JWT auth guard - all routes require authentication by default
    // Use @Public() decorator to opt-out for public routes (e.g., login, register)
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    // SECURITY: Global throttler guard prevents brute-force attacks
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggingMiddleware).forRoutes('*');
  }
}
