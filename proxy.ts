import { NextResponse, type NextRequest } from 'next/server'
import { createServerClient } from '@supabase/ssr'

function hasSupabaseAuthCookie(request: NextRequest): boolean {
  return request.cookies
    .getAll()
    .some(({ name }) => name.startsWith('sb-') || name.includes('supabase'))
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const isProtectedAdminRoute =
    pathname.startsWith('/admin') && pathname !== '/admin/login'

  const hasAuthCookie = hasSupabaseAuthCookie(request)

  // Fast exit for public routes with no auth cookie and non-admin paths
  if (!isProtectedAdminRoute && !hasAuthCookie) {
    return NextResponse.next()
  }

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
    return NextResponse.next()
  }

  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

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
        fetch: (input, init) => {
          const controller = new AbortController()
          const timeoutId = setTimeout(() => controller.abort(), 2500)

          return fetch(input, {
            ...init,
            signal: init?.signal ?? controller.signal,
          }).finally(() => clearTimeout(timeoutId))
        },
      },
    })

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser()

    if (error && isProtectedAdminRoute) {
      console.warn('[Proxy Auth Warning]:', error.message)
    }

    if (isProtectedAdminRoute && !user) {
      const loginUrl = new URL('/admin/login', request.url)
      loginUrl.searchParams.set('next', pathname)
      return NextResponse.redirect(loginUrl)
    }
  } catch (error) {
    console.warn('[Proxy Error]:', error)

    if (isProtectedAdminRoute) {
      return NextResponse.redirect(new URL('/admin/login', request.url))
    }
  }

  return response
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/partner/:path*',
    '/vendor/:path*',
    '/((?!_next/static|_next/image|favicon.ico|api/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|mp4|ico|css|js|woff2?)$).*)',
  ],
}