import { SectionHeader } from "@/components/brand/infoverse-logo";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SignedDownloadButton } from "@/components/dashboard/signed-download-button";
import { getAuthenticatedProfile } from "@/lib/supabase/server";
import { formatDateTime, humanizeEnum } from "@/lib/utils";

export default async function AdminDocumentsPage() {
  const { supabase } = await getAuthenticatedProfile();
  if (!supabase) return null;

  const { data: docs } = await supabase
    .from("documents")
    .select("*, owner:user_id(full_name, email)")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Private Document Registry"
        title="Customer &amp; Claim Documents"
        description="Staff-authorized private downloads generated via short-lived Supabase signed URLs."
      />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {(docs ?? []).map((doc) => {
          const owner = doc.owner as { full_name?: string; email?: string } | null;
          return (
            <Card key={doc.id}>
              <CardContent className="p-4 flex items-center justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <Badge variant="outline">{humanizeEnum(doc.document_type)}</Badge>
                  <p className="font-semibold text-sm truncate">{doc.file_name}</p>
                  <p className="text-xs text-slate-500">
                    Owner: {owner?.full_name} ({owner?.email}) • {formatDateTime(doc.created_at)}
                  </p>
                </div>
                <SignedDownloadButton documentId={doc.id} />
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
