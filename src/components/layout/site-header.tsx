"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import {
  ChevronDown,
  GitCompareArrows,
  LayoutDashboard,
  Menu,
  Moon,
  ShieldAlert,
  Sun,
  X,
} from "lucide-react";
import { InfoverseLogo } from "@/components/brand/infoverse-logo";
import { Button } from "@/components/ui/button";
import { useCompare } from "@/components/providers/app-providers";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types/database";

const INSURANCE_CATEGORIES_MENU = [
  { label: "Health Insurance", href: "/health-insurance", desc: "Individual, family floater & critical illness" },
  { label: "Life Insurance", href: "/life-insurance", desc: "Term life, endowment, ULIP & retirement" },
  { label: "Car Insurance", href: "/car-insurance", desc: "Comprehensive, third-party & add-ons" },
  { label: "Bike Insurance", href: "/bike-insurance", desc: "Two-wheeler & personal accident cover" },
  { label: "Travel Insurance", href: "/travel-insurance", desc: "Domestic, international & student cover" },
  { label: "Home Insurance", href: "/home-insurance", desc: "Structure, contents, fire & burglary" },
  { label: "Business Insurance", href: "/business-insurance", desc: "Property, cyber, liability & employee cover" },
  { label: "Additional Insurance", href: "/additional-insurance", desc: "Crop, education, pension & personal accident" },
];

