"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, SelectNative } from "@/components/ui/form-controls";
import { StatusBadge } from "@/components/ui/badge";
import { DemoDataBadge } from "@/components/brand/infoverse-logo";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { recordAdminAuditLog } from "@/lib/admin/audit";
import type { InsuranceProvider, ProviderIntegrationStatus, UserRole } from "@/types/database";

export function ProvidersManager({
  actorId,
  actorRole,
  providers,
}: {
  actorId: string;
  actorRole: UserRole;
  providers: InsuranceProvider[];
}) {
  const router = useRouter();
  const [name, setName] = React.useState("");
  const [supportEmail, setSupportEmail] = React.useState("");
  const [integrationStatus, setIntegrationStatus] =
    React.useState<ProviderIntegrationStatus>("MANUAL");
  const [isDemo, setIsDemo] = React.useState(true);
  const [saving, setSaving] = React.useState(false);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (actorRole !== "ADMIN") {
      toast.error("Admin privileges required.");
      return;
    }
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    setSaving(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const { data, error } = await supabase
        .from("insurance_providers")
        .insert({
          name: name.trim(),
          slug,
          support_email: supportEmail.trim() || null,
          integration_status: integrationStatus,
          is_demo: isDemo,
          is_active: true,
        })
        .select("id")
        .single();

      if (error) throw error;

      await recordAdminAuditLog({
        actorId,
        actorRole,
        action: "PROVIDER_CREATED",
        entityType: "insurance_providers",
        entityId: data?.id,
        newState: { name, integrationStatus, isDemo },
      });

      toast.success("Provider added.");
      setName("");
      setSupportEmail("");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not add provider.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(provider: InsuranceProvider) {
    if (actorRole !== "ADMIN") return;
    const supabase = createBrowserSupabaseClient();
    const { error } = await supabase
      .from("insurance_providers")
      .update({ is_active: !provider.is_active })
      .eq("id", provider.id);

    if (error) {
      toast.error(error.message);
      return;
    }
    await recordAdminAuditLog({
      actorId,
      actorRole,
      action: provider.is_active ? "PROVIDER_DEACTIVATED" : "PROVIDER_ACTIVATED",
      entityType: "insurance_providers",
      entityId: provider.id,
      previousState: { is_active: provider.is_active },
      newState: { is_active: !provider.is_active },
    });
    router.refresh();
  }

  return (
    <div className="space-y-8">
      {actorRole === "ADMIN" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Plus className="h-4 w-4 text-[#2563EB]" />
              Add Insurance Provider
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAdd} className="grid grid-cols-1 gap-4 sm:grid-cols-4 items-end">
              <div>
                <Label>Provider Name</Label>
                <Input
                  required
                  className="mt-1.5"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Demo Assurance Co."
                />
              </div>
              <div>
                <Label>Support Email</Label>
                <Input
                  type="email"
                  className="mt-1.5"
                  value={supportEmail}
                  onChange={(e) => setSupportEmail(e.target.value)}
                />
              </div>
              <div>
                <Label>Integration Status</Label>
                <SelectNative
                  className="mt-1.5"
                  value={integrationStatus}
                  onChange={(e) => setIntegrationStatus(e.target.value as ProviderIntegrationStatus)}
                >
                  <option value="MANUAL">Manual</option>
                  <option value="SANDBOX">Sandbox</option>
                  <option value="LIVE_API">Live API</option>
                  <option value="DISABLED">Disabled</option>
                </SelectNative>
              </div>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-1.5 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isDemo}
                    onChange={(e) => setIsDemo(e.target.checked)}
                  />
                  Demo
                </label>
                <Button type="submit" disabled={saving}>
                  {saving ? "Adding..." : "Add Provider"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {providers.map((prov) => (
          <Card key={prov.id}>
            <CardContent className="p-5 flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={prov.integration_status} />
                  <StatusBadge status={prov.is_active ? "ACTIVE" : "DISABLED"} />
                  {prov.is_demo && <DemoDataBadge label="DEMO" />}
                </div>
                <p className="font-bold text-base">{prov.name}</p>
                <p className="text-xs text-slate-500">{prov.support_email || "No email"}</p>
                {prov.description && (
                  <p className="text-xs text-slate-600 dark:text-slate-400">{prov.description}</p>
                )}
              </div>
              {actorRole === "ADMIN" && (
                <Button size="sm" variant="outline" onClick={() => toggleActive(prov)}>
                  {prov.is_active ? "Deactivate" : "Activate"}
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
