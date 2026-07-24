"use client"
import { useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Eye, EyeOff, Loader2, Globe, CheckCircle2 } from "lucide-react"

export default function RegisterPage() {
  const params = useParams()
  const locale = (params.locale as string) || "id"
  const router = useRouter()
  const supabase = createClient()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const isID = locale === "id"

  const checks = [
    { label: isID ? "Minimal 8 karakter" : "At least 8 characters", pass: password.length >= 8 },
    { label: isID ? "Ada huruf kapital" : "Contains uppercase", pass: /[A-Z]/.test(password) },
    { label: isID ? "Ada angka" : "Contains number", pass: /[0-9]/.test(password) },
  ]

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault(); setError("")
    if (password !== confirmPassword) { setError(isID ? "Password tidak sama." : "Passwords do not match."); return }
    if (password.length < 8) { setError(isID ? "Password minimal 8 karakter." : "Password must be at least 8 characters."); return }
    setLoading(true)
    const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/api/auth/callback?next=/${locale}/dashboard` } })
    if (error) {
      setError(error.message.includes("already registered") ? (isID ? "Email ini sudah terdaftar." : "This email is already registered.") : (isID ? "Gagal membuat akun." : "Failed to create account."))
      setLoading(false); return
    }
    setSuccess(true); setLoading(false)
  }

  async function handleGoogleLogin() {
    setGoogleLoading(true); setError("")
    const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${window.location.origin}/api/auth/callback?next=/${locale}/dashboard` } })
    if (error) { setError(isID ? "Gagal daftar dengan Google." : "Failed to sign up with Google."); setGoogleLoading(false) }
  }

  if (success) {
    return (
      <div className="w-full max-w-md">
        <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-4"><CheckCircle2 className="w-8 h-8 text-emerald-400" /></div>
          <h2 className="text-xl font-bold text-white mb-2">{isID ? "Cek email kamu!" : "Check your email!"}</h2>
          <p className="text-sm text-white/50 mb-6">{isID ? `Kami kirim link konfirmasi ke ${email}.` : `We sent a confirmation link to ${email}.`}</p>
          <Link href={`/${locale}/login`}><Button variant="outline" className="w-full">{isID ? "Kembali ke halaman masuk" : "Back to sign in"}</Button></Link>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full max-w-md">
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-sm p-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-white mb-2">{isID ? "Buat akun gratis" : "Create free account"}</h1>
          <p className="text-sm text-white/45">{isID ? "Mulai buat klip viral dari video YouTube kamu" : "Start creating viral clips from your YouTube videos"}</p>
        </div>
        <Button variant="outline" className="w-full mb-6 h-11 gap-3" onClick={handleGoogleLogin} disabled={googleLoading || loading}>
          {googleLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Globe className="w-4 h-4" />}
          {isID ? "Daftar dengan Google" : "Sign up with Google"}
        </Button>
        <div className="relative mb-6">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/8" /></div>
          <div className="relative flex justify-center text-xs"><span className="px-3 bg-[#0f0f17] text-white/30">{isID ? "atau dengan email" : "or with email"}</span></div>
        </div>
        <form onSubmit={handleRegister} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" placeholder={isID ? "nama@email.com" : "name@email.com"} value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Input id="password" type={showPassword ? "text" : "password"} placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="new-password" className="pr-11" />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-3 text-white/30 hover:text-white/60 transition-colors">
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            {password.length > 0 && (
              <div className="pt-1 space-y-1">
                {checks.map(({ label, pass }) => (
                  <div key={label} className="flex items-center gap-2 text-xs">
                    <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center flex-shrink-0 transition-colors ${pass ? "bg-emerald-500/20 border-emerald-500/50" : "border-white/20"}`}>
                      {pass && <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />}
                    </div>
                    <span className={pass ? "text-emerald-400" : "text-white/30"}>{label}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="confirm">{isID ? "Konfirmasi password" : "Confirm password"}</Label>
            <Input id="confirm" type={showPassword ? "text" : "password"} placeholder="••••••••" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required autoComplete="new-password"
              error={confirmPassword && password !== confirmPassword ? (isID ? "Password tidak sama" : "Passwords don't match") : undefined} />
          </div>
          {error && <div className="rounded-lg bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-400">{error}</div>}
          <p className="text-xs text-white/30 leading-relaxed">
            {isID ? "Dengan mendaftar, kamu menyetujui " : "By signing up, you agree to our "}
            <Link href={`/${locale}/terms`} className="text-violet-400 hover:underline">{isID ? "Syarat & Ketentuan" : "Terms of Service"}</Link>
            {isID ? " dan " : " and "}
            <Link href={`/${locale}/privacy`} className="text-violet-400 hover:underline">{isID ? "Kebijakan Privasi" : "Privacy Policy"}</Link>.
          </p>
          <Button type="submit" className="w-full h-11" disabled={loading || googleLoading}>
            {loading ? <><Loader2 className="w-4 h-4 animate-spin" />{isID ? "Membuat akun..." : "Creating account..."}</> : isID ? "Buat Akun" : "Create Account"}
          </Button>
        </form>
      </div>
      <p className="text-center text-sm text-white/40 mt-6">
        {isID ? "Sudah punya akun?" : "Already have an account?"}{" "}
        <Link href={`/${locale}/login`} className="text-violet-400 hover:text-violet-300 font-medium transition-colors">{isID ? "Masuk" : "Sign in"}</Link>
      </p>
    </div>
  )
}
