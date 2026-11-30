import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  ParseUUIDPipe,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { BookingsService } from './bookings.service.js';
import { StudioStaffGuard } from '../studio-management/guards/studio-staff.guard.js';
import { CurrentStudio } from '../studio-management/decorators/current-studio.decorator.js';
import type { StudioContext } from '../studio-management/guards/studio-staff.guard.js';
import { StudioBookingQueryDto, RejectBookingDto } from './dto/index.js';

/**
 * StudioBookingsController - Studio Staff Booking Management
 *
 * Handles:
 * - GET /api/v1/studio/bookings - List studio's bookings
 * - POST /api/v1/studio/bookings/:id/approve - Approve pending booking
 * - POST /api/v1/studio/bookings/:id/reject - Reject pending booking
 * - POST /api/v1/studio/bookings/:id/check-in - Staff check-in
 * - POST /api/v1/studio/bookings/:id/no-show - Mark as no-show
 */
@ApiTags('Studio Management')
@ApiBearerAuth('JWT-auth')
@Controller('studio/bookings')
@UseGuards(StudioStaffGuard)
export class StudioBookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  /**
   * Get studio's bookings
   * GET /api/v1/studio/bookings
   */
  @Get()
  @ApiOperation({
    summary: 'List studio bookings',
    description: 'Get all bookings for the studio with optional filters',
  })
  @ApiResponse({ status: 200, description: 'Bookings retrieved' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Not a studio staff member' })
  async getStudioBookings(
    @CurrentStudio() studio: StudioContext,
    @Query() query: StudioBookingQueryDto,
  ) {
    return this.bookingsService.getStudioBookings(studio, query);
  }

  /**
   * Get single booking detail
   * GET /api/v1/studio/bookings/:bookingId
   * Phase 8: Studio App APIs
   */
  @Get(':bookingId')
  @ApiOperation({
    summary: 'Get booking detail',
    description: 'Get detailed booking information with consumer details',
  })
  @ApiParam({ name: 'bookingId', description: 'Booking ID', type: 'string' })
  @ApiResponse({ status: 200, description: 'Booking detail retrieved' })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  async getBookingDetail(
    @CurrentStudio() studio: StudioContext,
    @Param('bookingId', ParseUUIDPipe) bookingId: string,
  ) {
    return this.bookingsService.getBookingDetailForStudio(studio, bookingId);
  }

  /**
   * Approve a pending booking
   * POST /api/v1/studio/bookings/:bookingId/approve
   */
  @Post(':bookingId/approve')
  @ApiOperation({
    summary: 'Approve booking',
    description: 'Approve a pending booking',
  })
  @ApiParam({ name: 'bookingId', description: 'Booking ID', type: 'string' })
  @ApiResponse({ status: 200, description: 'Booking approved' })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  @ApiResponse({ status: 422, description: 'Booking not in pending status' })
  async approveBooking(
    @CurrentStudio() studio: StudioContext,
    @Param('bookingId', ParseUUIDPipe) bookingId: string,
  ) {
    return this.bookingsService.approveBooking(studio, bookingId);
  }

  /**
   * Reject a pending booking (with full refund)
   * POST /api/v1/studio/bookings/:bookingId/reject
   */
  @Post(':bookingId/reject')
  @ApiOperation({
    summary: 'Reject booking',
    description: 'Reject a pending booking with full refund',
  })
  @ApiParam({ name: 'bookingId', description: 'Booking ID', type: 'string' })
  @ApiBody({ type: RejectBookingDto })
  @ApiResponse({ status: 200, description: 'Booking rejected, credits refunded' })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  @ApiResponse({ status: 422, description: 'Booking not in pending status' })
  async rejectBooking(
    @CurrentStudio() studio: StudioContext,
    @Param('bookingId', ParseUUIDPipe) bookingId: string,
    @Body() dto: RejectBookingDto,
  ) {
    return this.bookingsService.rejectBooking(studio, bookingId, dto.reason);
  }

  /**
   * Staff check-in
   * POST /api/v1/studio/bookings/:bookingId/check-in
   */
  @Post(':bookingId/check-in')
  @ApiOperation({
    summary: 'Staff check-in',
    description: 'Check in a consumer for their booking',
  })
  @ApiParam({ name: 'bookingId', description: 'Booking ID', type: 'string' })
  @ApiResponse({ status: 200, description: 'Check-in successful' })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  @ApiResponse({ status: 422, description: 'Cannot check in (wrong time or status)' })
  async staffCheckIn(
    @CurrentStudio() studio: StudioContext,
    @Param('bookingId', ParseUUIDPipe) bookingId: string,
  ) {
    return this.bookingsService.staffCheckIn(studio, bookingId);
  }

  /**
   * Mark as no-show (with optional penalty)
   * POST /api/v1/studio/bookings/:bookingId/no-show
   */
  @Post(':bookingId/no-show')
  @ApiOperation({
    summary: 'Mark no-show',
    description: 'Mark a booking as no-show (may apply penalty)',
  })
  @ApiParam({ name: 'bookingId', description: 'Booking ID', type: 'string' })
  @ApiResponse({ status: 200, description: 'Marked as no-show' })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  @ApiResponse({ status: 422, description: 'Cannot mark as no-show' })
  async markNoShow(
    @CurrentStudio() studio: StudioContext,
    @Param('bookingId', ParseUUIDPipe) bookingId: string,
  ) {
    return this.bookingsService.markNoShow(studio, bookingId);
  }

  /**
   * Cancel a booking (studio staff)
   * DELETE /api/v1/studio/bookings/:bookingId
   */
  @Delete(':bookingId')
  @ApiOperation({
    summary: 'Cancel booking (studio)',
    description: 'Cancel a booking as studio staff (with refund)',
  })
  @ApiParam({ name: 'bookingId', description: 'Booking ID', type: 'string' })
  @ApiResponse({ status: 200, description: 'Booking cancelled' })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  @ApiResponse({ status: 422, description: 'Cannot cancel (already completed)' })
  async cancelBooking(
    @CurrentStudio() studio: StudioContext,
    @Param('bookingId', ParseUUIDPipe) bookingId: string,
    @Body('reason') reason?: string,
  ) {
    return this.bookingsService.cancelBookingByStudio(studio, bookingId, reason);
  }
}
