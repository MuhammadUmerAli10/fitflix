"use client";

import { Box, Typography } from "@mui/material";
import { LocationOn as LocationIcon, Edit as EditIcon } from "@mui/icons-material";
import { Card, Chip, StatusPill, IconButton } from "@fitflix/ui";
import type { StudioManagedLocation } from "@fitflix/api-client";

interface LocationCardProps {
  location: StudioManagedLocation;
  onEdit: () => void;
}

export function LocationCard({ location, onEdit }: LocationCardProps) {
  return (
    <Card>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <Box sx={{ display: "flex", gap: 1.5, alignItems: "flex-start" }}>
          <LocationIcon sx={{ color: "primary.main", mt: 0.5 }} />
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>{location.name}</Typography>
            <Typography variant="body2" color="text.secondary">{location.address}</Typography>
            <Typography variant="body2" color="text.secondary">{location.city}, {location.country}</Typography>
          </Box>
        </Box>
        <IconButton size="small" onClick={onEdit} aria-label="Edit location"><EditIcon fontSize="small" /></IconButton>
      </Box>
      {location.amenities.length > 0 && (
        <Box sx={{ mt: 2, display: "flex", flexWrap: "wrap", gap: 0.5 }}>
          {location.amenities.map((amenity) => <Chip key={amenity} label={amenity} size="small" />)}
        </Box>
      )}
      <Box sx={{ mt: 1.5, display: "flex", gap: 1 }}>
        <StatusPill label={location.isActive ? "Active" : "Inactive"} status={location.isActive ? "active" : "error"} />
        <Typography variant="caption" color="text.secondary" sx={{ alignSelf: "center" }}>{location.timezone}</Typography>
      </Box>
    </Card>
  );
}
