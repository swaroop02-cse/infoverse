import Link from "next/link";
import { Database, ShieldAlert } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function SupabaseConfigGuard({
  contextLabel = "this feature",
}: {
  contextLabel?: string;
}) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <Card className="border-amber-300 dark:border-amber-800">
        <CardHeader>
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <CardTitle>Supabase Backend Configuration Required</CardTitle>
          <CardDescription>
            INFOVERSE enforces Supabase as its exclusive database, authentication, storage, and backend source of truth.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-slate-600 dark:text-slate-300">
          <p>
            To protect customer privacy and data integrity, <strong>{contextLabel}</strong> fails safely when{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs dark:bg-slate-800">
              NEXT_PUBLIC_SUPABASE_URL
            </code>{" "}
            and{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs dark:bg-slate-800">
              NEXT_PUBLIC_SUPABASE_ANON_KEY
            </code>{" "}
            are missing or still using placeholder values. No local fallback persistence is used.
          </p>
          <div className="rounded-xl bg-slate-50 p-4 text-xs font-mono space-y-1.5 dark:bg-slate-900">
            <p className="font-sans font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <Database className="h-3.5 w-3.5" /> Quick Setup Steps:
            </p>
            <p>1. Copy .env.example to .env.local</p>
            <p>2. Run npx supabase start (or connect your hosted Supabase project)</p>
            <p>3. Apply supabase/migrations/*.sql and supabase/seed.sql</p>
            <p>4. Restart the Next.js server</p>
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button asChild variant="outline">
              <Link href="/insurance">Browse Public Product Guides</Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href="/calculator">Try Interactive Estimators</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
