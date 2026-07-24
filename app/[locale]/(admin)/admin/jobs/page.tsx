import { createClient } from "@/lib/supabase/server"
import { Film } from "lucide-react"

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  pending:     { label: "Pending",     color: "text-white/40 bg-white/5 border-white/10" },
  queued:      { label: "Queued",      color: "text-sky-300 bg-sky-500/10 border-sky-500/20" },
  downloading: { label: "Downloading", color: "text-blue-300 bg-blue-500/10 border-blue-500/20" },
  analyzing:   { label: "Analyzing",   color: "text-violet-300 bg-violet-500/10 border-violet-500/20" },
  cutting:     { label: "Cutting",     color: "text-amber-300 bg-amber-500/10 border-amber-500/20" },
  uploading:   { label: "Uploading",   color: "text-indigo-300 bg-indigo-500/10 border-indigo-500/20" },
  done:        { label: "Done",        color: "text-emerald-300 bg-emerald-500/10 border-emerald-500/20" },
  failed:      { label: "Failed",      color: "text-red-300 bg-red-500/10 border-red-500/20" },
}

export default async function AdminJobsPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ status?: string }> }) {
  const { locale } = await params
  const { status: filterStatus } = await searchParams
  const isID = locale === "id"
  const supabase = await createClient()

  let query = supabase.from("jobs").select("id, youtube_url, video_title, channel, mode, ratio, status, credit_cost, created_at, profiles(email), clips(count)").order("created_at", { ascending: false }).limit(50)
  if (filterStatus && filterStatus !== "all") query = query.eq("status", filterStatus)
  const { data: jobs } = await query

  const allStatuses = ["all", "queued", "downloading", "cutting", "done", "failed"]

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-1"><Film className="w-5 h-5 text-violet-400" /><h1 className="text-2xl font-bold text-white">Jobs</h1></div>
        <p className="text-sm text-white/40">{isID ? `${jobs?.length ?? 0} job ditemukan` : `${jobs?.length ?? 0} jobs found`}</p>
      </div>
      <div className="flex gap-2 flex-wrap">
        {allStatuses.map((s) => {
          const isActive = (filterStatus ?? "all") === s
          const cfg = s === "all" ? { label: isID ? "Semua" : "All" } : STATUS_CONFIG[s]
          return (
            <a key={s} href={`/${locale}/admin/jobs${s !== "all" ? `?status=${s}` : ""}`}
              className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${isActive ? "border-violet-500/40 bg-violet-600/10 text-violet-300" : "border-white/8 bg-white/[0.02] text-white/40 hover:border-white/15"}`}>
              {cfg?.label ?? s}
            </a>
          )
        })}
      </div>
      <div className="rounded-2xl border border-white/8 bg-white/[0.02] overflow-hidden">
        <table className="w-full">
          <thead><tr className="border-b border-white/5">{["Video", "User", "Mode", "Status", "Clips", isID ? "Tanggal" : "Date", ""].map((h, i) => <th key={i} className="text-left px-5 py-3.5 text-xs font-semibold text-white/30 uppercase tracking-wider">{h}</th>)}</tr></thead>
          <tbody>
            {jobs?.map((job, i) => {
              const cfg = STATUS_CONFIG[job.status] ?? STATUS_CONFIG.pending
              const clipCount = (job.clips as unknown as { count: number }[])?.[0]?.count ?? 0
              return (
                <tr key={job.id} className={`border-b border-white/5 hover:bg-white/[0.02] ${i === (jobs.length - 1) ? "border-b-0" : ""}`}>
                  <td className="px-5 py-3.5"><p className="text-sm text-white truncate max-w-[180px]">{job.video_title ?? "Untitled"}</p><p className="text-xs text-white/30 mt-0.5 truncate max-w-[180px]">{job.channel ?? ""}</p></td>
                  <td className="px-5 py-3.5"><span className="text-xs text-white/50 truncate block max-w-[140px]">{(job.profiles as unknown as { email: string })?.email ?? "-"}</span></td>
                  <td className="px-5 py-3.5"><div className="flex flex-col gap-0.5"><span className="text-xs text-white/60">{job.mode}</span><span className="text-xs text-white/30">{job.ratio}</span></div></td>
                  <td className="px-5 py-3.5"><span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${cfg.color}`}>{cfg.label}</span></td>
                  <td className="px-5 py-3.5"><span className="text-sm text-white/60">{clipCount}</span></td>
                  <td className="px-5 py-3.5"><span className="text-xs text-white/40">{new Date(job.created_at).toLocaleDateString(isID ? "id-ID" : "en-US", { day: "numeric", month: "short" })}</span></td>
                  <td className="px-5 py-3.5"><a href={`/${locale}/jobs/${job.id}`} target="_blank" className="text-xs text-violet-400 hover:text-violet-300">View →</a></td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {(!jobs || jobs.length === 0) && <div className="py-16 text-center text-sm text-white/25">{isID ? "Tidak ada job" : "No jobs found"}</div>}
      </div>
    </div>
  )
}
