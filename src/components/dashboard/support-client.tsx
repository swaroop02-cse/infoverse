"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { HelpCircle, Plus, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, SelectNative, Textarea } from "@/components/ui/form-controls";
import { StatusBadge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/feedback";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { formatDateTime } from "@/lib/utils";
import type { Profile } from "@/types/database";

interface TicketItem {
  id: string;
  ticket_number: string;
  subject: string;
  category: string;
  priority: string;
  status: string;
  created_at: string;
}

export function SupportClient({
  profile,
  tickets,
}: {
  profile: Profile;
  tickets: TicketItem[];
}) {
  const router = useRouter();
  const [subject, setSubject] = React.useState("");
  const [category, setCategory] = React.useState("Policy Enquiry");
  const [priority, setPriority] = React.useState("MEDIUM");
  const [message, setMessage] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  async function handleCreateTicket(e: React.FormEvent) {
    e.preventDefault();
    if (subject.trim().length < 4 || message.trim().length < 10) {
      toast.error("Please enter a subject and detailed message.");
      return;
    }
    setSubmitting(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const ticketNumber = `TKT-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

      const { data: ticket, error: tErr } = await supabase
        .from("support_tickets")
        .insert({
          ticket_number: ticketNumber,
          user_id: profile.id,
          contact_name: profile.full_name,
          contact_email: profile.email,
          contact_mobile: profile.mobile,
          subject: subject.trim(),
          category,
          priority,
          status: "OPEN",
        })
        .select("id, ticket_number")
        .single();

      if (tErr || !ticket) throw new Error(tErr?.message ?? "Could not create ticket.");

      await supabase.from("support_messages").insert({
        ticket_id: ticket.id,
        sender_id: profile.id,
        sender_role: profile.role,
        message: message.trim(),
        is_internal: false,
      });

      toast.success(`Support ticket ${ticket.ticket_number} created.`);
      setSubject("");
      setMessage("");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create support ticket.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Plus className="h-4 w-4 text-[#2563EB]" />
            Create Support Ticket
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreateTicket} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="sm:col-span-1">
                <Label>Category</Label>
                <SelectNative
                  className="mt-1.5"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="Policy Enquiry">Policy Enquiry</option>
                  <option value="Application & Payment">Application &amp; Payment</option>
                  <option value="Claim Support">Claim Support</option>
                  <option value="Renewal Help">Renewal Help</option>
                  <option value="DPDP Privacy">DPDP / Account Privacy</option>
                </SelectNative>
              </div>
              <div>
                <Label>Priority</Label>
                <SelectNative
                  className="mt-1.5"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="URGENT">Urgent</option>
                </SelectNative>
              </div>
              <div>
                <Label>Subject</Label>
                <Input
                  required
                  className="mt-1.5"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Brief summary..."
                />
              </div>
            </div>
            <div>
              <Label>Message</Label>
              <Textarea
                required
                className="mt-1.5"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Explain how our support team can assist..."
              />
            </div>
            <Button type="submit" disabled={submitting}>
              <Send className="h-4 w-4" />
              {submitting ? "Submitting..." : "Open Support Ticket"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {tickets.length === 0 ? (
        <EmptyState
          icon={<HelpCircle className="h-6 w-6" />}
          title="No Support Tickets"
          description="Open a ticket above whenever you need help from INFOVERSE support."
        />
      ) : (
        <div className="space-y-3">
          {tickets.map((t) => (
            <Card key={t.id}>
              <CardContent className="p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold">{t.ticket_number}</span>
                    <StatusBadge status={t.status} />
                  </div>
                  <p className="font-semibold text-sm">{t.subject}</p>
                  <p className="text-xs text-slate-500">
                    {t.category} • Priority: {t.priority} • Created {formatDateTime(t.created_at)}
                  </p>
                </div>
                <Button asChild size="sm" variant="outline">
                  <Link href={`/dashboard/support/${t.id}`}>Open Thread</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
