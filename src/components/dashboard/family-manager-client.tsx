"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, SelectNative } from "@/components/ui/form-controls";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/feedback";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import type { FamilyMember } from "@/types/database";

export function FamilyManagerClient({
  userId,
  initialMembers,
}: {
  userId: string;
  initialMembers: FamilyMember[];
}) {
  const router = useRouter();
  const [fullName, setFullName] = React.useState("");
  const [relationship, setRelationship] = React.useState("Spouse");
  const [dob, setDob] = React.useState("");
  const [gender, setGender] = React.useState("Female");
  const [isNominee, setIsNominee] = React.useState(false);
  const [sharePct, setSharePct] = React.useState("100");
  const [saving, setSaving] = React.useState(false);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!fullName.trim()) {
      toast.error("Please enter the family member's full name.");
      return;
    }

    setSaving(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const { error } = await supabase.from("family_members").insert({
        user_id: userId,
        full_name: fullName.trim(),
        relationship,
        date_of_birth: dob || null,
        gender,
        is_nominee: isNominee,
        nominee_share_pct: isNominee ? Math.min(100, Math.max(0, Number(sharePct) || 0)) : 0,
      });
      if (error) throw new Error(error.message);
      toast.success("Family member / nominee added.");
      setFullName("");
      setDob("");
      setIsNominee(false);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save family member.");
    } finally {
      setSaving(false);
    }
  }

  async function handleRemove(id: string) {
    const supabase = createBrowserSupabaseClient();
    const { error } = await supabase.from("family_members").delete().eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Record removed.");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add Family Member or Nominee</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <Label htmlFor="fm-name">Full Name</Label>
              <Input
                id="fm-name"
                className="mt-1"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
            <div>
              <Label htmlFor="fm-rel">Relationship</Label>
              <SelectNative
                id="fm-rel"
                className="mt-1"
                value={relationship}
                onChange={(e) => setRelationship(e.target.value)}
              >
                <option value="Spouse">Spouse</option>
                <option value="Child">Child</option>
                <option value="Father">Father</option>
                <option value="Mother">Mother</option>
                <option value="Sibling">Sibling</option>
                <option value="Other">Other</option>
              </SelectNative>
            </div>
            <div>
              <Label htmlFor="fm-dob">Date of Birth</Label>
              <Input
                id="fm-dob"
                type="date"
                className="mt-1"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="fm-gender">Gender</Label>
              <SelectNative
                id="fm-gender"
                className="mt-1"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
              >
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </SelectNative>
            </div>
            <div className="flex items-center gap-3 pt-6">
              <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={isNominee}
                  onChange={(e) => setIsNominee(e.target.checked)}
                />
                Designate as Nominee
              </label>
              {isNominee && (
                <Input
                  type="number"
                  min={1}
                  max={100}
                  className="w-20"
                  value={sharePct}
                  onChange={(e) => setSharePct(e.target.value)}
                  aria-label="Nominee share percentage"
                />
              )}
            </div>
            <div className="flex items-end">
              <Button type="submit" disabled={saving}>
                <Plus className="h-4 w-4" />
                {saving ? "Saving..." : "Add Member"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {initialMembers.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" />}
          title="No Family Members Added"
          description="Add insured family members and nominees to pre-fill applications and manage policy nominations."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {initialMembers.map((m) => (
            <Card key={m.id}>
              <CardContent className="p-4 flex items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-sm">{m.full_name}</p>
                    {m.is_nominee && (
                      <Badge variant="success">Nominee ({m.nominee_share_pct}%)</Badge>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">
                    {m.relationship} {m.gender ? `• ${m.gender}` : ""}{" "}
                    {m.date_of_birth ? `• DOB: ${m.date_of_birth}` : ""}
                  </p>
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label="Remove family member"
                  onClick={() => handleRemove(m.id)}
                >
                  <Trash2 className="h-4 w-4 text-red-500" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
