import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import * as crypto from 'crypto';
import { PrismaService } from '../../prisma/prisma.service.js';
import { TokenService } from './token.service.js';
import { EmailService } from '../email/email.service.js';
import {
  RegisterDto,
  LoginDto,
  AuthResponseDto,
  UserResponseDto,
  TokenResponseDto,
} from './dto/index.js';
import { UserRole, UserStatus } from '@prisma/client';
import { AUTH_ERRORS } from './constants/index.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly tokenService: TokenService,
    private readonly emailService: EmailService,
  ) {}

  /**
   * Hash password using Argon2id per Blueprint Section 8.1:
   * - Memory: 64MB (65536 KiB)
   * - Iterations: 3
   * - Parallelism: 4
   */
  private async hashPassword(password: string): Promise<string> {
    return argon2.hash(password, {
      type: argon2.argon2id,
      memoryCost: 65536, // 64MB
      timeCost: 3, // iterations
      parallelism: 4,
    });
  }

  private async verifyPassword(
    hash: string,
    password: string,
  ): Promise<boolean> {
    return argon2.verify(hash, password);
  }

  private generateTokenPayload(user: {
    id: string;
    email: string;
    role: UserRole;
  }): Record<string, unknown> {
    return {
      sub: user.id,
      email: user.email,
      role: user.role,
    };
  }

  private async generateTokens(user: {
    id: string;
    email: string;
    role: UserRole;
  }): Promise<{ accessToken: string; refreshToken: string }> {
    const payload = this.generateTokenPayload(user);

    // Uses default expiry from JwtModule configuration (15m)
    const accessToken = this.jwtService.sign(payload);

    // Generate a unique refresh token
    const refreshToken = crypto.randomBytes(32).toString('hex');

    // Store hashed refresh token in database
    await this.tokenService.createRefreshToken(user.id, refreshToken);

    return { accessToken, refreshToken };
  }

  private toUserResponse(user: {
    id: string;
    email: string;
    role: UserRole;
    status: UserStatus;
    emailVerified: boolean;
    createdAt: Date;
  }): UserResponseDto {
    return {
      id: user.id,
      email: user.email,
      role: user.role,
      status: user.status,
      emailVerified: user.emailVerified,
      createdAt: user.createdAt,
    };
  }

  async register(dto: RegisterDto): Promise<AuthResponseDto> {
    // Normalize email to lowercase
    const email = dto.email.toLowerCase().trim();

    // Check if user already exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictException({
        code: AUTH_ERRORS.EMAIL_ALREADY_EXISTS,
        message: 'User with this email already exists',
      });
    }

    // Hash password
    const passwordHash = await this.hashPassword(dto.password);

    // Create user and consumer profile in a transaction
    const user = await this.prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          email,
          passwordHash,
          role: UserRole.CONSUMER,
          status: UserStatus.ACTIVE,
          emailVerified: false,
        },
      });

      // Create consumer profile
      await tx.consumerProfile.create({
        data: {
          userId: newUser.id,
          firstName: dto.firstName.trim(),
          lastName: dto.lastName.trim(),
        },
      });

      return newUser;
    });

    // Generate tokens
    const tokens = await this.generateTokens(user);

    // Send welcome + verification emails (fire-and-forget, don't block response)
    const firstName = dto.firstName.trim();
    this.tokenService
      .createEmailVerificationToken(user.id)
      .then((emailToken) =>
        Promise.all([
          this.emailService.sendWelcomeEmail(user.email, firstName),
          this.emailService.sendVerificationEmailWithName(
            user.email,
            firstName,
            emailToken,
          ),
        ]),
      )
      .catch(() => {});

    return {
      user: this.toUserResponse(user),
      ...tokens,
    };
  }

  async login(dto: LoginDto): Promise<AuthResponseDto> {
    const email = dto.email.toLowerCase().trim();

    // Find user
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new UnauthorizedException({
        code: AUTH_ERRORS.INVALID_CREDENTIALS,
        message: 'Invalid email or password',
      });
    }

    // Check user status
    if (user.status === UserStatus.SUSPENDED) {
      throw new UnauthorizedException({
        code: AUTH_ERRORS.ACCOUNT_SUSPENDED,
        message: 'Account has been suspended',
      });
    }

    if (user.status === UserStatus.DELETED) {
      throw new UnauthorizedException({
        code: AUTH_ERRORS.INVALID_CREDENTIALS,
        message: 'Invalid email or password',
      });
    }

    // Verify password
    const isPasswordValid = await this.verifyPassword(
      user.passwordHash,
      dto.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException({
        code: AUTH_ERRORS.INVALID_CREDENTIALS,
        message: 'Invalid email or password',
      });
    }

    // Update last login
    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    // Generate tokens
    const tokens = await this.generateTokens(user);

    return {
      user: this.toUserResponse(user),
      ...tokens,
    };
  }

  async refreshToken(refreshToken: string): Promise<TokenResponseDto> {
    // Validate and get user from refresh token
    const userId = await this.tokenService.validateRefreshToken(refreshToken);

    if (!userId) {
      throw new UnauthorizedException({
        code: AUTH_ERRORS.INVALID_REFRESH_TOKEN,
        message: 'Invalid or expired refresh token',
      });
    }

    // Get user
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException({
        code: AUTH_ERRORS.USER_NOT_FOUND_OR_INACTIVE,
        message: 'User not found or inactive',
      });
    }

    // Reuse existing refresh token (no rotation) to avoid race conditions
    // where concurrent requests or interrupted responses cause the cookie
    // to hold a stale rotated token, permanently locking out the user.
    // Token is still invalidated on logout and password reset.

    // Generate new access token (uses default expiry from JwtModule)
    const payload = this.generateTokenPayload(user);
    const accessToken = this.jwtService.sign(payload);

    return { accessToken, refreshToken: undefined };
  }

  async logout(refreshToken: string): Promise<void> {
    await this.tokenService.revokeRefreshToken(refreshToken);
  }

  async verifyEmail(token: string): Promise<void> {
    // Find token
    const verificationRecord =
      await this.tokenService.validateEmailToken(token);

    if (!verificationRecord) {
      throw new BadRequestException({
        code: AUTH_ERRORS.INVALID_VERIFICATION_TOKEN,
        message: 'Invalid or expired verification token',
      });
    }

    // Update user
    await this.prisma.user.update({
      where: { id: verificationRecord.userId },
      data: {
        emailVerified: true,
        emailVerifiedAt: new Date(),
      },
    });

    // Delete used token
    await this.tokenService.deleteEmailToken(token);
  }

  async forgotPassword(email: string): Promise<void> {
    const normalizedEmail = email.toLowerCase().trim();

    const user = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    // Always return success to prevent email enumeration
    if (!user || user.status !== UserStatus.ACTIVE) {
      return;
    }

    // Generate password reset token
    const resetToken = await this.tokenService.createPasswordResetToken(
      user.id,
    );

    // Fetch first name for personalised email (fire-and-forget)
    this.prisma.consumerProfile
      .findUnique({ where: { userId: user.id }, select: { firstName: true } })
      .then((profile) => {
        if (profile) {
          return this.emailService.sendPasswordResetEmailWithName(
            user.email,
            profile.firstName,
            resetToken,
          );
        }
        return this.emailService.sendPasswordResetEmail(user.email, resetToken);
      })
      .catch(() => {});
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    // Validate token
    const resetRecord =
      await this.tokenService.validatePasswordResetToken(token);

    if (!resetRecord) {
      throw new BadRequestException({
        code: AUTH_ERRORS.INVALID_RESET_TOKEN,
        message: 'Invalid or expired reset token',
      });
    }

    // Hash new password
    const passwordHash = await this.hashPassword(newPassword);

    // Update password and invalidate all refresh tokens
    await this.prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: resetRecord.userId },
        data: { passwordHash },
      });

      // Invalidate all refresh tokens for this user (security measure)
      await this.tokenService.revokeAllUserTokens(resetRecord.userId);
    });

    // Delete used reset token
    await this.tokenService.deletePasswordResetToken(token);
  }

  async validateUser(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        consumerProfile: true,
        adminProfile: true,
      },
    });

    if (!user || user.status !== UserStatus.ACTIVE) {
      return null;
    }

    return user;
  }
}
