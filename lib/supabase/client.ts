import { createBrowserClient as createSupabaseBrowserClient } from "@supabase/ssr"

export function createBrowserClient(supabaseUrl: string, supabaseAnonKey: string) {
  return createSupabaseBrowserClient(supabaseUrl, supabaseAnonKey)
}

// Keep the original createClient for backward compatibility
export function createClient() {
  return createSupabaseBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)
}
