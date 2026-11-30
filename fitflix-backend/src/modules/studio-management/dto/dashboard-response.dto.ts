/**
 * Dashboard Response DTOs
 * Blueprint Section 6.9: GET /api/v1/studio/dashboard
 */

/**
 * Single upcoming class summary
 */
export class UpcomingClassDto {
  id!: string;
  className!: string;
  startTime!: Date;
  endTime!: Date;
  instructorName!: string | null;
  locationName!: string;
  capacity!: number | null;
  bookedCount!: number;
  spotsLeft!: number | null;
}

/**
 * Today's booking summary
 */
export class TodayBookingDto {
  id!: string;
  consumerName!: string;
  className!: string;
  classStartTime!: Date;
  status!: string;
  checkedIn!: boolean;
}

/**
 * Monthly statistics
 */
export class MonthlyStatsDto {
  totalBookings!: number;
  completedBookings!: number;
  noShows!: number;
  cancelledByUser!: number;
  cancelledByStudio!: number;
  averageRating!: number | null;
  totalReviews!: number;
}

/**
 * Dashboard response with all studio stats
 */
export class DashboardResponseDto {
  todayBookings!: TodayBookingDto[];
  upcomingClasses!: UpcomingClassDto[];
  stats!: MonthlyStatsDto;
  todayClassesCount!: number;
  upcomingClassesCount!: number;
}
