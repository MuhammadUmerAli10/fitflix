"use client";

import { Box, Container, Typography } from "@mui/material";
import { Button } from "@fitflix/ui";
import { SearchOff } from "@mui/icons-material";
import { useRouter } from "next/navigation";

export default function NotFound() {
  const router = useRouter();

  return (
    <Container maxWidth="sm">
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
          textAlign: "center",
          py: 4,
        }}
      >
        <SearchOff
          sx={{
            fontSize: 80,
            color: "text.secondary",
            mb: 3,
          }}
        />

        <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 600 }}>
          Page Not Found
        </Typography>

        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </Typography>

        <Button
          variant="contained"
          onClick={() => router.push("/dashboard")}
        >
          Back to Dashboard
        </Button>
      </Box>
    </Container>
  );
}
