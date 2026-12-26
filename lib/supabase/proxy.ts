import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
    let response = NextResponse.next({ request })

    const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
        cookies: {
        getAll() {
            return request.cookies.getAll()
        },
        setAll(cookiesToSet, headers) {
          // Give the new cookies to the page being loaded
            cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
            )
            response = NextResponse.next({ request })
          // Send them back to the browser too
            cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
            )
          // Tell caches not to store this response
            Object.entries(headers).forEach(([key, value]) =>
            response.headers.set(key, value)
            )
        },
        },
    }
    )

  // Checks the session and refreshes it if needed. Don't remove.
  // Verifies the session, renewing it first if it has expired
  const { data } = await supabase.auth.getClaims()

  const isSignedIn = !!data?.claims
  const isLoginPage = request.nextUrl.pathname === '/login'

  // Signed out and not already on the login page? Send them there
  if (!isSignedIn && !isLoginPage) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    const redirectResponse = NextResponse.redirect(url)
    response.cookies.getAll().forEach((cookie) =>
    redirectResponse.cookies.set(cookie)
    )
    return redirectResponse
  }

  return response
}