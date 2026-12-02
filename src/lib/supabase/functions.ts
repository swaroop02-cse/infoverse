"use client";

import { createBrowserSupabaseClient } from "./client";

/**
 * Invokes a Supabase Edge Function with an explicit session Bearer token and
 * surfaces the structured `{ error }` JSON payload when a non-2xx response occurs.
 */
export async function invokeEdgeFunction<TData = Record<string, unknown>>(
  functionName: string,
  body: Record<string, unknown>
): Promise<{ data: TData | null; error: string | null }> {
  const supabase = createBrowserSupabaseClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    return {
      data: null,
      error: "Your session is missing or expired. Please sign in again.",
    };
  }

  const { data, error } = await supabase.functions.invoke(functionName, {
    body,
    headers: {
      Authorization: `Bearer ${session.access_token}`,
    },
  });

  if (!error) {
    return { data: (data as TData) ?? null, error: null };
  }

  // Extract structured JSON error from FunctionsHttpError.context if present
  let detailedMessage = error.message || `Edge Function ${functionName} failed.`;
  const context = (error as { context?: Response }).context;
  if (context && typeof context.json === "function") {
    try {
      const payload = (await context.clone().json()) as { error?: string; message?: string };
      if (payload?.error) detailedMessage = payload.error;
      else if (payload?.message) detailedMessage = payload.message;
    } catch {
      try {
        const text = await context.text();
        if (text) detailedMessage = text;
      } catch {
        // Keep fallback error.message
      }
    }
  }

  return { data: null, error: detailedMessage };
}
