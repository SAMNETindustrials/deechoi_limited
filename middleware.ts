import { NextResponse, type NextRequest } from 'next/server'
import { createServerClient } from '@supabase/ssr'

function hasSupabaseAuthCookie(request: NextRequest): boolean {
  return request.cookies
    .getAll()
    .some(({ name }) => name.startsWith('sb-') || name.includes('supabase'))
}

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  const pathname = request.nextUrl.pathname
  const isProtectedAdminRoute =
    pathname.startsWith('/admin') && pathname !== '/admin/login'
  const shouldSyncSession =
    isProtectedAdminRoute || hasSupabaseAuthCookie(request)

  // Skip remote auth fetch on public routes without an active Supabase session cookie
  if (!shouldSyncSession) {
    return response
  }

  // 1. Safe environment variable retrieval with fallbacks
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()

  if (
    !supabaseUrl ||
    !supabaseAnonKey ||
    supabaseUrl.includes('placeholder') ||
    supabaseAnonKey.includes('placeholder')
  ) {
    if (isProtectedAdminRoute) {
      return NextResponse.redirect(new URL('/admin/login', request.url))
    }
    return response
  }

  try {
    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
        },
      },
      global: {
        // Prevent hanging requests from stalling Edge/sandbox middleware
        fetch: (input, init) => {
          const controller = new AbortController()
          const timeoutId = setTimeout(() => controller.abort(), 5000)

          return fetch(input, {
            ...init,
            signal: init?.signal ?? controller.signal,
          }).finally(() => clearTimeout(timeoutId))
        },
      },
    })

    // Refresh auth token safely
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser()

    if (error) {
      console.warn('[Middleware Auth Warning]:', error.message)
    }

    // Protected Admin Routes: /admin/* (except /admin/login)
    if (isProtectedAdminRoute && !user) {
      const loginUrl = new URL('/admin/login', request.url)
      loginUrl.searchParams.set('next', pathname)
      return NextResponse.redirect(loginUrl)
    }
  } catch (error) {
    // Prevent unhandled Edge Runtime exceptions from throwing a 500 error
    console.warn('[Middleware Error]:', error)

    if (isProtectedAdminRoute) {
      return NextResponse.redirect(new URL('/admin/login', request.url))
    }
  }

  return response
}

// 2. Strict matcher to exclude static assets, images, icons, and favicon
export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (images, audio, video like .png, .jpg, .mp4, .svg, etc.)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|mp4|ico)$).*)',
  ],
}