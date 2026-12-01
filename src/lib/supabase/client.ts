"use client";

import { createBrowserClient } from "@supabase/ssr";
import { assertSupabasePublicConfig } from "./config";

let browserClient: ReturnType<typeof createBrowserClient> | null = null;

export function createBrowserSupabaseClient() {
  const { url, anonKey } = assertSupabasePublicConfig();
  if (!browserClient) {
    browserClient = createBrowserClient(url, anonKey);
  }
  return browserClient;
}
