import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import type { UserRole } from "@/types/database";

export async function recordAdminAuditLog(params: {
  actorId: string;
  actorRole: UserRole;
  action: string;
  entityType: string;
  entityId?: string;
  previousState?: Record<string, unknown> | null;
  newState?: Record<string, unknown> | null;
  metadata?: Record<string, unknown>;
}) {
  try {
    const supabase = createBrowserSupabaseClient();
    await supabase.from("audit_logs").insert({
      actor_id: params.actorId,
      actor_role: params.actorRole,
      action: params.action,
      entity_type: params.entityType,
      entity_id: params.entityId ?? null,
      previous_state: params.previousState ?? null,
      new_state: params.newState ?? null,
      metadata: params.metadata ?? {},
    });
  } catch {
    // Non-blocking audit log fallback if client fails
  }
}
