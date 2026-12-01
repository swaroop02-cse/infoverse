import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";
import { assertSupabasePublicConfig, SupabaseConfigurationError } from "./config";

export async function createServerSupabaseClient() {
  const { url, anonKey } = assertSupabasePublicConfig();
  const cookieStore = await cookies();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: Array<{ name: string; value: string; options: CookieOptions }>) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Called from a Server Component where setting cookies is ignored;
          // middleware refreshes the session cookie on navigation.
        }
      },
    },
  });
}

export async function getAuthenticatedProfile() {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { supabase, user: null, profile: null, configError: false };
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    return { supabase, user, profile, configError: false };
  } catch (err) {
    if (err instanceof SupabaseConfigurationError) {
      return { supabase: null, user: null, profile: null, configError: true };
    }
    throw err;
  }
}
