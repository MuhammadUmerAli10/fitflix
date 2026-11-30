import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  ParseUUIDPipe,
  NotFoundException,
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
import { PrismaService } from '../../prisma/prisma.service.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { AuthenticatedUser } from '../auth/strategies/jwt.strategy.js';
import { CreateBookingDto, BookingQueryDto } from './dto/index.js';

/**
 * BookingsController - Consumer Booking Endpoints
 */
@ApiTags('Bookings')
@ApiBearerAuth('JWT-auth')
@Controller('bookings')
export class BookingsController {
  constructor(
    private readonly bookingsService: BookingsService,
    private readonly prisma: PrismaService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create booking' })
  @ApiBody({ type: CreateBookingDto })
  @ApiResponse({ status: 201, description: 'Booking created successfully' })
  @ApiResponse({ status: 422, description: 'Validation error' })
  async createBooking(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateBookingDto,
  ) {
    const consumerId = await this.getConsumerId(user.id);
    return this.bookingsService.createBooking(consumerId, dto);
  }

  @Get(':bookingId')
  @ApiOperation({ summary: 'Get booking details' })
  @ApiParam({ name: 'bookingId', type: 'string' })
  @ApiResponse({ status: 200, description: 'Booking details retrieved' })
  async getBooking(
    @CurrentUser() user: AuthenticatedUser,
    @Param('bookingId', ParseUUIDPipe) bookingId: string,
  ) {
    const consumerId = await this.getConsumerId(user.id);
    return this.bookingsService.getBooking(consumerId, bookingId);
  }

  @Delete(':bookingId')
  @ApiOperation({ summary: 'Cancel booking' })
  @ApiParam({ name: 'bookingId', type: 'string' })
  @ApiResponse({ status: 200, description: 'Booking cancelled, credits refunded' })
  async cancelBooking(
    @CurrentUser() user: AuthenticatedUser,
    @Param('bookingId', ParseUUIDPipe) bookingId: string,
    @Body('reason') reason?: string,
  ) {
    const consumerId = await this.getConsumerId(user.id);
    return this.bookingsService.cancelBooking(consumerId, bookingId, reason);
  }

  @Post(':bookingId/check-in')
  @ApiOperation({ summary: 'Self check-in' })
  @ApiParam({ name: 'bookingId', type: 'string' })
  @ApiResponse({ status: 200, description: 'Check-in successful' })
  async checkIn(
    @CurrentUser() user: AuthenticatedUser,
    @Param('bookingId', ParseUUIDPipe) bookingId: string,
  ) {
    const consumerId = await this.getConsumerId(user.id);
    return this.bookingsService.checkIn(consumerId, bookingId);
  }

  private async getConsumerId(userId: string): Promise<string> {
    const profile = await this.prisma.consumerProfile.findUnique({
      where: { userId },
      select: { id: true },
    });
    if (!profile) {
      throw new NotFoundException({ code: 'CONSUMER_NOT_FOUND', message: 'Consumer profile not found' });
    }
    return profile.id;
  }
}

/**
 * MyBookingsController - User's Booking History
 */
@ApiTags('Bookings')
@ApiBearerAuth('JWT-auth')
@Controller('me/bookings')
export class MyBookingsController {
  constructor(
    private readonly bookingsService: BookingsService,
    private readonly prisma: PrismaService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get my bookings' })
  @ApiResponse({ status: 200, description: 'Bookings retrieved' })
  async getMyBookings(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: BookingQueryDto,
  ) {
    const consumerId = await this.getConsumerId(user.id);
    return this.bookingsService.getMyBookings(consumerId, query);
  }

  private async getConsumerId(userId: string): Promise<string> {
    const profile = await this.prisma.consumerProfile.findUnique({
      where: { userId },
      select: { id: true },
    });
    if (!profile) {
      throw new NotFoundException({ code: 'CONSUMER_NOT_FOUND', message: 'Consumer profile not found' });
    }
    return profile.id;
  }
}
