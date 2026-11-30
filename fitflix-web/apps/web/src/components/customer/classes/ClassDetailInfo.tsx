"use client";

import { Box, Typography, Divider } from "@mui/material";
import { Card } from "@fitflix/ui";
import type { ClassSlotResponse } from "@fitflix/api-client";
import { formatTime, formatDuration } from "@/lib/utils/formatters";
import { getDayLabel } from "@/lib/utils/dateHelpers";
import { InfoRow } from "@/components/customer/shared/InfoRow";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import PeopleIcon from "@mui/icons-material/People";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import CancelIcon from "@mui/icons-material/Cancel";

interface ClassDetailInfoProps {
  classData: ClassSlotResponse;
}

export function ClassDetailInfo({ classData }: ClassDetailInfoProps) {
  const startTime = new Date(classData.startTime);
  const endTime = new Date(classData.endTime);

  const formatDateLong = (date: Date) => {
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  const spotsLeft = classData.spotsLeft ?? 0;

  return (
    <Card>
      <Box sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Class Details
        </Typography>

        <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
          <InfoRow icon={<CalendarTodayIcon />} label="Date" value={formatDateLong(startTime)} />
          <InfoRow icon={<AccessTimeIcon />} label="Time" value={`${formatTime(startTime)} - ${formatTime(endTime)}`} />
          <InfoRow icon={<AccessTimeIcon />} label="Duration" value={formatDuration(classData.classType.durationMinutes)} />
          <InfoRow
            icon={<LocationOnIcon />}
            label="Location"
            value={
              <>
                <Typography variant="body2">{classData.location.name}</Typography>
                <Typography variant="body2" color="text.secondary">{classData.location.address}</Typography>
                <Typography variant="body2" color="text.secondary">{classData.location.city}</Typography>
              </>
            }
          />
          <InfoRow
            icon={<PeopleIcon />}
            label="Availability"
            value={
              classData.capacity !== null
                ? `${spotsLeft} of ${classData.capacity} spots available`
                : "Unlimited capacity"
            }
          />
          <InfoRow icon={<AttachMoneyIcon />} label="Credits Required" value={`${classData.classType.creditCost} credits`} />
          <>
            <Divider sx={{ my: 1 }} />
            <InfoRow
              icon={<CancelIcon />}
              label="Cancellation Policy"
              value={
                <>
                  <Typography variant="body2">
                    Free cancellation up to 24 hours before class starts.
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    Late cancellations may result in partial or no credit refund.
                  </Typography>
                </>
              }
            />
          </>
        </Box>
      </Box>
    </Card>
  );
}
