"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, SelectNative, Textarea } from "@/components/ui/form-controls";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { DemoDataBadge } from "@/components/brand/infoverse-logo";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { recordAdminAuditLog } from "@/lib/admin/audit";
import { formatInr, formatInrCompact } from "@/lib/utils";
import type { InsuranceCategory, InsurancePolicy, InsuranceProvider, UserRole } from "@/types/database";

export function PoliciesManager({
  actorId,
  actorRole,
  policies,
  providers,
  categories,
}: {
  actorId: string;
  actorRole: UserRole;
  policies: InsurancePolicy[];
  providers: InsuranceProvider[];
  categories: InsuranceCategory[];
}) {
  const router = useRouter();
  const [name, setName] = React.useState("");
  const [providerId, setProviderId] = React.useState(providers[0]?.id ?? "");
  const [categoryId, setCategoryId] = React.useState(categories[0]?.id ?? "");
  const [premium, setPremium] = React.useState("9500");
  const [sumInsured, setSumInsured] = React.useState("500000");
  const [durationMonths, setDurationMonths] = React.useState("12");
  const [description, setDescription] = React.useState("");
  const [waitingPeriod, setWaitingPeriod] = React.useState("30 days initial; 36 months PED");
  const [deductible, setDeductible] = React.useState("INR 0");
  const [copayment, setCopayment] = React.useState("Not applicable");
  const [creating, setCreating] = React.useState(false);

  async function handleCreatePolicy(e: React.FormEvent) {
    e.preventDefault();
    if (actorRole !== "ADMIN") {
      toast.error("Admin privileges required.");
      return;
    }
    const slug = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString().slice(-4)}`;
    const planCode = `POL-${Date.now().toString().slice(-6)}`;

    setCreating(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const { data, error } = await supabase
        .from("insurance_policies")
        .insert({
          provider_id: providerId,
          category_id: categoryId,
          plan_code: planCode,
          name: name.trim(),
          slug,
          description: description.trim() || "DEMO DATA – NOT AN ACTUAL INSURANCE OFFER.",
          annual_premium_inr: Number(premium),
          payment_frequency: "Annual",
          sum_insured_inr: Number(sumInsured),
          duration_months: Number(durationMonths),
          eligibility_summary: "Standard adult eligibility subject to underwriting.",
          waiting_period_text: waitingPeriod,
          deductible_text: deductible,
          copayment_text: copayment,
          claim_process_summary: "Submit claim with category checklist documents.",
          important_terms: "DEMO DATA – NOT AN ACTUAL INSURANCE OFFER.",
          is_demo: true,
          is_published: true,
        })
        .select("id")
        .single();

      if (error) throw error;

      await recordAdminAuditLog({
        actorId,
        actorRole,
        action: "POLICY_CREATED",
        entityType: "insurance_policies",
        entityId: data?.id,
        newState: { name, planCode, premium, sumInsured },
      });

      toast.success("Policy created & published.");
      setName("");
      setDescription("");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create policy.");
    } finally {
      setCreating(false);
    }
  }

  async function togglePublish(policy: InsurancePolicy) {
    if (actorRole !== "ADMIN") return;
    const supabase = createBrowserSupabaseClient();
    const next = !policy.is_published;
    const { error } = await supabase
      .from("insurance_policies")
      .update({ is_published: next })
      .eq("id", policy.id);

    if (error) {
      toast.error(error.message);
      return;
    }

    await recordAdminAuditLog({
      actorId,
      actorRole,
      action: next ? "POLICY_PUBLISHED" : "POLICY_UNPUBLISHED",
      entityType: "insurance_policies",
      entityId: policy.id,
      previousState: { is_published: policy.is_published },
      newState: { is_published: next },
    });

    toast.success(`Policy ${next ? "published" : "unpublished"}.`);
    router.refresh();
  }

  return (
    <div className="space-y-8">
      {actorRole === "ADMIN" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Plus className="h-4 w-4 text-[#9E0B22]" />
              Create New Policy Plan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreatePolicy} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <Label>Policy Name</Label>
                  <Input
                    required
                    className="mt-1.5"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Health Shield Smart (Demo)"
                  />
                </div>
                <div>
                  <Label>Provider</Label>
                  <SelectNative
                    className="mt-1.5"
                    value={providerId}
                    onChange={(e) => setProviderId(e.target.value)}
                  >
                    {providers.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </SelectNative>
                </div>
                <div>
                  <Label>Category</Label>
                  <SelectNative
                    className="mt-1.5"
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </SelectNative>
                </div>
                <div>
                  <Label>Annual Premium (INR ₹)</Label>
                  <Input
                    type="number"
                    required
                    className="mt-1.5"
                    value={premium}
                    onChange={(e) => setPremium(e.target.value)}
                  />
                </div>
                <div>
                  <Label>Sum Insured (INR ₹)</Label>
                  <Input
                    type="number"
                    required
                    className="mt-1.5"
                    value={sumInsured}
                    onChange={(e) => setSumInsured(e.target.value)}
                  />
                </div>
                <div>
                  <Label>Duration (Months)</Label>
                  <Input
                    type="number"
                    required
                    className="mt-1.5"
                    value={durationMonths}
                    onChange={(e) => setDurationMonths(e.target.value)}
                  />
                </div>
                <div>
                  <Label>Waiting Period</Label>
                  <Input className="mt-1.5" value={waitingPeriod} onChange={(e) => setWaitingPeriod(e.target.value)} />
                </div>
                <div>
                  <Label>Deductible</Label>
                  <Input className="mt-1.5" value={deductible} onChange={(e) => setDeductible(e.target.value)} />
                </div>
                <div>
                  <Label>Co-payment</Label>
                  <Input className="mt-1.5" value={copayment} onChange={(e) => setCopayment(e.target.value)} />
                </div>
              </div>
              <div>
                <Label>Description</Label>
                <Textarea
                  className="mt-1.5"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe coverage, benefits, and demo disclaimers..."
                />
              </div>
              <Button type="submit" disabled={creating}>
                {creating ? "Creating..." : "Create & Publish Policy"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        {policies.map((pol) => (
          <Card key={pol.id}>
            <CardContent className="p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="default">{pol.category?.name}</Badge>
                  <StatusBadge status={pol.is_published ? "ACTIVE" : "DRAFT"} />
                  {pol.is_demo && <DemoDataBadge label="DEMO" />}
                </div>
                <p className="font-bold text-base">{pol.name}</p>
                <p className="text-xs text-slate-500">
                  {pol.provider?.name} • {pol.plan_code} • {formatInr(pol.annual_premium_inr)}/yr • Cover{" "}
                  {formatInrCompact(pol.sum_insured_inr)}
                </p>
              </div>
              {actorRole === "ADMIN" && (
                <Button size="sm" variant="outline" onClick={() => togglePublish(pol)}>
                  {pol.is_published ? "Unpublish" : "Publish"}
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
