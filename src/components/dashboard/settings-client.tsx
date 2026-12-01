"use client";

import * as React from "react";
import { KeyRound, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/form-controls";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { resetPasswordSchema } from "@/lib/validation/schemas";

interface NotificationPrefs {
  email_enabled: boolean;
  in_app_enabled: boolean;
  sms_enabled: boolean;
  remind_30_days: boolean;
  remind_15_days: boolean;
  remind_7_days: boolean;
  remind_on_expiry: boolean;
}

export function SettingsClient({
  userId,
  initialPrefs,
}: {
  userId: string;
  initialPrefs: NotificationPrefs;
}) {
  const [prefs, setPrefs] = React.useState(initialPrefs);
  const [savingPrefs, setSavingPrefs] = React.useState(false);

  const [newPassword, setNewPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [updatingPass, setUpdatingPass] = React.useState(false);

  async function savePreferences(e: React.FormEvent) {
    e.preventDefault();
    setSavingPrefs(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const { error } = await supabase
        .from("notification_preferences")
        .upsert({ user_id: userId, ...prefs });
      if (error) throw error;
      toast.success("Notification preferences updated.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save preferences.");
    } finally {
      setSavingPrefs(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    const parsed = resetPasswordSchema.safeParse({
      password: newPassword,
      confirmPassword,
    });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Invalid password.");
      return;
    }

    setUpdatingPass(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
      if (error) throw error;
      toast.success("Password changed successfully.");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to update password.");
    } finally {
      setUpdatingPass(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Renewal &amp; Notification Preferences</CardTitle>
          <CardDescription>
            Control how INFOVERSE delivers claim updates and 30/15/7/0-day renewal alerts.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={savePreferences} className="space-y-3 text-sm">
            {[
              { key: "email_enabled", label: "Transactional Email Notifications (Resend)" },
              { key: "in_app_enabled", label: "In-App Realtime Notifications" },
              { key: "remind_30_days", label: "Renewal Reminder: 30 Days Before Expiry" },
              { key: "remind_15_days", label: "Renewal Reminder: 15 Days Before Expiry" },
              { key: "remind_7_days", label: "Renewal Reminder: 7 Days Before Expiry" },
              { key: "remind_on_expiry", label: "Renewal Reminder: On Expiry Date" },
            ].map((item) => (
              <label key={item.key} className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(prefs[item.key as keyof NotificationPrefs])}
                  onChange={(e) =>
                    setPrefs((p) => ({ ...p, [item.key]: e.target.checked }))
                  }
                />
                <span>{item.label}</span>
              </label>
            ))}
            <div className="pt-2">
              <Button type="submit" disabled={savingPrefs}>
                <Save className="h-4 w-4" />
                {savingPrefs ? "Saving..." : "Save Preferences"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Change Account Password</CardTitle>
          <CardDescription>
            Password hashing and rotation are managed securely by Supabase Auth.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <Label>New Password</Label>
              <Input
                type="password"
                required
                className="mt-1.5"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
            <div>
              <Label>Confirm New Password</Label>
              <Input
                type="password"
                required
                className="mt-1.5"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
            <Button type="submit" variant="secondary" disabled={updatingPass}>
              <KeyRound className="h-4 w-4" />
              {updatingPass ? "Updating..." : "Update Password"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
