"use client";

import { Box, Typography, Avatar, Rating, Stack, Chip } from "@mui/material";
import { Card, Button } from "@fitflix/ui";
import NextLink from "next/link";
import StorefrontIcon from "@mui/icons-material/Storefront";
import PlaceIcon from "@mui/icons-material/Place";
import FitnessCenterIcon from "@mui/icons-material/FitnessCenter";
import type { StudioListItem } from "@fitflix/api-client";

interface StudioGridCardProps {
  studio: StudioListItem;
}

export function StudioGridCard({ studio }: StudioGridCardProps) {
  const location = studio.locations[0];

  return (
    <Card interactive noPadding sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      {studio.coverPhotoUrl ? (
        <Box component="img" src={studio.coverPhotoUrl} alt={studio.name} sx={{ width: "100%", height: 160, objectFit: "cover" }} />
      ) : (
        <Box sx={{ width: "100%", height: 100, background: "linear-gradient(135deg, rgba(124,58,237,0.15), rgba(167,139,250,0.1))", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <StorefrontIcon sx={{ fontSize: 36, color: "primary.main", opacity: 0.5 }} />
        </Box>
      )}
      <Box sx={{ p: 2, flex: 1, display: "flex", flexDirection: "column" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1.5 }}>
          <Avatar src={studio.logoUrl || undefined} variant="rounded" sx={{ width: 40, height: 40, bgcolor: "primary.main" }}>
            <FitnessCenterIcon sx={{ fontSize: 20 }} />
          </Avatar>
          <Typography variant="subtitle1" sx={{ fontWeight: 600, lineHeight: 1.3 }}>{studio.name}</Typography>
        </Box>
        {studio.rating !== null ? (
          <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mb: 1 }}>
            <Rating value={studio.rating} precision={0.5} size="small" readOnly />
            <Typography variant="caption" color="text.secondary">({studio.reviewCount})</Typography>
          </Stack>
        ) : (
          <Typography variant="caption" color="text.secondary" sx={{ mb: 1 }}>No reviews yet</Typography>
        )}
        <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap sx={{ mb: 1.5 }}>
          {studio.categories.slice(0, 3).map((cat) => (
            <Chip key={cat} label={cat.charAt(0).toUpperCase() + cat.slice(1).toLowerCase()} size="small" variant="outlined" />
          ))}
        </Stack>
        {location && (
          <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mb: 1 }}>
            <PlaceIcon sx={{ fontSize: 16, color: "text.secondary" }} />
            <Typography variant="body2" color="text.secondary" noWrap>
              {location.city}{location.address ? ` \u00B7 ${location.address}` : ""}{studio.distance !== undefined && ` \u00B7 ${studio.distance.toFixed(1)} km`}
            </Typography>
          </Stack>
        )}
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
          {studio.classCount} {studio.classCount === 1 ? "class" : "classes"} available
        </Typography>
        <Box sx={{ mt: "auto", pt: 1 }}>
          <Button component={NextLink} href={`/studios/${studio.slug}`} variant="contained" fullWidth size="small" sx={{ color: "primary.contrastText" }}>View Studio</Button>
        </Box>
      </Box>
    </Card>
  );
}
