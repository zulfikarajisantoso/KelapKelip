"use client"
import { useState } from "react"
import Link from "next/link"
import { ArrowLeft, Coins, Film, TrendingUp, TrendingDown, RotateCcw, Plus, Minus, Loader2, Shield, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface Profile { id: string; email: string | null; credit_balance: number; access: number | null; created_at: string }
interface Job { id: string; video_title: string | null; status: string; mode: string; ratio: string; credit_cost: number; created_at: string }
interface Transaction { id: string; amount: number; type: string; created_at: string }

const STATUS_COLOR: Record<string, string> = { done: "text-emerald-300", failed: "text-red-300", analyzing: "text-violet-300", cutting: "text-amber-300", queued: "text-sky-300", pending: "text-white/40" }

export default function AdminUserDetailClient({ profile: initialProfile, jobs, transactions, locale }: { profile: Profile; jobs: Job[]; transactions: Transaction[]; locale: string }) {
  const isID = locale === "id"
  const [profile, setProfile] = useState(initialProfile)
  const [adjustAmount, setAdjustAmount] = useState("")
  const [adjustType, setAdjustType] = useState<"add" | "subtract">("add")
  const [adjusting, setAdjusting] = useState(false)
  const [adjustError, setAdjustError] = useState("")
  const [adjustSuccess, setAdjustSuccess] = useState("")
  const [changingAccess, setChangingAccess] = useState(false)
  const [accessError, setAccessError] = useState("")
  const [accessSuccess, setAccessSuccess] = useState("")

  async function handleAdjustCredit() {
    const amount = parseInt(adjustAmount)
    if (!amount || amount <= 0) { setAdjustError(isID ? "Masukkan jumlah yang valid" : "Enter a valid amount"); return }
    setAdjusting(true); setAdjustError(""); setAdjustSuccess("")
    try {
      const res = await fetch(`/api/admin/users/${profile.id}/credits`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ amount, action: adjustType }) })
      const data = await res.json()
      if (!res.ok) { setAdjustError(data.error ?? "Failed"); return }
      setProfile(p => ({ ...p, credit_balance: adjustType === "add" ? p.credit_balance + amount : Math.max(0, p.credit_balance - amount) }))
      setAdjustAmount("")
      setAdjustSuccess(isID ? `Berhasil ${adjustType === "add" ? "menambah" : "mengurangi"} ${amount} kredit` : `Successfully ${adjustType === "add" ? "added" : "subtracted"} ${amount} credits`)
    } finally { setAdjusting(false) }
  }

  async function handleChangeAccess(level: number) {
    setChangingAccess(true); setAccessError(""); setAccessSuccess("")
    try {
      const res = await fetch(`/api/admin/users/${profile.id}/access`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ access: level }) })
      const data = await res.json()
      if (!res.ok) { setAccessError(data.error ?? "Failed"); return }
      setProfile(p => ({ ...p, access: level }))
      setAccessSuccess(isID ? `Akses diubah ke level ${level}` : `Access changed to level ${level}`)
    } finally { setChangingAccess(false) }
  }

  return (
    <div className="space-y-6">
      <Link href={`/${locale}/admin/users`} className="inline-flex items-center gap-1.5 text-sm text-white/40 hover:text-white/70 transition-colors">
        <ArrowLeft className="w-4 h-4" />{isID ? "Kembali ke Daftar User" : "Back to Users"}
      </Link>

      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="w-12 h-12 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center mb-3"><span className="text-lg font-bold text-violet-300">{(profile.email ?? "?")[0].toUpperCase()}</span></div>
            <h1 className="text-lg font-bold text-white">{profile.email}</h1>
            <p className="text-xs text-white/30 mt-1">{isID ? "Bergabung" : "Joined"} {new Date(profile.created_at).toLocaleDateString(isID ? "id-ID" : "en-US", { day: "numeric", month: "long", year: "numeric" })}</p>
          </div>
          <div className="flex gap-3">
            <div className="rounded-xl border border-violet-500/20 bg-violet-600/10 px-5 py-3 text-right">
              <div className="text-xs text-white/40 mb-0.5">{isID ? "Saldo Kredit" : "Credit Balance"}</div>
              <div className="text-3xl font-bold text-white">{profile.credit_balance}</div>
            </div>
            <div className="rounded-xl border border-violet-500/20 bg-violet-600/10 px-5 py-3 text-right">
              <div className="text-xs text-white/40 mb-0.5">Access</div>
              <div className="flex items-center gap-1.5 justify-end">
                <Shield className="w-4 h-4 text-violet-300" />
                <span className="text-3xl font-bold text-white">{profile.access ?? 0}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
        <h2 className="text-sm font-semibold text-white mb-4">{isID ? "Adjust Kredit" : "Adjust Credits"}</h2>
        <div className="flex gap-3 mb-4">
          {[{ value: "add" as const, label: isID ? "Tambah" : "Add", icon: Plus }, { value: "subtract" as const, label: isID ? "Kurangi" : "Subtract", icon: Minus }].map(({ value, label, icon: Icon }) => (
            <button key={value} onClick={() => setAdjustType(value)} className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-medium transition-all ${adjustType === value ? (value === "add" ? "border-emerald-500/40 bg-emerald-600/10 text-emerald-300" : "border-red-500/40 bg-red-600/10 text-red-300") : "border-white/10 bg-white/[0.02] text-white/40 hover:border-white/20"}`}>
              <Icon className="w-3.5 h-3.5" />{label}
            </button>
          ))}
        </div>
        <div className="flex gap-3">
          <Input type="number" min="1" placeholder={isID ? "Jumlah kredit..." : "Credit amount..."} value={adjustAmount} onChange={(e) => setAdjustAmount(e.target.value)} className="max-w-[180px]" />
          <Button onClick={handleAdjustCredit} disabled={adjusting || !adjustAmount} variant={adjustType === "add" ? "default" : "destructive"}>
            {adjusting ? <Loader2 className="w-4 h-4 animate-spin" /> : adjustType === "add" ? <Plus className="w-4 h-4" /> : <Minus className="w-4 h-4" />}
            {isID ? "Terapkan" : "Apply"}
          </Button>
        </div>
        {adjustError && <p className="mt-2 text-xs text-red-400">{adjustError}</p>}
        {adjustSuccess && <p className="mt-2 text-xs text-emerald-400">{adjustSuccess}</p>}
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
        <h2 className="text-sm font-semibold text-white mb-4">{isID ? "Akses Fitur" : "Feature Access"}</h2>
        <div className="grid grid-cols-4 gap-3">
          {[{ level: 0, label: "None", desc: isID ? "Tidak ada akses" : "No access" },
            { level: 1, label: isID ? "Basic" : "Basic", desc: isID ? "Hanya klip video" : "Video clips only" },
            { level: 2, label: isID ? "Prompts" : "Prompts", desc: isID ? "Klip + Generate Prompt" : "Clips + Generate Prompts" },
            { level: 3, label: isID ? "Full" : "Full", desc: isID ? "Semua fitur" : "All features" },
          ].map(({ level, label, desc }) => (
            <button key={level} onClick={() => handleChangeAccess(level)} disabled={changingAccess}
              className={`p-4 rounded-xl border text-center transition-all ${(profile.access ?? 1) === level ? "border-violet-500/50 bg-violet-600/10" : "border-white/8 bg-white/[0.02] hover:border-white/15"}`}>
              <Shield className={`w-5 h-5 mx-auto mb-2 ${(profile.access ?? 0) === level ? "text-violet-300" : "text-white/30"}`} />
              <div className="font-semibold text-sm text-white mb-0.5">{label}</div>
              <div className="text-xs text-white/40">{desc}</div>
              {(profile.access ?? 0) === level && <div className="mt-2 w-full h-0.5 rounded-full bg-violet-500" />}
            </button>
          ))}
        </div>
        {accessError && <p className="mt-2 text-xs text-red-400">{accessError}</p>}
        {accessSuccess && <p className="mt-2 text-xs text-emerald-400 flex items-center gap-1"><Check className="w-3 h-3" />{accessSuccess}</p>}
      </div>

      <div>
        <h2 className="text-sm font-semibold text-white mb-3">Jobs ({jobs.length})</h2>
        <div className="space-y-2">
          {jobs.length === 0 ? <p className="text-sm text-white/25 py-4 text-center">{isID ? "Belum ada job" : "No jobs yet"}</p> :
            jobs.map((job) => (
              <div key={job.id} className="flex items-center gap-4 p-3 rounded-xl border border-white/6 bg-white/[0.02]">
                <Film className="w-4 h-4 text-white/30 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white truncate">{job.video_title ?? "Untitled"}</p>
                  <p className="text-xs text-white/30 mt-0.5">{job.mode} · {job.ratio} · -{job.credit_cost} cr</p>
                </div>
                <span className={`text-xs font-medium flex-shrink-0 ${STATUS_COLOR[job.status] ?? "text-white/40"}`}>{job.status}</span>
              </div>
            ))
          }
        </div>
      </div>

      <div>
        <h2 className="text-sm font-semibold text-white mb-3">{isID ? "Riwayat Transaksi" : "Transaction History"} ({transactions.length})</h2>
        <div className="space-y-2">
          {transactions.length === 0 ? <p className="text-sm text-white/25 py-4 text-center">{isID ? "Belum ada transaksi" : "No transactions"}</p> :
            transactions.map((tx) => {
              const isTopup = tx.type === "topup"; const isRefund = tx.type === "refund"
              const Icon = isTopup ? TrendingUp : isRefund ? RotateCcw : TrendingDown
              return (
                <div key={tx.id} className="flex items-center gap-3 p-3 rounded-xl border border-white/6 bg-white/[0.02]">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${isTopup ? "bg-emerald-500/10" : isRefund ? "bg-sky-500/10" : "bg-red-500/10"}`}>
                    <Icon className={`w-3.5 h-3.5 ${isTopup ? "text-emerald-400" : isRefund ? "text-sky-400" : "text-red-400"}`} />
                  </div>
                  <div className="flex-1"><p className="text-xs font-medium text-white">{tx.type}</p><p className="text-xs text-white/30">{new Date(tx.created_at).toLocaleDateString(isID ? "id-ID" : "en-US", { day: "numeric", month: "short", year: "numeric" })}</p></div>
                  <span className={`text-sm font-bold ${isTopup || isRefund ? "text-emerald-400" : "text-red-400"}`}>{tx.amount > 0 ? "+" : ""}{tx.amount}</span>
                </div>
              )
            })
          }
        </div>
      </div>
    </div>
  )
}
