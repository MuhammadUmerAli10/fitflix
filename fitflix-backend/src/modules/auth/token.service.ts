import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import { PrismaService } from '../../prisma/prisma.service.js';
import { AUTH_ERRORS } from './constants/index.js';

@Injectable()
export class TokenService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Hash a token using SHA-256 for secure storage
   */
  private hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  /**
   * Generate a random token
   */
  private generateToken(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  /**
   * Parse duration string (e.g., '7d', '15m', '1h') to milliseconds
   */
  private parseDuration(duration: string): number {
    const match = duration.match(/^(\d+)([smhd])$/);
    if (!match) {
      throw new InternalServerErrorException({
        code: AUTH_ERRORS.INVALID_DURATION_FORMAT,
        message: `Invalid duration format: ${duration}`,
      });
    }

    const value = parseInt(match[1], 10);
    const unit = match[2];

    const multipliers: Record<string, number> = {
      s: 1000,
      m: 60 * 1000,
      h: 60 * 60 * 1000,
      d: 24 * 60 * 60 * 1000,
    };

    return value * multipliers[unit];
  }

  // ============================================
  // REFRESH TOKEN METHODS
  // ============================================

  async createRefreshToken(userId: string, token: string): Promise<void> {
    const tokenHash = this.hashToken(token);
    const refreshExpiry = this.configService.get<string>(
      'jwt.refreshExpiry',
      '7d',
    );
    const expiresAt = new Date(Date.now() + this.parseDuration(refreshExpiry));

    await this.prisma.refreshToken.create({
      data: {
        userId,
        tokenHash,
        expiresAt,
      },
    });
  }

  async validateRefreshToken(token: string): Promise<string | null> {
    const tokenHash = this.hashToken(token);

    const refreshToken = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
    });

    if (!refreshToken) {
      return null;
    }

    // Check if expired
    if (refreshToken.expiresAt < new Date()) {
      // Delete expired token
      await this.prisma.refreshToken.delete({
        where: { id: refreshToken.id },
      });
      return null;
    }

    return refreshToken.userId;
  }

  async rotateRefreshToken(userId: string, oldToken: string): Promise<string> {
    const oldTokenHash = this.hashToken(oldToken);

    // Delete old token
    await this.prisma.refreshToken.deleteMany({
      where: { tokenHash: oldTokenHash },
    });

    // Create new token
    const newToken = this.generateToken();
    await this.createRefreshToken(userId, newToken);

    return newToken;
  }

  async revokeRefreshToken(token: string): Promise<void> {
    const tokenHash = this.hashToken(token);

    await this.prisma.refreshToken.deleteMany({
      where: { tokenHash },
    });
  }

  async revokeAllUserTokens(userId: string): Promise<void> {
    await this.prisma.refreshToken.deleteMany({
      where: { userId },
    });
  }

  // ============================================
  // EMAIL VERIFICATION TOKEN METHODS
  // ============================================

  async createEmailVerificationToken(userId: string): Promise<string> {
    // Delete any existing tokens for this user
    await this.prisma.emailVerificationToken.deleteMany({
      where: { userId },
    });

    const token = this.generateToken();
    const tokenHash = this.hashToken(token);
    // Email verification tokens expire in 24 hours
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    await this.prisma.emailVerificationToken.create({
      data: {
        userId,
        tokenHash,
        expiresAt,
      },
    });

    return token;
  }

  async validateEmailToken(token: string): Promise<{ userId: string } | null> {
    const tokenHash = this.hashToken(token);

    const verificationToken =
      await this.prisma.emailVerificationToken.findUnique({
        where: { tokenHash },
      });

    if (!verificationToken) {
      return null;
    }

    // Check if expired
    if (verificationToken.expiresAt < new Date()) {
      await this.prisma.emailVerificationToken.delete({
        where: { id: verificationToken.id },
      });
      return null;
    }

    return { userId: verificationToken.userId };
  }

  async deleteEmailToken(token: string): Promise<void> {
    const tokenHash = this.hashToken(token);

    await this.prisma.emailVerificationToken.deleteMany({
      where: { tokenHash },
    });
  }

  // ============================================
  // PASSWORD RESET TOKEN METHODS
  // ============================================

  async createPasswordResetToken(userId: string): Promise<string> {
    // Delete any existing tokens for this user
    await this.prisma.passwordResetToken.deleteMany({
      where: { userId },
    });

    const token = this.generateToken();
    const tokenHash = this.hashToken(token);
    // Password reset tokens expire in 1 hour
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

    await this.prisma.passwordResetToken.create({
      data: {
        userId,
        tokenHash,
        expiresAt,
      },
    });

    return token;
  }

  async validatePasswordResetToken(
    token: string,
  ): Promise<{ userId: string } | null> {
    const tokenHash = this.hashToken(token);

    const resetToken = await this.prisma.passwordResetToken.findUnique({
      where: { tokenHash },
    });

    if (!resetToken) {
      return null;
    }

    // Check if expired
    if (resetToken.expiresAt < new Date()) {
      await this.prisma.passwordResetToken.delete({
        where: { id: resetToken.id },
      });
      return null;
    }

    return { userId: resetToken.userId };
  }

  async deletePasswordResetToken(token: string): Promise<void> {
    const tokenHash = this.hashToken(token);

    await this.prisma.passwordResetToken.deleteMany({
      where: { tokenHash },
    });
  }

  // ============================================
  // CLEANUP METHODS
  // ============================================

  /**
   * Clean up expired tokens (can be run as a scheduled job)
   */
  async cleanupExpiredTokens(): Promise<void> {
    const now = new Date();

    await Promise.all([
      this.prisma.refreshToken.deleteMany({
        where: { expiresAt: { lt: now } },
      }),
      this.prisma.emailVerificationToken.deleteMany({
        where: { expiresAt: { lt: now } },
      }),
      this.prisma.passwordResetToken.deleteMany({
        where: { expiresAt: { lt: now } },
      }),
    ]);
  }
}
