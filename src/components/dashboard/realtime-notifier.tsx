"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export function RealtimeNotifier({ userId }: { userId: string }) {
  const router = useRouter();

  React.useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createBrowserSupabaseClient();

    const channel = supabase
      .channel(`user-updates-${userId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          const title = (payload.new as { title?: string })?.title || "New Notification";
          toast.info(title);
          router.refresh();
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "claims",
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          const claimNo = (payload.new as { claim_number?: string })?.claim_number;
          const status = (payload.new as { status?: string })?.status;
          if (claimNo && status) {
            toast.info(`Claim ${claimNo} updated to ${status.replace(/_/g, " ")}`);
          }
          router.refresh();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, router]);

  return null;
}
