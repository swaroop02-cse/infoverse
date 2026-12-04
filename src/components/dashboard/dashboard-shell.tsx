"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  Bell,
  Bookmark,
  ClipboardList,
  Compass,
  CreditCard,
  FileArchive,
  FileCheck2,
  FilePlus2,
  GitCompareArrows,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  RefreshCw,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sun,
  User,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { InfoverseLogo } from "@/components/brand/infoverse-logo";
import { Button } from "@/components/ui/button";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import type { Profile } from "@/types/database";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard Overview", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/policies", label: "My Policies", icon: ShieldCheck },
  { href: "/dashboard/explore", label: "Explore Insurance", icon: Compass },
  { href: "/dashboard/compare", label: "Compare Policies", icon: GitCompareArrows },
  { href: "/dashboard/applications", label: "My Applications", icon: FilePlus2 },
  { href: "/dashboard/payments", label: "My Payments", icon: CreditCard },
  { href: "/dashboard/claims", label: "My Claims", icon: ClipboardList },
  { href: "/dashboard/documents", label: "My Documents", icon: FileArchive },
  { href: "/dashboard/renewals", label: "Renewals", icon: RefreshCw },
  { href: "/dashboard/family", label: "Family & Nominees", icon: Users },
  { href: "/dashboard/kyc", label: "KYC Verification", icon: FileCheck2 },
  { href: "/dashboard/quotes", label: "Saved Quotes", icon: Bookmark },
  { href: "/dashboard/notifications", label: "Notifications", icon: Bell },
  { href: "/dashboard/support", label: "Support Tickets", icon: HelpCircle },
  { href: "/dashboard/profile", label: "My Profile", icon: User },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function DashboardShell({
  profile,
  unreadNotificationsCount = 0,
  children,
}: {
  profile: Profile;
  unreadNotificationsCount?: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  async function handleLogout() {
    try {
      const supabase = createBrowserSupabaseClient();
      await supabase.auth.signOut();
      toast.success("Logged out safely.");
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Unable to sign out.");
    }
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <Link href="/" aria-label="INFOVERSE Home">
            <InfoverseLogo compact />
          </Link>
          <button
            type="button"
            className="lg:hidden rounded-lg p-1.5 text-slate-500"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1" aria-label="Customer dashboard sidebar">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#9E0B22] text-white shadow-xs"
                    : "text-slate-700 hover:bg-[#EAF0FF] dark:text-slate-300 dark:hover:bg-slate-800"
                )}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.href === "/dashboard/notifications" && unreadNotificationsCount > 0 && (
                  <span className="rounded-full bg-[#00A86B] px-2 py-0.5 text-[10px] font-bold text-white">
                    {unreadNotificationsCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-[#EFE6E2] pt-4 dark:border-slate-800">
        {["ADMIN", "SUPPORT_AGENT"].includes(profile.role) && (
          <Button asChild variant="outline" size="sm" className="w-full justify-start">
            <Link href="/admin">
              <ShieldAlert className="h-4 w-4 text-[#00A86B]" />
              Switch to Admin Portal
            </Link>
          </Button>
        )}
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40 cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F6ECE9] dark:bg-[#140E10]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-68 shrink-0 flex-col border-r border-[#EFE6E2] bg-white p-4 dark:border-slate-800 dark:bg-[#1D1517]">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 flex w-72 flex-col bg-white p-4 shadow-2xl dark:bg-[#1D1517]">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#EFE6E2] bg-white/95 px-4 backdrop-blur sm:px-6 dark:border-slate-800 dark:bg-[#1D1517]/95 no-print">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Customer Portal</p>
              <p className="text-sm font-semibold text-[#1D1313] dark:text-white truncate max-w-[200px] sm:max-w-xs">
                {profile.full_name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Toggle theme"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            <Button asChild size="sm" variant="outline">
              <Link href="/dashboard/applications/new">New Application</Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/dashboard/claims/new">File Claim</Link>
            </Button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
