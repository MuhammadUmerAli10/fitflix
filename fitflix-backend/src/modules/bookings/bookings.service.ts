import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { LedgerService } from '../ledger/ledger.service.js';
import { BookingStatus, CheckInMethod, Prisma } from '@prisma/client';
import { paginate, type Paginated } from '../../common/dto/pagination.dto.js';
import type { StudioContext } from '../studio-management/guards/studio-staff.guard.js';
import type {
  CreateBookingDto,
  BookingQueryDto,
  StudioBookingQueryDto,
  BookingResponseDto,
  BookingDetailResponseDto,
  CancellationResponseDto,
  StudioBookingResponseDto,
} from './dto/index.js';
import { BOOKING_ERRORS } from './constants/index.js';

const ACTIVE_STATUSES: BookingStatus[] = [BookingStatus.CONFIRMED, BookingStatus.PENDING_APPROVAL];

// Shared Prisma include for booking queries
const BOOKING_INCLUDE = {
  classSlot: {
    include: {
      classType: {
        include: {
          studio: {
            select: { id: true, name: true, slug: true, logoUrl: true },
          },
        },
      },
      location: {
        select: { id: true, name: true, address: true, city: true },
      },
      instructor: {
        select: { id: true, name: true, photoUrl: true },
      },
    },
  },
} as const;

/**
 * BookingsService - Booking Engine
 *
 * SECURITY: Raw SQL uses Prisma tagged template literals which are
 * automatically parameterized, preventing SQL injection.
 */
