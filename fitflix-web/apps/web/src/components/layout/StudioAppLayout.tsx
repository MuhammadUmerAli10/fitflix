"use client";

import { useState, useEffect } from "react";
import { useMediaQuery } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { AppShell, SIDEBAR_COLLAPSED_WIDTH } from "@fitflix/ui";
import { StudioTopNav } from "./StudioTopNav";
import { StudioSidebar } from "./StudioSidebar";

const STORAGE_KEY = "fitflix-studio-sidebar-collapsed";

interface StudioAppLayoutProps {
  children: React.ReactNode;
}

export function StudioAppLayout({ children }: StudioAppLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "true") setCollapsed(true);
  }, []);

  const handleToggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem(STORAGE_KEY, String(next));
      return next;
    });
  };

  const sidebarWidth = collapsed ? SIDEBAR_COLLAPSED_WIDTH : 260;

  return (
    <>
      <AppShell
        sidebar={
          !isMobile ? (
            <StudioSidebar
              mobileOpen={false}
              onMobileClose={() => {}}
              collapsed={collapsed}
              onToggleCollapse={handleToggleCollapse}
            />
          ) : undefined
        }
        sidebarWidth={sidebarWidth}
        topNavHeight={72}
        topNav={
          <StudioTopNav onMenuToggle={() => setMobileOpen(true)} />
        }
      >
        {children}
      </AppShell>

      {isMobile && (
        <StudioSidebar
          mobileOpen={mobileOpen}
          onMobileClose={() => setMobileOpen(false)}
        />
      )}
    </>
  );
}
