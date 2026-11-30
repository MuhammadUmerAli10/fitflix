import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { paginate } from '../../common/dto/pagination.dto.js';
import { ClassLevel, GenderRestriction, ClassFormat, BookingStatus } from '@prisma/client';
import type { StudioContext } from './guards/studio-staff.guard.js';
import type {
  CreateClassTypeDto,
  UpdateClassTypeDto,
  CreateInstructorDto,
  UpdateInstructorDto,
  CreateLocationDto,
  UpdateLocationDto,
  CreateClassSlotDto,
  UpdateClassSlotDto,
  UpdateSettingsDto,
  ClassSlotQueryDto,
} from './dto/index.js';

// Default studio settings per Blueprint
const DEFAULT_STUDIO_SETTINGS = {
  bookingWindow: {
    advanceDays: 7,
    minimumNoticeMinutes: 60,
  },
  cancellation: {
    freeWindowHours: 12,
    lateCancelRefundPercent: 0,
    noShowPenaltyCredits: 0,
  },
  approval: {
    autoApproveBookings: true,
  },
  fitflixAvailability: {
    enabled: true,
    daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
    timeRanges: [{ start: '06:00', end: '22:00' }],
  },
};

@Injectable()
export class StudioManagementService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  // ============================================
  // STUDIO INFO
  // ============================================

  /**
   * Get current staff's studio info
   * GET /api/v1/studio/me
   */
  async getStudioInfo(studio: StudioContext) {
    const studioData = await this.prisma.studio.findUnique({
      where: { id: studio.studioId },
      include: {
        locations: { where: { isActive: true } },
        _count: {
          select: {
            instructors: { where: { isActive: true } },
            classTypes: { where: { isActive: true } },
          },
        },
      },
    });

    if (!studioData) {
      throw new NotFoundException('Studio not found');
    }

    return {
      studio: {
        id: studioData.id,
        name: studioData.name,
        slug: studioData.slug,
        status: studioData.status,
        logoUrl: studioData.logoUrl,
      },
      role: studio.staffRole,
      permissions: this.getPermissions(studio.staffRole),
      stats: {
        locations: studioData.locations.length,
        instructors: studioData._count.instructors,
        classTypes: studioData._count.classTypes,
      },
    };
  }

  // ============================================
  // CLASS TYPES
  // ============================================

  /**
   * List studio's class types
   * GET /api/v1/studio/class-types
   */
  async getClassTypes(studioId: string) {
    return this.prisma.classType.findMany({
      where: { studioId },
      orderBy: { name: 'asc' },
    });
  }

  /**
   * Create a class type
   * POST /api/v1/studio/class-types
   */
  async createClassType(studio: StudioContext, dto: CreateClassTypeDto) {
    this.requirePermission(studio.staffRole, 'createClassType');

    // Default creditCost to 0 - admin will set the actual value
    return this.prisma.classType.create({
      data: {
        studioId: studio.studioId,
        name: dto.name.trim(),
        description: dto.description?.trim(),
        category: dto.category.toLowerCase().trim(),
        subcategory: dto.subcategory?.toLowerCase().trim(),
        level: (dto.level || 'ALL_LEVELS') as ClassLevel,
        durationMinutes: dto.durationMinutes,
        creditCost: 0, // Set by admin
        genderRestriction: (dto.genderRestriction ||
          'NONE') as GenderRestriction,
        classFormat: (dto.classFormat || 'IN_PERSON') as ClassFormat,
        virtualLink: dto.virtualLink,
        imageUrl: dto.imageUrl,
      },
    });
  }

  /**
   * Update a class type
   * PATCH /api/v1/studio/class-types/:id
   */
  async updateClassType(
    studio: StudioContext,
    classTypeId: string,
    dto: UpdateClassTypeDto,
  ) {
    this.requirePermission(studio.staffRole, 'updateClassType');

    // Verify class type belongs to this studio
    const classType = await this.prisma.classType.findUnique({
      where: { id: classTypeId },
    });

    if (!classType || classType.studioId !== studio.studioId) {
      throw new NotFoundException('Class type not found');
    }

    const updateData: Record<string, unknown> = {};
    if (dto.name !== undefined) updateData.name = dto.name.trim();
    if (dto.description !== undefined)
      updateData.description = dto.description?.trim();
    if (dto.category !== undefined)
      updateData.category = dto.category.toLowerCase().trim();
    if (dto.subcategory !== undefined)
      updateData.subcategory = dto.subcategory?.toLowerCase().trim();
    if (dto.level !== undefined) updateData.level = dto.level;
    if (dto.durationMinutes !== undefined)
      updateData.durationMinutes = dto.durationMinutes;
    if (dto.genderRestriction !== undefined)
      updateData.genderRestriction = dto.genderRestriction;
    if (dto.classFormat !== undefined) updateData.classFormat = dto.classFormat;
    if (dto.virtualLink !== undefined) updateData.virtualLink = dto.virtualLink;
    if (dto.imageUrl !== undefined) updateData.imageUrl = dto.imageUrl;
    if (dto.isActive !== undefined) updateData.isActive = dto.isActive;

    return this.prisma.classType.update({
      where: { id: classTypeId },
      data: updateData,
    });
  }

  // ============================================
  // INSTRUCTORS
  // ============================================

  /**
   * List studio's instructors
   * GET /api/v1/studio/instructors
   */
  async getInstructors(studioId: string) {
    return this.prisma.instructor.findMany({
      where: { studioId },
      orderBy: { name: 'asc' },
    });
  }

  /**
   * Create an instructor
   * POST /api/v1/studio/instructors
   */
  async createInstructor(studio: StudioContext, dto: CreateInstructorDto) {
    this.requirePermission(studio.staffRole, 'createInstructor');

    return this.prisma.instructor.create({
      data: {
        studioId: studio.studioId,
        name: dto.name.trim(),
        bio: dto.bio?.trim(),
        photoUrl: dto.photoUrl,
        specialties: dto.specialties || [],
      },
    });
  }

  /**
   * Update an instructor
   * PATCH /api/v1/studio/instructors/:id
   */
  async updateInstructor(
    studio: StudioContext,
    instructorId: string,
    dto: UpdateInstructorDto,
  ) {
    this.requirePermission(studio.staffRole, 'updateInstructor');

    // Verify instructor belongs to this studio
    const instructor = await this.prisma.instructor.findUnique({
      where: { id: instructorId },
    });

    if (!instructor || instructor.studioId !== studio.studioId) {
      throw new NotFoundException('Instructor not found');
    }

    const updateData: Record<string, unknown> = {};
    if (dto.name !== undefined) updateData.name = dto.name.trim();
    if (dto.bio !== undefined) updateData.bio = dto.bio?.trim();
    if (dto.photoUrl !== undefined) updateData.photoUrl = dto.photoUrl;
    if (dto.specialties !== undefined) updateData.specialties = dto.specialties;
    if (dto.isActive !== undefined) updateData.isActive = dto.isActive;

    return this.prisma.instructor.update({
      where: { id: instructorId },
      data: updateData,
    });
  }

  // ============================================
  // LOCATIONS
  // ============================================

  /**
   * List studio's locations
   * GET /api/v1/studio/locations
   */
  async getLocations(studioId: string) {
    return this.prisma.studioLocation.findMany({
      where: { studioId },
      orderBy: { name: 'asc' },
    });
  }

  /**
   * Create a location
   * POST /api/v1/studio/locations
   */
  async createLocation(studio: StudioContext, dto: CreateLocationDto) {
    this.requirePermission(studio.staffRole, 'createLocation');

    return this.prisma.studioLocation.create({
      data: {
        studioId: studio.studioId,
        name: dto.name.trim(),
        address: dto.address.trim(),
        city: dto.city.trim(),
        postalCode: dto.postalCode?.trim(),
        country: dto.country || 'LT',
        latitude: dto.latitude,
        longitude: dto.longitude,
        timezone: dto.timezone || 'Europe/Vilnius',
        amenities: dto.amenities || [],
      },
    });
  }

  /**
   * Update a location
   * PATCH /api/v1/studio/locations/:id
   */
  async updateLocation(
    studio: StudioContext,
    locationId: string,
    dto: UpdateLocationDto,
  ) {
    this.requirePermission(studio.staffRole, 'updateLocation');

    // Verify location belongs to this studio
    const location = await this.prisma.studioLocation.findUnique({
      where: { id: locationId },
    });

    if (!location || location.studioId !== studio.studioId) {
      throw new NotFoundException('Location not found');
    }

    const updateData: Record<string, unknown> = {};
    if (dto.name !== undefined) updateData.name = dto.name.trim();
    if (dto.address !== undefined) updateData.address = dto.address.trim();
    if (dto.city !== undefined) updateData.city = dto.city.trim();
    if (dto.postalCode !== undefined)
      updateData.postalCode = dto.postalCode?.trim();
    if (dto.country !== undefined) updateData.country = dto.country;
    if (dto.latitude !== undefined) updateData.latitude = dto.latitude;
    if (dto.longitude !== undefined) updateData.longitude = dto.longitude;
    if (dto.timezone !== undefined) updateData.timezone = dto.timezone;
    if (dto.amenities !== undefined) updateData.amenities = dto.amenities;
    if (dto.isActive !== undefined) updateData.isActive = dto.isActive;

    return this.prisma.studioLocation.update({
      where: { id: locationId },
      data: updateData,
    });
  }

  // ============================================
  // CLASS SLOTS
  // ============================================

  /**
   * List studio's class slots
   * GET /api/v1/studio/classes
   */
  async getClassSlots(studioId: string, query: ClassSlotQueryDto) {
    const { page = 1, pageSize = 20, date, dateFrom, dateTo, locationId, instructorId, status } = query;
    const skip = (page - 1) * pageSize;

    const where: Record<string, unknown> = {
      classType: { studioId },
    };

    if (dateFrom || dateTo) {
      // Date range filter takes precedence over single date
      where.startTime = {
        ...(dateFrom && { gte: new Date(dateFrom) }),
        ...(dateTo && { lte: new Date(dateTo) }),
      };
    } else if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      where.startTime = { gte: startOfDay, lte: endOfDay };
    } else {
      // Default to today onwards
      where.startTime = { gte: new Date() };
    }

    if (locationId) {
      where.locationId = locationId;
    }

    if (instructorId) {
      where.instructorId = instructorId;
    }

    if (status) {
      where.status = status;
    }

    const [classSlots, totalItems] = await Promise.all([
      this.prisma.classSlot.findMany({
        where,
        skip,
        take: pageSize,
        include: {
          classType: {
            select: { id: true, name: true, category: true, creditCost: true },
          },
          location: { select: { id: true, name: true } },
          instructor: { select: { id: true, name: true } },
          _count: { select: { bookings: true } },
        },
        orderBy: { startTime: 'asc' },
      }),
      this.prisma.classSlot.count({ where }),
    ]);

    const data = classSlots.map((slot) => ({
      id: slot.id,
      classType: slot.classType,
      location: slot.location,
      instructor: slot.instructor,
      startTime: slot.startTime,
      endTime: slot.endTime,
      capacity: slot.capacity,
      bookedCount: slot.bookedCount,
      bookings: slot._count.bookings,
      status: slot.status,
    }));

    return paginate(data, totalItems, page, pageSize);
  }

  /**
   * Get a single class slot detail
   * GET /api/v1/studio/classes/:id
   */
  async getClassSlot(studioId: string, classSlotId: string) {
    const slot = await this.prisma.classSlot.findUnique({
      where: { id: classSlotId },
      include: {
        classType: {
          select: { id: true, name: true, category: true, creditCost: true, studioId: true },
        },
        location: { select: { id: true, name: true } },
        instructor: { select: { id: true, name: true } },
        _count: { select: { bookings: true } },
      },
    });

    if (!slot || slot.classType.studioId !== studioId) {
      throw new NotFoundException({
        code: 'CLASS_SLOT_NOT_FOUND',
        message: 'Class slot not found',
      });
    }

    return {
      id: slot.id,
      classType: {
        id: slot.classType.id,
        name: slot.classType.name,
        category: slot.classType.category,
        creditCost: slot.classType.creditCost,
      },
      location: slot.location,
      instructor: slot.instructor,
      startTime: slot.startTime,
      endTime: slot.endTime,
      capacity: slot.capacity,
      bookedCount: slot.bookedCount,
      bookings: slot._count.bookings,
      status: slot.status,
    };
  }

  /**
   * Create a single class slot
   * POST /api/v1/studio/classes
   */
  async createClassSlot(studio: StudioContext, dto: CreateClassSlotDto) {
    this.requirePermission(studio.staffRole, 'createClassSlot');

    // Verify class type belongs to this studio
    const classType = await this.prisma.classType.findUnique({
      where: { id: dto.classTypeId },
      select: { studioId: true, durationMinutes: true, isActive: true },
    });

    if (!classType || classType.studioId !== studio.studioId) {
      throw new NotFoundException('Class type not found');
    }

    if (!classType.isActive) {
      throw new BadRequestException('Class type is not active');
    }

    // Verify location belongs to this studio
    const location = await this.prisma.studioLocation.findUnique({
      where: { id: dto.locationId },
      select: { studioId: true, isActive: true },
    });

    if (!location || location.studioId !== studio.studioId) {
      throw new NotFoundException('Location not found');
    }

    if (!location.isActive) {
      throw new BadRequestException('Location is not active');
    }

    // Verify instructor if provided
    if (dto.instructorId) {
      const instructor = await this.prisma.instructor.findUnique({
        where: { id: dto.instructorId },
        select: { studioId: true, isActive: true },
      });

      if (!instructor || instructor.studioId !== studio.studioId) {
        throw new NotFoundException('Instructor not found');
      }

      if (!instructor.isActive) {
        throw new BadRequestException('Instructor is not active');
      }
    }

    // Calculate end time
    const startTime = new Date(dto.startTime);
    const endTime = new Date(
      startTime.getTime() + classType.durationMinutes * 60000,
    );

    return this.prisma.classSlot.create({
      data: {
        classTypeId: dto.classTypeId,
        locationId: dto.locationId,
        instructorId: dto.instructorId,
        startTime,
        endTime,
        capacity: dto.capacity,
      },
      include: {
        classType: { select: { id: true, name: true, category: true } },
        location: { select: { id: true, name: true } },
        instructor: { select: { id: true, name: true } },
      },
    });
  }

  /**
   * Update a class slot
   * PATCH /api/v1/studio/classes/:id
   */
  async updateClassSlot(
    studio: StudioContext,
    classSlotId: string,
    dto: UpdateClassSlotDto,
  ) {
    this.requirePermission(studio.staffRole, 'updateClassSlot');

    // Verify class slot belongs to this studio
    const classSlot = await this.prisma.classSlot.findUnique({
      where: { id: classSlotId },
      include: { classType: { select: { studioId: true } } },
    });

    if (!classSlot || classSlot.classType.studioId !== studio.studioId) {
      throw new NotFoundException('Class slot not found');
    }

    // Verify instructor if provided
    if (dto.instructorId !== undefined && dto.instructorId !== null) {
      const instructor = await this.prisma.instructor.findUnique({
        where: { id: dto.instructorId },
        select: { studioId: true, isActive: true },
      });

      if (!instructor || instructor.studioId !== studio.studioId) {
        throw new NotFoundException('Instructor not found');
      }
    }

    const updateData: Record<string, unknown> = {};
    if (dto.instructorId !== undefined)
      updateData.instructorId = dto.instructorId;
    if (dto.capacity !== undefined) updateData.capacity = dto.capacity;
    if (dto.status !== undefined) {
      updateData.status = dto.status;
      if (dto.status === 'CANCELLED' && dto.cancellationReason) {
        updateData.cancellationReason = dto.cancellationReason;
      }
    }

    return this.prisma.classSlot.update({
      where: { id: classSlotId },
      data: updateData,
      include: {
        classType: { select: { id: true, name: true, category: true } },
        location: { select: { id: true, name: true } },
        instructor: { select: { id: true, name: true } },
      },
    });
  }

  /**
   * Cancel a class slot
   * DELETE /api/v1/studio/classes/:id
   */
  async cancelClassSlot(
    studio: StudioContext,
    classSlotId: string,
    reason?: string,
  ) {
    this.requirePermission(studio.staffRole, 'cancelClassSlot');

    // Verify class slot belongs to this studio
    const classSlot = await this.prisma.classSlot.findUnique({
      where: { id: classSlotId },
      include: {
        classType: { select: { studioId: true } },
        bookings: {
          where: { status: { in: ['CONFIRMED', 'PENDING_APPROVAL'] } },
        },
      },
    });

    if (!classSlot || classSlot.classType.studioId !== studio.studioId) {
      throw new NotFoundException('Class slot not found');
    }

    if (classSlot.status === 'CANCELLED') {
      throw new BadRequestException('Class slot is already cancelled');
    }

    const cancellationReason = reason || 'Cancelled by studio';
    const activeBookings = classSlot.bookings;

    await this.prisma.$transaction(async (tx) => {
      // 1. Cancel the class slot
      await tx.classSlot.update({
        where: { id: classSlotId },
        data: {
          status: 'CANCELLED',
          cancellationReason,
        },
      });

      // 2. Refund each active booking
      for (const booking of activeBookings) {
        // Refund credits directly to consumer profile
        if (booking.creditsCost > 0) {
          await tx.consumerProfile.update({
            where: { id: booking.consumerId },
            data: { credits: { increment: booking.creditsCost } },
          });
        }

        // Update booking status
        await tx.booking.update({
          where: { id: booking.id },
          data: {
            status: BookingStatus.CANCELLED_BY_STUDIO,
            cancelledAt: new Date(),
            cancellationReason,
          },
        });

        // Decrement bookedCount
        await tx.classSlot.update({
          where: { id: classSlotId },
          data: { bookedCount: { decrement: 1 } },
        });
      }
    });

    return { success: true, cancelledBookings: activeBookings.length };
  }

  // ============================================
  // SETTINGS
  // ============================================

  /**
   * Get studio settings
   * GET /api/v1/studio/settings
   */
  async getSettings(studioId: string) {
    const studio = await this.prisma.studio.findUnique({
      where: { id: studioId },
      select: { settings: true },
    });

    if (!studio) {
      throw new NotFoundException('Studio not found');
    }

    // Merge with defaults
    return {
      ...DEFAULT_STUDIO_SETTINGS,
      ...(studio.settings as object),
    };
  }

  /**
   * Update studio settings
   * PATCH /api/v1/studio/settings
   */
  async updateSettings(studio: StudioContext, dto: UpdateSettingsDto) {
    this.requirePermission(studio.staffRole, 'updateSettings');

    const currentStudio = await this.prisma.studio.findUnique({
      where: { id: studio.studioId },
      select: { settings: true },
    });

    if (!currentStudio) {
      throw new NotFoundException('Studio not found');
    }

    // Deep merge settings
    const currentSettings = {
      ...DEFAULT_STUDIO_SETTINGS,
      ...(currentStudio.settings as object),
    } as Record<string, unknown>;

    if (dto.bookingWindow) {
      currentSettings.bookingWindow = {
        ...((currentSettings.bookingWindow as object) || {}),
        ...dto.bookingWindow,
      };
    }

    if (dto.cancellation) {
      currentSettings.cancellation = {
        ...((currentSettings.cancellation as object) || {}),
        ...dto.cancellation,
      };
    }

    if (dto.approval) {
      currentSettings.approval = {
        ...((currentSettings.approval as object) || {}),
        ...dto.approval,
      };
    }

    if (dto.fitflixAvailability) {
      currentSettings.fitflixAvailability = {
        ...((currentSettings.fitflixAvailability as object) || {}),
        ...dto.fitflixAvailability,
      };
    }

    await this.prisma.studio.update({
      where: { id: studio.studioId },
      data: { settings: currentSettings as object },
    });

    return currentSettings;
  }

  // ============================================
  // BLACKOUT DATES
  // ============================================

  // ============================================
  // DASHBOARD
  // ============================================

  /**
   * Get studio dashboard stats
   * GET /api/v1/studio/dashboard
   * Blueprint Section 6.9
   */
  async getDashboard(studioId: string) {
    const now = new Date();
    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date(now);
    endOfToday.setHours(23, 59, 59, 999);

    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    const sevenDaysFromNow = new Date(now);
    sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);

    // Get studio's class slots for queries
    const studioClassTypes = await this.prisma.classType.findMany({
      where: { studioId },
      select: { id: true },
    });
    const classTypeIds = studioClassTypes.map(ct => ct.id);

    // Parallel queries for dashboard data
    const [
      todayBookings,
      upcomingClasses,
      monthlyStats,
      todayClassesCount,
      upcomingClassesCount,
    ] = await Promise.all([
      // Today's bookings with class info
      this.prisma.booking.findMany({
        where: {
          classSlot: {
            classTypeId: { in: classTypeIds },
            startTime: { gte: startOfToday, lte: endOfToday },
          },
          status: { in: [BookingStatus.CONFIRMED, BookingStatus.PENDING_APPROVAL, BookingStatus.COMPLETED] },
        },
        include: {
          consumer: {
            include: {
              user: { select: { email: true } },
            },
          },
          classSlot: {
            include: {
              classType: { select: { name: true } },
            },
          },
        },
        orderBy: { classSlot: { startTime: 'asc' } },
        take: 50,
      }),

      // Upcoming classes (next 7 days)
      this.prisma.classSlot.findMany({
        where: {
          classTypeId: { in: classTypeIds },
          startTime: { gte: now, lte: sevenDaysFromNow },
          status: 'SCHEDULED',
        },
        include: {
          classType: { select: { name: true } },
          location: { select: { name: true } },
          instructor: { select: { name: true } },
        },
        orderBy: { startTime: 'asc' },
        take: 20,
      }),

      // Monthly booking stats
      this.prisma.booking.groupBy({
        by: ['status'],
        where: {
          classSlot: { classTypeId: { in: classTypeIds } },
          createdAt: { gte: startOfMonth, lte: endOfMonth },
        },
        _count: { id: true },
      }),

      // Today's classes count
      this.prisma.classSlot.count({
        where: {
          classTypeId: { in: classTypeIds },
          startTime: { gte: startOfToday, lte: endOfToday },
          status: 'SCHEDULED',
        },
      }),

      // Upcoming classes count
      this.prisma.classSlot.count({
        where: {
          classTypeId: { in: classTypeIds },
          startTime: { gte: now, lte: sevenDaysFromNow },
          status: 'SCHEDULED',
        },
      }),

    ]);

    // Process monthly stats
    const statsMap = new Map(
      monthlyStats.map(s => [s.status, s._count.id])
    );

    const stats = {
      totalBookings: monthlyStats.reduce((sum, s) => sum + s._count.id, 0),
      completedBookings: statsMap.get(BookingStatus.COMPLETED) || 0,
      noShows: statsMap.get(BookingStatus.NO_SHOW) || 0,
      cancelledByUser: statsMap.get(BookingStatus.CANCELLED_BY_USER) || 0,
      cancelledByStudio: statsMap.get(BookingStatus.CANCELLED_BY_STUDIO) || 0,
      averageRating: null,
      totalReviews: 0,
    };

    return {
      todayBookings: todayBookings.map(b => ({
        id: b.id,
        consumerName: `${b.consumer.firstName} ${b.consumer.lastName}`,
        className: b.classSlot.classType.name,
        classStartTime: b.classSlot.startTime,
        status: b.status,
        checkedIn: b.checkedInAt !== null,
      })),
      upcomingClasses: upcomingClasses.map(c => ({
        id: c.id,
        className: c.classType.name,
        startTime: c.startTime,
        endTime: c.endTime,
        instructorName: c.instructor?.name || null,
        locationName: c.location.name,
        capacity: c.capacity,
        bookedCount: c.bookedCount,
        spotsLeft: c.capacity !== null ? c.capacity - c.bookedCount : null,
      })),
      stats,
      todayClassesCount,
      upcomingClassesCount,
    };
  }

  // ============================================
  // HELPERS
  // ============================================

  private getPermissions(role: string): string[] {
    const permissions: Record<string, string[]> = {
      OWNER: [
        'viewDashboard',
        'viewBookings',
        'checkIn',
        'createClassType',
        'updateClassType',
        'createInstructor',
        'updateInstructor',
        'createLocation',
        'updateLocation',
        'createClassSlot',
        'updateClassSlot',
        'cancelClassSlot',
        'updateSettings',
        'createBlackoutDate',
        'deleteBlackoutDate',
        'manageStaff',
      ],
      ADMIN: [
        'viewDashboard',
        'viewBookings',
        'checkIn',
        'createClassType',
        'updateClassType',
        'createInstructor',
        'updateInstructor',
        'createLocation',
        'updateLocation',
        'createClassSlot',
        'updateClassSlot',
        'cancelClassSlot',
        'createBlackoutDate',
        'deleteBlackoutDate',
      ],
      TRAINER: ['viewDashboard', 'viewBookings', 'checkIn'],
    };

    return permissions[role] || [];
  }

  private requirePermission(role: string, permission: string): void {
    const permissions = this.getPermissions(role);
    if (!permissions.includes(permission)) {
      throw new ForbiddenException({
        code: 'FORBIDDEN',
        message: `You don't have permission to ${permission}`,
      });
    }
  }
}
