import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();

function validateConfiguration(): string | null {
  if (!url || !key) return "Supabase connection is not configured. Please contact the store.";
  try {
    if (new URL(url).protocol !== "https:") throw new Error();
    if (!key.startsWith("sb_publishable_")) {
      const payload = JSON.parse(atob(key.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
      if (payload.role !== "anon") throw new Error();
    }
    return null;
  } catch {
    return "Supabase connection configuration is invalid. Only a publishable or anon key is supported.";
  }
}

export const supabaseConfigurationError = validateConfiguration();
export const supabase = supabaseConfigurationError ? null : createClient(url!, key!, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
});
