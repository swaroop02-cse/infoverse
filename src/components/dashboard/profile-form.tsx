"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, SelectNative } from "@/components/ui/form-controls";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { profileUpdateSchema } from "@/lib/validation/schemas";
import type { Profile } from "@/types/database";

export function ProfileForm({ profile }: { profile: Profile }) {
  const router = useRouter();
  const [fullName, setFullName] = React.useState(profile.full_name || "");
  const [mobile, setMobile] = React.useState(profile.mobile || "");
  const [dateOfBirth, setDateOfBirth] = React.useState(profile.date_of_birth || "");
  const [gender, setGender] = React.useState(profile.gender || "Prefer not to say");
  const [city, setCity] = React.useState(profile.city || "");
  const [state, setState] = React.useState(profile.state || "");
  const [pincode, setPincode] = React.useState(profile.pincode || "");
  const [address, setAddress] = React.useState(profile.address || "");
  const [saving, setSaving] = React.useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = profileUpdateSchema.safeParse({
      fullName,
      mobile,
      dateOfBirth: dateOfBirth || null,
      gender,
      city,
      state,
      pincode,
      address,
    });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Invalid profile values.");
      return;
    }

    setSaving(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: parsed.data.fullName,
          mobile: parsed.data.mobile,
          date_of_birth: parsed.data.dateOfBirth || null,
          gender: parsed.data.gender || null,
          city: parsed.data.city || null,
          state: parsed.data.state || null,
          pincode: parsed.data.pincode || null,
          address: parsed.data.address || null,
        })
        .eq("id", profile.id);

      if (error) throw error;
      toast.success("Profile updated.");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Personal &amp; Contact Information</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label>Full Name</Label>
              <Input className="mt-1.5" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
            </div>
            <div>
              <Label>Registered Email (Read-only)</Label>
              <Input className="mt-1.5 bg-slate-100 dark:bg-slate-900" value={profile.email} disabled />
            </div>
            <div>
              <Label>Mobile Number</Label>
              <Input className="mt-1.5" value={mobile} onChange={(e) => setMobile(e.target.value)} required />
            </div>
            <div>
              <Label>Date of Birth</Label>
              <Input type="date" className="mt-1.5" value={dateOfBirth} onChange={(e) => setDateOfBirth(e.target.value)} />
            </div>
            <div>
              <Label>Gender</Label>
              <SelectNative className="mt-1.5" value={gender} onChange={(e) => setGender(e.target.value)}>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </SelectNative>
            </div>
            <div>
              <Label>City</Label>
              <Input className="mt-1.5" value={city} onChange={(e) => setCity(e.target.value)} />
            </div>
            <div>
              <Label>State</Label>
              <Input className="mt-1.5" value={state} onChange={(e) => setState(e.target.value)} />
            </div>
            <div>
              <Label>PIN Code</Label>
              <Input className="mt-1.5" value={pincode} onChange={(e) => setPincode(e.target.value)} placeholder="560001" />
            </div>
          </div>
          <div>
            <Label>Residential Address</Label>
            <Input className="mt-1.5" value={address} onChange={(e) => setAddress(e.target.value)} />
          </div>
          <Button type="submit" disabled={saving}>
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save Profile Changes"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
