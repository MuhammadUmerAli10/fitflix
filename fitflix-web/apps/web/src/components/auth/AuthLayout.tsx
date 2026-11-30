"use client";

import Image from "next/image";
import Link from "next/link";
import { Box, Container, Typography, Tooltip } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { DarkMode, LightMode } from "@mui/icons-material";
import { Card, IconButton, useColorMode } from "@fitflix/ui";
import { ReactNode } from "react";

interface AuthLayoutProps {
  children: ReactNode;
  title: string;
  subtitle?: string;
}

export function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
  const theme = useTheme();
  const { mode, toggleColorMode } = useColorMode();

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        backgroundColor: "background.default",
        padding: 2,
      }}
    >
      <Tooltip title={mode === "dark" ? "Switch to light mode" : "Switch to dark mode"}>
        <IconButton
          onClick={toggleColorMode}
          aria-label="Toggle theme"
          sx={{
            position: "absolute",
            top: 16,
            right: 16,
            color: "text.secondary",
            "&:hover": { color: "text.primary" },
          }}
        >
          {mode === "dark" ? <LightMode /> : <DarkMode />}
        </IconButton>
      </Tooltip>
      <Container maxWidth="sm">
        <Box sx={{ textAlign: "center", mb: 3 }}>
          <Box sx={{ mb: 1, display: "flex", justifyContent: "center" }}>
            <Link href="/">
              <Image
                src={theme.palette.mode === "light" ? "/fitflix-black.png" : "/fitflix.png"}
                alt="FitFlix"
                width={360}
                height={108}
                style={{ objectFit: "contain" }}
                priority
              />
            </Link>
          </Box>
          {subtitle && (
            <Typography variant="body1" sx={{ color: "text.secondary" }}>
              {subtitle}
            </Typography>
          )}
        </Box>

        <Card
          sx={{
            padding: 4,
            boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
          }}
        >
          <Typography
            variant="h5"
            component="h2"
            sx={{ mb: 3, fontWeight: 600 }}
          >
            {title}
          </Typography>
          {children}
        </Card>
      </Container>
    </Box>
  );
}
