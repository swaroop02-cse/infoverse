"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/form-controls";
import { StatusBadge } from "@/components/ui/badge";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { recordAdminAuditLog } from "@/lib/admin/audit";
import type { InsuranceCategory, UserRole } from "@/types/database";

export function CategoriesManager({
  actorId,
  actorRole,
  categories,
}: {
  actorId: string;
  actorRole: UserRole;
  categories: InsuranceCategory[];
}) {
  const router = useRouter();
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [heroImage, setHeroImage] = React.useState("");
  const [heroAlt, setHeroAlt] = React.useState("");
  const [tagline, setTagline] = React.useState("");

  async function toggleActive(cat: InsuranceCategory) {
    if (actorRole !== "ADMIN") return;
    const supabase = createBrowserSupabaseClient();
    const { error } = await supabase
      .from("insurance_categories")
      .update({ is_active: !cat.is_active })
      .eq("id", cat.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    await recordAdminAuditLog({
      actorId,
      actorRole,
      action: "CATEGORY_STATUS_UPDATED",
      entityType: "insurance_categories",
      entityId: cat.id,
      newState: { is_active: !cat.is_active },
    });
    toast.success("Category updated.");
    router.refresh();
  }

  async function saveImageMeta(catId: string) {
    if (actorRole !== "ADMIN") return;
    const supabase = createBrowserSupabaseClient();
    const { error } = await supabase
      .from("insurance_categories")
      .update({
        hero_image: heroImage,
        hero_image_alt: heroAlt,
        tagline,
      })
      .eq("id", catId);
    if (error) {
      toast.error(error.message);
      return;
    }
    await recordAdminAuditLog({
      actorId,
      actorRole,
      action: "CATEGORY_MEDIA_UPDATED",
      entityType: "insurance_categories",
      entityId: catId,
      newState: { heroImage, heroAlt, tagline },
    });
    setEditingId(null);
    toast.success("Category details & alt text saved.");
    router.refresh();
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {categories.map((cat) => (
        <Card key={cat.id}>
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-base">{cat.name}</CardTitle>
            <StatusBadge status={cat.is_active ? "ACTIVE" : "DISABLED"} />
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <p className="text-slate-600 dark:text-slate-300">{cat.tagline}</p>
            <p className="text-slate-500 font-mono">
              Image: {cat.hero_image} • Alt: {cat.hero_image_alt}
            </p>
            {editingId === cat.id ? (
              <div className="space-y-2 border-t pt-3 dark:border-slate-800">
                <div>
                  <Label>Tagline</Label>
                  <Input className="mt-1" value={tagline} onChange={(e) => setTagline(e.target.value)} />
                </div>
                <div>
                  <Label>Hero Image Path</Label>
                  <Input className="mt-1" value={heroImage} onChange={(e) => setHeroImage(e.target.value)} />
                </div>
                <div>
                  <Label>Image Alt Text</Label>
                  <Input className="mt-1" value={heroAlt} onChange={(e) => setHeroAlt(e.target.value)} />
                </div>
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => saveImageMeta(cat.id)}>Save</Button>
                  <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>Cancel</Button>
                </div>
              </div>
            ) : (
              actorRole === "ADMIN" && (
                <div className="flex gap-2 pt-1">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setEditingId(cat.id);
                      setHeroImage(cat.hero_image);
                      setHeroAlt(cat.hero_image_alt);
                      setTagline(cat.tagline);
                    }}
                  >
                    Edit Image &amp; Copy
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => toggleActive(cat)}>
                    {cat.is_active ? "Archive" : "Activate"}
                  </Button>
                </div>
              )
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
