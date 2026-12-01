"use client";

import * as React from "react";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

export function SignedDownloadButton({
  documentId,
  label = "Download",
}: {
  documentId: string;
  label?: string;
}) {
  const [loading, setLoading] = React.useState(false);

  async function handleDownload() {
    setLoading(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const { data, error } = await supabase.functions.invoke("document-signed-url", {
        body: { documentId, expiresIn: 120 },
      });

      if (error || !data?.signedUrl) {
        throw new Error(error?.message || "Failed to obtain signed download URL.");
      }
      window.open(data.signedUrl, "_blank", "noopener,noreferrer");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Download failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button type="button" size="sm" variant="outline" onClick={handleDownload} disabled={loading}>
      <Download className="h-3.5 w-3.5" />
      {loading ? "Signing..." : label}
    </Button>
  );
}
