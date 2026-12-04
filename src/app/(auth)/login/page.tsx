"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { LogIn, Mail, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/form-controls";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { loginSchema } from "@/lib/validation/schemas";

export default function LoginPage() {
  return (
    <React.Suspense fallback={<div className="text-sm text-slate-500">Loading sign in...</div>}>
      <LoginForm />
    </React.Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/dashboard";

  const [mode, setMode] = React.useState<"email" | "otp">("email");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [phone, setPhone] = React.useState("+91");
  const [otpCode, setOtpCode] = React.useState("");
  const [otpSent, setOtpSent] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  async function completeLoginRedirect(userId: string) {
    const supabase = createBrowserSupabaseClient();
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, is_active")
      .eq("id", userId)
      .single();

    if (profile && !profile.is_active) {
      await supabase.auth.signOut();
      toast.error("Your account is currently deactivated. Contact support.");
      return;
    }

    toast.success("Signed in successfully.");
    const destination =
      redirectTo.startsWith("/admin") && !["ADMIN", "SUPPORT_AGENT"].includes(profile?.role ?? "")
        ? "/dashboard"
        : redirectTo;
    router.push(destination);
    router.refresh();
  }

  async function onEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Invalid login credentials");
      return;
    }

    setLoading(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: parsed.data.email,
        password: parsed.data.password,
      });
      if (error || !data.user) {
        toast.error(error?.message ?? "Invalid email or password.");
        return;
      }
      await completeLoginRedirect(data.user.id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = phone.trim();
    if (!/^\+[1-9]\d{9,14}$/.test(cleaned)) {
      toast.error("Enter mobile number in E.164 format, e.g. +919876543210.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const { error } = await supabase.auth.signInWithOtp({ phone: cleaned });
      if (error) {
        toast.error(error.message);
        return;
      }
      setOtpSent(true);
      toast.success("OTP sent to your mobile number.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not send OTP.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    if (otpCode.trim().length < 4) {
      toast.error("Enter the OTP code sent to your mobile.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const { data, error } = await supabase.auth.verifyOtp({
        phone: phone.trim(),
        token: otpCode.trim(),
        type: "sms",
      });
      if (error || !data.user) {
        toast.error(error?.message ?? "Invalid or expired OTP.");
        return;
      }
      await completeLoginRedirect(data.user.id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "OTP verification failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-md shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl">Welcome Back</CardTitle>
        <CardDescription>
          Sign in with Email/Password or Mobile OTP to manage your policies, claims, and renewals.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setMode("email")}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold cursor-pointer transition-colors ${
              mode === "email"
                ? "bg-white text-[#9E0B22] shadow-xs dark:bg-slate-800 dark:text-white"
                : "text-slate-600 dark:text-slate-400"
            }`}
          >
            <Mail className="h-3.5 w-3.5" />
            Email &amp; Password
          </button>
          <button
            type="button"
            onClick={() => setMode("otp")}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold cursor-pointer transition-colors ${
              mode === "otp"
                ? "bg-white text-[#9E0B22] shadow-xs dark:bg-slate-800 dark:text-white"
                : "text-slate-600 dark:text-slate-400"
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" />
            Mobile OTP
          </button>
        </div>

        {mode === "email" ? (
          <form onSubmit={onEmailSubmit} className="space-y-4">
            <div>
              <Label htmlFor="login-email">Email Address</Label>
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                className="mt-1.5"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
              />
            </div>
            <div>
              <div className="flex items-center justify-between">
                <Label htmlFor="login-password">Password</Label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-[#9E0B22] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <Input
                id="login-password"
                type="password"
                autoComplete="current-password"
                required
                className="mt-1.5"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <Button type="submit" size="lg" className="w-full" disabled={loading}>
              <LogIn className="h-4 w-4" />
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </form>
        ) : !otpSent ? (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <Label htmlFor="login-phone">Mobile Number (with country code)</Label>
              <Input
                id="login-phone"
                type="tel"
                required
                className="mt-1.5 font-mono"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+919876543210"
              />
            </div>
            <Button type="submit" size="lg" className="w-full" disabled={loading}>
              <Smartphone className="h-4 w-4" />
              {loading ? "Sending OTP..." : "Send Mobile OTP"}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div>
              <Label htmlFor="login-otp">Enter 6-Digit OTP sent to {phone}</Label>
              <Input
                id="login-otp"
                type="text"
                inputMode="numeric"
                required
                className="mt-1.5 font-mono tracking-widest"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                placeholder="123456"
              />
            </div>
            <Button type="submit" size="lg" className="w-full" disabled={loading}>
              <LogIn className="h-4 w-4" />
              {loading ? "Verifying..." : "Verify OTP & Sign In"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="w-full"
              onClick={() => setOtpSent(false)}
            >
              Change mobile number
            </Button>
          </form>
        )}

        <p className="text-center text-sm text-slate-600 dark:text-slate-400">
          Don&apos;t have an INFOVERSE account?{" "}
          <Link href="/register" className="font-semibold text-[#9E0B22] hover:underline dark:text-blue-400">
            Create an account
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
