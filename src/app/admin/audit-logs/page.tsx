import { SectionHeader } from "@/components/brand/infoverse-logo";
import { Badge } from "@/components/ui/badge";
import { getAuthenticatedProfile } from "@/lib/supabase/server";
import { formatDateTime } from "@/lib/utils";

export default async function AdminAuditLogsPage() {
  const { supabase } = await getAuthenticatedProfile();
  if (!supabase) return null;

  const { data: logs } = await supabase
    .from("audit_logs")
    .select("*, actor:actor_id(full_name, email)")
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Compliance & Traceability"
        title="Immutable Audit Logs"
        description="Tracks administrative actions, status transitions, and affected records."
      />
      <div className="overflow-x-auto rounded-2xl border border-[#dbe4f8] bg-white dark:border-slate-800 dark:bg-[#111b33]">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[#dbe4f8] bg-[#F5F8FF] uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-900">
              <th className="p-4">Timestamp</th>
              <th className="p-4">Actor</th>
              <th className="p-4">Action</th>
              <th className="p-4">Record Affected</th>
              <th className="p-4">Details</th>
            </tr>
          </thead>
          <tbody>
            {(logs ?? []).map((log) => {
              const actor = log.actor as { full_name?: string; email?: string } | null;
              return (
                <tr key={log.id} className="border-b border-slate-100 last:border-0 dark:border-slate-800">
                  <td className="p-4 whitespace-nowrap text-slate-500">
                    {formatDateTime(log.created_at)}
                  </td>
                  <td className="p-4">
                    <p className="font-semibold">{actor?.full_name ?? "System"}</p>
                    <p className="text-slate-400">{log.actor_role}</p>
                  </td>
                  <td className="p-4">
                    <Badge variant="default">{log.action}</Badge>
                  </td>
                  <td className="p-4 font-mono">
                    {log.entity_type} {log.entity_id ? `(${log.entity_id.slice(0, 8)}…)` : ""}
                  </td>
                  <td className="p-4 font-mono max-w-xs truncate text-slate-500">
                    {JSON.stringify(log.new_state ?? log.metadata ?? {})}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
