import {
  authenticateRequest,
  corsHeaders,
  errorResponse,
  jsonResponse,
} from "../_shared/supabase.ts";

const ALLOWED_BUCKETS = new Set([
  "policy-documents",
  "claim-documents",
  "identity-documents",
  "payment-receipts",
  "documents",
]);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return errorResponse("Method not allowed", 405);
  }

  try {
    const auth = await authenticateRequest(req);
    if (auth.error || !auth.user || !auth.profile || !auth.serviceClient) {
      return errorResponse(auth.error ?? "Unauthorized", 401);
    }

    const body = await req.json();
    const documentId = body?.documentId as string | undefined;
    const expiresInSeconds = Math.min(Math.max(Number(body?.expiresIn ?? 120), 30), 300);

    if (!documentId) {
      return errorResponse("documentId is required.");
    }

    const { data: doc, error: docErr } = await auth.serviceClient
      .from("documents")
      .select("id, user_id, bucket_name, storage_path, file_name")
      .eq("id", documentId)
      .single();

    if (docErr || !doc) {
      return errorResponse("Document not found.", 404);
    }

    const isStaff = ["ADMIN", "SUPPORT_AGENT"].includes(auth.profile.role);
    if (doc.user_id !== auth.user.id && !isStaff) {
      return errorResponse("Forbidden: you do not have access to this private document.", 403);
    }

    if (!ALLOWED_BUCKETS.has(doc.bucket_name)) {
      return errorResponse("Invalid document storage bucket.", 400);
    }

    const { data: signed, error: signErr } = await auth.serviceClient.storage
      .from(doc.bucket_name)
      .createSignedUrl(doc.storage_path, expiresInSeconds, {
        download: doc.file_name,
      });

    if (signErr || !signed?.signedUrl) {
      return errorResponse(signErr?.message ?? "Could not generate signed URL.", 500);
    }

    return jsonResponse({
      signedUrl: signed.signedUrl,
      fileName: doc.file_name,
      expiresInSeconds,
    });
  } catch (err) {
    return errorResponse(err instanceof Error ? err.message : "Failed to sign document URL", 500);
  }
});
