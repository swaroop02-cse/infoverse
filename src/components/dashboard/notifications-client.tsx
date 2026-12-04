"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/feedback";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { formatDateTime, humanizeEnum } from "@/lib/utils";

interface NotificationRow {
  id: string;
  type: string;
  title: string;
  message: string;
  link_url: string | null;
  is_read: boolean;
  created_at: string;
}

export function NotificationsClient({
  userId,
  notifications,
}: {
  userId: string;
  notifications: NotificationRow[];
}) {
  const router = useRouter();
  const [marking, setMarking] = React.useState(false);

  async function markOneRead(id: string) {
    const supabase = createBrowserSupabaseClient();
    await supabase.from("notifications").update({ is_read: true }).eq("id", id);
    router.refresh();
  }

  async function markAllRead() {
    setMarking(true);
    try {
      const supabase = createBrowserSupabaseClient();
      await supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("user_id", userId)
        .eq("is_read", false);
      toast.success("All notifications marked as read.");
      router.refresh();
    } finally {
      setMarking(false);
    }
  }

  return (
    <div className="space-y-4">
      {notifications.some((n) => !n.is_read) && (
        <div className="flex justify-end">
          <Button type="button" size="sm" variant="outline" onClick={markAllRead} disabled={marking}>
            <CheckCheck className="h-4 w-4" />
            Mark All Read
          </Button>
        </div>
      )}

      {notifications.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-6 w-6" />}
          title="No Notifications"
          description="Payment receipts, claim status changes, renewal notices, and support replies appear here in real time."
        />
      ) : (
        notifications.map((n) => (
          <Card key={n.id} className={n.is_read ? "opacity-80" : "border-[#9E0B22]"}>
            <CardContent className="p-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant={n.is_read ? "secondary" : "default"}>
                    {humanizeEnum(n.type)}
                  </Badge>
                  {!n.is_read && <span className="h-2 w-2 rounded-full bg-[#9E0B22]" />}
                  <span className="text-xs text-slate-400">{formatDateTime(n.created_at)}</span>
                </div>
                <p className="text-sm font-bold">{n.title}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300">{n.message}</p>
              </div>
              {!n.is_read && (
                <Button type="button" size="sm" variant="ghost" onClick={() => markOneRead(n.id)}>
                  Mark Read
                </Button>
              )}
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}
