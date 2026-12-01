import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { InfoverseLogo } from "@/components/brand/infoverse-logo";

export function SiteFooter() {
  const whatsappHref =
    process.env.NEXT_PUBLIC_WHATSAPP_SUPPORT_URL || "https://wa.me/910000000000";

  return (
    <footer className="border-t border-[#dbe4f8] bg-[#101D3A] text-slate-200 no-print">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <div className="inline-block rounded-xl bg-white px-3 py-2">
              <InfoverseLogo showTagline compact />
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">
              INFOVERSE is a digital Indian InsurTech platform helping customers
              discover, compare, calculate estimates for, and manage their
              insurance policies, renewals, documents, and claims.
            </p>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-[#16A36A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp Support Desk
            </a>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Insurance
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li><Link href="/health-insurance" className="hover:text-white">Health Insurance</Link></li>
              <li><Link href="/life-insurance" className="hover:text-white">Life Insurance</Link></li>
              <li><Link href="/car-insurance" className="hover:text-white">Car Insurance</Link></li>
              <li><Link href="/bike-insurance" className="hover:text-white">Bike Insurance</Link></li>
              <li><Link href="/travel-insurance" className="hover:text-white">Travel Insurance</Link></li>
              <li><Link href="/home-insurance" className="hover:text-white">Home Insurance</Link></li>
              <li><Link href="/business-insurance" className="hover:text-white">Business Insurance</Link></li>
              <li><Link href="/additional-insurance" className="hover:text-white">Additional Products</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Platform & Support
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li><Link href="/about" className="hover:text-white">About INFOVERSE</Link></li>
              <li><Link href="/compare" className="hover:text-white">Compare Policies</Link></li>
              <li><Link href="/calculator" className="hover:text-white">Premium Calculators</Link></li>
              <li><Link href="/claims" className="hover:text-white">Claims Center</Link></li>
              <li><Link href="/faq" className="hover:text-white">FAQs</Link></li>
              <li><Link href="/contact" className="hover:text-white">Contact & Support</Link></li>
              <li><Link href="/login" className="hover:text-white">Customer Login</Link></li>
              <li><Link href="/register" className="hover:text-white">Create Account</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Legal & Compliance
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li><Link href="/privacy-policy" className="hover:text-white">Privacy Policy (DPDP)</Link></li>
              <li><Link href="/terms" className="hover:text-white">Terms & Conditions</Link></li>
              <li><Link href="/insurance-disclaimer" className="hover:text-white">Insurance Disclaimer</Link></li>
              <li><Link href="/refund-policy" className="hover:text-white">Refund & Cancellation Policy</Link></li>
              <li><Link href="/grievance-redressal" className="hover:text-white">Grievance Redressal</Link></li>
              <li><Link href="/cookie-policy" className="hover:text-white">Cookie Policy</Link></li>
              <li><Link href="/data-protection" className="hover:text-white">Data Protection Policy</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 rounded-xl border border-slate-700/80 bg-slate-900/60 p-4 text-xs text-slate-300 leading-relaxed">
          <strong className="text-white">Regulatory & Demo Notice:</strong> INFOVERSE is a policy management and comparison software platform and is not an insurer, broker, or IRDAI-licensed intermediary unless explicitly authorized and disclosed. Sample products, providers, premiums, and calculators marked as DEMO DATA are illustrative and not actual insurance quotations. Claim and underwriting decisions rest strictly with the respective insurance provider.
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-slate-800 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} INFOVERSE InsurTech Platform. Currency: INR (₹) • India.</p>
          <p>Protected by Supabase PostgreSQL Row Level Security & Private Document Vaulting.</p>
        </div>
      </div>
    </footer>
  );
}
