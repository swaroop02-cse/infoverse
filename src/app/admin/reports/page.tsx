import { SectionHeader } from "@/components/brand/infoverse-logo";
import { CsvExportCard } from "@/components/admin/csv-export-card";
import { getAuthenticatedProfile } from "@/lib/supabase/server";

export default async function AdminReportsPage() {
  const { supabase } = await getAuthenticatedProfile();
  if (!supabase) return null;

  const [
    { data: customers },
    { data: policies },
    { data: applications },
    { data: payments },
    { data: claims },
    { data: renewals },
  ] = await Promise.all([
    supabase.from("profiles").select("id, full_name, email, mobile, role, is_active, created_at"),
    supabase.from("user_policies").select("policy_number, status, premium_inr, coverage_inr, start_date, expiry_date"),
    supabase.from("policy_applications").select("application_number, status, quoted_premium_inr, sum_insured_inr, created_at"),
    supabase.from("payments").select("receipt_number, gateway, amount_inr, status, paid_at"),
    supabase.from("claims").select("claim_number, claim_type, status, requested_amount_inr, approved_amount_inr, submitted_at"),
    supabase.from("renewals").select("renewal_number, due_date, renewal_premium_inr, status"),
  ]);

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Authorized Exports"
        title="Reports &amp; Analytics Exports"
        description="Download operational CSV datasets directly from Supabase PostgreSQL."
      />
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        <CsvExportCard
          title="Customers Report"
          description="Registered users, roles, and account statuses."
          fileName="infoverse-customers.csv"
          headers={["ID", "Name", "Email", "Mobile", "Role", "Active", "Created"]}
          rows={(customers ?? []).map((c) => [c.id, c.full_name, c.email, c.mobile, c.role, String(c.is_active), c.created_at])}
        />
        <CsvExportCard
          title="Customer Policies Report"
          description="Issued and pending customer policies."
          fileName="infoverse-policies.csv"
          headers={["Policy No", "Status", "Premium INR", "Coverage INR", "Start", "Expiry"]}
          rows={(policies ?? []).map((p) => [p.policy_number, p.status, p.premium_inr, p.coverage_inr, p.start_date, p.expiry_date])}
        />
        <CsvExportCard
          title="Applications Report"
          description="Policy applications and underwriting workflow states."
          fileName="infoverse-applications.csv"
          headers={["App No", "Status", "Premium INR", "Coverage INR", "Created"]}
          rows={(applications ?? []).map((a) => [a.application_number, a.status, a.quoted_premium_inr, a.sum_insured_inr, a.created_at])}
        />
        <CsvExportCard
          title="Payments Report"
          description="Direct UPI payment transactions and verification statuses."
          fileName="infoverse-payments.csv"
          headers={["Receipt No", "Gateway", "Amount INR", "Status", "Paid At"]}
          rows={(payments ?? []).map((p) => [p.receipt_number, p.gateway, p.amount_inr, p.status, p.paid_at])}
        />
        <CsvExportCard
          title="Claims Report"
          description="Submitted claims and insurer decision progress."
          fileName="infoverse-claims.csv"
          headers={["Claim No", "Type", "Status", "Requested INR", "Approved INR", "Submitted"]}
          rows={(claims ?? []).map((c) => [c.claim_number, c.claim_type, c.status, c.requested_amount_inr, c.approved_amount_inr, c.submitted_at])}
        />
        <CsvExportCard
          title="Renewals Report"
          description="Upcoming, reminded, and completed renewals."
          fileName="infoverse-renewals.csv"
          headers={["Renewal No", "Due Date", "Premium INR", "Status"]}
          rows={(renewals ?? []).map((r) => [r.renewal_number, r.due_date, r.renewal_premium_inr, r.status])}
        />
      </div>
    </div>
  );
}
