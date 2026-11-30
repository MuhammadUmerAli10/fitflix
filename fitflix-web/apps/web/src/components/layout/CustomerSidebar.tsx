"use client";

import { useRouter, usePathname } from "next/navigation";
import { Box, useMediaQuery } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import {
  Dashboard as DashboardIcon,
  FitnessCenter as FitnessCenterIcon,
  EventNote as EventNoteIcon,
  Person as PersonIcon,
  Storefront as StorefrontIcon,
  AccountBalanceWallet as WalletIcon,
  Logout as LogoutIcon,
} from "@mui/icons-material";
import { Sidebar, type SidebarItem, Drawer, Button } from "@fitflix/ui";
import { useAuth } from "@fitflix/auth";

const SIDEBAR_ITEMS: SidebarItem[] = [
  { id: "dashboard", label: "Dashboard", icon: <DashboardIcon /> },
  { id: "classes", label: "Browse Classes", icon: <FitnessCenterIcon /> },
  { id: "studios", label: "Studios", icon: <StorefrontIcon /> },
  { id: "bookings", label: "My Bookings", icon: <EventNoteIcon /> },
  { id: "credits", label: "Credits", icon: <WalletIcon /> },
  { id: "profile", label: "Profile", icon: <PersonIcon /> },
];

function getActiveId(pathname: string): string {
  const segment = pathname.split("/")[1] || "dashboard";
  return SIDEBAR_ITEMS.some((item) => item.id === segment)
    ? segment
    : "dashboard";
}

interface CustomerSidebarProps {
  mobileOpen: boolean;
  onMobileClose: () => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

export function CustomerSidebar({
  mobileOpen,
  onMobileClose,
  collapsed = false,
  onToggleCollapse,
}: CustomerSidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { logout } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const activeId = getActiveId(pathname);

  const handleItemClick = (id: string) => {
    router.push(`/${id}`);
    if (isMobile) onMobileClose();
  };

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  const sidebarContent = (
    <Sidebar
      items={SIDEBAR_ITEMS}
      activeId={activeId}
      onItemClick={handleItemClick}
      collapsed={isMobile ? false : collapsed}
      onToggleCollapse={isMobile ? undefined : onToggleCollapse}
      footer={
        <Button
          variant="text"
          color="error"
          startIcon={<LogoutIcon />}
          onClick={handleLogout}
          fullWidth
          sx={{ justifyContent: "flex-start" }}
        >
          Logout
        </Button>
      }
    />
  );

  if (isMobile) {
    return (
      <Drawer
        open={mobileOpen}
        onClose={onMobileClose}
        anchor="left"
        width={260}
        sx={{ "& .MuiDrawer-paper": { p: 0 } }}
      >
        <Box sx={{ height: "100%", p: 0 }}>{sidebarContent}</Box>
      </Drawer>
    );
  }

  return sidebarContent;
}
