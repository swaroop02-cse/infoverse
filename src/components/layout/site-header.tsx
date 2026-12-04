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
  Monitor,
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

  const navLinkClass = (active: boolean) =>
    cn(
      "rounded-full px-3 py-1.5 text-sm font-medium transition-colors whitespace-nowrap",
      active
        ? "bg-[#F6ECE9] text-[#1D1313] font-semibold dark:bg-[#2C1E21] dark:text-white"
        : "text-[#4A3B3B] hover:text-[#9E0B22] hover:bg-[#F6ECE9]/60 dark:text-stone-300 dark:hover:bg-[#261b1d]"
    );

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#EFE6E2] bg-[#FDFBF7]/95 backdrop-blur-md dark:border-[#352629] dark:bg-[#140E10]/95 no-print">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="shrink-0" aria-label="INFOVERSE Home">
          <InfoverseLogo />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-0.5" aria-label="Main navigation">
          <Link href="/" className={navLinkClass(pathname === "/")}>
            Home
          </Link>

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen((o) => !o)}
              aria-expanded={dropdownOpen}
              className={cn(
                navLinkClass(pathname.startsWith("/insurance")),
                "inline-flex items-center gap-1 cursor-pointer"
              )}
            >
              Insurance
              <ChevronDown
                className={cn("h-3.5 w-3.5 transition-transform", dropdownOpen && "rotate-180")}
              />
            </button>
            {dropdownOpen && (
              <div
                onClick={() => setDropdownOpen(false)}
                className="absolute left-0 top-full mt-2 w-[540px] rounded-2xl border border-[#EFE6E2] bg-white p-4 shadow-xl dark:border-[#352629] dark:bg-[#1D1517]"
              >
                <div className="mb-2 flex items-center justify-between px-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#6C5F5F]">
                    All Insurance Categories
                  </span>
                  <Link
                    href="/insurance"
                    className="text-xs font-semibold text-[#9E0B22] hover:underline"
                  >
                    View Full Catalog →
                  </Link>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {INSURANCE_CATEGORIES_MENU.map((cat) => (
                    <Link
                      key={cat.href}
                      href={cat.href}
                      className="rounded-xl p-2.5 hover:bg-[#F6ECE9] dark:hover:bg-[#2C1E21] transition-colors"
                    >
                      <p className="text-sm font-semibold text-[#1D1313] dark:text-white">
                        {cat.label}
                      </p>
                      <p className="text-xs text-[#6C5F5F] dark:text-stone-400 mt-0.5">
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
            className={cn(navLinkClass(pathname === "/compare"), "inline-flex items-center gap-1.5")}
          >
            <span>Compare Policies</span>
            {compareItems.length > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#9E0B22] px-1.5 text-[11px] font-bold text-white">
                {compareItems.length}
              </span>
            )}
          </Link>

          <Link href="/calculator" className={navLinkClass(pathname.startsWith("/calculator"))}>
            Premium Calculator
          </Link>

          <Link href="/claims" className={navLinkClass(pathname === "/claims")}>
            Claims
          </Link>

          <Link href="/renewals" className={navLinkClass(pathname === "/renewals")}>
            Renewals
          </Link>

          <Link href="/about" className={navLinkClass(pathname === "/about")}>
            About Us
          </Link>

          <Link href="/contact" className={navLinkClass(pathname === "/contact")}>
            Contact
          </Link>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2.5">
          {mounted && (
            <div
              className="hidden sm:inline-flex items-center rounded-full border border-[#EFE6E2] bg-white p-0.5 dark:border-[#352629] dark:bg-[#1D1517]"
              role="group"
              aria-label="Theme switcher"
            >
              <button
                type="button"
                aria-label="Light theme"
                onClick={() => setTheme("light")}
                className={cn(
                  "rounded-full p-1.5 cursor-pointer transition-colors",
                  theme === "light" ? "bg-[#F6ECE9] text-[#1D1313]" : "text-[#6C5F5F]"
                )}
              >
                <Sun className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Dark theme"
                onClick={() => setTheme("dark")}
                className={cn(
                  "rounded-full p-1.5 cursor-pointer transition-colors",
                  theme === "dark" ? "bg-[#2C1E21] text-white" : "text-[#6C5F5F]"
                )}
              >
                <Moon className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="System theme"
                onClick={() => setTheme("system")}
                className={cn(
                  "rounded-full p-1.5 cursor-pointer transition-colors",
                  theme === "system" ? "bg-[#F6ECE9] text-[#1D1313] dark:bg-[#2C1E21] dark:text-white" : "text-[#6C5F5F]"
                )}
              >
                <Monitor className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {compareItems.length > 0 && (
            <Link
              href="/compare"
              className="hidden sm:inline-flex lg:hidden items-center gap-1 rounded-full bg-[#F6ECE9] px-2.5 py-1.5 text-xs font-semibold text-[#9E0B22]"
            >
              <GitCompareArrows className="h-3.5 w-3.5" />
              {compareItems.length}
            </Link>
          )}

          {userSummary ? (
            <div className="hidden lg:flex items-center gap-2">
              {["ADMIN", "SUPPORT_AGENT"].includes(userSummary.role) && (
                <Button asChild variant="outline" size="sm" className="rounded-full">
                  <Link href="/admin">
                    <ShieldAlert className="h-4 w-4" />
                    Admin Portal
                  </Link>
                </Button>
              )}
              <Button asChild size="sm" className="rounded-full px-4">
                <Link href="/dashboard">
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Link>
              </Button>
            </div>
          ) : (
            <div className="hidden lg:flex items-center gap-3">
              <Link
                href="/login"
                className="text-sm font-semibold text-[#1D1313] hover:text-[#9E0B22] dark:text-stone-200 whitespace-nowrap"
              >
                Log in
              </Link>
              <Button asChild size="sm" className="rounded-full px-4">
                <Link href="/register">Get started</Link>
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
          className="border-t border-[#EFE6E2] bg-[#FDFBF7] px-4 py-4 lg:hidden dark:border-[#352629] dark:bg-[#140E10]"
        >
          <div className="space-y-1">
            <Link href="/" className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-[#F6ECE9] dark:hover:bg-[#2C1E21]">
              Home
            </Link>
            <Link href="/insurance" className="block rounded-lg px-3 py-2 text-sm font-semibold text-[#9E0B22]">
              All Insurance Products
            </Link>
            <div className="grid grid-cols-2 gap-1 pl-3 py-1">
              {INSURANCE_CATEGORIES_MENU.map((cat) => (
                <Link
                  key={cat.href}
                  href={cat.href}
                  className="rounded-md px-2 py-1.5 text-xs font-medium text-[#6C5F5F] hover:bg-[#F6ECE9] dark:text-stone-300 dark:hover:bg-[#2C1E21]"
                >
                  {cat.label}
                </Link>
              ))}
            </div>
            <Link href="/compare" className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-[#F6ECE9] dark:hover:bg-[#2C1E21]">
              Compare Policies ({compareItems.length})
            </Link>
            <Link href="/calculator" className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-[#F6ECE9] dark:hover:bg-[#2C1E21]">
              Premium Calculator
            </Link>
            <Link href="/claims" className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-[#F6ECE9] dark:hover:bg-[#2C1E21]">
              Claims Center
            </Link>
            <Link href="/renewals" className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-[#F6ECE9] dark:hover:bg-[#2C1E21]">
              Renewals
            </Link>
            <Link href="/about" className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-[#F6ECE9] dark:hover:bg-[#2C1E21]">
              About Us
            </Link>
            <Link href="/contact" className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-[#F6ECE9] dark:hover:bg-[#2C1E21]">
              Contact
            </Link>
          </div>
          <div className="mt-4 flex flex-col gap-2 border-t border-[#EFE6E2] pt-4 dark:border-[#352629]">
            {userSummary ? (
              <>
                <Button asChild className="w-full rounded-full">
                  <Link href="/dashboard">Go to Dashboard</Link>
                </Button>
                {["ADMIN", "SUPPORT_AGENT"].includes(userSummary.role) && (
                  <Button asChild variant="outline" className="w-full rounded-full">
                    <Link href="/admin">Admin Portal</Link>
                  </Button>
                )}
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Button asChild variant="outline" className="rounded-full">
                  <Link href="/login">Log in</Link>
                </Button>
                <Button asChild className="rounded-full">
                  <Link href="/register">Get started</Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
