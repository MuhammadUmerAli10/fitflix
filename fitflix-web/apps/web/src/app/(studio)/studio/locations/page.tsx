"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Box, Typography, Grid } from "@mui/material";
import { Add as AddIcon } from "@mui/icons-material";
import { Button, Skeleton, EmptyState, Modal, PageContainer } from "@fitflix/ui";
import { api } from "@fitflix/api-client";
import { LocationCard } from "@/components/studio/locations/LocationCard";
import { LocationForm } from "@/components/studio/locations/LocationForm";
import type { StudioManagedLocation } from "@fitflix/api-client";

export default function LocationsPage() {
  const [formOpen, setFormOpen] = useState(false);
  const [editingLocation, setEditingLocation] = useState<StudioManagedLocation | null>(null);

  const { data: locations, isLoading } = useQuery({
    queryKey: ["studio", "locations"],
    queryFn: () => api.studioManagement.getLocations(),
  });

  const handleEdit = (location: StudioManagedLocation) => { setEditingLocation(location); setFormOpen(true); };
  const handleClose = () => { setFormOpen(false); setEditingLocation(null); };

  return (
    <PageContainer maxWidth="xl">
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>Locations</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setFormOpen(true)}>Add Location</Button>
      </Box>

      {isLoading ? (
        <Grid container spacing={3}>
          {[1, 2, 3].map((i) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={i}><Skeleton height={200} sx={{ borderRadius: 2 }} /></Grid>
          ))}
        </Grid>
      ) : !locations || locations.length === 0 ? (
        <EmptyState title="No locations yet" description="Add your first location to get started." />
      ) : (
        <Grid container spacing={3}>
          {locations.map((location) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={location.id}>
              <LocationCard location={location} onEdit={() => handleEdit(location)} />
            </Grid>
          ))}
        </Grid>
      )}

      <Modal open={formOpen} onClose={handleClose} title={editingLocation ? "Edit Location" : "Add Location"}>
        <LocationForm existingLocation={editingLocation} onSuccess={handleClose} />
      </Modal>
    </PageContainer>
  );
}
