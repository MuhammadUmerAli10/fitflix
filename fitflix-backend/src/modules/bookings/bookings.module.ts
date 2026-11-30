import { Module } from '@nestjs/common';
import { BookingsController, MyBookingsController } from './bookings.controller.js';
import { StudioBookingsController } from './studio-bookings.controller.js';
import { BookingsService } from './bookings.service.js';
import { LedgerModule } from '../ledger/ledger.module.js';
import { PrismaModule } from '../../prisma/prisma.module.js';

@Module({
  imports: [PrismaModule, LedgerModule],
  controllers: [
    BookingsController,
    MyBookingsController,
    StudioBookingsController,
  ],
  providers: [BookingsService],
  exports: [BookingsService],
})
export class BookingsModule {}
