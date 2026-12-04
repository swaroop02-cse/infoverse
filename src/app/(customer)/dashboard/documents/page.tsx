import { SectionHeader } from "@/components/brand/infoverse-logo";
import { AlertBox } from "@/components/ui/feedback";
import { DocumentVaultClient } from "@/components/dashboard/document-vault-client";
import { getAuthenticatedProfile } from "@/lib/supabase/server";

export default async function CustomerDocumentsPage() {
  const { supabase, user } = await getAuthenticatedProfile();
  if (!supabase || !user) return null;

  const [{ data: docs }, { data: policies }, { data: applications }, { data: claims }] =
    await Promise.all([
      supabase
        .from("documents")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("user_policies")
        .select("id, policy_number, infoverse_policy_id")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("policy_applications")
        .select("id, application_number, status")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("claims")
        .select("id, claim_number, status")
        .eq("user_id", user.id)
        .order("submitted_at", { ascending: false }),
    ]);

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Private Document Vault"
        title="My Insurance Documents"
        description="Files reside in private Supabase Storage buckets and open only via short-lived signed URLs."
      />
      <AlertBox variant="info" title="Zero Public URLs">
        Your personal documents are never publicly hosted. Every download generates a temporary authorized link valid for 120 seconds.
      </AlertBox>
      <DocumentVaultClient
        userId={user.id}
        initialDocs={docs ?? []}
        policies={policies ?? []}
        applications={applications ?? []}
        claims={claims ?? []}
      />
    </div>
  );
}
