import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';

/**
 * Prisma transaction client type for use in transactional operations
 */
type PrismaTransactionClient = Parameters<
  Parameters<PrismaService['$transaction']>[0]
>[0];

/**
 * LedgerService - Credit Operations
 *
 * Manages consumer credit balances, credit pack purchases, and admin grants.
 */
@Injectable()
export class LedgerService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Get consumer ID from user ID
   */
  async getConsumerIdFromUserId(userId: string): Promise<string> {
    const profile = await this.prisma.consumerProfile.findUnique({
      where: { userId },
      select: { id: true },
    });
    if (!profile) {
      throw new NotFoundException('Consumer profile not found');
    }
    return profile.id;
  }

  /**
   * Get current credit balance
   */
  async getBalance(consumerId: string): Promise<{ credits: number }> {
    const profile = await this.prisma.consumerProfile.findUnique({
      where: { id: consumerId },
      select: { credits: true },
    });
    if (!profile) {
      throw new NotFoundException('Consumer profile not found');
    }
    return { credits: profile.credits };
  }

  /**
   * Debit credits from consumer balance
   * Returns true if successful, false if insufficient credits
   *
   * SECURITY: Uses atomic database operations to prevent race conditions
   */
  async debitCredits(
    consumerId: string,
    amount: number,
    tx?: PrismaTransactionClient,
  ): Promise<boolean> {
    const client = tx || this.prisma;

    // Balance check and decrement in one conditional UPDATE so concurrent
    // bookings on different slots cannot both pass a stale read.
    const { count } = await (client as any).consumerProfile.updateMany({
      where: { id: consumerId, credits: { gte: amount } },
      data: { credits: { decrement: amount } },
    });

    return count === 1;
  }

  /**
   * Credit (add) credits to consumer balance
   */
  async creditCredits(
    consumerId: string,
    amount: number,
    tx?: PrismaTransactionClient,
  ): Promise<void> {
    const client = tx || this.prisma;

    await (client as any).consumerProfile.update({
      where: { id: consumerId },
      data: { credits: { increment: amount } },
    });
  }

  // =============================================
  // Credit Pack Definitions
  // =============================================

  private readonly CREDIT_PACKS = [
    { id: 'starter', name: 'Starter Pack', credits: 5, priceEur: 999, priceLabel: '€9.99' },
    { id: 'popular', name: 'Popular Pack', credits: 10, priceEur: 1799, priceLabel: '€17.99', badge: 'Best Value' },
    { id: 'premium', name: 'Premium Pack', credits: 20, priceEur: 2999, priceLabel: '€29.99' },
  ];

  getCreditPacks() {
    return this.CREDIT_PACKS;
  }

  /**
   * Create a pending credit purchase
   */
  async buyCredits(consumerId: string, packId: string) {
    const pack = this.CREDIT_PACKS.find((p) => p.id === packId);
    if (!pack) {
      throw new BadRequestException(`Unknown pack: ${packId}`);
    }

    // Auto-approve: simulate payment processing, instantly credit account
    const [purchase] = await this.prisma.$transaction([
      this.prisma.creditPurchase.create({
        data: {
          consumerId,
          packName: pack.name,
          credits: pack.credits,
          priceEur: pack.priceEur,
          status: 'APPROVED',
          approvedAt: new Date(),
        },
      }),
      this.prisma.consumerProfile.update({
        where: { id: consumerId },
        data: { credits: { increment: pack.credits } },
      }),
    ]);

    return purchase;
  }

  /**
   * Get consumer's purchase history
   */
  async getPurchases(consumerId: string) {
    return this.prisma.creditPurchase.findMany({
      where: { consumerId },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Admin: Approve a pending purchase and credit the account
   */
  async approvePurchase(purchaseId: string) {
    const purchase = await this.prisma.creditPurchase.findUnique({
      where: { id: purchaseId },
    });
    if (!purchase) {
      throw new NotFoundException('Purchase not found');
    }
    if (purchase.status !== 'PENDING') {
      throw new BadRequestException(`Purchase is already ${purchase.status}`);
    }

    const [updated] = await this.prisma.$transaction([
      this.prisma.creditPurchase.update({
        where: { id: purchaseId },
        data: { status: 'APPROVED', approvedAt: new Date() },
      }),
      this.prisma.consumerProfile.update({
        where: { id: purchase.consumerId },
        data: { credits: { increment: purchase.credits } },
      }),
    ]);

    return updated;
  }

  /**
   * Admin: Reject a pending purchase
   */
  async rejectPurchase(purchaseId: string) {
    const purchase = await this.prisma.creditPurchase.findUnique({
      where: { id: purchaseId },
    });
    if (!purchase) {
      throw new NotFoundException('Purchase not found');
    }
    if (purchase.status !== 'PENDING') {
      throw new BadRequestException(`Purchase is already ${purchase.status}`);
    }

    return this.prisma.creditPurchase.update({
      where: { id: purchaseId },
      data: { status: 'REJECTED', rejectedAt: new Date() },
    });
  }

  /**
   * Admin: List all purchases with optional status filter
   */
  async listAllPurchases(status?: string) {
    const where = status ? { status: status as any } : {};
    return this.prisma.creditPurchase.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        consumer: {
          select: { id: true, firstName: true, lastName: true },
        },
      },
    });
  }

  /**
   * Admin: Grant credits to a user (by userId)
   */
  async grantCredits(userId: string, amount: number): Promise<{ credits: number }> {
    if (amount <= 0) {
      throw new BadRequestException('Amount must be positive');
    }

    const profile = await this.prisma.consumerProfile.findUnique({
      where: { userId },
    });
    if (!profile) {
      throw new NotFoundException('Consumer profile not found');
    }

    const updated = await this.prisma.consumerProfile.update({
      where: { id: profile.id },
      data: { credits: { increment: amount } },
      select: { credits: true },
    });

    return { credits: updated.credits };
  }
}
