import { createServerClient } from "@supabase/ssr"
import { type NextRequest, NextResponse } from "next/server"

const SESSION_DURATION_MS = 60 * 60 * 1000 // 1 jam

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()
  const { pathname } = request.nextUrl
  const pathnameWithoutLocale = pathname.replace(/^\/(id|en)/, "") || "/"

  const isAuthPage = pathnameWithoutLocale.startsWith("/login") || pathnameWithoutLocale.startsWith("/register")
  const isAppPage = pathnameWithoutLocale.startsWith("/dashboard") || pathnameWithoutLocale.startsWith("/jobs") || pathnameWithoutLocale.startsWith("/credits")
  const isAdminPage = pathnameWithoutLocale.startsWith("/admin")

  // Cek session expiry (1 jam inactivity)
  if (user) {
    const lastActive = request.cookies.get("sb-last-active")?.value
    if (lastActive) {
      const elapsed = Date.now() - Number(lastActive)
      if (elapsed > SESSION_DURATION_MS) {
        const locale = pathname.split("/")[1] || "id"
        const url = request.nextUrl.clone()
        url.pathname = `/${locale}/login`
        const expiredRes = NextResponse.redirect(url)
        // Hapus semua cookie Supabase
        for (const cookie of request.cookies.getAll()) {
          if (cookie.name.startsWith("sb-")) {
            expiredRes.cookies.set(cookie.name, "", { maxAge: 0, path: "/" })
          }
        }
        expiredRes.cookies.set("sb-last-active", "", { maxAge: 0, path: "/" })
        return expiredRes
      }
    }
    // Update last active timestamp
    supabaseResponse.cookies.set("sb-last-active", String(Date.now()), {
      maxAge: SESSION_DURATION_MS / 1000,
      path: "/",
      httpOnly: true,
      sameSite: "lax",
    })
  }

  if (!user && (isAppPage || isAdminPage)) {
    const locale = pathname.split("/")[1] || "id"
    const url = request.nextUrl.clone()
    url.pathname = `/${locale}/login`
    return NextResponse.redirect(url)
  }

  if (user && isAuthPage) {
    const locale = pathname.split("/")[1] || "id"
    const url = request.nextUrl.clone()
    url.pathname = `/${locale}/dashboard`
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}
