"use client";

import { Box, Typography, Avatar, Chip, Rating } from "@mui/material";
import { Card } from "@fitflix/ui";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import type { StudioDetailResponse } from "@fitflix/api-client";

interface StudioDetailHeaderProps {
  studio: StudioDetailResponse;
}

export function StudioDetailHeader({ studio }: StudioDetailHeaderProps) {
  return (
    <Card noPadding>
      {studio.coverPhotoUrl ? (
        <Box component="img" src={studio.coverPhotoUrl} alt={studio.name} sx={{ width: "100%", height: { xs: 180, md: 260 }, objectFit: "cover" }} />
      ) : (
        <Box sx={{ width: "100%", height: { xs: 120, md: 160 }, background: "linear-gradient(135deg, rgba(124,58,237,0.2), rgba(167,139,250,0.1))" }} />
      )}
      <Box sx={{ p: 3 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
          <Avatar src={studio.logoUrl || undefined} alt={studio.name} sx={{ width: 64, height: 64, fontSize: 24 }}>{studio.name[0]}</Avatar>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h4" component="h1" sx={{ fontWeight: 700 }}>{studio.name}</Typography>
            {studio.rating !== null && (
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, mt: 0.5 }}>
                <Rating value={studio.rating} precision={0.5} readOnly size="small" />
                <Typography variant="body2" color="text.secondary">{studio.rating.toFixed(1)} ({studio.reviewCount} {studio.reviewCount === 1 ? "review" : "reviews"})</Typography>
              </Box>
            )}
          </Box>
        </Box>
        {studio.description && <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>{studio.description}</Typography>}
        {studio.categories.length > 0 && (
          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mb: 3 }}>
            {studio.categories.map((category) => (
              <Chip key={category} label={category.charAt(0).toUpperCase() + category.slice(1)} color="primary" size="small" variant="outlined" />
            ))}
          </Box>
        )}
        {studio.locations.length > 0 && (
          <Box>
            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>Locations</Typography>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
              {Array.from(new Map(studio.locations.map((loc) => [loc.id, loc])).values()).map((location) => (
                <Box key={location.id} sx={{ display: "flex", alignItems: "flex-start", gap: 1 }}>
                  <LocationOnIcon sx={{ fontSize: 18, color: "text.secondary", mt: 0.25 }} />
                  <Box>
                    <Typography variant="body2">{location.name}</Typography>
                    <Typography variant="body2" color="text.secondary">{location.address}, {location.city}</Typography>
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>
        )}
        <Box sx={{ mt: 3, p: 2, borderRadius: 1, bgcolor: "action.hover" }}>
          <Typography variant="subtitle2" gutterBottom>Booking Policy</Typography>
          <Typography variant="body2" color="text.secondary">
            Book up to {studio.settings.bookingWindow.advanceDays} days in advance. Free cancellation up to {studio.settings.cancellation.freeWindowHours} hours before class.
          </Typography>
        </Box>
      </Box>
    </Card>
  );
}
