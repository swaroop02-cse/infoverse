"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, SelectNative, Textarea } from "@/components/ui/form-controls";
import { Badge } from "@/components/ui/badge";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { formatDateTime } from "@/lib/utils";

export function AdminNotificationsManager({
  customers,
  recent,
}: {
  customers: Array<{ id: string; full_name: string; email: string }>;
  recent: Array<{ id: string; title: string; message: string; type: string; created_at: string }>;
}) {
  const router = useRouter();
  const [userId, setUserId] = React.useState(customers[0]?.id ?? "");
  const [title, setTitle] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [sending, setSending] = React.useState(false);

  async function sendNotification(e: React.FormEvent) {
    e.preventDefault();
    if (!userId) return;
    setSending(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const { error } = await supabase.from("notifications").insert({
        user_id: userId,
        type: "SYSTEM",
        title: title.trim(),
        message: message.trim(),
        link_url: "/dashboard/notifications",
      });
      if (error) throw error;
      toast.success("Notification dispatched.");
      setTitle("");
      setMessage("");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed sending notification.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Send Customer Notification</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={sendNotification} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label>Recipient</Label>
                <SelectNative className="mt-1.5" value={userId} onChange={(e) => setUserId(e.target.value)}>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.full_name} ({c.email})
                    </option>
                  ))}
                </SelectNative>
              </div>
              <div>
                <Label>Title</Label>
                <Input required className="mt-1.5" value={title} onChange={(e) => setTitle(e.target.value)} />
              </div>
            </div>
            <div>
              <Label>Message</Label>
              <Textarea required className="mt-1.5" value={message} onChange={(e) => setMessage(e.target.value)} />
            </div>
            <Button type="submit" disabled={sending}>
              <Send className="h-4 w-4" />
              {sending ? "Sending..." : "Dispatch Notification"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-2.5">
        {recent.map((n) => (
          <Card key={n.id}>
            <CardContent className="p-4 flex items-center justify-between gap-3">
              <div>
                <Badge variant="outline">{n.type}</Badge>
                <p className="font-semibold text-sm mt-1">{n.title}</p>
                <p className="text-xs text-slate-500">{n.message}</p>
              </div>
              <span className="text-xs text-slate-400 shrink-0">{formatDateTime(n.created_at)}</span>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
