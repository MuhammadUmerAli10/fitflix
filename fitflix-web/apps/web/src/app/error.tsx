"use client";

import { useEffect } from "react";
import { Box, Container, Typography } from "@mui/material";
import { Button } from "@fitflix/ui";
import { ErrorOutline } from "@mui/icons-material";
import { useQueryClient } from "@tanstack/react-query";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const queryClient = useQueryClient();

  useEffect(() => {
    console.error("Error boundary caught:", error);
  }, [error]);

  const handleReset = () => {
    queryClient.clear();
    reset();
  };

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
        <ErrorOutline
          sx={{
            fontSize: 80,
            color: "error.main",
            mb: 3,
          }}
        />

        <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 600 }}>
          Something went wrong
        </Typography>

        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
          We encountered an unexpected error. This has been logged and we'll look into it.
        </Typography>

        {process.env.NODE_ENV === "development" && error.message && (
          <Box
            sx={{
              p: 2,
              mb: 4,
              backgroundColor: "error.light",
              borderRadius: 1,
              border: (theme) => `1px solid ${theme.palette.error.main}`,
            }}
          >
            <Typography variant="caption" component="pre" sx={{ textAlign: "left", overflow: "auto" }}>
              {error.message}
            </Typography>
          </Box>
        )}

        <Box sx={{ display: "flex", gap: 2 }}>
          <Button variant="contained" onClick={handleReset}>
            Try Again
          </Button>
          <Button variant="outlined" onClick={() => (window.location.href = "/dashboard")}>
            Go to Dashboard
          </Button>
        </Box>
      </Box>
    </Container>
  );
}
