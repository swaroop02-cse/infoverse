import type { Metadata } from "next";
import "./globals.css";
import { AppProviders } from "@/components/providers/app-providers";

export const metadata: Metadata = {
  title: {
    default: "INFOVERSE — Your Protection, Your Future.",
    template: "%s | INFOVERSE",
  },
  description:
    "Discover, compare, calculate estimated premiums, and manage health, life, motor, travel, home, and business insurance policies on INFOVERSE.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#F5F8FF] text-[#101D3A] dark:bg-[#0b1224] dark:text-slate-100">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
