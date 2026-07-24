"use client"
import { useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Eye, EyeOff, Loader2, Globe } from "lucide-react"

export default function LoginPage() {
  const params = useParams()
  const locale = (params.locale as string) || "id"
  const router = useRouter()
  const supabase = createClient()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [error, setError] = useState("")
  const isID = locale === "id"

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true); setError("")
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) { setError(isID ? "Email atau password salah." : "Incorrect email or password."); setLoading(false); return }
    router.push(`/${locale}/dashboard`); router.refresh()
  }

  async function handleGoogleLogin() {
    setGoogleLoading(true); setError("")
    const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${window.location.origin}/api/auth/callback?next=/${locale}/dashboard` } })
    if (error) { setError(isID ? "Gagal login dengan Google." : "Failed to sign in with Google."); setGoogleLoading(false) }
  }

  return (
    <div className="w-full max-w-md">
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-sm p-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-white mb-2">{isID ? "Selamat datang kembali" : "Welcome back"}</h1>
          <p className="text-sm text-white/45">{isID ? "Masuk ke akun kelapkelip kamu" : "Sign in to your kelapkelip account"}</p>
        </div>
        <Button variant="outline" className="w-full mb-6 h-11 gap-3" onClick={handleGoogleLogin} disabled={googleLoading || loading}>
          {googleLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Globe className="w-4 h-4" />}
          {isID ? "Lanjutkan dengan Google" : "Continue with Google"}
        </Button>
        <div className="relative mb-6">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/8" /></div>
          <div className="relative flex justify-center text-xs"><span className="px-3 bg-[#0f0f17] text-white/30">{isID ? "atau dengan email" : "or with email"}</span></div>
        </div>
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" placeholder={isID ? "nama@email.com" : "name@email.com"} value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Password</Label>
              <Link href={`/${locale}/forgot-password`} className="text-xs text-violet-400 hover:text-violet-300 transition-colors">{isID ? "Lupa password?" : "Forgot password?"}</Link>
            </div>
            <div className="relative">
              <Input id="password" type={showPassword ? "text" : "password"} placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" className="pr-11" error={error} />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-3 text-white/30 hover:text-white/60 transition-colors">
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>
          <Button type="submit" className="w-full h-11" disabled={loading || googleLoading}>
            {loading ? <><Loader2 className="w-4 h-4 animate-spin" />{isID ? "Masuk..." : "Signing in..."}</> : isID ? "Masuk" : "Sign In"}
          </Button>
        </form>
      </div>
      <p className="text-center text-sm text-white/40 mt-6">
        {isID ? "Belum punya akun?" : "Don't have an account?"}{" "}
        <Link href={`/${locale}/register`} className="text-violet-400 hover:text-violet-300 font-medium transition-colors">{isID ? "Daftar gratis" : "Sign up free"}</Link>
      </p>
    </div>
  )
}
