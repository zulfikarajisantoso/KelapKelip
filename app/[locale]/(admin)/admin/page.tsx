import { createClient } from "@/lib/supabase/server"
import { Users, Film, Clapperboard, Coins, TrendingUp, Activity } from "lucide-react"

const STATUS_COLOR: Record<string, string> = { done: "text-emerald-300", failed: "text-red-300", analyzing: "text-violet-300", cutting: "text-amber-300", queued: "text-sky-300", pending: "text-white/40" }

export default async function AdminOverviewPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const isID = locale === "id"
  const supabase = await createClient()
  const [{ count: totalUsers }, { count: totalJobs }, { count: doneJobs }, { count: totalClips }, { data: recentJobs }, { data: creditStats }] = await Promise.all([
    supabase.from("profiles").select("*", { count: "exact", head: true }),
    supabase.from("jobs").select("*", { count: "exact", head: true }),
    supabase.from("jobs").select("*", { count: "exact", head: true }).eq("status", "done"),
    supabase.from("clips").select("*", { count: "exact", head: true }),
    supabase.from("jobs").select("id, video_title, status, created_at, credit_cost, profiles(email)").order("created_at", { ascending: false }).limit(8),
    supabase.from("credit_transactions").select("amount, type").eq("type", "topup"),
  ])
  const totalRevenue = creditStats?.reduce((a, tx) => a + tx.amount, 0) ?? 0
  const STATS = [
    { label: isID ? "Total Pengguna" : "Total Users",   value: totalUsers ?? 0,  icon: Users,        color: "violet" },
    { label: isID ? "Total Job" : "Total Jobs",         value: totalJobs ?? 0,   icon: Film,         color: "indigo" },
    { label: isID ? "Job Selesai" : "Done Jobs",        value: doneJobs ?? 0,    icon: TrendingUp,   color: "emerald" },
    { label: isID ? "Total Klip" : "Total Clips",       value: totalClips ?? 0,  icon: Clapperboard, color: "amber" },
    { label: isID ? "Kredit Terjual" : "Credits Sold",  value: totalRevenue,     icon: Coins,        color: "sky" },
    { label: isID ? "Tingkat Sukses" : "Success Rate",  value: totalJobs ? `${Math.round(((doneJobs ?? 0) / totalJobs) * 100)}%` : "0%", icon: Activity, color: "pink" },
  ]
  const colorMap: Record<string, string> = { violet: "bg-violet-500/10 border-violet-500/20 text-violet-300", indigo: "bg-indigo-500/10 border-indigo-500/20 text-indigo-300", emerald: "bg-emerald-500/10 border-emerald-500/20 text-emerald-300", amber: "bg-amber-500/10 border-amber-500/20 text-amber-300", sky: "bg-sky-500/10 border-sky-500/20 text-sky-300", pink: "bg-pink-500/10 border-pink-500/20 text-pink-300" }
  return (
    <div className="space-y-8">
      <div><h1 className="text-2xl font-bold text-white mb-1">{isID ? "Ringkasan Platform" : "Platform Overview"}</h1><p className="text-sm text-white/40">{isID ? "Statistik keseluruhan kelapkelip" : "Overall kelapkelip statistics"}</p></div>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {STATS.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="rounded-2xl border border-white/8 bg-white/[0.02] p-5">
            <div className={`w-10 h-10 rounded-xl border flex items-center justify-center mb-4 ${colorMap[color]}`}><Icon className="w-5 h-5" /></div>
            <div className="text-3xl font-bold text-white mb-1">{value}</div>
            <div className="text-sm text-white/40">{label}</div>
          </div>
        ))}
      </div>
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-white">{isID ? "Job Terbaru" : "Recent Jobs"}</h2>
          <a href={`/${locale}/admin/jobs`} className="text-xs text-violet-400 hover:text-violet-300">{isID ? "Lihat semua →" : "View all →"}</a>
        </div>
        <div className="rounded-2xl border border-white/8 bg-white/[0.02] overflow-hidden">
          <table className="w-full">
            <thead><tr className="border-b border-white/5">{[isID ? "Video" : "Video", isID ? "Pengguna" : "User", "Status", isID ? "Tanggal" : "Date"].map((h) => <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-white/30 uppercase tracking-wider">{h}</th>)}</tr></thead>
            <tbody>
              {recentJobs?.map((job, i) => (
                <tr key={job.id} className={`border-b border-white/5 hover:bg-white/[0.02] ${i === (recentJobs.length - 1) ? "border-b-0" : ""}`}>
                  <td className="px-4 py-3"><p className="text-sm text-white truncate max-w-[200px]">{job.video_title ?? "Untitled"}</p></td>
                  <td className="px-4 py-3"><p className="text-xs text-white/40 truncate max-w-[140px]">{(job.profiles as unknown as { email: string })?.email ?? "-"}</p></td>
                  <td className="px-4 py-3"><span className={`text-xs font-medium ${STATUS_COLOR[job.status] ?? "text-white/40"}`}>{job.status}</span></td>
                  <td className="px-4 py-3"><span className="text-xs text-white/30">{new Date(job.created_at).toLocaleDateString(isID ? "id-ID" : "en-US", { day: "numeric", month: "short" })}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
