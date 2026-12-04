import Link from "next/link";
import { Bookmark, Calculator } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/feedback";
import { SectionHeader } from "@/components/brand/infoverse-logo";
import { getAuthenticatedProfile } from "@/lib/supabase/server";
import { formatDateTime, formatInr, formatInrCompact } from "@/lib/utils";
import type { SavedQuote } from "@/types/database";

export default async function SavedQuotesPage() {
  const { supabase, user } = await getAuthenticatedProfile();
  if (!supabase || !user) return null;

  const [{ data: quotes }, { data: shortlists }] = await Promise.all([
    supabase
      .from("saved_quotes")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("saved_shortlists")
      .select("id, created_at, policy:policy_id(id, name, annual_premium_inr, sum_insured_inr)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  const quoteList = (quotes ?? []) as SavedQuote[];
  const shortlistRows = shortlists ?? [];

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Calculator & Shortlists"
        title="Saved Quotes &amp; Shortlisted Plans"
        description="Review illustrative premium estimates saved from calculators and plans shortlisted for comparison."
      />

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#101D3A] dark:text-white">
            Calculator Estimates ({quoteList.length})
          </h2>
          <Button asChild size="sm" variant="outline">
            <Link href="/calculator">
              <Calculator className="h-4 w-4" />
              Open Premium Calculator
            </Link>
          </Button>
        </div>

        {quoteList.length === 0 ? (
          <EmptyState
            icon={<Bookmark className="h-6 w-6" />}
            title="No Saved Calculator Quotes"
            description="Run an estimate in the Premium Calculator to save illustrative quotes here."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {quoteList.map((q) => (
              <Card key={q.id}>
                <CardHeader>
                  <CardTitle className="text-base">{q.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-1.5 text-xs">
                  <p className="text-base font-bold text-[#1746A2] dark:text-blue-400">
                    {formatInr(q.estimated_premium_inr)} / year (Illustrative)
                  </p>
                  {q.assumptions && <p className="text-slate-600 dark:text-slate-400">{q.assumptions}</p>}
                  <p className="text-slate-400">Saved on {formatDateTime(q.created_at)}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#101D3A] dark:text-white">
          Shortlisted Plans ({shortlistRows.length})
        </h2>
        {shortlistRows.length === 0 ? (
          <p className="text-xs text-slate-500">No shortlisted plans yet.</p>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {shortlistRows.map((item) => {
              const pol = item.policy as {
                id?: string;
                name?: string;
                annual_premium_inr?: number;
                sum_insured_inr?: number;
              } | null;
              return (
                <Card key={item.id}>
                  <CardContent className="p-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-sm">{pol?.name ?? "Insurance Plan"}</p>
                      <p className="text-xs text-slate-500">
                        Sum Insured: {formatInrCompact(pol?.sum_insured_inr ?? 0)} • Premium:{" "}
                        {formatInr(pol?.annual_premium_inr ?? 0)}
                      </p>
                    </div>
                    {pol?.id && (
                      <Button asChild size="sm">
                        <Link href={`/dashboard/applications/new?policyId=${pol.id}`}>Apply</Link>
                      </Button>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
