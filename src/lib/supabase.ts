/**
 * CIVITAS ESTATE & MAINTENANCE
 * Central Supabase Client & Authentication Helpers
 *
 * Uses the Supabase publishable key (safe for browser bundles; all access is
 * enforced server-side via Supabase Auth + Row Level Security).
 */

import { createClient, type Session, type SupabaseClient, type User } from "@supabase/supabase-js";

const DEFAULT_SUPABASE_URL = "https://bkjhlivrqwluvkcgdmsx.supabase.co";
const DEFAULT_SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_9s3W5jjKf6zx1aa6I6WG6A_ymeNLM0U";

function readViteEnv(): Record<string, string | undefined> {
  try {
    return (
      (import.meta as unknown as { env?: Record<string, string | undefined> })
        .env || {}
    );
  } catch {
    return {};
  }
}

const env = readViteEnv();

export const SUPABASE_URL = (
  env.VITE_SUPABASE_URL || DEFAULT_SUPABASE_URL
).replace(/\/$/, "");

export const SUPABASE_KEY =
  env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  env.VITE_SUPABASE_ANON_KEY ||
  DEFAULT_SUPABASE_PUBLISHABLE_KEY;

let cachedClient: SupabaseClient | null = null;

/**
 * Returns true when running in a browser context with valid Supabase config.
 */
export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_KEY);
}

/**
 * Lazily creates and returns the singleton Supabase browser client.
 * Returns null in non-browser test runners (Node --test) to avoid side effects.
 */
export function getSupabaseClient(): SupabaseClient | null {
  if (typeof window === "undefined") return null;
  if (!isSupabaseConfigured()) return null;
  if (!cachedClient) {
    cachedClient = createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return cachedClient;
}

/**
 * Retrieves the currently active Supabase Auth session, if any.
 */
export async function getCurrentSession(): Promise<Session | null> {
  const client = getSupabaseClient();
  if (!client) return null;
  const { data, error } = await client.auth.getSession();
  if (error) return null;
  return data.session;
}

/**
 * Retrieves the currently authenticated user, if any.
 */
export async function getCurrentUser(): Promise<User | null> {
  const session = await getCurrentSession();
  return session?.user ?? null;
}

/**
 * Signs in a management user with email and password via Supabase Auth.
 */
export async function signInWithEmailPassword(
  email: string,
  password: string
): Promise<{ user: User | null; error: string | null }> {
  const client = getSupabaseClient();
  if (!client) {
    return { user: null, error: "Supabase client is unavailable in this environment." };
  }
  const { data, error } = await client.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) {
    return { user: null, error: error.message };
  }
  return { user: data.user, error: null };
}

/**
 * Signs out the current Supabase Auth session.
 */
export async function signOutManagement(): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;
  await client.auth.signOut();
}

/**
 * Subscribes to Supabase Auth state changes (login, logout, token refresh).
 */
export function onManagementAuthChange(
  callback: (session: Session | null) => void
): () => void {
  const client = getSupabaseClient();
  if (!client) return () => {};
  const { data } = client.auth.onAuthStateChange((_event, session) => {
    callback(session);
  });
  return () => data.subscription.unsubscribe();
}
