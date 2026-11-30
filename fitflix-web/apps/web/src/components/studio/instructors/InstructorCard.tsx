"use client";

import { Box, Typography, Avatar } from "@mui/material";
import { Edit as EditIcon } from "@mui/icons-material";
import { Card, Chip, StatusPill, IconButton } from "@fitflix/ui";
import type { Instructor } from "@fitflix/api-client";

interface InstructorCardProps {
  instructor: Instructor;
  onEdit: () => void;
}

export function InstructorCard({ instructor, onEdit }: InstructorCardProps) {
  return (
    <Card>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
          <Avatar src={instructor.photoUrl || undefined} sx={{ width: 56, height: 56, bgcolor: "primary.main" }}>{instructor.name[0]?.toUpperCase()}</Avatar>
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>{instructor.name}</Typography>
            {instructor.bio && <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{instructor.bio.length > 80 ? `${instructor.bio.substring(0, 80)}...` : instructor.bio}</Typography>}
          </Box>
        </Box>
        <IconButton size="small" onClick={onEdit} aria-label="Edit instructor"><EditIcon fontSize="small" /></IconButton>
      </Box>
      <Box sx={{ mt: 2, display: "flex", flexWrap: "wrap", gap: 0.5 }}>
        {instructor.specialties.map((specialty) => <Chip key={specialty} label={specialty} size="small" />)}
      </Box>
      <Box sx={{ mt: 1.5 }}>
        <StatusPill label={instructor.isActive ? "Active" : "Inactive"} status={instructor.isActive ? "active" : "error"} />
      </Box>
    </Card>
  );
}
