"use client";

import { ReactNode } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { queryClient } from "@fitflix/api-client";
import { FitFlixThemeProvider } from "@fitflix/ui";
import { AuthProvider } from "@fitflix/auth";

export function Providers({
  children,
  defaultMode = "light",
}: {
  children: ReactNode;
  defaultMode?: "light" | "dark";
}) {
  return (
    <QueryClientProvider client={queryClient}>
      <FitFlixThemeProvider defaultMode={defaultMode}>
        <AuthProvider>
          {children}
          {process.env.NODE_ENV === 'development' && <ReactQueryDevtools initialIsOpen={false} />}
        </AuthProvider>
      </FitFlixThemeProvider>
    </QueryClientProvider>
  );
}
