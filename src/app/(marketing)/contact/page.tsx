import type { Metadata } from "next";
import { Mail, MessageCircle, ShieldCheck } from "lucide-react";
import { SectionHeader } from "@/components/brand/infoverse-logo";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ContactForm } from "@/components/forms/contact-form";

export const metadata: Metadata = {
  title: "Contact Us & Support",
  description: "Contact INFOVERSE support for policy discovery help, underwriting enquiries, renewals, or DPDP privacy requests.",
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ subject?: string }>;
}) {
  const sp = await searchParams;
  const whatsappUrl = process.env.NEXT_PUBLIC_WHATSAPP_SUPPORT_URL || "https://wa.me/910000000000";

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <SectionHeader
        eyebrow="Customer Support Desk"
        title="Contact INFOVERSE"
        description="Submit a direct support enquiry, quote request, or DPDP data assistance request."
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <CardHeader>
            <CardTitle>Send Us a Message</CardTitle>
            <CardDescription>
              Logged directly into our Supabase Support Ticket system with a trackable reference number.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ContactForm defaultSubject={sp.subject || ""} />
          </CardContent>
        </Card>

        <div className="lg:col-span-4 space-y-5">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#2563EB]" />
                Support & Grievance Channels
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
              <p><strong>Support Desk:</strong> support@infoverse.example</p>
              <p><strong>Grievance Officer:</strong> grievance@infoverse.example</p>
              <p><strong>Working Hours:</strong> Mon–Sat, 9:30 AM – 6:30 PM IST</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <MessageCircle className="h-4 w-4 text-[#16A36A]" />
                Instant Messaging
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
              <p>Prefer WhatsApp? Connect with our guided support channel.</p>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#16A36A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                <MessageCircle className="h-4 w-4" />
                Open WhatsApp Support
              </a>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#6D5DFB]" />
                DPDP Data Requests
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Customers wishing to review, correct, or withdraw consent for personal data under India&apos;s DPDP Act can select &ldquo;DPDP / Data Protection Request&rdquo; in the topic selector.
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
