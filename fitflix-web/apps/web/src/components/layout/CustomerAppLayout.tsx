"use client";

import { useState, useEffect } from "react";
import { useMediaQuery } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { AppShell, SIDEBAR_COLLAPSED_WIDTH } from "@fitflix/ui";
import { CustomerTopNav } from "./CustomerTopNav";
import { CustomerSidebar } from "./CustomerSidebar";

const STORAGE_KEY = "fitflix-sidebar-collapsed";

interface CustomerAppLayoutProps {
  children: React.ReactNode;
}

export function CustomerAppLayout({ children }: CustomerAppLayoutProps) {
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
            <CustomerSidebar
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
          <CustomerTopNav onMenuToggle={() => setMobileOpen(true)} />
        }
      >
        {children}
      </AppShell>

      {isMobile && (
        <CustomerSidebar
          mobileOpen={mobileOpen}
          onMobileClose={() => setMobileOpen(false)}
        />
      )}
    </>
  );
}
