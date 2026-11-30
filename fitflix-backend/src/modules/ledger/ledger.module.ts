import { Module } from '@nestjs/common';
import { LedgerService } from './ledger.service.js';
import { LedgerController, AdminCreditsController } from './ledger.controller.js';

/**
 * LedgerModule - Credit System
 *
 * Provides credit operations and purchase management.
 * Exports LedgerService for use by BookingsModule.
 */
@Module({
  controllers: [LedgerController, AdminCreditsController],
  providers: [LedgerService],
  exports: [LedgerService],
})
export class LedgerModule {}
