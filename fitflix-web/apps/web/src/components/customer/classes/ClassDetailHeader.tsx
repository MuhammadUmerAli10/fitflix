"use client";

import { Box, Typography, Avatar, Chip } from "@mui/material";
import { Card } from "@fitflix/ui";
import { useRouter } from "next/navigation";
import FitnessCenterIcon from "@mui/icons-material/FitnessCenter";
import type { ClassSlotResponse } from "@fitflix/api-client";
import { formatEnumLabel } from "@/lib/utils/formatters";

interface ClassDetailHeaderProps {
  classData: ClassSlotResponse;
}

export function ClassDetailHeader({ classData }: ClassDetailHeaderProps) {
  const router = useRouter();
  const imageUrl = classData.classType.imageUrl;

  return (
    <Card noPadding>
      {imageUrl ? (
        <Box
          component="img"
          src={imageUrl}
          alt={classData.classType.name}
          sx={{
            width: "100%",
            height: { xs: 180, md: 240 },
            objectFit: "cover",
          }}
        />
      ) : (
        <Box
          sx={{
            width: "100%",
            height: { xs: 120, md: 160 },
            background: "linear-gradient(135deg, rgba(124,58,237,0.2), rgba(167,139,250,0.1))",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <FitnessCenterIcon sx={{ fontSize: 48, color: "primary.main", opacity: 0.4 }} />
        </Box>
      )}

      <Box sx={{ p: 3 }}>
        <Box sx={{ display: "flex", gap: 1, mb: 2 }}>
          <Chip label={classData.classType.category} color="primary" size="small" />
          <Chip label={formatEnumLabel(classData.classType.level)} variant="outlined" size="small" />
        </Box>

        <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 700 }}>
          {classData.classType.name}
        </Typography>

        {classData.classType.description && (
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            {classData.classType.description}
          </Typography>
        )}

        <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, gap: 3 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Box
              sx={{ display: "flex", alignItems: "center", gap: 2, cursor: "pointer" }}
              onClick={() => router.push(`/studios/${classData.studio.slug}`)}
            >
              <Avatar
                src={classData.studio.logoUrl || undefined}
                alt={classData.studio.name}
                sx={{ width: 48, height: 48 }}
              >
                {classData.studio.name[0]}
              </Avatar>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Studio
                </Typography>
                <Typography variant="body1" fontWeight="medium" color="primary">
                  {classData.studio.name}
                </Typography>
              </Box>
            </Box>
          </Box>

          {classData.instructor && (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Avatar
                  src={classData.instructor.photoUrl || undefined}
                  alt={classData.instructor.name}
                  sx={{ width: 48, height: 48 }}
                >
                  {classData.instructor.name[0]}
                </Avatar>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Instructor
                  </Typography>
                  <Typography variant="body1" fontWeight="medium">
                    {classData.instructor.name}
                  </Typography>
                </Box>
              </Box>
            </Box>
          )}
        </Box>
      </Box>
    </Card>
  );
}
