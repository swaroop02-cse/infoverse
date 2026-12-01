export class SupabaseConfigurationError extends Error {
  constructor(
    message = "Supabase backend configuration is missing or using placeholder values. Configure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local."
  ) {
    super(message);
    this.name = "SupabaseConfigurationError";
  }
}

export function getSupabasePublicConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  const isPlaceholderUrl =
    !url ||
    url.includes("your-project-ref") ||
    !/^https?:\/\/.+/.test(url);

  const isPlaceholderKey =
    !anonKey ||
    anonKey.includes("your-supabase-anon") ||
    anonKey.length < 20;

  return {
    url: url ?? "",
    anonKey: anonKey ?? "",
    configured: !isPlaceholderUrl && !isPlaceholderKey,
  };
}

export function isSupabaseConfigured(): boolean {
  return getSupabasePublicConfig().configured;
}

export function assertSupabasePublicConfig(): { url: string; anonKey: string } {
  const cfg = getSupabasePublicConfig();
  if (!cfg.configured) {
    throw new SupabaseConfigurationError();
  }
  return { url: cfg.url, anonKey: cfg.anonKey };
}
