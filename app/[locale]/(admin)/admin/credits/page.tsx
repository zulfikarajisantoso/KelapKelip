import { createClient } from "@/lib/supabase/server"
import { Coins, TrendingUp, TrendingDown, RotateCcw } from "lucide-react"

export default async function AdminCreditsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const isID = locale === "id"
  const supabase = await createClient()
  const { data: transactions } = await supabase.from("credit_transactions").select("id, amount, type, created_at, midtrans_order_id, profiles(email)").order("created_at", { ascending: false }).limit(100)

  const totalTopup  = transactions?.filter(t => t.type === "topup").reduce((a, t) => a + t.amount, 0) ?? 0
  const totalUsed   = transactions?.filter(t => t.type === "usage").reduce((a, t) => a + Math.abs(t.amount), 0) ?? 0
  const totalRefund = transactions?.filter(t => t.type === "refund").reduce((a, t) => a + t.amount, 0) ?? 0

  const TYPE_CONFIG = {
    topup:  { icon: TrendingUp,   color: "text-emerald-400", bg: "bg-emerald-500/10", label: "Top Up" },
    usage:  { icon: TrendingDown, color: "text-red-400",     bg: "bg-red-500/10",     label: "Usage" },
    refund: { icon: RotateCcw,    color: "text-sky-400",     bg: "bg-sky-500/10",     label: "Refund" },
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-1"><Coins className="w-5 h-5 text-violet-400" /><h1 className="text-2xl font-bold text-white">{isID ? "Transaksi Kredit" : "Credit Transactions"}</h1></div>
        <p className="text-sm text-white/40">{isID ? `${transactions?.length ?? 0} transaksi` : `${transactions?.length ?? 0} transactions`}</p>
      </div>
      <div className="grid grid-cols-3 gap-4">
        {[{ label: isID ? "Total Top Up" : "Total Top Up", value: `+${totalTopup}`, color: "text-emerald-400" }, { label: isID ? "Total Dipakai" : "Total Used", value: `-${totalUsed}`, color: "text-red-400" }, { label: isID ? "Total Refund" : "Total Refund", value: `+${totalRefund}`, color: "text-sky-400" }].map(({ label, value, color }) => (
          <div key={label} className="rounded-xl border border-white/8 bg-white/[0.02] p-4">
            <div className={`text-2xl font-bold ${color} mb-1`}>{value}</div>
            <div className="text-xs text-white/40">{label}</div>
          </div>
        ))}
      </div>
      <div className="rounded-2xl border border-white/8 bg-white/[0.02] overflow-hidden">
        <table className="w-full">
          <thead><tr className="border-b border-white/5">{["Type", isID ? "Pengguna" : "User", isID ? "Jumlah" : "Amount", "Order ID", isID ? "Tanggal" : "Date"].map((h, i) => <th key={i} className="text-left px-5 py-3.5 text-xs font-semibold text-white/30 uppercase tracking-wider">{h}</th>)}</tr></thead>
          <tbody>
            {transactions?.map((tx, i) => {
              const cfg = TYPE_CONFIG[tx.type as keyof typeof TYPE_CONFIG] ?? TYPE_CONFIG.usage
              const Icon = cfg.icon
              return (
                <tr key={tx.id} className={`border-b border-white/5 hover:bg-white/[0.02] ${i === (transactions.length - 1) ? "border-b-0" : ""}`}>
                  <td className="px-5 py-3.5"><div className="flex items-center gap-2"><div className={`w-7 h-7 rounded-lg flex items-center justify-center ${cfg.bg}`}><Icon className={`w-3.5 h-3.5 ${cfg.color}`} /></div><span className="text-sm text-white/70">{cfg.label}</span></div></td>
                  <td className="px-5 py-3.5"><span className="text-xs text-white/50 truncate block max-w-[160px]">{(tx.profiles as unknown as { email: string })?.email ?? "-"}</span></td>
                  <td className="px-5 py-3.5"><span className={`text-sm font-bold ${tx.amount > 0 ? "text-emerald-400" : "text-red-400"}`}>{tx.amount > 0 ? "+" : ""}{tx.amount}</span></td>
                  <td className="px-5 py-3.5"><span className="text-xs text-white/25 font-mono truncate block max-w-[140px]">{tx.midtrans_order_id ?? "-"}</span></td>
                  <td className="px-5 py-3.5"><span className="text-xs text-white/40">{new Date(tx.created_at).toLocaleDateString(isID ? "id-ID" : "en-US", { day: "numeric", month: "short", year: "numeric" })}</span></td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {(!transactions || transactions.length === 0) && <div className="py-16 text-center text-sm text-white/25">{isID ? "Belum ada transaksi" : "No transactions yet"}</div>}
      </div>
    </div>
  )
}
