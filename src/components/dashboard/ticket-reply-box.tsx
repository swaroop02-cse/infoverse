"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/form-controls";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

export function TicketReplyBox({
  ticketId,
  userId,
  role,
}: {
  ticketId: string;
  userId: string;
  role: string;
}) {
  const router = useRouter();
  const [message, setMessage] = React.useState("");
  const [sending, setSending] = React.useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!message.trim()) return;
    setSending(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const { error } = await supabase.from("support_messages").insert({
        ticket_id: ticketId,
        sender_id: userId,
        sender_role: role,
        message: message.trim(),
        is_internal: false,
      });
      if (error) throw error;
      setMessage("");
      toast.success("Reply sent.");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not send reply.");
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <Textarea
        required
        placeholder="Write your reply..."
        value={message}
        onChange={(e) => setMessage(e.target.value)}
      />
      <Button type="submit" disabled={sending}>
        <Send className="h-4 w-4" />
        {sending ? "Sending..." : "Send Reply"}
      </Button>
    </form>
  );
}
