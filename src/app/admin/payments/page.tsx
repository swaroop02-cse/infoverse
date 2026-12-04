import { SectionHeader } from "@/components/brand/infoverse-logo";
import { PaymentsManager } from "@/components/admin/payments-manager";
import { getAuthenticatedProfile } from "@/lib/supabase/server";
import type { RefundRequest } from "@/types/database";

export default async function AdminPaymentsPage() {
  const { supabase, profile } = await getAuthenticatedProfile();
  if (!supabase || !profile) return null;

  const [{ data: payments }, { data: refundRequests }] = await Promise.all([
    supabase
      .from("payments")
      .select("*, customer:user_id(full_name, email)")
      .order("created_at", { ascending: false }),
    supabase
      .from("refund_requests")
      .select("*")
      .order("created_at", { ascending: false }),
  ]);

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Direct UPI Financial Ledger"
        title="UPI Verification &amp; Refund Queue"
        description="Verify customer-submitted UTR references against merchant bank statements, trigger bank API verification where configured, and manage refund requests."
      />
      <PaymentsManager
        actorId={profile.id}
        actorRole={profile.role}
        payments={(payments ?? []) as never}
        refundRequests={(refundRequests ?? []) as RefundRequest[]}
      />
    </div>
  );
}