export function SiteHeader({
  userSummary,
}: {
  userSummary?: { id: string; fullName: string; role: UserRole } | null;
}) {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const { items: compareItems } = useCompare();
  const [dropdownOpen, setDropdownOpen] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const mounted = React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#dbe4f8] bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-[#0b1224]/95 no-print">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="shrink-0" aria-label="INFOVERSE Home">
          <InfoverseLogo />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
          <Link
            href="/"
            className={cn(
              "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              pathname === "/"
                ? "text-[#1746A2] bg-blue-50 dark:text-blue-400 dark:bg-blue-950/50"
                : "text-slate-700 hover:text-[#1746A2] hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
            )}
          >
            Home
          </Link>
          <Link
            href="/about"
            className={cn(
              "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              pathname === "/about"
                ? "text-[#1746A2] bg-blue-50 dark:text-blue-400 dark:bg-blue-950/50"
                : "text-slate-700 hover:text-[#1746A2] hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
            )}
          >
            About Us
          </Link>

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen((o) => !o)}
              aria-expanded={dropdownOpen}
              className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:text-[#1746A2] hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
            >
              Insurance
              <ChevronDown
                className={cn("h-4 w-4 transition-transform", dropdownOpen && "rotate-180")}
              />
            </button>
            {dropdownOpen && (
              <div
                onClick={() => setDropdownOpen(false)}
                className="absolute left-0 top-full mt-2 w-[540px] rounded-2xl border border-[#dbe4f8] bg-white p-4 shadow-xl dark:border-slate-800 dark:bg-[#111b33]"
              >
                <div className="mb-2 flex items-center justify-between px-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    All Insurance Categories
                  </span>
                  <Link
                    href="/insurance"
                    className="text-xs font-semibold text-[#2563EB] hover:underline"
                  >
                    View Full Catalog →
                  </Link>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {INSURANCE_CATEGORIES_MENU.map((cat) => (
                    <Link
                      key={cat.href}
                      href={cat.href}
                      className="rounded-xl p-2.5 hover:bg-[#F5F8FF] dark:hover:bg-slate-800/80 transition-colors"
                    >
                      <p className="text-sm font-semibold text-[#101D3A] dark:text-white">
                        {cat.label}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {cat.desc}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Link
            href="/compare"
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              pathname === "/compare"
                ? "text-[#1746A2] bg-blue-50 dark:text-blue-400 dark:bg-blue-950/50"
                : "text-slate-700 hover:text-[#1746A2] hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
            )}
          >
            <span>Compare Policies</span>
            {compareItems.length > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#6D5DFB] px-1.5 text-[11px] font-bold text-white">
                {compareItems.length}
              </span>
            )}
          </Link>

          <Link
            href="/calculator"
            className={cn(
              "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              pathname.startsWith("/calculator")
                ? "text-[#1746A2] bg-blue-50 dark:text-blue-400 dark:bg-blue-950/50"
                : "text-slate-700 hover:text-[#1746A2] hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
            )}
          >
            Calculator
          </Link>

          <Link
            href="/claims"
            className={cn(
              "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              pathname === "/claims"
                ? "text-[#1746A2] bg-blue-50 dark:text-blue-400 dark:bg-blue-950/50"
                : "text-slate-700 hover:text-[#1746A2] hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
            )}
          >
            Claims
          </Link>

          <Link
            href="/contact"
            className={cn(
              "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              pathname === "/contact"
                ? "text-[#1746A2] bg-blue-50 dark:text-blue-400 dark:bg-blue-950/50"
                : "text-slate-700 hover:text-[#1746A2] hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
            )}
          >
            Contact Us
          </Link>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {mounted && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Toggle color theme"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
          )}

          {compareItems.length > 0 && (
            <Link
              href="/compare"
              className="hidden sm:inline-flex lg:hidden items-center gap-1 rounded-lg bg-violet-50 px-2.5 py-1.5 text-xs font-semibold text-[#6D5DFB]"
            >
              <GitCompareArrows className="h-3.5 w-3.5" />
              {compareItems.length}
            </Link>
          )}

          {userSummary ? (
            <div className="hidden lg:flex items-center gap-2">
              {["ADMIN", "SUPPORT_AGENT"].includes(userSummary.role) && (
                <Button asChild variant="outline" size="sm">
                  <Link href="/admin">
                    <ShieldAlert className="h-4 w-4" />
                    Admin Portal
                  </Link>
                </Button>
              )}
              <Button asChild size="sm">
                <Link href="/dashboard">
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Link>
              </Button>
            </div>
          ) : (
            <div className="hidden lg:flex items-center gap-2">
              <Button asChild variant="outline" size="sm">
                <Link href="/login">Login</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/register">Register</Link>
              </Button>
            </div>
          )}

          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label="Toggle mobile menu"
            onClick={() => setMobileOpen((m) => !m)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="border-t border-[#dbe4f8] bg-white px-4 py-4 lg:hidden dark:border-slate-800 dark:bg-[#0b1224]"
        >
          <div className="space-y-1">
            <Link href="/" className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800">
              Home
            </Link>
            <Link href="/about" className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800">
              About Us
            </Link>
            <Link href="/insurance" className="block rounded-lg px-3 py-2 text-sm font-semibold text-[#1746A2] dark:text-blue-400">
              All Insurance Products
            </Link>
            <div className="grid grid-cols-2 gap-1 pl-3 py-1">
              {INSURANCE_CATEGORIES_MENU.map((cat) => (
                <Link
                  key={cat.href}
                  href={cat.href}
                  className="rounded-md px-2 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  {cat.label}
                </Link>
              ))}
            </div>
            <Link href="/compare" className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800">
              Compare Policies ({compareItems.length})
            </Link>
            <Link href="/calculator" className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800">
              Premium Calculator
            </Link>
            <Link href="/claims" className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800">
              Claims Center
            </Link>
            <Link href="/contact" className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800">
              Contact Us
            </Link>
          </div>
          <div className="mt-4 flex flex-col gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
            {userSummary ? (
              <>
                <Button asChild className="w-full">
                  <Link href="/dashboard">Go to Dashboard</Link>
                </Button>
                {["ADMIN", "SUPPORT_AGENT"].includes(userSummary.role) && (
                  <Button asChild variant="outline" className="w-full">
                    <Link href="/admin">Admin Portal</Link>
                  </Button>
                )}
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Button asChild variant="outline">
                  <Link href="/login">Login</Link>
                </Button>
                <Button asChild>
                  <Link href="/register">Register</Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
