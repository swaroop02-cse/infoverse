import * as React from "react";
import Link from "next/link";
import { InfoverseLogo } from "@/components/brand/infoverse-logo";
import { SupabaseConfigGuard } from "@/components/layout/supabase-config-guard";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const configured = isSupabaseConfigured();

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#F5F8FF] dark:bg-[#0b1224]">
      <header className="border-b border-[#dbe4f8] bg-white px-4 py-4 dark:border-slate-800 dark:bg-[#111b33]">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/" aria-label="INFOVERSE Home">
            <InfoverseLogo showTagline compact />
          </Link>
          <Link
            href="/"
            className="text-xs font-semibold text-[#2563EB] hover:underline"
          >
            ← Back to Website
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        {!configured ? (
          <SupabaseConfigGuard contextLabel="authentication and customer accounts" />
        ) : (
          children
        )}
      </main>

      <footer className="border-t border-[#dbe4f8] bg-white py-4 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-[#111b33]">
        Protected by Supabase Auth • DPDP Consent Enforced • Never share your password or OTP.
      </footer>
    </div>
  );
}
