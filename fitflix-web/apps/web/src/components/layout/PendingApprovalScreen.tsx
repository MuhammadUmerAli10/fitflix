"use client";

import { Box, Typography, Card, CardContent } from "@mui/material";
import { PageContainer, Button } from "@fitflix/ui";
import { useAuth } from "@fitflix/auth";
import {
  HourglassEmpty as PendingIcon,
  Block as SuspendedIcon,
  Logout as LogoutIcon,
} from "@mui/icons-material";

interface PendingApprovalScreenProps {
  suspended?: boolean;
}

export function PendingApprovalScreen({ suspended = false }: PendingApprovalScreenProps) {
  const { logout } = useAuth();

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: "background.default",
        p: 3,
      }}
    >
      <PageContainer maxWidth="sm">
        <Card>
          <CardContent sx={{ textAlign: "center", py: 6, px: 4 }}>
            {suspended ? (
              <SuspendedIcon sx={{ fontSize: 64, color: "error.main", mb: 2 }} />
            ) : (
              <PendingIcon sx={{ fontSize: 64, color: "warning.main", mb: 2 }} />
            )}

            <Typography variant="h4" sx={{ fontWeight: 700, mb: 2 }} color="text.primary">
              {suspended ? "Studio Suspended" : "Pending Approval"}
            </Typography>

            <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
              {suspended
                ? "Your studio has been suspended. Please contact FitFlix support for more information."
                : "Your studio registration is being reviewed by the FitFlix team. We'll notify you once your studio is approved and ready to go."}
            </Typography>

            {!suspended && (
              <Box sx={{ mb: 4, p: 3, bgcolor: "background.default", borderRadius: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }} color="text.primary">
                  What happens next?
                </Typography>
                <Box sx={{ textAlign: "left" }}>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                    1. Our team reviews your studio details
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                    2. Once approved, you can set up locations, classes, and instructors
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    3. Your studio goes live and starts accepting bookings
                  </Typography>
                </Box>
              </Box>
            )}

            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Need help? Contact us at{" "}
              <Typography component="span" variant="body2" color="primary">
                support@fitflix.lt
              </Typography>
            </Typography>

            <Button
              variant="outlined"
              color="error"
              startIcon={<LogoutIcon />}
              onClick={logout}
            >
              Log Out
            </Button>
          </CardContent>
        </Card>
      </PageContainer>
    </Box>
  );
}
