"use client"
import { useEffect, useState } from "react"
import Link from "next/link"
import ClipCard from "@/components/ClipCard"
import { ArrowLeft, Film, Clock, CheckCircle2, XCircle, Loader2, Sparkles, Scissors, AlertCircle } from "lucide-react"
import type { Job, Clip } from "@/lib/types"
import { formatDuration } from "@/lib/helpers"

const STEP_ORDER = ["queued", "downloading", "cutting", "uploading", "done"]
const STATUS_STEPS = [
  { key: "queued",      labelID: "Antrian",   labelEN: "Queued" },
  { key: "downloading", labelID: "Download",  labelEN: "Downloading" },
  { key: "cutting",     labelID: "Potong",    labelEN: "Cutting" },
  { key: "uploading",   labelID: "Upload",    labelEN: "Uploading" },
  { key: "done",        labelID: "Selesai",   labelEN: "Done" },
]

export default function JobDetailClient({ job: initialJob, locale }: { job: Job & { clips: Clip[] }; locale: string }) {
  const isID = locale === "id"
  const [job, setJob] = useState(initialJob)
  const isActive = !["done", "failed"].includes(job.status)

  useEffect(() => {
    if (!isActive) return
    const poll = async () => {
      try {
        const res = await fetch(`/api/jobs/${job.id}`)
        const data = await res.json()
        if (data.job) setJob(data.job)
      } catch {}
    }
    const interval = setInterval(poll, 5000)
    return () => clearInterval(interval)
  }, [job.id, isActive])

  const currentStepIndex = STEP_ORDER.indexOf(job.status)
  const clips: Clip[] = job.clips ?? []

  return (
    <div className="space-y-6">
      <Link href={`/${locale}/jobs`} className="inline-flex items-center gap-1.5 text-sm text-white/40 hover:text-white/70 transition-colors">
        <ArrowLeft className="w-4 h-4" />{isID ? "Kembali ke Riwayat" : "Back to History"}
      </Link>

      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div className="min-w-0">
            <h1 className="text-lg font-bold text-white truncate mb-1">{job.video_title ?? "Untitled Video"}</h1>
            <p className="text-sm text-white/40">{job.channel ?? "Unknown Channel"}</p>
          </div>
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold flex-shrink-0 ${job.status === "done" ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300" : job.status === "failed" ? "bg-red-500/10 border-red-500/30 text-red-300" : "bg-violet-500/10 border-violet-500/30 text-violet-300"}`}>
            {job.status === "done" ? <CheckCircle2 className="w-3.5 h-3.5" /> : job.status === "failed" ? <XCircle className="w-3.5 h-3.5" /> : <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {job.status}
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          {[
            { icon: job.mode === "ai" ? Sparkles : Scissors, label: job.mode === "ai" ? "AI Analyze" : "Manual Cut" },
            { icon: Film, label: job.ratio },
            { icon: Film, label: `${clips.length} ${isID ? "klip" : "clips"}` },
            ...(job.duration_sec ? [{ icon: Clock, label: formatDuration(job.duration_sec) }] : []),
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/8 text-xs text-white/50">
              <Icon className="w-3.5 h-3.5" />{label}
            </div>
          ))}
        </div>

        {isActive && job.status !== "failed" && (
          <div className="relative">
            <div className="absolute top-4 left-4 right-4 h-px bg-white/8" />
            <div className="absolute top-4 left-4 h-px bg-violet-500/60 transition-all duration-700"
              style={{ width: `${Math.max(0, (currentStepIndex / (STEP_ORDER.length - 1))) * 92}%` }} />
            <div className="relative flex justify-between">
              {STATUS_STEPS.map((step, i) => {
                const isDone = i < currentStepIndex
                const isCurrent = i === currentStepIndex
                return (
                  <div key={step.key} className="flex flex-col items-center gap-2">
                    <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${isDone ? "bg-violet-600 border-violet-500" : isCurrent ? "bg-violet-600/20 border-violet-500 animate-pulse" : "bg-[#0a0a0f] border-white/10"}`}>
                      {isDone ? <CheckCircle2 className="w-4 h-4 text-white" /> : isCurrent ? <Loader2 className="w-3.5 h-3.5 text-violet-400 animate-spin" /> : <div className="w-2 h-2 rounded-full bg-white/15" />}
                    </div>
                    <span className={`text-xs font-medium ${isCurrent ? "text-violet-300" : isDone ? "text-white/50" : "text-white/20"}`}>
                      {isID ? step.labelID : step.labelEN}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {job.status === "failed" && job.error_message && (
          <div className="flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />{job.error_message}
          </div>
        )}
      </div>

      {clips.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-white">{isID ? `${clips.length} Klip` : `${clips.length} Clips`}</h2>
            {job.status === "done" && <span className="text-xs text-emerald-400">✓ {isID ? "Siap didownload" : "Ready to download"}</span>}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {clips.sort((a, b) => a.clip_index - b.clip_index).map((clip) => (
              <ClipCard key={clip.id} clip={clip} ratio={job.ratio} isProcessing={isActive} cloudinaryUrl={clip.cloudinary_url} />
            ))}
          </div>
        </div>
      )}

      {isActive && (
        <div className="flex items-center justify-center gap-2 py-4 text-xs text-white/25">
          <div className="w-3 h-3 rounded-full border border-white/20 border-t-violet-400 animate-spin" />
          {isID ? "Memperbarui status setiap 5 detik..." : "Refreshing status every 5 seconds..."}
        </div>
      )}
    </div>
  )
}
