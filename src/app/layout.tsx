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
      <body className="min-h-full flex flex-col bg-[#F6ECE9] text-[#1D1313] dark:bg-[#140E10] dark:text-slate-100">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
