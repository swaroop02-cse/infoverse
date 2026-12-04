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
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "payments",
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          const receipt = (payload.new as { receipt_number?: string })?.receipt_number;
          const status = (payload.new as { status?: string })?.status;
          if (receipt && status === "SUCCESSFUL") {
            toast.success(`Payment ${receipt} confirmed.`);
          } else if (receipt && status === "FAILED") {
            toast.error(`Payment ${receipt} failed.`);
          }
          router.refresh();
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "policy_applications",
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          const appNo = (payload.new as { application_number?: string })?.application_number;
          const status = (payload.new as { status?: string })?.status;
          if (appNo && status) {
            toast.info(`Application ${appNo} is now ${status.replace(/_/g, " ")}`);
          }
          router.refresh();
        }
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "user_policies",
          filter: `user_id=eq.${userId}`,
        },
        () => {
          router.refresh();
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "renewals",
          filter: `user_id=eq.${userId}`,
        },
        () => {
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
