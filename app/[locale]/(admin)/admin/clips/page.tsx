import { createClient } from "@/lib/supabase/server"
import { Clapperboard, Clock, Download } from "lucide-react"
import { formatTime, formatDuration, viralScoreColor } from "@/lib/helpers"

export default async function AdminClipsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const isID = locale === "id"
  const supabase = await createClient()
  const { data: clips } = await supabase.from("clips").select("id, clip_index, title, viral_score, start_seconds, end_seconds, cloudinary_url, expires_at, created_at, jobs(video_title, ratio, profiles(email))").order("created_at", { ascending: false }).limit(60)
  const now = new Date()

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-1"><Clapperboard className="w-5 h-5 text-violet-400" /><h1 className="text-2xl font-bold text-white">Clips</h1></div>
        <p className="text-sm text-white/40">{isID ? `${clips?.length ?? 0} klip di database` : `${clips?.length ?? 0} clips in database`}</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {clips?.map((clip) => {
          const job = clip.jobs as unknown as { video_title: string | null; ratio: string; profiles: { email: string } | null }
          const duration = Number(clip.end_seconds) - Number(clip.start_seconds)
          const expiresAt = new Date(clip.expires_at)
          const isExpired = expiresAt < now
          const hoursLeft = Math.max(0, Math.round((expiresAt.getTime() - now.getTime()) / 3600000))
          const scoreColor = viralScoreColor(clip.viral_score ?? 0)
          return (
            <div key={clip.id} className={`rounded-2xl border p-4 space-y-3 ${isExpired ? "border-red-500/15 bg-red-500/5 opacity-60" : "border-white/8 bg-white/[0.02]"}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white truncate">{clip.title ?? `Clip #${clip.clip_index}`}</p>
                  <p className="text-xs text-white/35 mt-0.5 truncate">{job?.video_title ?? "Unknown"}</p>
                </div>
                {(clip.viral_score ?? 0) > 0 && <div className={`flex-shrink-0 px-2 py-0.5 rounded-full border text-xs font-bold ${scoreColor}`}>{clip.viral_score}/10</div>}
              </div>
              <div className="flex items-center gap-3 text-xs text-white/35">
                <div className="flex items-center gap-1"><Clock className="w-3 h-3" /><span className="font-mono">{formatTime(Number(clip.start_seconds))} → {formatTime(Number(clip.end_seconds))}</span></div>
                <span>{formatDuration(duration)}</span>
                {job?.ratio && <span className="px-1.5 py-0.5 rounded bg-white/5 border border-white/8">{job.ratio}</span>}
              </div>
              <p className="text-xs text-white/25 truncate">👤 {job?.profiles?.email ?? "-"}</p>
              <div className={`text-xs ${isExpired ? "text-red-400" : hoursLeft < 24 ? "text-amber-400" : "text-white/25"}`}>
                {isExpired ? (isID ? "⚠ Sudah kadaluarsa" : "⚠ Expired") : isID ? `Kadaluarsa dalam ${hoursLeft}j` : `Expires in ${hoursLeft}h`}
              </div>
              {clip.cloudinary_url && !isExpired ? (
                <a href={clip.cloudinary_url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 w-full h-8 rounded-lg bg-emerald-600/15 border border-emerald-500/25 text-emerald-300 text-xs font-medium hover:bg-emerald-600/25 transition-colors">
                  <Download className="w-3.5 h-3.5" />Download
                </a>
              ) : (
                <div className="flex items-center justify-center w-full h-8 rounded-lg bg-white/5 border border-white/8 text-white/20 text-xs">
                  {isExpired ? (isID ? "File kadaluarsa" : "File expired") : (isID ? "Belum diproses" : "Not processed yet")}
                </div>
              )}
            </div>
          )
        })}
      </div>
      {(!clips || clips.length === 0) && <div className="py-20 text-center text-sm text-white/25">{isID ? "Belum ada klip" : "No clips yet"}</div>}
    </div>
  )
}
