import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { paginate, Paginated } from '../../common/dto/pagination.dto.js';
// Cache configuration (optional - add Redis for production)
import type {
  ClassQueryDto,
  ClassSlotResponse,
  ClassSlotDetailResponse,
  CategoryResponse,
  FilterOptionsResponse,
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
};

@Injectable()
export class ClassesService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  /**
   * List classes with filters
   * GET /api/v1/classes
   */
  async findAll(query: ClassQueryDto): Promise<Paginated<ClassSlotResponse>> {
    const {
      page = 1,
      pageSize = 20,
      lat,
      lng,
      city,
      category,
      level,
      classFormat,
      date,
      dateFrom,
      dateTo,
      timeFrom,
      timeTo,
      creditCostMin,
      creditCostMax,
      hasAvailability,
    } = query;
    const skip = (page - 1) * pageSize;

    // Build where clause
    const where: Record<string, unknown> = {
      status: 'SCHEDULED',
      startTime: { gte: new Date() },
      classType: {
        isActive: true,
        studio: { status: 'ACTIVE' },
      },
      location: { isActive: true },
    };

    // City filter
    if (city) {
      (where.location as Record<string, unknown>).city = {
        equals: city,
        mode: 'insensitive',
      };
    }

    // Category filter (supports comma-separated values)
    if (category) {
      const categories = category.split(',').map((c) => c.trim());
      if (categories.length === 1) {
        (where.classType as Record<string, unknown>).category = {
          equals: categories[0],
          mode: 'insensitive',
        };
      } else {
        (where.classType as Record<string, unknown>).category = {
          in: categories,
          mode: 'insensitive',
        };
      }
    }

    // Level filter (supports comma-separated values)
    if (level) {
      const levels = level.split(',').map((l) => l.trim());
      (where.classType as Record<string, unknown>).level =
        levels.length === 1 ? levels[0] : { in: levels };
    }

    // Class format filter (supports comma-separated values)
    if (classFormat) {
      const formats = classFormat.split(',').map((f) => f.trim());
      (where.classType as Record<string, unknown>).classFormat =
        formats.length === 1 ? formats[0] : { in: formats };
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

    // Credit cost filters
    if (creditCostMin !== undefined) {
      (where.classType as Record<string, unknown>).creditCost = {
        ...(((where.classType as Record<string, unknown>)
          .creditCost as object) || {}),
        gte: creditCostMin,
      };
    }
    if (creditCostMax !== undefined) {
      (where.classType as Record<string, unknown>).creditCost = {
        ...(((where.classType as Record<string, unknown>)
          .creditCost as object) || {}),
        lte: creditCostMax,
      };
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
              virtualLink: true,
              imageUrl: true,
              studio: {
                select: {
                  id: true,
                  name: true,
                  slug: true,
                  logoUrl: true,
                },
              },
            },
          },
          location: {
            select: {
              id: true,
              name: true,
              address: true,
              city: true,
              latitude: true,
              longitude: true,
              timezone: true,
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

    // Transform response and calculate distances
    const data: ClassSlotResponse[] = filteredSlots.map((slot) => {
      const locationData = {
        id: slot.location.id,
        name: slot.location.name,
        address: slot.location.address,
        city: slot.location.city,
        latitude: slot.location.latitude
          ? Number(slot.location.latitude)
          : null,
        longitude: slot.location.longitude
          ? Number(slot.location.longitude)
          : null,
        timezone: slot.location.timezone,
        distance: undefined as number | undefined,
      };

      // Calculate distance if lat/lng provided
      if (lat && lng && locationData.latitude && locationData.longitude) {
        locationData.distance = this.calculateDistance(
          lat,
          lng,
          locationData.latitude,
          locationData.longitude,
        );
      }

      return {
        id: slot.id,
        classType: {
          id: slot.classType.id,
          name: slot.classType.name,
          description: slot.classType.description,
          category: slot.classType.category,
          subcategory: slot.classType.subcategory,
          level: slot.classType.level,
          durationMinutes: slot.classType.durationMinutes,
          creditCost: slot.classType.creditCost,
          genderRestriction: slot.classType.genderRestriction,
          classFormat: slot.classType.classFormat,
          virtualLink: slot.classType.virtualLink,
          imageUrl: slot.classType.imageUrl,
        },
        studio: slot.classType.studio,
        location: locationData,
        instructor: slot.instructor,
        startTime: slot.startTime,
        endTime: slot.endTime,
        capacity: slot.capacity,
        bookedCount: slot.bookedCount,
        spotsLeft:
          slot.capacity === null ? null : slot.capacity - slot.bookedCount,
        status: slot.status,
      };
    });

    // Sort by distance if lat/lng provided
    if (lat && lng) {
      data.sort((a, b) => {
        if (
          a.location.distance === undefined &&
          b.location.distance === undefined
        )
          return 0;
        if (a.location.distance === undefined) return 1;
        if (b.location.distance === undefined) return -1;
        return a.location.distance - b.location.distance;
      });
    }

    return paginate(data, totalItems, page, pageSize);
  }

  /**
   * Get class slot details
   * GET /api/v1/classes/:classSlotId
   */
  async findOne(classSlotId: string): Promise<ClassSlotDetailResponse> {
    const classSlot = await this.prisma.classSlot.findUnique({
      where: { id: classSlotId },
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
            virtualLink: true,
            imageUrl: true,
            studio: {
              select: {
                id: true,
                name: true,
                slug: true,
                logoUrl: true,
                settings: true,
              },
            },
          },
        },
        location: {
          select: {
            id: true,
            name: true,
            address: true,
            city: true,
            latitude: true,
            longitude: true,
            timezone: true,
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
    });

    if (!classSlot) {
      throw new NotFoundException({
        code: 'CLASS_NOT_FOUND',
        message: 'Class not found',
      });
    }

    // Parse studio settings with defaults
    const studioSettings = {
      ...DEFAULT_STUDIO_SETTINGS,
      ...(classSlot.classType.studio.settings as object),
    };

    return {
      id: classSlot.id,
      classType: {
        id: classSlot.classType.id,
        name: classSlot.classType.name,
        description: classSlot.classType.description,
        category: classSlot.classType.category,
        subcategory: classSlot.classType.subcategory,
        level: classSlot.classType.level,
        durationMinutes: classSlot.classType.durationMinutes,
        creditCost: classSlot.classType.creditCost,
        genderRestriction: classSlot.classType.genderRestriction,
        classFormat: classSlot.classType.classFormat,
        virtualLink: classSlot.classType.virtualLink,
        imageUrl: classSlot.classType.imageUrl,
      },
      studio: {
        id: classSlot.classType.studio.id,
        name: classSlot.classType.studio.name,
        slug: classSlot.classType.studio.slug,
        logoUrl: classSlot.classType.studio.logoUrl,
        settings: {
          bookingWindow: studioSettings.bookingWindow,
          cancellation: studioSettings.cancellation,
        },
      },
      location: {
        id: classSlot.location.id,
        name: classSlot.location.name,
        address: classSlot.location.address,
        city: classSlot.location.city,
        latitude: classSlot.location.latitude
          ? Number(classSlot.location.latitude)
          : null,
        longitude: classSlot.location.longitude
          ? Number(classSlot.location.longitude)
          : null,
        timezone: classSlot.location.timezone,
      },
      instructor: classSlot.instructor,
      startTime: classSlot.startTime,
      endTime: classSlot.endTime,
      capacity: classSlot.capacity,
      bookedCount: classSlot.bookedCount,
      spotsLeft:
        classSlot.capacity === null
          ? null
          : classSlot.capacity - classSlot.bookedCount,
      status: classSlot.status,
    };
  }

  /**
   * Get available class categories
   * GET /api/v1/categories
   *
   * Uses caching (24h TTL) since categories rarely change.
   * Optimized to use database groupBy for better performance.
   */
  async getCategories(): Promise<CategoryResponse[]> {
    // Try to get from cache first
    // Use database groupBy for efficient aggregation
    const categoryGroups = await this.prisma.classType.groupBy({
      by: ['category'],
      where: {
        isActive: true,
        studio: { status: 'ACTIVE' },
      },
      _count: { _all: true },
    });

    // Get subcategories separately (still more efficient than loading all records)
    const subcategoryData = await this.prisma.classType.findMany({
      where: {
        isActive: true,
        studio: { status: 'ACTIVE' },
        subcategory: { not: null },
      },
      select: {
        category: true,
        subcategory: true,
      },
      distinct: ['category', 'subcategory'],
    });

    // Build subcategory map
    const subcategoryMap = new Map<string, Set<string>>();
    for (const item of subcategoryData) {
      const category = item.category.toLowerCase();
      if (!subcategoryMap.has(category)) {
        subcategoryMap.set(category, new Set());
      }
      if (item.subcategory) {
        subcategoryMap.get(category)!.add(item.subcategory.toLowerCase());
      }
    }

    // Transform to response
    const categories: CategoryResponse[] = categoryGroups.map((group) => {
      const category = group.category.toLowerCase();
      const subcategories = subcategoryMap.get(category);
      return {
        category,
        subcategories: subcategories ? Array.from(subcategories).sort() : [],
        count: group._count._all,
      };
    });

    const result = categories.sort((a, b) =>
      a.category.localeCompare(b.category),
    );

    return result;
  }

  /**
   * Get available filter options for class discovery
   * GET /api/v1/filter-options
   *
   * Returns categories, levels, formats, and cities derived from actual data.
   * Cached for 24h since these change infrequently.
   */
  async getFilterOptions(): Promise<FilterOptionsResponse> {
    const activeClassTypeWhere = {
      isActive: true,
      studio: { status: 'ACTIVE' as const },
    };

    const [categoryGroups, levelGroups, formatGroups, cityRecords] =
      await Promise.all([
        this.prisma.classType.groupBy({
          by: ['category'],
          where: activeClassTypeWhere,
          _count: { _all: true },
        }),
        this.prisma.classType.groupBy({
          by: ['level'],
          where: activeClassTypeWhere,
          _count: { _all: true },
        }),
        this.prisma.classType.groupBy({
          by: ['classFormat'],
          where: activeClassTypeWhere,
          _count: { _all: true },
        }),
        this.prisma.studioLocation.findMany({
          where: {
            isActive: true,
            studio: { status: 'ACTIVE' },
          },
          select: { city: true },
          distinct: ['city'],
          orderBy: { city: 'asc' },
        }),
      ]);

    const result: FilterOptionsResponse = {
      categories: categoryGroups
        .map((g) => ({ value: g.category, count: g._count._all }))
        .sort((a, b) => a.value.localeCompare(b.value)),
      levels: levelGroups
        .map((g) => ({ value: g.level, count: g._count._all }))
        .sort((a, b) => a.value.localeCompare(b.value)),
      classFormats: formatGroups
        .map((g) => ({ value: g.classFormat, count: g._count._all }))
        .sort((a, b) => a.value.localeCompare(b.value)),
      cities: cityRecords.map((r) => r.city),
    };

    return result;
  }

  /**
   * Invalidate categories cache
   * Called when admin adds/updates class types
   */
  async invalidateCategoriesCache(): Promise<void> {
    // No-op: connect Redis cache for production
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
