"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  Box,
  Typography,
  Avatar,
  Tooltip,
  useMediaQuery,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { Menu as MenuIcon, DarkMode, LightMode } from "@mui/icons-material";
import { TopNav as UITopNav, IconButton, useColorMode } from "@fitflix/ui";
import { useAuth } from "@fitflix/auth";

interface StudioTopNavProps {
  onMenuToggle: () => void;
}

export function StudioTopNav({ onMenuToggle }: StudioTopNavProps) {
  const router = useRouter();
  const { user } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const { mode, toggleColorMode } = useColorMode();

  const displayName = user
    ? [user.firstName, user.lastName].filter(Boolean).join(" ") || user.email?.split("@")[0] || "Studio"
    : "Studio";

  return (
    <UITopNav
      height={72}
      left={
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          {isMobile && (
            <IconButton onClick={onMenuToggle} edge="start">
              <MenuIcon />
            </IconButton>
          )}
          <Box
            onClick={() => router.push("/studio/dashboard")}
            sx={{
              display: "flex",
              alignItems: "center",
              cursor: "pointer",
            }}
          >
            <Image
              src={theme.palette.mode === "light" ? "/fitflix-black.png" : "/fitflix.png"}
              alt="FitFlix Studio"
              width={120}
              height={60}
              priority
              style={{ objectFit: "contain" }}
            />
          </Box>
        </Box>
      }
      right={
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Tooltip title={mode === "dark" ? "Switch to light mode" : "Switch to dark mode"}>
            <IconButton onClick={toggleColorMode} aria-label="Toggle theme">
              {mode === "dark" ? <LightMode fontSize="small" /> : <DarkMode fontSize="small" />}
            </IconButton>
          </Tooltip>
          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
            {displayName}
          </Typography>
          <Avatar
            sx={{
              width: 36,
              height: 36,
              bgcolor: "primary.main",
              fontSize: 16,
              fontWeight: 600,
            }}
          >
            {displayName[0]?.toUpperCase()}
          </Avatar>
        </Box>
      }
    />
  );
}
