import { SectionHeader } from "@/components/brand/infoverse-logo";
import { PaymentsManager } from "@/components/admin/payments-manager";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getAuthenticatedProfile } from "@/lib/supabase/server";
import { formatDateTime } from "@/lib/utils";

export default async function AdminPaymentsPage() {
  const { supabase, profile } = await getAuthenticatedProfile();
  if (!supabase || !profile) return null;

  const [{ data: payments }, { data: webhooks }] = await Promise.all([
    supabase
      .from("payments")
      .select("*, customer:user_id(full_name, email)")
      .order("created_at", { ascending: false }),
    supabase
      .from("payment_webhook_events")
      .select("*")
      .order("processed_at", { ascending: false })
      .limit(20),
  ]);

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Financial Ledger"
        title="Payments &amp; Webhook Events"
        description="Search transactions, inspect verified Razorpay webhooks, and record refunds."
      />
      <PaymentsManager
        actorId={profile.id}
        actorRole={profile.role}
        payments={(payments ?? []) as never}
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent Verified Razorpay Webhook Events</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-xs">
          {(webhooks ?? []).length === 0 ? (
            <p className="text-slate-500">No webhook events ingested yet.</p>
          ) : (
            (webhooks ?? []).map((w) => (
              <div key={w.id} className="flex justify-between border-b pb-2 dark:border-slate-800">
                <span className="font-mono">{w.event_type} ({w.event_id})</span>
                <span className="text-slate-500">{formatDateTime(w.processed_at)}</span>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
