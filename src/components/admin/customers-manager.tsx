"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, SelectNative } from "@/components/ui/form-controls";
import { StatusBadge } from "@/components/ui/badge";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { recordAdminAuditLog } from "@/lib/admin/audit";
import { formatDate } from "@/lib/utils";
import type { Profile, UserRole } from "@/types/database";

export function CustomersManager({
  actorId,
  actorRole,
  customers,
}: {
  actorId: string;
  actorRole: UserRole;
  customers: Profile[];
}) {
  const router = useRouter();
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");

  const filtered = customers.filter((c) => {
    if (statusFilter === "active" && !c.is_active) return false;
    if (statusFilter === "inactive" && c.is_active) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      c.full_name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      (c.mobile ?? "").toLowerCase().includes(q)
    );
  });

  async function toggleActive(customer: Profile) {
    if (actorRole !== "ADMIN") {
      toast.error("Only ADMIN accounts can activate or deactivate customers.");
      return;
    }
    const nextActive = !customer.is_active;
    const supabase = createBrowserSupabaseClient();
    const { error } = await supabase
      .from("profiles")
      .update({ is_active: nextActive })
      .eq("id", customer.id);

    if (error) {
      toast.error(error.message);
      return;
    }

    await recordAdminAuditLog({
      actorId,
      actorRole,
      action: nextActive ? "CUSTOMER_ACTIVATED" : "CUSTOMER_DEACTIVATED",
      entityType: "profiles",
      entityId: customer.id,
      previousState: { is_active: customer.is_active },
      newState: { is_active: nextActive },
    });

    toast.success(`${customer.full_name} ${nextActive ? "activated" : "deactivated"}.`);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="Search by customer name, email, or mobile..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <SelectNative
          className="sm:w-48"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All Statuses</option>
          <option value="active">Active Only</option>
          <option value="inactive">Deactivated</option>
        </SelectNative>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#EFE6E2] bg-white dark:border-slate-800 dark:bg-[#1D1517]">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[#EFE6E2] bg-[#F6ECE9] text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-900">
              <th className="p-4">Name</th>
              <th className="p-4">Email &amp; Mobile</th>
              <th className="p-4">City / State</th>
              <th className="p-4">Joined</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr key={c.id} className="border-b border-slate-100 last:border-0 dark:border-slate-800">
                <td className="p-4 font-semibold">{c.full_name}</td>
                <td className="p-4 text-xs">
                  <p>{c.email}</p>
                  <p className="text-slate-500">{c.mobile || "—"}</p>
                </td>
                <td className="p-4 text-xs">{[c.city, c.state].filter(Boolean).join(", ") || "—"}</td>
                <td className="p-4 text-xs">{formatDate(c.created_at)}</td>
                <td className="p-4">
                  <StatusBadge status={c.is_active ? "ACTIVE" : "DISABLED"} />
                </td>
                <td className="p-4 text-right">
                  {actorRole === "ADMIN" && (
                    <Button
                      type="button"
                      size="sm"
                      variant={c.is_active ? "outline" : "secondary"}
                      onClick={() => toggleActive(c)}
                    >
                      {c.is_active ? "Deactivate" : "Activate"}
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
