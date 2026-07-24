import createIntlMiddleware from "next-intl/middleware"
import { type NextRequest, NextResponse } from "next/server"
import { updateSession } from "@/lib/supabase/middleware"
import { routing } from "./i18n/routing"

const intlMiddleware = createIntlMiddleware(routing)

function addSecurityHeaders(response: NextResponse) {
  response.headers.set("X-Content-Type-Options", "nosniff")
  response.headers.set("X-Frame-Options", "DENY")
  response.headers.set("X-XSS-Protection", "1; mode=block")
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin")
  response.headers.set(
    "Content-Security-Policy",
    "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; font-src 'self'; connect-src 'self' https:; frame-src 'none'; object-src 'none'"
  )
  return response
}

// Next.js 16+ menggunakan nama export "proxy" bukan "middleware"
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // updateSession tetap jalan untuk semua route (refresh session)
  const supabaseResponse = await updateSession(request)
  if (supabaseResponse.status !== 200) return addSecurityHeaders(supabaseResponse)

  // Tapi intl middleware hanya untuk page routes, bukan API
  if (pathname.startsWith("/api/")) return addSecurityHeaders(supabaseResponse)
  return addSecurityHeaders(intlMiddleware(request))
}

export const config = {
  matcher: ["/((?!_next|_vercel|.*\\..*).*)"],
}
