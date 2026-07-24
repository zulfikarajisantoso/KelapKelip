import { createClient } from "@/lib/supabase/server"
import { Coins, TrendingUp, TrendingDown, RotateCcw, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

const PACKAGES = {
  id: [{ label: "Starter", credits: 10, price: "Rp2.500", popular: false }, { label: "Creator", credits: 50, price: "Rp11.000", popular: true }, { label: "Pro", credits: 100, price: "Rp22.000", popular: false }],
  en: [{ label: "Starter", credits: 10, price: "$0.50", popular: false }, { label: "Creator", credits: 50, price: "$2.00", popular: true }, { label: "Pro", credits: 100, price: "$4.00", popular: false }],
}

export default async function CreditsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const isID = locale === "id"
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [{ data: profile }, { data: transactions }] = await Promise.all([
    supabase.from("profiles").select("credit_balance").eq("id", user!.id).single(),
    supabase.from("credit_transactions").select("id, amount, type, created_at").eq("user_id", user!.id).order("created_at", { ascending: false }).limit(20),
  ])

  const packages = PACKAGES[locale as "id" | "en"] ?? PACKAGES.id
  const balance = profile?.credit_balance ?? 0

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-2 mb-1"><Coins className="w-5 h-5 text-violet-400" /><h1 className="text-2xl font-bold text-white">{isID ? "Kredit" : "Credits"}</h1></div>
        <p className="text-sm text-white/40">{isID ? "Kelola saldo kredit kamu" : "Manage your credit balance"}</p>
      </div>

      <div className="rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-600/10 to-indigo-600/5 p-6">
        <p className="text-sm text-white/40 mb-1">{isID ? "Saldo Kredit" : "Credit Balance"}</p>
        <div className="flex items-end gap-3 mb-4">
          <span className="text-5xl font-bold text-white">{balance}</span>
          <span className="text-lg text-white/40 pb-1">{isID ? "kredit" : "credits"}</span>
        </div>
        <div className="flex gap-3 text-xs text-white/40">
          <span>🤖 AI = 2 {isID ? "kredit" : "credits"}/video</span>
          <span>✂️ Manual = 1 {isID ? "kredit" : "credits"}/video</span>
        </div>
      </div>

      <div>
        <h2 className="text-base font-semibold text-white mb-4">{isID ? "Beli Kredit" : "Buy Credits"}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {packages.map(({ credits, price, label, popular }) => (
            <div key={label} className={`relative rounded-2xl p-5 border flex flex-col ${popular ? "border-violet-500/40 bg-violet-600/10" : "border-white/8 bg-white/[0.02]"}`}>
              {popular && <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-violet-600 text-white text-xs font-semibold">{isID ? "Populer" : "Popular"}</div>}
              <div className="mb-4">
                <div className="text-xs text-white/40 mb-1">{label}</div>
                <div className="text-3xl font-bold text-white">{credits}<span className="text-base font-normal text-white/40 ml-1">{isID ? "kredit" : "credits"}</span></div>
                <div className="text-lg font-semibold text-white/70 mt-0.5">{price}</div>
              </div>
              <div className="text-xs text-white/30 mb-4 space-y-1">
                <div>≈ {Math.floor(credits / 2)} {isID ? "video AI" : "AI videos"}</div>
                <div>≈ {credits} {isID ? "video manual" : "manual videos"}</div>
              </div>
              <Link href={`/${locale}/credits/topup?package=${label.toLowerCase()}&credits=${credits}`}>
                <Button variant={popular ? "default" : "outline"} className="w-full mt-auto" size="sm">
                  <Plus className="w-3.5 h-3.5" />{isID ? "Beli Sekarang" : "Buy Now"}
                </Button>
              </Link>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-base font-semibold text-white mb-4">{isID ? "Riwayat Transaksi" : "Transaction History"}</h2>
        {!transactions || transactions.length === 0 ? (
          <div className="py-12 text-center text-sm text-white/25">{isID ? "Belum ada transaksi" : "No transactions yet"}</div>
        ) : (
          <div className="space-y-2">
            {transactions.map((tx) => {
              const isTopup = tx.type === "topup"; const isRefund = tx.type === "refund"
              const Icon = isTopup ? TrendingUp : isRefund ? RotateCcw : TrendingDown
              const color = isTopup ? "text-emerald-400" : isRefund ? "text-sky-400" : "text-red-400"
              return (
                <div key={tx.id} className="flex items-center gap-4 p-4 rounded-xl border border-white/6 bg-white/[0.02]">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${isTopup ? "bg-emerald-500/10" : isRefund ? "bg-sky-500/10" : "bg-red-500/10"}`}>
                    <Icon className={`w-4 h-4 ${color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white">{tx.type === "topup" ? (isID ? "Top Up Kredit" : "Credit Top Up") : tx.type === "refund" ? (isID ? "Refund (Job Gagal)" : "Refund (Job Failed)") : (isID ? "Pemakaian" : "Usage")}</p>
                    <p className="text-xs text-white/30 mt-0.5">{new Date(tx.created_at).toLocaleDateString(isID ? "id-ID" : "en-US", { day: "numeric", month: "long", year: "numeric" })}</p>
                  </div>
                  <div className={`text-sm font-bold flex-shrink-0 ${color}`}>{tx.amount > 0 ? "+" : ""}{tx.amount}</div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
