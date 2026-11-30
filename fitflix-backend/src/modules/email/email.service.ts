import { Injectable, Logger } from '@nestjs/common';

/**
 * EmailService - Transactional Email Delivery
 *
 * Logs emails to console in development mode.
 * Configure a real email provider (Resend, SendGrid) for production.
 */
@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  async sendWelcomeEmail(email: string, firstName: string): Promise<void> {
    this.logger.log(`[EMAIL] Welcome email to ${email} (${firstName})`);
  }

  async sendVerificationEmail(email: string, token: string): Promise<void> {
    this.logger.log(`[EMAIL] Verification email to ${email}, token: ${token}`);
  }

  async sendVerificationEmailWithName(email: string, firstName: string, token: string): Promise<void> {
    this.logger.log(`[EMAIL] Verification email to ${email} (${firstName}), token: ${token}`);
  }

  async sendPasswordResetEmail(email: string, token: string): Promise<void> {
    this.logger.log(`[EMAIL] Password reset to ${email}, token: ${token}`);
  }

  async sendPasswordResetEmailWithName(email: string, firstName: string, token: string): Promise<void> {
    this.logger.log(`[EMAIL] Password reset to ${email} (${firstName}), token: ${token}`);
  }

  async sendBookingConfirmation(data: {
    email: string;
    firstName: string;
    className: string;
    studioName: string;
    startTime: Date;
    locationAddress: string;
    creditsCost: number;
  }): Promise<void> {
    this.logger.log(`[EMAIL] Booking confirmation to ${data.email}: ${data.className}`);
  }

  async sendBookingCancelledUser(data: {
    email: string;
    firstName: string;
    className: string;
    refundCredits: number;
  }): Promise<void> {
    this.logger.log(`[EMAIL] Booking cancelled to ${data.email}: ${data.className}, refund: ${data.refundCredits}`);
  }

  async sendBookingCancelledStudio(data: {
    email: string;
    firstName: string;
    className: string;
    studioName: string;
    startTime: Date;
    refundCredits: number;
    reason?: string;
  }): Promise<void> {
    this.logger.log(`[EMAIL] Studio cancellation to ${data.email}: ${data.className}`);
  }

  async sendStudioMessage(
    email: string,
    _firstName: string,
    studioName: string,
    _className: string,
    _classDateTime: Date,
    _message: string,
  ): Promise<void> {
    this.logger.log(`[EMAIL] Studio message to ${email} from ${studioName}`);
  }
}
