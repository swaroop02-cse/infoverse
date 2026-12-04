import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { TicketReplyBox } from "@/components/dashboard/ticket-reply-box";
import { getAuthenticatedProfile } from "@/lib/supabase/server";
import { formatDateTime } from "@/lib/utils";

export default async function CustomerTicketThreadPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase, user, profile } = await getAuthenticatedProfile();
  if (!supabase || !user || !profile) return null;

  const { data: ticket } = await supabase
    .from("support_tickets")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (!ticket) notFound();

  const { data: messages } = await supabase
    .from("support_messages")
    .select("*")
    .eq("ticket_id", ticket.id)
    .eq("is_internal", false)
    .order("created_at", { ascending: true });

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/support"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9E0B22] hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Support Tickets
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-xs text-slate-500">{ticket.ticket_number}</p>
          <h1 className="text-2xl font-bold">{ticket.subject}</h1>
        </div>
        <StatusBadge status={ticket.status} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Conversation History</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {(messages ?? []).map((msg) => (
            <div
              key={msg.id}
              className="rounded-xl border border-[#EFE6E2] bg-[#F6ECE9] p-3.5 text-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                <span className="font-semibold text-[#9E0B22] dark:text-blue-400">
                  {msg.sender_role || "USER"}
                </span>
                <span>{formatDateTime(msg.created_at)}</span>
              </div>
              <p className="whitespace-pre-wrap">{msg.message}</p>
            </div>
          ))}
          <TicketReplyBox ticketId={ticket.id} userId={user.id} role={profile.role} />
        </CardContent>
      </Card>
    </div>
  );
}
