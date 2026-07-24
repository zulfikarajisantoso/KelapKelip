import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Film, CheckCircle2, XCircle, Loader2, Clock, ChevronRight, Coins } from "lucide-react"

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

export default async function JobsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const isID = locale === "id"
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: jobs } = await supabase
    .from("jobs")
    .select("id, youtube_url, mode, ratio, status, video_title, channel, credit_cost, created_at, clips(count)")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false })

  const totalDone = jobs?.filter(j => j.status === "done").length ?? 0
  const totalCredits = jobs?.reduce((a, j) => a + (j.credit_cost ?? 0), 0) ?? 0

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Film className="w-5 h-5 text-violet-400" />
          <h1 className="text-2xl font-bold text-white">{isID ? "Riwayat Job" : "Job History"}</h1>
        </div>
        <p className="text-sm text-white/40">{isID ? "Semua video yang pernah kamu proses" : "All videos you've processed"}</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: isID ? "Total Job" : "Total Jobs",     value: jobs?.length ?? 0,  icon: Film },
          { label: isID ? "Selesai" : "Completed",        value: totalDone,           icon: CheckCircle2 },
          { label: isID ? "Total Credit" : "Credits Used", value: totalCredits,       icon: Coins },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-xl border border-white/8 bg-white/[0.02] p-4">
            <Icon className="w-4 h-4 text-violet-400 mb-2" />
            <div className="text-2xl font-bold text-white">{value}</div>
            <div className="text-xs text-white/40 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {!jobs || jobs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/8 flex items-center justify-center mb-4"><Film className="w-7 h-7 text-white/20" /></div>
          <p className="text-white/40 font-medium mb-1">{isID ? "Belum ada job" : "No jobs yet"}</p>
          <Link href={`/${locale}/dashboard`} className="mt-4 text-sm text-violet-400 hover:text-violet-300 transition-colors">{isID ? "Ke Dashboard →" : "Go to Dashboard →"}</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {jobs.map((job) => {
            const cfg = STATUS_CONFIG[job.status] ?? STATUS_CONFIG.pending
            const clipCount = (job.clips as unknown as { count: number }[])?.[0]?.count ?? 0
            const isActive = !["done", "failed"].includes(job.status)
            return (
              <Link key={job.id} href={`/${locale}/jobs/${job.id}`}
                className="flex items-center gap-4 p-4 rounded-2xl border border-white/8 bg-white/[0.02] hover:border-white/15 hover:bg-white/[0.04] transition-all group">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${job.status === "done" ? "bg-emerald-500/10 border border-emerald-500/20" : job.status === "failed" ? "bg-red-500/10 border border-red-500/20" : "bg-violet-500/10 border border-violet-500/20"}`}>
                  {job.status === "done" ? <CheckCircle2 className="w-5 h-5 text-emerald-400" /> : job.status === "failed" ? <XCircle className="w-5 h-5 text-red-400" /> : isActive ? <Loader2 className="w-5 h-5 text-violet-400 animate-spin" /> : <Clock className="w-5 h-5 text-white/30" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white truncate mb-1">{job.video_title ?? job.youtube_url}</p>
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${cfg.color}`}>{cfg.label}</span>
                    <span className="text-xs text-white/25">{job.mode === "ai" ? "AI" : "Manual"} · {job.ratio}</span>
                    {clipCount > 0 && <span className="text-xs text-white/25">{clipCount} {isID ? "klip" : "clips"}</span>}
                    <span className="text-xs text-white/20">-{job.credit_cost} cr</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className="text-xs text-white/25 hidden sm:block">
                    {new Date(job.created_at).toLocaleDateString(isID ? "id-ID" : "en-US", { day: "numeric", month: "short" })}
                  </span>
                  <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-white/40 transition-colors" />
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
