"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserPlus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/form-controls";
import { AlertBox } from "@/components/ui/feedback";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { registerSchema } from "@/lib/validation/schemas";

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [mobile, setMobile] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [dpdpConsent, setDpdpConsent] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [needsEmailConfirm, setNeedsEmailConfirm] = React.useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = registerSchema.safeParse({
      fullName,
      email,
      mobile,
      password,
      confirmPassword,
      dpdpConsent,
    });

    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Please review your registration details.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const origin = window.location.origin;
      const { data, error } = await supabase.auth.signUp({
        email: parsed.data.email,
        password: parsed.data.password,
        options: {
          emailRedirectTo: `${origin}/auth/callback`,
          data: {
            full_name: parsed.data.fullName,
            mobile: parsed.data.mobile,
            dpdp_consent: "true",
          },
        },
      });

      if (error) {
        toast.error(error.message);
        return;
      }

      if (data.session) {
        toast.success("Account created! Welcome to INFOVERSE.");
        router.push("/dashboard");
        router.refresh();
      } else {
        setNeedsEmailConfirm(true);
        toast.success("Registration submitted! Check your email to verify your account.");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-lg shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl">Create Your INFOVERSE Account</CardTitle>
        <CardDescription>
          Register to save policy comparisons, submit applications, track claims, and store documents securely.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {needsEmailConfirm ? (
          <AlertBox variant="success" title="Verify Your Email Address">
            We sent a confirmation link to <strong>{email}</strong>. Click the link to activate your session and sign in.
          </AlertBox>
        ) : (
          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <Label htmlFor="reg-name">Full Name</Label>
              <Input
                id="reg-name"
                required
                className="mt-1.5"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Aarav Sharma"
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="reg-email">Email Address</Label>
                <Input
                  id="reg-email"
                  type="email"
                  required
                  className="mt-1.5"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                />
              </div>
              <div>
                <Label htmlFor="reg-mobile">Mobile Number</Label>
                <Input
                  id="reg-mobile"
                  required
                  className="mt-1.5"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="9876543210"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="reg-pass">Password</Label>
                <Input
                  id="reg-pass"
                  type="password"
                  required
                  className="mt-1.5"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 8 chars, 1 upper, 1 digit"
                />
              </div>
              <div>
                <Label htmlFor="reg-confirm">Confirm Password</Label>
                <Input
                  id="reg-confirm"
                  type="password"
                  required
                  className="mt-1.5"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>

            <label className="flex items-start gap-2.5 rounded-xl border border-[#EFE6E2] bg-[#F6ECE9] p-3 text-xs text-slate-700 cursor-pointer dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
              <input
                type="checkbox"
                checked={dpdpConsent}
                onChange={(e) => setDpdpConsent(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                I consent to INFOVERSE processing my personal details in accordance with the{" "}
                <Link href="/privacy-policy" className="underline font-semibold text-[#9E0B22] dark:text-blue-400">
                  Privacy Policy (DPDP Act)
                </Link>{" "}
                and{" "}
                <Link href="/terms" className="underline font-semibold text-[#9E0B22] dark:text-blue-400">
                  Terms &amp; Conditions
                </Link>
                .
              </span>
            </label>

            <Button type="submit" size="lg" className="w-full" disabled={loading}>
              <UserPlus className="h-4 w-4" />
              {loading ? "Creating Account..." : "Create Account"}
            </Button>
          </form>
        )}

        <p className="text-center text-sm text-slate-600 dark:text-slate-400">
          Already registered?{" "}
          <Link href="/login" className="font-semibold text-[#9E0B22] hover:underline dark:text-blue-400">
            Sign in
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
