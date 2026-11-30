import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { InstructorDetailResponse } from './dto/index.js';

@Injectable()
export class InstructorsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Get instructor details by ID
   * GET /api/v1/instructors/:instructorId
   */
  async findOne(instructorId: string): Promise<InstructorDetailResponse> {
    const instructor = await this.prisma.instructor.findUnique({
      where: { id: instructorId },
      include: {
        studio: {
          select: {
            id: true,
            name: true,
            slug: true,
            logoUrl: true,
            status: true,
          },
        },
        classSlots: {
          where: {
            status: 'SCHEDULED',
            startTime: { gte: new Date() },
          },
          take: 10,
          orderBy: { startTime: 'asc' },
          include: {
            classType: {
              select: {
                name: true,
                category: true,
              },
            },
            location: {
              select: {
                id: true,
                name: true,
                city: true,
              },
            },
          },
        },
      },
    });

    if (!instructor || !instructor.isActive) {
      throw new NotFoundException({
        code: 'INSTRUCTOR_NOT_FOUND',
        message: 'Instructor not found',
      });
    }

    // Check if studio is active
    if (!['ACTIVE', 'PAUSED'].includes(instructor.studio.status)) {
      throw new NotFoundException({
        code: 'INSTRUCTOR_NOT_FOUND',
        message: 'Instructor not found',
      });
    }

    return {
      id: instructor.id,
      name: instructor.name,
      bio: instructor.bio,
      photoUrl: instructor.photoUrl,
      specialties: instructor.specialties,
      studio: {
        id: instructor.studio.id,
        name: instructor.studio.name,
        slug: instructor.studio.slug,
        logoUrl: instructor.studio.logoUrl,
      },
      upcomingClasses: instructor.classSlots.map((slot) => ({
        id: slot.id,
        name: slot.classType.name,
        category: slot.classType.category,
        startTime: slot.startTime,
        location: slot.location,
      })),
    };
  }
}
