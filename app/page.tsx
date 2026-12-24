import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import { signOut } from './login/actions'
import { connection } from 'next/server'

export default function Home() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <Account />
    </Suspense>
  )
}

// This part waits for the cookies
async function Account() {
  await connection() // wait for actual visitor
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()

  if (!data?.claims) return <a href="/login">Sign in</a>

  return (
    <form action={signOut}>
      <p>Signed in as {data.claims.email}</p>
      <button>Sign out</button>
    </form>
  )
}