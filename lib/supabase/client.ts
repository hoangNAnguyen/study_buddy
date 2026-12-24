import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  // Connects to your project using the URL and public key
    return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
    )
}