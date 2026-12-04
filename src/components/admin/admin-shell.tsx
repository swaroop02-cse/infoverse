"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  BarChart3,
  Bell,
  Building,
  ClipboardList,
  CreditCard,
  FileArchive,
  FileCheck2,
  FileEdit,
  FolderKanban,
  HelpCircle,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  RefreshCw,
  Settings,
  ShieldCheck,
  Sun,
  UserCog,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { InfoverseLogo } from "@/components/brand/infoverse-logo";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import type { Profile } from "@/types/database";

const ADMIN_NAV_ITEMS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/providers", label: "Insurance Providers", icon: Building },
  { href: "/admin/categories", label: "Categories", icon: FolderKanban },
  { href: "/admin/policies", label: "Policy Management", icon: ShieldCheck },
  { href: "/admin/applications", label: "Applications", icon: FileCheck2 },
  { href: "/admin/claims", label: "Claims", icon: ClipboardList },
  { href: "/admin/payments", label: "Payments", icon: CreditCard },
  { href: "/admin/renewals", label: "Renewals", icon: RefreshCw },
  { href: "/admin/documents", label: "Documents", icon: FileArchive },
  { href: "/admin/support", label: "Support Tickets", icon: HelpCircle },
  { href: "/admin/reports", label: "Reports & Analytics", icon: BarChart3 },
  { href: "/admin/notifications", label: "Notifications", icon: Bell },
  { href: "/admin/content", label: "Content & Calculators", icon: FileEdit },
  { href: "/admin/users", label: "Admin Users", icon: UserCog },
  { href: "/admin/audit-logs", label: "Audit Logs", icon: History },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminShell({
  profile,
  children,
}: {
  profile: Profile;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  async function handleLogout() {
    const supabase = createBrowserSupabaseClient();
    await supabase.auth.signOut();
    toast.success("Signed out.");
    router.push("/login");
    router.refresh();
  }

  const sidebarBody = (
    <div className="flex h-full flex-col justify-between">
      <div className="space-y-5">
        <div className="flex items-center justify-between px-2">
          <Link href="/" aria-label="INFOVERSE Home">
            <InfoverseLogo compact />
          </Link>
          <button
            type="button"
            className="lg:hidden rounded-lg p-1.5 text-slate-500"
            onClick={() => setMobileOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-2">
          <Badge variant="purple">{profile.role} PORTAL</Badge>
        </div>

        <nav className="space-y-0.5 overflow-y-auto max-h-[70vh]" aria-label="Admin navigation">
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs sm:text-sm font-medium transition-colors",
                  active
                    ? "bg-[#1D1313] text-white dark:bg-blue-600"
                    : "text-slate-700 hover:bg-[#EAF0FF] dark:text-slate-300 dark:hover:bg-slate-800"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-[#EFE6E2] pt-3 dark:border-slate-800">
        <Button asChild variant="outline" size="sm" className="w-full justify-start">
          <Link href="/dashboard">Customer View</Link>
        </Button>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30 cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F6ECE9] dark:bg-[#140E10]">
      <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-[#EFE6E2] bg-white p-4 dark:border-slate-800 dark:bg-[#1D1517]">
        {sidebarBody}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 flex w-72 flex-col bg-white p-4 shadow-2xl dark:bg-[#1D1517]">
            {sidebarBody}
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#EFE6E2] bg-white/95 px-4 backdrop-blur sm:px-6 dark:border-slate-800 dark:bg-[#1D1517]/95 no-print">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>
            <div>
              <p className="text-xs text-slate-500">Administration &amp; Operations</p>
              <p className="text-sm font-semibold">{profile.full_name}</p>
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
              <Link href="/admin/reports">Export CSV</Link>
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
