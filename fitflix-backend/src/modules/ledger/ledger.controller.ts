import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { LedgerService } from './ledger.service.js';
import { CurrentUser } from '../auth/decorators/index.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import type { AuthenticatedUser } from '../auth/strategies/jwt.strategy.js';

/**
 * LedgerController - Credit Balance & Purchase Endpoints
 */
@ApiTags('Credits')
@ApiBearerAuth('JWT-auth')
@Controller('me')
export class LedgerController {
  constructor(private readonly ledgerService: LedgerService) {}

  /**
   * GET /api/v1/me/balance
   * Get current credit balance
   */
  @Get('balance')
  @ApiOperation({ summary: 'Get credit balance' })
  @ApiResponse({ status: 200, description: 'Balance retrieved successfully' })
  async getBalance(
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<{ credits: number }> {
    const consumerId = await this.ledgerService.getConsumerIdFromUserId(user.id);
    return this.ledgerService.getBalance(consumerId);
  }

  /**
   * GET /api/v1/me/credit-packs
   * Get available credit packs for purchase
   */
  @Get('credit-packs')
  @ApiOperation({ summary: 'Get available credit packs' })
  @ApiResponse({ status: 200, description: 'Credit packs retrieved' })
  getCreditPacks() {
    return this.ledgerService.getCreditPacks();
  }

  /**
   * POST /api/v1/me/buy-credits
   * Create a pending credit purchase
   */
  @Post('buy-credits')
  @ApiOperation({ summary: 'Buy credits (creates pending purchase)' })
  @ApiResponse({ status: 201, description: 'Purchase created' })
  async buyCredits(
    @CurrentUser() user: AuthenticatedUser,
    @Body() body: { packId: string },
  ) {
    const consumerId = await this.ledgerService.getConsumerIdFromUserId(user.id);
    return this.ledgerService.buyCredits(consumerId, body.packId);
  }

  /**
   * GET /api/v1/me/purchases
   * Get consumer's purchase history
   */
  @Get('purchases')
  @ApiOperation({ summary: 'Get purchase history' })
  @ApiResponse({ status: 200, description: 'Purchases retrieved' })
  async getPurchases(@CurrentUser() user: AuthenticatedUser) {
    const consumerId = await this.ledgerService.getConsumerIdFromUserId(user.id);
    return this.ledgerService.getPurchases(consumerId);
  }
}

/**
 * AdminCreditsController - Admin credit management endpoints
 */
@ApiTags('Credits')
@ApiBearerAuth('JWT-auth')
@Controller('admin')
export class AdminCreditsController {
  constructor(private readonly ledgerService: LedgerService) {}

  /**
   * POST /api/v1/admin/grant-credits
   * Grant credits to a user (admin only)
   */
  @Post('grant-credits')
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Grant credits to a user (admin only)' })
  @ApiResponse({ status: 200, description: 'Credits granted' })
  @ApiResponse({ status: 403, description: 'Forbidden - admin only' })
  async grantCredits(
    @Body() body: { userId: string; amount: number },
  ): Promise<{ credits: number }> {
    return this.ledgerService.grantCredits(body.userId, body.amount);
  }

  /**
   * GET /api/v1/admin/purchases
   * List all purchases (optional status filter)
   */
  @Get('purchases')
  @Roles('ADMIN')
  @ApiOperation({ summary: 'List all credit purchases (admin)' })
  @ApiResponse({ status: 200, description: 'Purchases retrieved' })
  async listPurchases(@Query('status') status?: string) {
    return this.ledgerService.listAllPurchases(status);
  }

  /**
   * POST /api/v1/admin/purchases/:id/approve
   * Approve a pending purchase and credit the account
   */
  @Post('purchases/:id/approve')
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Approve a credit purchase (admin)' })
  @ApiResponse({ status: 200, description: 'Purchase approved' })
  async approvePurchase(@Param('id') id: string) {
    return this.ledgerService.approvePurchase(id);
  }

  /**
   * POST /api/v1/admin/purchases/:id/reject
   * Reject a pending purchase
   */
  @Post('purchases/:id/reject')
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Reject a credit purchase (admin)' })
  @ApiResponse({ status: 200, description: 'Purchase rejected' })
  async rejectPurchase(@Param('id') id: string) {
    return this.ledgerService.rejectPurchase(id);
  }
}
