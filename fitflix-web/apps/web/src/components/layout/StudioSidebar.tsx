"use client";

import { useRouter, usePathname } from "next/navigation";
import { Box, useMediaQuery } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import {
  Dashboard as DashboardIcon,
  EventNote as EventNoteIcon,
  BookOnline as BookOnlineIcon,
  Person as PersonIcon,
  LocationOn as LocationOnIcon,
  Settings as SettingsIcon,
  Logout as LogoutIcon,
} from "@mui/icons-material";
import { Sidebar, type SidebarItem, Drawer, Button } from "@fitflix/ui";
import { useAuth } from "@fitflix/auth";

const SIDEBAR_ITEMS: SidebarItem[] = [
  { id: "dashboard", label: "Dashboard", icon: <DashboardIcon /> },
  { id: "classes", label: "Classes", icon: <EventNoteIcon /> },
  { id: "bookings", label: "Bookings", icon: <BookOnlineIcon /> },
  { id: "instructors", label: "Instructors", icon: <PersonIcon /> },
  { id: "locations", label: "Locations", icon: <LocationOnIcon /> },
  { id: "settings", label: "Settings", icon: <SettingsIcon /> },
];

function getActiveId(pathname: string): string {
  // URLs are /studio/dashboard, /studio/classes, etc.
  const segments = pathname.split("/");
  // segments[0] = "", segments[1] = "studio", segments[2] = the page
  const segment = segments[2] || "dashboard";
  return SIDEBAR_ITEMS.some((item) => item.id === segment)
    ? segment
    : "dashboard";
}

interface StudioSidebarProps {
  mobileOpen: boolean;
  onMobileClose: () => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

export function StudioSidebar({
  mobileOpen,
  onMobileClose,
  collapsed = false,
  onToggleCollapse,
}: StudioSidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { logout } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const activeId = getActiveId(pathname);

  const handleItemClick = (id: string) => {
    router.push(`/studio/${id}`);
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
