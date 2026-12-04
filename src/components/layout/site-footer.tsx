import Link from "next/link";
import { InfoverseLogo } from "@/components/brand/infoverse-logo";

export function SiteFooter() {
  return (
    <footer className="border-t border-[#EFE6E2] bg-[#FDFBF7] text-[#4A3B3B] dark:border-[#352629] dark:bg-[#140E10] dark:text-stone-300 no-print">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <InfoverseLogo showTagline={false} compact />
            <p className="text-sm text-[#6C5F5F] dark:text-stone-400 leading-relaxed">
              Make informed protection decisions with clear information, helpful tools and one place to manage your insurance journey.
            </p>
            <p className="text-xs font-semibold text-[#1D1313] dark:text-white">
              Your Protection, Your Future.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#1D1313] dark:text-white mb-4">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm text-[#6C5F5F] dark:text-stone-400">
              <li><Link href="/insurance" className="hover:text-[#9E0B22]">All insurance</Link></li>
              <li><Link href="/compare" className="hover:text-[#9E0B22]">Compare plans</Link></li>
              <li><Link href="/calculator" className="hover:text-[#9E0B22]">Premium calculator</Link></li>
              <li><Link href="/claims" className="hover:text-[#9E0B22]">Claims support</Link></li>
              <li><Link href="/renewals" className="hover:text-[#9E0B22]">Policy renewals</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#1D1313] dark:text-white mb-4">
              Company
            </h3>
            <ul className="space-y-2.5 text-sm text-[#6C5F5F] dark:text-stone-400">
              <li><Link href="/about" className="hover:text-[#9E0B22]">About us</Link></li>
              <li><Link href="/contact" className="hover:text-[#9E0B22]">Contact</Link></li>
              <li><Link href="/faq" className="hover:text-[#9E0B22]">FAQs</Link></li>
              <li><Link href="/privacy-policy" className="hover:text-[#9E0B22]">Privacy policy</Link></li>
              <li><Link href="/terms" className="hover:text-[#9E0B22]">Terms &amp; conditions</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#1D1313] dark:text-white mb-4">
              Your Account
            </h3>
            <ul className="space-y-2.5 text-sm text-[#6C5F5F] dark:text-stone-400">
              <li><Link href="/login" className="hover:text-[#9E0B22]">Log in</Link></li>
              <li><Link href="/register" className="hover:text-[#9E0B22]">Create account</Link></li>
              <li><Link href="/dashboard" className="hover:text-[#9E0B22]">Customer dashboard</Link></li>
              <li><Link href="/insurance-disclaimer" className="hover:text-[#9E0B22]">Regulatory disclaimer</Link></li>
              <li><Link href="/grievance-redressal" className="hover:text-[#9E0B22]">Grievance redressal</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-[#EFE6E2] pt-6 flex flex-col gap-3 text-xs text-[#6C5F5F] dark:border-[#352629] dark:text-stone-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} INFOVERSE. All rights reserved. Currency: INR (₹) • India.</p>
          <p>Protected by Supabase PostgreSQL Row Level Security &amp; Private Document Vaulting.</p>
        </div>
      </div>
    </footer>
  );
}
