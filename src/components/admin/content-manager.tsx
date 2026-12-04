"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/form-controls";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { recordAdminAuditLog } from "@/lib/admin/audit";
import type { UserRole } from "@/types/database";

export function ContentAndCalculatorsManager({
  actorId,
  actorRole,
  calcConfigs,
  faqs,
  cmsPages,
}: {
  actorId: string;
  actorRole: UserRole;
  calcConfigs: Array<{ id: string; category_slug: string; title: string; base_rate: number; disclaimer: string }>;
  faqs: Array<{ id: string; category_slug: string | null; question: string; answer: string; is_published: boolean }>;
  cmsPages: Array<{ id: string; content_key: string; title: string; body_markdown: string }>;
}) {
  const router = useRouter();
  const [rateMap, setRateMap] = React.useState<Record<string, string>>({});
  const [disclaimerMap, setDisclaimerMap] = React.useState<Record<string, string>>({});

  const [newFaqQ, setNewFaqQ] = React.useState("");
  const [newFaqA, setNewFaqA] = React.useState("");
  const [newFaqCat, setNewFaqCat] = React.useState("");

  const [cmsMap, setCmsMap] = React.useState<Record<string, string>>({});

  async function saveCalc(cfg: { id: string; category_slug: string; base_rate: number; disclaimer: string }) {
    if (actorRole !== "ADMIN") return;
    const baseRate = Number(rateMap[cfg.id] ?? cfg.base_rate);
    const disclaimer = disclaimerMap[cfg.id] ?? cfg.disclaimer;
    const supabase = createBrowserSupabaseClient();
    const { error } = await supabase
      .from("calculator_configs")
      .update({ base_rate: baseRate, disclaimer, updated_by: actorId })
      .eq("id", cfg.id);

    if (error) {
      toast.error(error.message);
      return;
    }
    await recordAdminAuditLog({
      actorId,
      actorRole,
      action: "CALCULATOR_CONFIG_UPDATED",
      entityType: "calculator_configs",
      entityId: cfg.id,
      newState: { category_slug: cfg.category_slug, base_rate: baseRate },
    });
    toast.success(`Updated ${cfg.category_slug} calculator config.`);
    router.refresh();
  }

  async function addFaq(e: React.FormEvent) {
    e.preventDefault();
    if (actorRole !== "ADMIN") return;
    const supabase = createBrowserSupabaseClient();
    const { error } = await supabase.from("faqs").insert({
      category_slug: newFaqCat.trim() || null,
      question: newFaqQ.trim(),
      answer: newFaqA.trim(),
      is_published: true,
    });
    if (error) {
      toast.error(error.message);
      return;
    }
    setNewFaqQ("");
    setNewFaqA("");
    setNewFaqCat("");
    toast.success("FAQ added.");
    router.refresh();
  }

  async function saveCms(page: { id: string; content_key: string; body_markdown: string }) {
    if (actorRole !== "ADMIN") return;
    const body = cmsMap[page.id] ?? page.body_markdown;
    const supabase = createBrowserSupabaseClient();
    const { error } = await supabase
      .from("cms_contents")
      .update({ body_markdown: body, updated_by: actorId })
      .eq("id", page.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    await recordAdminAuditLog({
      actorId,
      actorRole,
      action: "CMS_CONTENT_UPDATED",
      entityType: "cms_contents",
      entityId: page.id,
      newState: { content_key: page.content_key },
    });
    toast.success(`Saved ${page.content_key}.`);
    router.refresh();
  }

  return (
    <div className="space-y-10">
      {/* Calculator Rules */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Calculator Estimation Rules &amp; Disclaimers</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {calcConfigs.map((cfg) => (
            <div key={cfg.id} className="rounded-xl border border-[#EFE6E2] p-4 space-y-3 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-bold text-sm">{cfg.title} ({cfg.category_slug})</p>
                {actorRole === "ADMIN" && (
                  <Button size="sm" variant="outline" onClick={() => saveCalc(cfg)}>
                    <Save className="h-3.5 w-3.5" /> Save Rule
                  </Button>
                )}
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <Label>Base Rate Multiplier</Label>
                  <Input
                    type="number"
                    step="0.0001"
                    className="mt-1"
                    value={rateMap[cfg.id] ?? String(cfg.base_rate)}
                    onChange={(e) => setRateMap((p) => ({ ...p, [cfg.id]: e.target.value }))}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label>Estimate Disclaimer</Label>
                  <Input
                    className="mt-1"
                    value={disclaimerMap[cfg.id] ?? cfg.disclaimer}
                    onChange={(e) => setDisclaimerMap((p) => ({ ...p, [cfg.id]: e.target.value }))}
                  />
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* FAQs */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Manage FAQs</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {actorRole === "ADMIN" && (
            <form onSubmit={addFaq} className="space-y-3 border-b pb-4 dark:border-slate-800">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Input
                  placeholder="Category slug (blank = General)"
                  value={newFaqCat}
                  onChange={(e) => setNewFaqCat(e.target.value)}
                />
                <Input
                  required
                  className="sm:col-span-2"
                  placeholder="Question"
                  value={newFaqQ}
                  onChange={(e) => setNewFaqQ(e.target.value)}
                />
              </div>
              <Textarea required placeholder="Answer" value={newFaqA} onChange={(e) => setNewFaqA(e.target.value)} />
              <Button type="submit" size="sm">
                <Plus className="h-3.5 w-3.5" /> Add FAQ
              </Button>
            </form>
          )}
          <div className="space-y-2 text-xs">
            {faqs.map((f) => (
              <div key={f.id} className="rounded-lg bg-[#F6ECE9] p-3 dark:bg-slate-900">
                <p className="font-semibold">{f.question}</p>
                <p className="text-slate-600 dark:text-slate-400 mt-0.5">{f.answer}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Legal & CMS */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Legal &amp; CMS Content Blocks</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {cmsPages.map((p) => (
            <div key={p.id} className="space-y-2 border-b pb-4 last:border-0 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-sm">{p.title} ({p.content_key})</p>
                {actorRole === "ADMIN" && (
                  <Button size="sm" variant="outline" onClick={() => saveCms(p)}>
                    Save Content
                  </Button>
                )}
              </div>
              <Textarea
                value={cmsMap[p.id] ?? p.body_markdown}
                onChange={(e) => setCmsMap((m) => ({ ...m, [p.id]: e.target.value }))}
              />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
