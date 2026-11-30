import {
  Controller,
  Post,
  Get,
  Body,
  HttpCode,
  HttpStatus,
  Request,
  Res,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiBearerAuth,
  ApiHeader,
} from '@nestjs/swagger';
import type {
  Request as ExpressRequest,
  Response as ExpressResponse,
  CookieOptions,
} from 'express';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service.js';
import {
  RegisterDto,
  LoginDto,
  VerifyEmailDto,
  ForgotPasswordDto,
  ResetPasswordDto,
} from './dto/index.js';
import { Public } from './decorators/index.js';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  private static readonly ALLOWED_APP_CONTEXTS = [
    'auth',
    'customer',
    'studio',
    'admin',
  ];
  private readonly isProduction: boolean;

  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {
    this.isProduction =
      this.configService.get<string>('app.nodeEnv') === 'production';
  }

  private getCookieName(req: ExpressRequest): string {
    const appContext = req.headers['x-app-context'];
    if (
      typeof appContext === 'string' &&
      AuthController.ALLOWED_APP_CONTEXTS.includes(appContext)
    ) {
      return `${appContext}_refreshToken`;
    }
    return 'refreshToken';
  }

  private getRefreshCookieOptions(): CookieOptions {
    const cookieDomain = this.configService.get<string>('app.cookieDomain');
    const options: CookieOptions = {
      httpOnly: true,
      secure: this.isProduction,
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    };

    if (cookieDomain) {
      options.domain = cookieDomain;
    }

    return options;
  }

  /**
   * POST /api/v1/auth/register
   * Register a new consumer user
   * Rate limit: 3 per minute per IP
   */
  @Public()
  @Post('register')
  @Throttle({ default: { limit: 3, ttl: 60000 } })
  @ApiOperation({
    summary: 'Register new user',
    description: 'Create a new consumer account with email and password',
  })
  @ApiBody({ type: RegisterDto })
  @ApiResponse({
    status: 201,
    description:
      'User registered successfully. RefreshToken is set as httpOnly cookie.',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            user: { type: 'object' },
            accessToken: { type: 'string' },
          },
        },
      },
    },
  })
  @ApiHeader({
    name: 'X-App-Context',
    required: false,
    description: 'App context for session isolation (auth, customer, studio)',
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 409, description: 'Email already registered' })
  @ApiResponse({ status: 429, description: 'Too many requests' })
  async register(
    @Body() dto: RegisterDto,
    @Req() req: ExpressRequest,
    @Res({ passthrough: true }) res: ExpressResponse,
  ) {
    const result = await this.authService.register(dto);

    // Set refreshToken as httpOnly cookie (name is app-specific to isolate sessions per app)
    res.cookie(
      this.getCookieName(req),
      result.refreshToken,
      this.getRefreshCookieOptions(),
    );

    // Return only user and accessToken
    return {
      user: result.user,
      accessToken: result.accessToken,
    };
  }

  /**
   * POST /api/v1/auth/login
   * Login with email and password
   * Rate limit: 5 per minute per IP
   */
  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @ApiOperation({
    summary: 'User login',
    description: 'Authenticate with email and password to receive JWT tokens',
  })
  @ApiBody({ type: LoginDto })
  @ApiResponse({
    status: 200,
    description: 'Login successful. RefreshToken is set as httpOnly cookie.',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            user: { type: 'object' },
            accessToken: { type: 'string' },
          },
        },
      },
    },
  })
  @ApiHeader({
    name: 'X-App-Context',
    required: false,
    description: 'App context for session isolation (auth, customer, studio)',
  })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  @ApiResponse({
    status: 403,
    description: 'Email not verified or account suspended',
  })
  @ApiResponse({ status: 429, description: 'Too many requests' })
  async login(
    @Body() dto: LoginDto,
    @Req() req: ExpressRequest,
    @Res({ passthrough: true }) res: ExpressResponse,
  ) {
    const result = await this.authService.login(dto);

    // Set refreshToken as httpOnly cookie (name is app-specific to isolate sessions per app)
    res.cookie(
      this.getCookieName(req),
      result.refreshToken,
      this.getRefreshCookieOptions(),
    );

    // Return only user and accessToken (not refreshToken in response body)
    return {
      user: result.user,
      accessToken: result.accessToken,
    };
  }

  /**
   * GET /api/v1/auth/me
   * Get current user profile
   * Requires valid JWT token
   */
  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get current user',
    description: 'Get the authenticated user profile information',
  })
  @ApiResponse({
    status: 200,
    description: 'User profile retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            email: { type: 'string' },
            role: { type: 'string' },
            consumerProfile: { type: 'object', nullable: true },
            adminProfile: { type: 'object', nullable: true },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing token',
  })
  async getMe(@Request() req: any) {
    return req.user;
  }

  /**
   * POST /api/v1/auth/refresh
   * Refresh access token using refresh token from httpOnly cookie
   */
  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Refresh access token',
    description:
      'Get a new access token using the refresh token from httpOnly cookie',
  })
  @ApiResponse({
    status: 200,
    description: 'Token refreshed successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            accessToken: { type: 'string' },
          },
        },
      },
    },
  })
  @ApiHeader({
    name: 'X-App-Context',
    required: false,
    description: 'App context for session isolation (auth, customer, studio)',
  })
  @ApiResponse({ status: 401, description: 'Invalid or expired refresh token' })
  async refresh(
    @Req() req: ExpressRequest,
    @Res({ passthrough: true }) res: ExpressResponse,
  ) {
    const cookieName = this.getCookieName(req);
    // Fall back to auth_refreshToken (set during central-auth-app login) if the app-specific
    // cookie doesn't exist yet. On success, the rotated token is stored under the app-specific
    // name, migrating the session from the auth context to this app's context.
    const refreshToken =
      req.cookies?.[cookieName] ?? req.cookies?.['auth_refreshToken'];

    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token not found');
    }

    const result = await this.authService.refreshToken(refreshToken);

    // Always rotate into the app-specific cookie name
    if (result.refreshToken) {
      res.cookie(
        cookieName,
        result.refreshToken,
        this.getRefreshCookieOptions(),
      );
    }

    return { accessToken: result.accessToken };
  }

  /**
   * POST /api/v1/auth/logout
   * Invalidate refresh token and clear cookie
   */
  @Public()
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Logout user',
    description: 'Invalidate the refresh token and clear the httpOnly cookie',
  })
  @ApiHeader({
    name: 'X-App-Context',
    required: false,
    description: 'App context for session isolation (auth, customer, studio)',
  })
  @ApiResponse({ status: 200, description: 'Logged out successfully' })
  async logout(
    @Req() req: ExpressRequest,
    @Res({ passthrough: true }) res: ExpressResponse,
  ) {
    const cookieName = this.getCookieName(req);
    const refreshToken = req.cookies?.[cookieName];

    if (refreshToken) {
      await this.authService.logout(refreshToken);
    }

    // Clear the cookie (must match the options used when setting it, minus maxAge)
    const { maxAge, ...clearOptions } = this.getRefreshCookieOptions();
    res.clearCookie(cookieName, clearOptions);

    return { success: true };
  }

  /**
   * POST /api/v1/auth/verify-email
   * Verify email address using token
   */
  @Public()
  @Post('verify-email')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Verify email address',
    description: 'Verify email using the token sent to the user email',
  })
  @ApiBody({ type: VerifyEmailDto })
  @ApiResponse({ status: 200, description: 'Email verified successfully' })
  @ApiResponse({ status: 400, description: 'Invalid or expired token' })
  async verifyEmail(@Body() dto: VerifyEmailDto) {
    await this.authService.verifyEmail(dto.token);
    return { success: true };
  }

  /**
   * POST /api/v1/auth/forgot-password
   * Request password reset email
   * Rate limit: 3 per hour per IP (stricter)
   */
  @Public()
  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 3, ttl: 3600000 } })
  @ApiOperation({
    summary: 'Request password reset',
    description: 'Send a password reset email to the specified email address',
  })
  @ApiBody({ type: ForgotPasswordDto })
  @ApiResponse({
    status: 200,
    description: 'Password reset email sent (if email exists)',
  })
  @ApiResponse({ status: 429, description: 'Too many requests' })
  async forgotPassword(@Body() dto: ForgotPasswordDto) {
    await this.authService.forgotPassword(dto.email);
    // Always return success to prevent email enumeration
    return { success: true };
  }

  /**
   * POST /api/v1/auth/reset-password
   * Reset password using token
   */
  @Public()
  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Reset password',
    description: 'Reset password using the token from the reset email',
  })
  @ApiBody({ type: ResetPasswordDto })
  @ApiResponse({ status: 200, description: 'Password reset successfully' })
  @ApiResponse({ status: 400, description: 'Invalid or expired token' })
  async resetPassword(@Body() dto: ResetPasswordDto) {
    await this.authService.resetPassword(dto.token, dto.newPassword);
    return { success: true };
  }
}
