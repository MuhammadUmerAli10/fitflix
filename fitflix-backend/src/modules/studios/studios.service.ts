import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { paginate, Paginated } from '../../common/dto/pagination.dto.js';
import type {
  StudioQueryDto,
  StudioClassesQueryDto,
  StudioListItemResponse,
  StudioDetailResponse,
  InstructorListItemResponse,
  ClassSlotListItemResponse,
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
export class StudiosService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * List studios with filters
   * GET /api/v1/studios
   */
  async findAll(
    query: StudioQueryDto,
  ): Promise<Paginated<StudioListItemResponse>> {
    const {
      page = 1,
      pageSize = 20,
      lat,
      lng,
      city,
      category,
      amenities,
      search,
    } = query;
    const skip = (page - 1) * pageSize;

    // Build where clause
    const where: Record<string, unknown> = {
      status: 'ACTIVE',
    };

    // City filter
    if (city) {
      where.locations = {
        some: {
          city: { equals: city, mode: 'insensitive' },
          isActive: true,
        },
      };
    }

    // Category filter - filter by class types
    if (category) {
      where.classTypes = {
        some: {
          category: { equals: category, mode: 'insensitive' },
          isActive: true,
        },
      };
    }

    // Amenities filter
    if (amenities && amenities.length > 0) {
      where.locations = {
        ...((where.locations as object) || {}),
        some: {
          ...((where.locations as { some?: object })?.some || {}),
          amenities: { hasEvery: amenities },
          isActive: true,
        },
      };
    }

    // Search filter
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    // Get studios
    const [studios, totalItems] = await Promise.all([
      this.prisma.studio.findMany({
        where,
        skip,
        take: pageSize,
        include: {
          locations: {
            where: { isActive: true },
            select: {
              id: true,
              name: true,
              address: true,
              city: true,
              postalCode: true,
              country: true,
              latitude: true,
              longitude: true,
              timezone: true,
              amenities: true,
            },
          },
          classTypes: {
            where: { isActive: true },
            select: { category: true },
            distinct: ['category'],
          },
        },
        orderBy: { name: 'asc' },
      }),
      this.prisma.studio.count({ where }),
    ]);

    // Transform response
    // Note: classCount is set to 0 for now - proper implementation would
    // require joining class slots with class types and counting per studio
    const data: StudioListItemResponse[] = studios.map((studio) => {
      const locations = studio.locations.map((loc) => {
        const location = {
          id: loc.id,
          name: loc.name,
          address: loc.address,
          city: loc.city,
          postalCode: loc.postalCode,
          country: loc.country,
          latitude: loc.latitude ? Number(loc.latitude) : null,
          longitude: loc.longitude ? Number(loc.longitude) : null,
          timezone: loc.timezone,
          amenities: loc.amenities,
          distance: undefined as number | undefined,
        };

        // Calculate distance if lat/lng provided
        if (lat && lng && location.latitude && location.longitude) {
          location.distance = this.calculateDistance(
            lat,
            lng,
            location.latitude,
            location.longitude,
          );
        }

        return location;
      });

      // Find closest location distance
      const closestDistance = locations.reduce(
        (min, loc) => {
          if (loc.distance === undefined) return min;
          return min === undefined ? loc.distance : Math.min(min, loc.distance);
        },
        undefined as number | undefined,
      );

      return {
        id: studio.id,
        name: studio.name,
        slug: studio.slug,
        description: studio.description,
        logoUrl: studio.logoUrl,
        coverPhotoUrl: studio.coverPhotoUrl,
        status: studio.status,
        rating: null,
        reviewCount: 0,
        classCount: 0, // TODO: Implement proper class counting
        locations,
        categories: studio.classTypes.map((ct) => ct.category),
        distance: closestDistance,
      };
    });

    // Sort by distance if lat/lng provided
    if (lat && lng) {
      data.sort((a, b) => {
        if (a.distance === undefined && b.distance === undefined) return 0;
        if (a.distance === undefined) return 1;
        if (b.distance === undefined) return -1;
        return a.distance - b.distance;
      });
    }

    return paginate(data, totalItems, page, pageSize);
  }

  /**
   * Get studio by ID or slug
   * GET /api/v1/studios/:idOrSlug
   */
  async findOne(idOrSlug: string): Promise<StudioDetailResponse> {
    // Try to find by ID first, then by slug
    const studio = await this.prisma.studio.findFirst({
      where: {
        OR: [{ id: idOrSlug }, { slug: idOrSlug }],
        status: { in: ['ACTIVE', 'PAUSED'] },
      },
      include: {
        locations: {
          where: { isActive: true },
          select: {
            id: true,
            name: true,
            address: true,
            city: true,
            postalCode: true,
            country: true,
            latitude: true,
            longitude: true,
            timezone: true,
            amenities: true,
          },
        },
        classTypes: {
          where: { isActive: true },
          select: { category: true },
          distinct: ['category'],
        },
      },
    });

    if (!studio) {
      throw new NotFoundException({
        code: 'STUDIO_NOT_FOUND',
        message: 'Studio not found',
      });
    }

    // Parse settings with defaults
    const settings = {
      ...DEFAULT_STUDIO_SETTINGS,
      ...(studio.settings as object),
    };

    return {
      id: studio.id,
      name: studio.name,
      slug: studio.slug,
      description: studio.description,
      logoUrl: studio.logoUrl,
      coverPhotoUrl: studio.coverPhotoUrl,
      status: studio.status,
      rating: null,
      reviewCount: 0,
      locations: studio.locations.map((loc) => ({
        id: loc.id,
        name: loc.name,
        address: loc.address,
        city: loc.city,
        postalCode: loc.postalCode,
        country: loc.country,
        latitude: loc.latitude ? Number(loc.latitude) : null,
        longitude: loc.longitude ? Number(loc.longitude) : null,
        timezone: loc.timezone,
        amenities: loc.amenities,
      })),
      categories: studio.classTypes.map((ct) => ct.category),
      settings: {
        bookingWindow: settings.bookingWindow,
        cancellation: settings.cancellation,
      },
    };
  }

  /**
   * Get studio's classes
   * GET /api/v1/studios/:studioId/classes
   */
  async findClasses(
    studioId: string,
    query: StudioClassesQueryDto,
  ): Promise<Paginated<ClassSlotListItemResponse>> {
    const {
      page = 1,
      pageSize = 20,
      locationId,
      date,
      dateFrom,
      dateTo,
      category,
      level,
      instructorId,
      timeFrom,
      timeTo,
      hasAvailability,
    } = query;
    const skip = (page - 1) * pageSize;

    // Verify studio exists
    const studio = await this.prisma.studio.findUnique({
      where: { id: studioId },
      select: { id: true, status: true },
    });

    if (!studio || !['ACTIVE', 'PAUSED'].includes(studio.status)) {
      throw new NotFoundException({
        code: 'STUDIO_NOT_FOUND',
        message: 'Studio not found',
      });
    }

    // Build where clause
    const where: Record<string, unknown> = {
      classType: {
        studioId,
        isActive: true,
      },
      status: 'SCHEDULED',
      startTime: { gte: new Date() },
    };

    // Location filter
    if (locationId) {
      where.locationId = locationId;
    } else {
      where.location = { isActive: true };
    }

    // Date filters
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      where.startTime = { gte: startOfDay, lte: endOfDay };
    } else {
      if (dateFrom) {
        where.startTime = {
          ...((where.startTime as object) || {}),
          gte: new Date(dateFrom),
        };
      }
      if (dateTo) {
        const endDate = new Date(dateTo);
        endDate.setHours(23, 59, 59, 999);
        where.startTime = {
          ...((where.startTime as object) || {}),
          lte: endDate,
        };
      }
    }

    // Category filter
    if (category) {
      (where.classType as Record<string, unknown>).category = {
        equals: category,
        mode: 'insensitive',
      };
    }

    // Level filter
    if (level) {
      (where.classType as Record<string, unknown>).level = level;
    }

    // Instructor filter
    if (instructorId) {
      where.instructorId = instructorId;
    }

    // Get classes
    const [classSlots, totalItems] = await Promise.all([
      this.prisma.classSlot.findMany({
        where,
        skip,
        take: pageSize,
        include: {
          classType: {
            select: {
              id: true,
              name: true,
              description: true,
              category: true,
              subcategory: true,
              level: true,
              durationMinutes: true,
              creditCost: true,
              genderRestriction: true,
              classFormat: true,
              imageUrl: true,
            },
          },
          location: {
            select: {
              id: true,
              name: true,
              address: true,
              city: true,
            },
          },
          instructor: {
            select: {
              id: true,
              name: true,
              photoUrl: true,
            },
          },
        },
        orderBy: { startTime: 'asc' },
      }),
      this.prisma.classSlot.count({ where }),
    ]);

    // Filter by time of day if provided
    let filteredSlots = classSlots;
    if (timeFrom || timeTo) {
      filteredSlots = classSlots.filter((slot) => {
        const slotTime = slot.startTime.toTimeString().slice(0, 5);
        if (timeFrom && slotTime < timeFrom) return false;
        if (timeTo && slotTime > timeTo) return false;
        return true;
      });
    }

    // Filter by availability
    if (hasAvailability) {
      filteredSlots = filteredSlots.filter(
        (slot) => slot.capacity === null || slot.bookedCount < slot.capacity,
      );
    }

    // Transform response
    const data: ClassSlotListItemResponse[] = filteredSlots.map((slot) => ({
      id: slot.id,
      classType: slot.classType,
      location: slot.location,
      instructor: slot.instructor,
      startTime: slot.startTime,
      endTime: slot.endTime,
      capacity: slot.capacity,
      bookedCount: slot.bookedCount,
      spotsLeft:
        slot.capacity === null ? null : slot.capacity - slot.bookedCount,
      status: slot.status,
    }));

    return paginate(data, totalItems, page, pageSize);
  }

  /**
   * Get studio's instructors
   * GET /api/v1/studios/:studioId/instructors
   */
  async findInstructors(
    studioId: string,
  ): Promise<InstructorListItemResponse[]> {
    // Verify studio exists
    const studio = await this.prisma.studio.findUnique({
      where: { id: studioId },
      select: { id: true, status: true },
    });

    if (!studio || !['ACTIVE', 'PAUSED'].includes(studio.status)) {
      throw new NotFoundException({
        code: 'STUDIO_NOT_FOUND',
        message: 'Studio not found',
      });
    }

    const instructors = await this.prisma.instructor.findMany({
      where: {
        studioId,
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        bio: true,
        photoUrl: true,
        specialties: true,
      },
      orderBy: { name: 'asc' },
    });

    return instructors;
  }

  /**
   * Calculate distance between two points using Haversine formula
   * Returns distance in kilometers
   */
  private calculateDistance(
    lat1: number,
    lng1: number,
    lat2: number,
    lng2: number,
  ): number {
    const R = 6371; // Earth's radius in km
    const dLat = this.toRad(lat2 - lat1);
    const dLng = this.toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) *
        Math.cos(this.toRad(lat2)) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c * 10) / 10; // Round to 1 decimal place
  }

  private toRad(deg: number): number {
    return deg * (Math.PI / 180);
  }
}
