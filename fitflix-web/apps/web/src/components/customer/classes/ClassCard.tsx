"use client";

import { Typography, Box, Avatar } from "@mui/material";
import { Card, Button, StatusPill, Chip } from "@fitflix/ui";
import { useRouter } from "next/navigation";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import PersonIcon from "@mui/icons-material/Person";
import FitnessCenterIcon from "@mui/icons-material/FitnessCenter";
import { formatDate, formatTime, formatDuration, formatCredits } from "@/lib/utils/formatters";
import type { ClassSlotResponse } from "@fitflix/api-client";

interface ClassCardProps {
  classData: ClassSlotResponse;
}

export function ClassCard({ classData }: ClassCardProps) {
  const router = useRouter();

  const spotsLeft = classData.spotsLeft ?? 0;
  const isFull = classData.capacity !== null && spotsLeft <= 0;
  const imageUrl = classData.classType.imageUrl;

  return (
    <Card
      interactive
      noPadding
      onClick={() => router.push(`/classes/${classData.id}`)}
      sx={{ height: "100%", display: "flex", flexDirection: "column" }}
    >
      {imageUrl ? (
        <Box
          component="img"
          src={imageUrl}
          alt={classData.classType.name}
          sx={{
            width: "100%",
            height: 160,
            objectFit: "cover",
          }}
        />
      ) : (
        <Box
          sx={{
            width: "100%",
            height: 100,
            background: "linear-gradient(135deg, rgba(124,58,237,0.15), rgba(167,139,250,0.1))",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <FitnessCenterIcon sx={{ fontSize: 36, color: "primary.main", opacity: 0.5 }} />
        </Box>
      )}

      <Box sx={{ p: 2, flex: 1, display: "flex", flexDirection: "column" }}>
        <Box sx={{ mb: 1.5 }}>
          <Chip
            label={classData.classType.category}
            size="small"
            color="primary"
            sx={{ mb: 1 }}
          />
          <Typography variant="subtitle1" component="div" sx={{ fontWeight: 600, lineHeight: 1.3 }}>
            {classData.classType.name}
          </Typography>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}>
          <Avatar
            src={classData.studio.logoUrl || undefined}
            alt={classData.studio.name}
            sx={{ width: 24, height: 24, fontSize: 12 }}
          >
            {classData.studio.name[0]}
          </Avatar>
          <Typography variant="body2" color="text.secondary" noWrap>
            {classData.studio.name}
          </Typography>
        </Box>

        <Box sx={{ mb: 1.5, display: "flex", flexDirection: "column", gap: 0.5 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <LocationOnIcon sx={{ fontSize: 16, color: "text.secondary" }} />
            <Typography variant="body2" color="text.secondary">
              {classData.location.city}
            </Typography>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <CalendarTodayIcon sx={{ fontSize: 16, color: "text.secondary" }} />
            <Typography variant="body2" color="text.secondary" suppressHydrationWarning>
              {formatDate(classData.startTime)} at {formatTime(classData.startTime)}
            </Typography>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <AccessTimeIcon sx={{ fontSize: 16, color: "text.secondary" }} />
            <Typography variant="body2" color="text.secondary">
              {formatDuration(classData.classType.durationMinutes)}
            </Typography>
          </Box>
          {classData.instructor && (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              {classData.instructor.photoUrl ? (
                <Avatar
                  src={classData.instructor.photoUrl}
                  alt={classData.instructor.name}
                  sx={{ width: 16, height: 16, fontSize: 8 }}
                />
              ) : (
                <PersonIcon sx={{ fontSize: 16, color: "text.secondary" }} />
              )}
              <Typography variant="body2" color="text.secondary">
                {classData.instructor.name}
              </Typography>
            </Box>
          )}
        </Box>

        <Box sx={{ mt: "auto", pt: 1.5 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.5 }}>
            <Typography variant="body2" fontWeight="bold">
              {formatCredits(classData.classType.creditCost)}
            </Typography>
            {!isFull && classData.spotsLeft !== null && (
              <StatusPill
                status={spotsLeft <= 3 ? "warning" : "success"}
                label={`${spotsLeft} ${spotsLeft === 1 ? "spot" : "spots"} left`}
                pulse={spotsLeft <= 3}
              />
            )}
          </Box>

          <Button
            variant={isFull ? "outlined" : "contained"}
            fullWidth
            size="small"
            disabled={isFull}
          >
            {isFull ? "Full" : "View Class"}
          </Button>
        </Box>
      </Box>
    </Card>
  );
}
