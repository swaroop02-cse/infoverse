"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SelectNative, Textarea } from "@/components/ui/form-controls";
import { StatusBadge } from "@/components/ui/badge";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { recordAdminAuditLog } from "@/lib/admin/audit";
import { formatDateTime } from "@/lib/utils";
import type { TicketStatus, UserRole } from "@/types/database";

interface SupportTicketRow {
  id: string;
  ticket_number: string;
  contact_name: string;
  contact_email: string;
  subject: string;
  category: string;
  priority: string;
  status: TicketStatus;
  created_at: string;
  messages: Array<{ id: string; sender_role: string | null; message: string; is_internal: boolean; created_at: string }>;
}

export function AdminSupportManager({
  actorId,
  actorRole,
  tickets,
}: {
  actorId: string;
  actorRole: UserRole;
  tickets: SupportTicketRow[];
}) {
  const router = useRouter();
  const [replyMap, setReplyMap] = React.useState<Record<string, string>>({});
  const [statusMap, setStatusMap] = React.useState<Record<string, TicketStatus>>({});

  async function handleUpdateAndReply(t: SupportTicketRow) {
    const nextStatus = statusMap[t.id] ?? t.status;
    const replyText = (replyMap[t.id] ?? "").trim();

    try {
      const supabase = createBrowserSupabaseClient();
      const { error } = await supabase
        .from("support_tickets")
        .update({ status: nextStatus, assigned_to: actorId })
        .eq("id", t.id);

      if (error) throw error;

      if (replyText) {
        await supabase.from("support_messages").insert({
          ticket_id: t.id,
          sender_id: actorId,
          sender_role: actorRole,
          message: replyText,
          is_internal: false,
        });
      }

      await recordAdminAuditLog({
        actorId,
        actorRole,
        action: "SUPPORT_TICKET_UPDATED",
        entityType: "support_tickets",
        entityId: t.id,
        newState: { status: nextStatus, replied: Boolean(replyText) },
      });

      setReplyMap((p) => ({ ...p, [t.id]: "" }));
      toast.success(`Ticket ${t.ticket_number} updated.`);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update ticket.");
    }
  }

  return (
    <div className="space-y-5">
      {tickets.map((t) => (
        <Card key={t.id}>
          <CardContent className="p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold">{t.ticket_number}</span>
                  <StatusBadge status={t.status} />
                </div>
                <p className="font-bold text-base mt-1">{t.subject}</p>
                <p className="text-xs text-slate-500">
                  {t.contact_name} ({t.contact_email}) • {t.category} • {formatDateTime(t.created_at)}
                </p>
              </div>
              <SelectNative
                className="w-48"
                value={statusMap[t.id] ?? t.status}
                onChange={(e) => setStatusMap((p) => ({ ...p, [t.id]: e.target.value as TicketStatus }))}
              >
                <option value="OPEN">Open</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="WAITING_FOR_CUSTOMER">Waiting for Customer</option>
                <option value="RESOLVED">Resolved</option>
                <option value="CLOSED">Closed</option>
              </SelectNative>
            </div>

            {t.messages.length > 0 && (
              <div className="space-y-2 rounded-xl bg-[#F5F8FF] p-3 text-xs dark:bg-slate-900">
                {t.messages.map((m) => (
                  <div key={m.id}>
                    <span className="font-semibold text-[#1746A2] dark:text-blue-400">
                      {m.sender_role || "CUSTOMER"}:
                    </span>{" "}
                    {m.message}
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-col gap-2 sm:flex-row">
              <Textarea
                className="min-h-[60px] flex-1"
                placeholder="Write agent reply to customer..."
                value={replyMap[t.id] ?? ""}
                onChange={(e) => setReplyMap((p) => ({ ...p, [t.id]: e.target.value }))}
              />
              <Button className="self-end" onClick={() => handleUpdateAndReply(t)}>
                <Send className="h-3.5 w-3.5" />
                Save &amp; Reply
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
