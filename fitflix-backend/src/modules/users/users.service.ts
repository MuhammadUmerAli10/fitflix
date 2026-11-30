import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { UpdateProfileDto } from './dto/index.js';
import type { ProfileResponseDto } from './dto/user-response.dto.js';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Get full user data including profile and credit balance
   */
  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        consumerProfile: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const profile = user.consumerProfile;

    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        status: user.status,
        emailVerified: user.emailVerified,
        createdAt: user.createdAt,
      },
      profile: profile
        ? {
            id: profile.id,
            firstName: profile.firstName,
            lastName: profile.lastName,
            phone: profile.phone,
            gender: profile.gender,
            dateOfBirth: profile.dateOfBirth,
            preferredLocale: profile.preferredLocale,
            profilePhotoUrl: profile.profilePhotoUrl,
          }
        : null,
      balance: profile
        ? { credits: profile.credits }
        : null,
    };
  }

  /**
   * Update consumer profile
   */
  async updateProfile(
    userId: string,
    dto: UpdateProfileDto,
  ): Promise<ProfileResponseDto> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { consumerProfile: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (!user.consumerProfile) {
      throw new NotFoundException('Consumer profile not found');
    }

    const updateData: Record<string, unknown> = {};
    if (dto.firstName !== undefined) updateData.firstName = dto.firstName.trim();
    if (dto.lastName !== undefined) updateData.lastName = dto.lastName.trim();
    if (dto.phone !== undefined) updateData.phone = dto.phone;
    if (dto.gender !== undefined) updateData.gender = dto.gender;
    if (dto.dateOfBirth !== undefined) updateData.dateOfBirth = new Date(dto.dateOfBirth);

    const updatedProfile = await this.prisma.consumerProfile.update({
      where: { userId },
      data: updateData,
    });

    return {
      id: updatedProfile.id,
      firstName: updatedProfile.firstName,
      lastName: updatedProfile.lastName,
      phone: updatedProfile.phone,
      gender: updatedProfile.gender,
      dateOfBirth: updatedProfile.dateOfBirth,
      preferredLocale: updatedProfile.preferredLocale,
      profilePhotoUrl: updatedProfile.profilePhotoUrl,
    };
  }

  async findById(userId: string) {
    return this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        consumerProfile: true,
        adminProfile: true,
      },
    });
  }

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });
  }
}
