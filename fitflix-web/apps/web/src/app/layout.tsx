import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Providers } from "@/components/Providers";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "FitFlix",
  description: "FitFlix - Fitness & Wellness Platform",
  icons: {
    icon: "/fitflix.ico",
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const themeMode =
    (cookieStore.get("fitflix-theme-mode")?.value as "light" | "dark") ||
    "light";

  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Providers defaultMode={themeMode}>{children}</Providers>
      </body>
    </html>
  );
}
