"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { SelectNative } from "@/components/ui/form-controls";
import { StatusBadge } from "@/components/ui/badge";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { recordAdminAuditLog } from "@/lib/admin/audit";
import type { Profile, UserRole } from "@/types/database";

export function AdminUsersManager({
  actorId,
  actorRole,
  users,
}: {
  actorId: string;
  actorRole: UserRole;
  users: Profile[];
}) {
  const router = useRouter();
  const [roleMap, setRoleMap] = React.useState<Record<string, UserRole>>({});

  async function saveRole(user: Profile) {
    if (actorRole !== "ADMIN") {
      toast.error("Only administrators can modify user roles.");
      return;
    }
    const nextRole = roleMap[user.id] ?? user.role;
    const supabase = createBrowserSupabaseClient();
    const { error } = await supabase
      .from("profiles")
      .update({ role: nextRole })
      .eq("id", user.id);

    if (error) {
      toast.error(error.message);
      return;
    }

    await recordAdminAuditLog({
      actorId,
      actorRole,
      action: "USER_ROLE_CHANGED",
      entityType: "profiles",
      entityId: user.id,
      previousState: { role: user.role },
      newState: { role: nextRole },
    });

    toast.success(`Role updated to ${nextRole}.`);
    router.refresh();
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-[#dbe4f8] bg-white dark:border-slate-800 dark:bg-[#111b33]">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-[#dbe4f8] bg-[#F5F8FF] text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-900">
            <th className="p-4">User</th>
            <th className="p-4">Email</th>
            <th className="p-4">Current Status</th>
            <th className="p-4">Role</th>
            <th className="p-4 text-right">Action</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id} className="border-b border-slate-100 last:border-0 dark:border-slate-800">
              <td className="p-4 font-semibold">{u.full_name}</td>
              <td className="p-4 text-xs text-slate-500">{u.email}</td>
              <td className="p-4">
                <StatusBadge status={u.is_active ? "ACTIVE" : "DISABLED"} />
              </td>
              <td className="p-4">
                <SelectNative
                  className="w-44"
                  disabled={actorRole !== "ADMIN"}
                  value={roleMap[u.id] ?? u.role}
                  onChange={(e) => setRoleMap((p) => ({ ...p, [u.id]: e.target.value as UserRole }))}
                >
                  <option value="CUSTOMER">CUSTOMER</option>
                  <option value="SUPPORT_AGENT">SUPPORT_AGENT</option>
                  <option value="ADMIN">ADMIN</option>
                </SelectNative>
              </td>
              <td className="p-4 text-right">
                {actorRole === "ADMIN" && (
                  <Button size="sm" variant="outline" onClick={() => saveRole(u)}>
                    Update Role
                  </Button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