@Injectable()
export class BookingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly ledgerService: LedgerService,
  ) {}

  // ============================================
  // CONSUMER BOOKING OPERATIONS
  // ============================================

  /**
   * Create a booking - 4-step flow
   *
   * 1. Lock class slot (FOR UPDATE)
   * 2. Validate: scheduled, has capacity, not already booked, class not started
   * 3. Debit credits
   * 4. Create booking, increment bookedCount
   */
  async createBooking(
    consumerId: string,
    dto: CreateBookingDto,
  ): Promise<BookingResponseDto> {
    const booking = await this.prisma.$transaction(async (tx) => {
      // Step 1: Lock class slot
      const slots = await tx.$queryRaw<Array<{
        id: string;
        classTypeId: string;
        locationId: string;
        instructorId: string | null;
        startTime: Date;
        endTime: Date;
        capacity: number | null;
        bookedCount: number;
        status: string;
      }>>`
        SELECT cs.id, cs."classTypeId", cs."locationId", cs."instructorId",
               cs."startTime", cs."endTime", cs.capacity, cs."bookedCount", cs.status
        FROM class_slots cs
        WHERE cs.id = ${dto.classSlotId}
        FOR UPDATE OF cs
      `;

      if (slots.length === 0) {
        throw new NotFoundException({ code: BOOKING_ERRORS.CLASS_NOT_FOUND, message: 'Class not found' });
      }

      const slot = slots[0];

      // Step 2: Validate
      if (slot.status !== 'SCHEDULED') {
        throw new BadRequestException({ code: BOOKING_ERRORS.CLASS_NOT_AVAILABLE, message: 'Class is not available' });
      }

      if (slot.capacity !== null && slot.bookedCount >= slot.capacity) {
        throw new BadRequestException({ code: BOOKING_ERRORS.CLASS_FULL, message: 'Class is full' });
      }

      if (new Date(slot.startTime) <= new Date()) {
        throw new BadRequestException({ code: BOOKING_ERRORS.CLASS_ALREADY_STARTED, message: 'Class has already started' });
      }

      // Check duplicate booking
      const existing = await tx.booking.findUnique({
        where: { consumerId_classSlotId: { consumerId, classSlotId: dto.classSlotId } },
      });
      if (existing) {
        throw new ConflictException({ code: BOOKING_ERRORS.ALREADY_BOOKED, message: 'Already booked for this class' });
      }

      // Get credit cost
      const classType = await tx.classType.findUnique({
        where: { id: slot.classTypeId },
        select: { creditCost: true, name: true },
      });
      if (!classType) {
        throw new NotFoundException({ code: BOOKING_ERRORS.CLASS_NOT_FOUND, message: 'Class type not found' });
      }

      // Step 3: Debit credits
      const debited = await this.ledgerService.debitCredits(consumerId, classType.creditCost, tx);
      if (!debited) {
        throw new BadRequestException({ code: BOOKING_ERRORS.INSUFFICIENT_CREDITS, message: 'Insufficient credits' });
      }

      // Step 4: Create booking and increment bookedCount
      const newBooking = await tx.booking.create({
        data: {
          consumerId,
          classSlotId: dto.classSlotId,
          status: BookingStatus.CONFIRMED,
          creditsCost: classType.creditCost,
        },
        include: BOOKING_INCLUDE,
      });

      await tx.classSlot.update({
        where: { id: dto.classSlotId },
        data: { bookedCount: { increment: 1 } },
      });

      return newBooking;
    }, { timeout: 15000 });

    return this.mapBookingResponse(booking);
  }

  /**
   * Get a single booking by ID (consumer-owned)
   */
  async getBooking(consumerId: string, bookingId: string): Promise<BookingDetailResponseDto> {
    const booking = await this.prisma.booking.findFirst({
      where: { id: bookingId, consumerId },
      include: BOOKING_INCLUDE,
    });

    if (!booking) {
      throw new NotFoundException({ code: BOOKING_ERRORS.BOOKING_NOT_FOUND, message: 'Booking not found' });
    }

    const canCancel =
      (booking.status === BookingStatus.CONFIRMED || booking.status === BookingStatus.PENDING_APPROVAL) &&
      new Date(booking.classSlot.startTime) > new Date();

    return { ...this.mapBookingResponse(booking), canCancel };
  }

  /**
   * Get user's bookings with filters
   */
  async getMyBookings(
    consumerId: string,
    query: BookingQueryDto,
  ): Promise<Paginated<BookingResponseDto>> {
    const where: Prisma.BookingWhereInput = { consumerId };

    if (query.status) {
      where.status = query.status;
    }

    if (query.timeframe === 'upcoming') {
      where.classSlot = { startTime: { gte: new Date() } };
    } else if (query.timeframe === 'past') {
      where.classSlot = { startTime: { lt: new Date() } };
    }

    if (query.dateFrom || query.dateTo) {
      where.classSlot = {
        ...((where.classSlot as any) || {}),
        startTime: {
          ...(query.dateFrom ? { gte: new Date(query.dateFrom) } : {}),
          ...(query.dateTo ? { lte: new Date(query.dateTo) } : {}),
        },
      };
    }

    const page = query.page || 1;
    const pageSize = query.pageSize || 20;

    const [items, total] = await Promise.all([
      this.prisma.booking.findMany({
        where,
        include: BOOKING_INCLUDE,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.booking.count({ where }),
    ]);

    return paginate(
      items.map((b) => this.mapBookingResponse(b)),
      total,
      page,
      pageSize,
    );
  }

  /**
   * Cancel a booking - full refund if class hasn't started
   */
  async cancelBooking(
    consumerId: string,
    bookingId: string,
    reason?: string,
  ): Promise<CancellationResponseDto> {
    const result = await this.prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findFirst({
        where: { id: bookingId, consumerId },
        include: BOOKING_INCLUDE,
      });

      if (!booking) {
        throw new NotFoundException({ code: BOOKING_ERRORS.BOOKING_NOT_FOUND, message: 'Booking not found' });
      }

      if (booking.status !== BookingStatus.CONFIRMED && booking.status !== BookingStatus.PENDING_APPROVAL) {
        throw new BadRequestException({ code: BOOKING_ERRORS.BOOKING_ALREADY_CANCELLED, message: 'Booking is not active' });
      }

      if (new Date(booking.classSlot.startTime) <= new Date()) {
        throw new BadRequestException({ code: BOOKING_ERRORS.CLASS_ALREADY_STARTED, message: 'Class has already started' });
      }

      return this.releaseBooking(tx, booking, ACTIVE_STATUSES, BookingStatus.CANCELLED_BY_USER, reason || null);
    }, { timeout: 15000 });

    return {
      booking: this.mapBookingResponse(result),
      refund: { amount: result.creditsCost },
    };
  }

  /**
   * Self check-in
   */
  async checkIn(consumerId: string, bookingId: string): Promise<BookingResponseDto> {
    const booking = await this.prisma.booking.findFirst({
      where: { id: bookingId, consumerId },
      include: BOOKING_INCLUDE,
    });

    if (!booking) {
      throw new NotFoundException({ code: BOOKING_ERRORS.BOOKING_NOT_FOUND, message: 'Booking not found' });
    }

    if (booking.checkedInAt) {
      throw new BadRequestException({ code: BOOKING_ERRORS.BOOKING_ALREADY_CHECKED_IN, message: 'Already checked in' });
    }

    if (booking.status !== BookingStatus.CONFIRMED) {
      throw new BadRequestException({ code: BOOKING_ERRORS.BOOKING_NOT_CONFIRMED, message: 'Booking not confirmed' });
    }

    const updated = await this.prisma.booking.update({
      where: { id: bookingId },
      data: { checkedInAt: new Date(), checkInMethod: CheckInMethod.QR_CODE },
      include: BOOKING_INCLUDE,
    });

    return this.mapBookingResponse(updated);
  }

  // ============================================
  // STUDIO BOOKING OPERATIONS
  // ============================================

  /**
   * Get bookings for a studio
   */
  async getStudioBookings(
    studio: StudioContext,
    query: StudioBookingQueryDto,
  ): Promise<Paginated<StudioBookingResponseDto>> {
    const where: Prisma.BookingWhereInput = {
      classSlot: {
        classType: { studioId: studio.studioId },
      },
    };

    if (query.status) {
      where.status = query.status;
    }

    if (query.classSlotId) {
      where.classSlotId = query.classSlotId;
    }

    if (query.date) {
      const date = new Date(query.date);
      const nextDay = new Date(date);
      nextDay.setDate(nextDay.getDate() + 1);
      where.classSlot = {
        ...((where.classSlot as any) || {}),
        startTime: { gte: date, lt: nextDay },
      };
    } else if (query.dateFrom || query.dateTo) {
      where.classSlot = {
        ...((where.classSlot as any) || {}),
        startTime: {
          ...(query.dateFrom ? { gte: new Date(query.dateFrom) } : {}),
          ...(query.dateTo ? { lte: new Date(query.dateTo) } : {}),
        },
      };
    }

    const page = query.page || 1;
    const pageSize = query.pageSize || 20;

    const [items, total] = await Promise.all([
      this.prisma.booking.findMany({
        where,
        include: {
          ...BOOKING_INCLUDE,
          consumer: {
            select: { id: true, firstName: true, lastName: true, profilePhotoUrl: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.booking.count({ where }),
    ]);

    return paginate(
      items.map((b) => this.mapStudioBookingResponse(b)),
      total,
      page,
      pageSize,
    );
  }

  /**
   * Get single booking detail for studio
   */
  async getBookingDetailForStudio(
    studio: StudioContext,
    bookingId: string,
  ): Promise<StudioBookingResponseDto> {
    const booking = await this.prisma.booking.findFirst({
      where: {
        id: bookingId,
        classSlot: { classType: { studioId: studio.studioId } },
      },
      include: {
        ...BOOKING_INCLUDE,
        consumer: {
          select: { id: true, firstName: true, lastName: true, profilePhotoUrl: true },
        },
      },
    });

    if (!booking) {
      throw new NotFoundException({ code: BOOKING_ERRORS.BOOKING_NOT_FOUND, message: 'Booking not found' });
    }

    return this.mapStudioBookingResponse(booking);
  }

  /**
   * Approve a pending booking
   */
  async approveBooking(studio: StudioContext, bookingId: string): Promise<BookingResponseDto> {
    const booking = await this.prisma.booking.findFirst({
      where: {
        id: bookingId,
        classSlot: { classType: { studioId: studio.studioId } },
      },
    });

    if (!booking) {
      throw new NotFoundException({ code: BOOKING_ERRORS.BOOKING_NOT_FOUND, message: 'Booking not found' });
    }

    if (booking.status !== BookingStatus.PENDING_APPROVAL) {
      throw new BadRequestException({ code: BOOKING_ERRORS.BOOKING_NOT_PENDING, message: 'Booking is not pending approval' });
    }

    const updated = await this.prisma.booking.update({
      where: { id: bookingId },
      data: { status: BookingStatus.CONFIRMED },
      include: BOOKING_INCLUDE,
    });

    return this.mapBookingResponse(updated);
  }

  /**
   * Reject a pending booking (full refund)
   */
  async rejectBooking(studio: StudioContext, bookingId: string, reason?: string): Promise<CancellationResponseDto> {
    const result = await this.prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findFirst({
        where: {
          id: bookingId,
          classSlot: { classType: { studioId: studio.studioId } },
        },
        include: BOOKING_INCLUDE,
      });

      if (!booking) {
        throw new NotFoundException({ code: BOOKING_ERRORS.BOOKING_NOT_FOUND, message: 'Booking not found' });
      }

      if (booking.status !== BookingStatus.PENDING_APPROVAL) {
        throw new BadRequestException({ code: BOOKING_ERRORS.BOOKING_NOT_PENDING, message: 'Booking is not pending' });
      }

      return this.releaseBooking(
        tx, booking, [BookingStatus.PENDING_APPROVAL], BookingStatus.CANCELLED_BY_STUDIO,
        reason || 'Rejected by studio', BOOKING_ERRORS.BOOKING_NOT_PENDING,
      );
    });

    return {
      booking: this.mapBookingResponse(result),
      refund: { amount: result.creditsCost },
    };
  }

  /**
   * Staff check-in
   */
  async staffCheckIn(studio: StudioContext, bookingId: string): Promise<BookingResponseDto> {
    const booking = await this.prisma.booking.findFirst({
      where: {
        id: bookingId,
        classSlot: { classType: { studioId: studio.studioId } },
      },
    });

    if (!booking) {
      throw new NotFoundException({ code: BOOKING_ERRORS.BOOKING_NOT_FOUND, message: 'Booking not found' });
    }

    if (booking.checkedInAt) {
      throw new BadRequestException({ code: BOOKING_ERRORS.BOOKING_ALREADY_CHECKED_IN, message: 'Already checked in' });
    }

    if (booking.status !== BookingStatus.CONFIRMED) {
      throw new BadRequestException({ code: BOOKING_ERRORS.BOOKING_NOT_CONFIRMED, message: 'Booking not confirmed' });
    }

    const updated = await this.prisma.booking.update({
      where: { id: bookingId },
      data: { checkedInAt: new Date(), checkInMethod: CheckInMethod.MANUAL },
      include: BOOKING_INCLUDE,
    });

    return this.mapBookingResponse(updated);
  }

  /**
   * Mark as no-show
   */
  async markNoShow(studio: StudioContext, bookingId: string): Promise<BookingResponseDto> {
    const booking = await this.prisma.booking.findFirst({
      where: {
        id: bookingId,
        classSlot: { classType: { studioId: studio.studioId } },
      },
    });

    if (!booking) {
      throw new NotFoundException({ code: BOOKING_ERRORS.BOOKING_NOT_FOUND, message: 'Booking not found' });
    }

    if (booking.status !== BookingStatus.CONFIRMED || booking.checkedInAt) {
      throw new BadRequestException({ code: BOOKING_ERRORS.BOOKING_NOT_CONFIRMED, message: 'Only confirmed, not checked-in bookings can be marked no-show' });
    }

    const updated = await this.prisma.booking.update({
      where: { id: bookingId },
      data: { status: BookingStatus.NO_SHOW },
      include: BOOKING_INCLUDE,
    });

    return this.mapBookingResponse(updated);
  }

  /**
   * Cancel booking by studio (full refund)
   */
  async cancelBookingByStudio(
    studio: StudioContext,
    bookingId: string,
    reason?: string,
  ): Promise<CancellationResponseDto> {
    const result = await this.prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findFirst({
        where: {
          id: bookingId,
          classSlot: { classType: { studioId: studio.studioId } },
        },
        include: BOOKING_INCLUDE,
      });

      if (!booking) {
        throw new NotFoundException({ code: BOOKING_ERRORS.BOOKING_NOT_FOUND, message: 'Booking not found' });
      }

      // Only active bookings are refundable; NO_SHOW, COMPLETED and cancelled are final.
      return this.releaseBooking(
        tx, booking, ACTIVE_STATUSES, BookingStatus.CANCELLED_BY_STUDIO, reason || 'Cancelled by studio',
      );
    });

    return {
      booking: this.mapBookingResponse(result),
      refund: { amount: result.creditsCost },
    };
  }

  /**
   * Cancel a booking, refund it and free its place exactly once.
   * The status change is a conditional UPDATE, so of two concurrent
   * cancellations only one matches a row and only that one refunds.
   */
  private async releaseBooking(
    tx: Prisma.TransactionClient,
    booking: { id: string; consumerId: string; classSlotId: string; creditsCost: number },
    from: BookingStatus[],
    status: BookingStatus,
    reason: string | null,
    errorCode: string = BOOKING_ERRORS.BOOKING_ALREADY_CANCELLED,
  ) {
    const { count } = await tx.booking.updateMany({
      where: { id: booking.id, status: { in: from } },
      data: { status, cancelledAt: new Date(), cancellationReason: reason },
    });
    if (count !== 1) {
      throw new BadRequestException({ code: errorCode, message: 'Booking is not active' });
    }

    await this.ledgerService.creditCredits(booking.consumerId, booking.creditsCost, tx);
    await tx.classSlot.update({
      where: { id: booking.classSlotId },
      data: { bookedCount: { decrement: 1 } },
    });

    return tx.booking.findUniqueOrThrow({ where: { id: booking.id }, include: BOOKING_INCLUDE });
  }

  // ============================================
  // RESPONSE MAPPING
  // ============================================

  private mapBookingResponse(booking: any): BookingResponseDto {
    return {
      id: booking.id,
      status: booking.status,
      creditsCost: booking.creditsCost,
      checkedInAt: booking.checkedInAt,
      checkInMethod: booking.checkInMethod,
      cancelledAt: booking.cancelledAt,
      cancellationReason: booking.cancellationReason,
      createdAt: booking.createdAt,
      classSlot: {
        id: booking.classSlot.id,
        startTime: booking.classSlot.startTime,
        endTime: booking.classSlot.endTime,
        classType: {
          id: booking.classSlot.classType.id,
          name: booking.classSlot.classType.name,
          category: booking.classSlot.classType.category,
          durationMinutes: booking.classSlot.classType.durationMinutes,
          creditCost: booking.classSlot.classType.creditCost,
        },
        studio: booking.classSlot.classType.studio,
        location: booking.classSlot.location,
        instructor: booking.classSlot.instructor,
      },
    };
  }

  private mapStudioBookingResponse(booking: any): StudioBookingResponseDto {
    return {
      ...this.mapBookingResponse(booking),
      consumer: booking.consumer,
    };
  }
}
