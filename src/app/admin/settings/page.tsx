import { SectionHeader } from "@/components/brand/infoverse-logo";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { UpiMerchantSettings } from "@/components/admin/upi-merchant-settings";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getAuthenticatedProfile } from "@/lib/supabase/server";
import type { UpiMerchantConfig } from "@/types/database";

const FALLBACK_CONFIG: UpiMerchantConfig = {
  id: 1,
  merchant_upi_id: "configure-merchant@upi",
  merchant_display_name: "INFOVERSE Insurance (Placeholder)",
  merchant_qr_url: null,
  supported_apps: ["Google Pay", "PhonePe", "Paytm", "BHIM UPI"],
  payment_instructions:
    "Scan the transaction-specific UPI QR or open your UPI app, then submit your 12-digit UTR for verification.",
  bank_verification_enabled: false,
  bank_api_provider: null,
  is_placeholder: true,
  updated_by: null,
  updated_at: new Date().toISOString(),
};

export default async function AdminSettingsPage() {
  const { supabase, profile } = await getAuthenticatedProfile();
  const supabaseOk = isSupabaseConfigured();
  const bankApiConfigured = Boolean(process.env.BANK_UPI_API_URL && process.env.BANK_UPI_API_KEY);
  const resendConfigured = Boolean(
    process.env.RESEND_API_KEY && !process.env.RESEND_API_KEY.includes("your_resend")
  );

  let merchantConfig: UpiMerchantConfig = FALLBACK_CONFIG;
  if (supabase) {
    const { data } = await supabase
      .from("upi_merchant_configs")
      .select("*")
      .eq("id", 1)
      .maybeSingle();
    if (data) {
      merchantConfig = data as UpiMerchantConfig;
    }
  }

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Platform Health & UPI"
        title="System &amp; Direct UPI Settings"
        description="Manage Direct UPI merchant configuration and inspect platform integration health. Banking secrets live strictly in Supabase Edge Function Secrets."
      />

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Supabase Platform</CardTitle>
            <CardDescription>Database, Auth, RLS, Storage &amp; Edge Functions</CardDescription>
          </CardHeader>
          <CardContent>
            <Badge variant={supabaseOk ? "success" : "danger"}>
              {supabaseOk ? "Configured" : "Missing Config"}
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Direct UPI &amp; Bank Verification</CardTitle>
            <CardDescription>Zero third-party gateway; UTR + optional bank API</CardDescription>
          </CardHeader>
          <CardContent>
            <Badge variant={bankApiConfigured ? "success" : "warning"}>
              {bankApiConfigured ? "Bank UPI API Configured" : "Admin UTR Verification Active"}
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Transactional Email (Resend)</CardTitle>
            <CardDescription>Claim alerts &amp; 30/15/7/0-day renewal notices</CardDescription>
          </CardHeader>
          <CardContent>
            <Badge variant={resendConfigured ? "success" : "warning"}>
              {resendConfigured ? "Configured" : "In-App Notifications Only"}
            </Badge>
          </CardContent>
        </Card>
      </div>

      {profile && (
        <UpiMerchantSettings
          actorId={profile.id}
          actorRole={profile.role}
          initialConfig={merchantConfig}
        />
      )}
    </div>
  );
}
