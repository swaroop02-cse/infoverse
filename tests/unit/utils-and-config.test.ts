import { afterEach, describe, expect, it } from "vitest";
import {
  cn,
  daysUntil,
  formatDate,
  formatDateTime,
  formatInr,
  formatInrCompact,
  humanizeEnum,
  sanitizeFileName,
} from "@/lib/utils";
import {
  assertSupabasePublicConfig,
  getSupabasePublicConfig,
  isSupabaseConfigured,
  SupabaseConfigurationError,
} from "@/lib/supabase/config";

describe("Utilities & Fail-Safe Supabase Config", () => {
  const originalUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const originalKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  afterEach(() => {
    if (originalUrl === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    else process.env.NEXT_PUBLIC_SUPABASE_URL = originalUrl;

    if (originalKey === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    else process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = originalKey;
  });

  it("formats INR values, compact lakhs/crores, dates, enums, and sanitized filenames", () => {
    expect(cn("px-2", false && "hidden", "px-4")).toBe("px-4");

    expect(formatInr(null)).toBe("Not available");
    expect(formatInr("")).toBe("Not available");
    expect(formatInr("not-a-number")).toBe("Not available");
    expect(formatInr(125000)).toContain("1,25,000");

    expect(formatInrCompact(Number.NaN)).toBe("Not available");
    expect(formatInrCompact(500000)).toBe("₹5 Lakh");
    expect(formatInrCompact(12500000)).toBe("₹1.3 Cr");
    expect(formatInrCompact(45000)).toContain("45,000");

    expect(formatDate(null)).toBe("Not available");
    expect(formatDate("invalid-date")).toBe("Not available");
    expect(formatDate("2026-12-01")).toContain("2026");

    expect(formatDateTime(undefined)).toBe("Not available");
    expect(formatDateTime("2026-12-01T10:30:00Z")).toContain("2026");

    expect(daysUntil(null)).toBeNull();
    expect(daysUntil("not-a-date")).toBeNull();
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    expect(daysUntil(tomorrow)).toBeGreaterThanOrEqual(1);

    expect(sanitizeFileName("folder/my policy (final)!.pdf")).toBe("folder_my_policy__final__.pdf");
    expect(humanizeEnum("AWAITING_INSURER")).toBe("Awaiting Insurer");
  });

  it("treats missing or placeholder Supabase config as unconfigured and throws explicitly", () => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    expect(isSupabaseConfigured()).toBe(false);
    expect(() => assertSupabasePublicConfig()).toThrow(SupabaseConfigurationError);

    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://your-project-ref.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "your-supabase-anon-key-placeholder";
    expect(getSupabasePublicConfig().configured).toBe(false);

    process.env.NEXT_PUBLIC_SUPABASE_URL = "not-a-url";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "short";
    expect(isSupabaseConfigured()).toBe(false);
  });

  it("accepts valid public Supabase URL and publishable/anon key", () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://exampleproject.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "sb_publishable_valid_test_key_123456";

    const cfg = assertSupabasePublicConfig();
    expect(cfg.url).toBe("https://exampleproject.supabase.co");
    expect(cfg.anonKey).toBe("sb_publishable_valid_test_key_123456");
    expect(isSupabaseConfigured()).toBe(true);
  });
});
