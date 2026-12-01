import { SectionHeader } from "@/components/brand/infoverse-logo";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default function AdminSettingsPage() {
  const supabaseOk = isSupabaseConfigured();
  const razorpayConfigured = Boolean(
    process.env.RAZORPAY_KEY_ID &&
      !process.env.RAZORPAY_KEY_ID.includes("your_key")
  );
  const resendConfigured = Boolean(
    process.env.RESEND_API_KEY &&
      !process.env.RESEND_API_KEY.includes("your_resend")
  );

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Platform Health"
        title="System &amp; Integration Settings"
        description="Read-only environment health verification. Secret values are never exposed in client bundles or UI."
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
            <CardTitle className="text-base">Razorpay Gateway</CardTitle>
            <CardDescription>Server-side Edge Function verification</CardDescription>
          </CardHeader>
          <CardContent>
            <Badge variant={razorpayConfigured ? "success" : "warning"}>
              {razorpayConfigured ? "Test/Live Key Present" : "Demo Payment Test Mode"}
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
    </div>
  );
}
