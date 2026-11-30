"use client";

import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import {
  Box,
  Avatar,
  Chip,
  IconButton as MuiIconButton,
  useMediaQuery,
  Skeleton,
  Tooltip,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { Menu as MenuIcon, CreditCard, DarkMode, LightMode } from "@mui/icons-material";
import { TopNav as UITopNav, useColorMode } from "@fitflix/ui";
import Link from "next/link";
import { useAuth } from "@fitflix/auth";
import { api } from "@fitflix/api-client";

interface CustomerTopNavProps {
  onMenuToggle: () => void;
}

export function CustomerTopNav({ onMenuToggle }: CustomerTopNavProps) {
  const router = useRouter();
  const { user } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const { mode, toggleColorMode } = useColorMode();

  const { data: balanceData, isLoading: isLoadingBalance } = useQuery({
    queryKey: ["balance"],
    queryFn: () => api.ledger.getBalance(),
  });

  const firstName =
    user?.firstName || user?.email?.split("@")[0] || "User";

  return (
    <UITopNav
      height={72}
      left={
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          {isMobile && (
            <MuiIconButton onClick={onMenuToggle} edge="start" aria-label="Open menu">
              <MenuIcon />
            </MuiIconButton>
          )}
          <Link
            href="/dashboard"
            style={{
              display: "flex",
              alignItems: "center",
            }}
          >
            <Image
              src={theme.palette.mode === "light" ? "/fitflix-black.png" : "/fitflix.png"}
              alt="FitFlix"
              width={120}
              height={60}
              priority
              style={{ objectFit: "contain" }}
            />
          </Link>
        </Box>
      }
      right={
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          {isLoadingBalance ? (
            <Skeleton variant="rounded" width={110} height={32} />
          ) : (
            <Chip
              icon={<CreditCard />}
              label={`${balanceData?.credits ?? 0} credits`}
              role="link"
              aria-label={`${balanceData?.credits ?? 0} credits — view credit details`}
              sx={{
                fontWeight: 600,
                cursor: "pointer",
                "&:hover": { backgroundColor: "action.hover" },
              }}
            />
          )}
          <Tooltip title={mode === "dark" ? "Switch to light mode" : "Switch to dark mode"}>
            <MuiIconButton onClick={toggleColorMode} aria-label="Toggle theme">
              {mode === "dark" ? <LightMode fontSize="small" /> : <DarkMode fontSize="small" />}
            </MuiIconButton>
          </Tooltip>
          <Tooltip title="Profile settings">
            <Avatar
              sx={{
                width: 36,
                height: 36,
                bgcolor: "primary.main",
                cursor: "pointer",
                fontSize: 16,
                fontWeight: 600,
              }}
              onClick={() => router.push("/profile")}
              role="link"
              aria-label={`${firstName}'s profile`}
            >
              {firstName[0]?.toUpperCase()}
            </Avatar>
          </Tooltip>
        </Box>
      }
    />
  );
}
