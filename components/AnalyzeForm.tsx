"use client"
import { useState } from "react"
import { useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import ClipCard from "@/components/ClipCard"
import { Sparkles, Scissors, Loader2, Link2, AlertCircle, Play, ChevronRight, RotateCcw, Plus, Trash2 } from "lucide-react"
import type { AnalyzeResponse, ClipRecommendation, Ratio, ManualSegment } from "@/lib/types"
import { isValidYouTubeUrl, formatTime, parseTime } from "@/lib/helpers"

type Mode = "ai" | "manual"
type Step = "form" | "analyzing" | "preview" | "executing" | "done"

const RATIOS: { value: Ratio; label: string; desc: string }[] = [
  { value: "9:16", label: "9:16", desc: "Shorts / TikTok" },
  { value: "16:9", label: "16:9", desc: "YouTube" },
  { value: "1:1",  label: "1:1",  desc: "Instagram" },
]
const CLIP_COUNTS = [2, 4, 6, 8, 10]

export default function AnalyzeForm() {
  const params = useParams()
  const locale = (params.locale as string) || "id"
  const isID = locale === "id"

  const [url, setUrl] = useState("")
  const [mode, setMode] = useState<Mode>("ai")
  const [ratio, setRatio] = useState<Ratio>("9:16")
  const [clipCount, setClipCount] = useState(5)
  const [segments, setSegments] = useState<ManualSegment[]>([{ start: 0, end: 120 }])
  const [step, setStep] = useState<Step>("form")
  const [error, setError] = useState("")
  const [jobId, setJobId] = useState<string | null>(null)
  const [videoMeta, setVideoMeta] = useState<{ title: string; channel: string } | null>(null)
  const [clips, setClips] = useState<ClipRecommendation[]>([])
  const [doneClips, setDoneClips] = useState<Record<number, string>>({})

  const urlError = url && !isValidYouTubeUrl(url) ? (isID ? "URL YouTube tidak valid" : "Invalid YouTube URL") : ""

  function addSegment() {
    const last = segments[segments.length - 1]
    const newStart = last ? last.end + 10 : 0
    setSegments([...segments, { start: newStart, end: newStart + 120 }])
  }

  function removeSegment(i: number) { setSegments(segments.filter((_, idx) => idx !== i)) }

  function updateSegment(i: number, field: "start" | "end", value: string) {
    const secs = parseTime(value)
    setSegments(segments.map((s, idx) => idx === i ? { ...s, [field]: secs } : s))
  }

  async function handleAnalyze() {
    if (!isValidYouTubeUrl(url)) return
    setError("")
    setStep("analyzing")
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ youtube_url: url, mode, ratio, clip_count: clipCount, segments: mode === "manual" ? segments : undefined }),
      })
      console.log(res)
      const data: AnalyzeResponse & { error?: string } = await res.json()
      if (!res.ok) { setError(data.error ?? (isID ? "Terjadi kesalahan" : "Something went wrong")); setStep("form"); return }
      setJobId(data.job_id)
      setVideoMeta({ title: data.video_title, channel: data.channel })
      setClips(data.clips)
      setStep("preview")
    } catch {
      setError(isID ? "Gagal terhubung ke server" : "Failed to connect to server")
      setStep("form")
    }
  }

  async function handleExecute() {
    if (!jobId) return
    setStep("executing")
    const poll = async () => {
      const res = await fetch(`/api/jobs/${jobId}`)
      const data = await res.json()
      const job = data.job
      if (!job) return
      if (job.status === "done") {
        const urls: Record<number, string> = {}
        for (const clip of job.clips ?? []) { if (clip.cloudinary_url) urls[clip.clip_index] = clip.cloudinary_url }
        setDoneClips(urls)
        setStep("done")
        return
      }
      if (job.status === "failed") { setError(job.error_message ?? (isID ? "Proses gagal" : "Processing failed")); setStep("preview"); return }
      setTimeout(poll, 5000)
    }
    setTimeout(poll, 5000)
  }

  function handleReset() {
    setUrl(""); setMode("ai"); setRatio("9:16"); setClipCount(5)
    setSegments([{ start: 0, end: 120 }]); setStep("form"); setError("")
    setJobId(null); setVideoMeta(null); setClips([]); setDoneClips({})
  }

  if (step === "form" || step === "analyzing") {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        {/* URL */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
          <h2 className="text-sm font-semibold text-white/70 uppercase tracking-wider mb-4">{isID ? "Link Video" : "Video Link"}</h2>
          <div className="relative">
            <div className="absolute left-3.5 top-3.5 text-white/30"><Link2 className="w-4 h-4" /></div>
            <Input type="url" placeholder="https://youtube.com/watch?v=..." value={url} onChange={(e) => setUrl(e.target.value)} className="pl-10" error={urlError} disabled={step === "analyzing"} />
          </div>
        </div>

        {/* Mode */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
          <h2 className="text-sm font-semibold text-white/70 uppercase tracking-wider mb-4">Mode</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { value: "ai" as Mode, icon: Sparkles, title: isID ? "Analisis AI" : "AI Analysis", desc: isID ? "Gemini pilih momen terbaik" : "Gemini picks best moments", cost: "2 kredit" },
              { value: "manual" as Mode, icon: Scissors, title: isID ? "Potong Manual" : "Manual Cut", desc: isID ? "Tentukan timestamp sendiri" : "Set your own timestamps", cost: "1 kredit" },
            ].map(({ value, icon: Icon, title, desc, cost }) => (
              <button key={value} onClick={() => setMode(value)} disabled={step === "analyzing"}
                className={`relative p-4 rounded-xl border text-left transition-all ${mode === value ? "border-violet-500/50 bg-violet-600/10" : "border-white/8 bg-white/[0.02] hover:border-white/15"}`}>
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-3 ${mode === value ? "bg-violet-600/30" : "bg-white/5"}`}>
                  <Icon className={`w-4 h-4 ${mode === value ? "text-violet-300" : "text-white/40"}`} />
                </div>
                <div className="font-semibold text-sm text-white mb-0.5">{title}</div>
                <div className="text-xs text-white/40 mb-2">{desc}</div>
                <div className={`text-xs font-semibold px-2 py-0.5 rounded-full w-fit ${mode === value ? "bg-violet-600/20 text-violet-300" : "bg-white/5 text-white/30"}`}>{cost}</div>
                {mode === value && <div className="absolute top-3 right-3 w-4 h-4 rounded-full bg-violet-500 flex items-center justify-center"><div className="w-2 h-2 rounded-full bg-white" /></div>}
              </button>
            ))}
          </div>
        </div>

        {/* Ratio */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
          <h2 className="text-sm font-semibold text-white/70 uppercase tracking-wider mb-4">{isID ? "Rasio Video" : "Video Ratio"}</h2>
          <div className="grid grid-cols-3 gap-3">
            {RATIOS.map(({ value, label, desc }) => (
              <button key={value} onClick={() => setRatio(value)} disabled={step === "analyzing"}
                className={`p-4 rounded-xl border text-center transition-all ${ratio === value ? "border-violet-500/50 bg-violet-600/10" : "border-white/8 bg-white/[0.02] hover:border-white/15"}`}>
                <div className="flex items-center justify-center mb-3">
                  <div className={`border-2 rounded-sm ${ratio === value ? "border-violet-400" : "border-white/20"} ${value === "9:16" ? "w-5 h-9" : value === "16:9" ? "w-9 h-5" : "w-7 h-7"}`} />
                </div>
                <div className={`text-sm font-bold mb-0.5 ${ratio === value ? "text-violet-300" : "text-white/60"}`}>{label}</div>
                <div className="text-xs text-white/30">{desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Clip count (AI) or Segments (manual) */}
        {mode === "ai" ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <h2 className="text-sm font-semibold text-white/70 uppercase tracking-wider mb-4">{isID ? "Jumlah Klip" : "Number of Clips"}</h2>
            <div className="grid grid-cols-4 gap-3">
              {CLIP_COUNTS.map((n) => (
                <button key={n} onClick={() => setClipCount(n)} disabled={step === "analyzing"}
                  className={`h-12 rounded-xl border text-sm font-bold transition-all ${clipCount === n ? "border-violet-500/50 bg-violet-600/10 text-violet-300" : "border-white/8 bg-white/[0.02] text-white/40 hover:border-white/15"}`}>
                  {n}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-white/70 uppercase tracking-wider">{isID ? "Segmen Potongan" : "Cut Segments"}</h2>
              <Button variant="ghost" size="sm" onClick={addSegment} disabled={step === "analyzing" || segments.length >= 10} className="gap-1.5 text-xs">
                <Plus className="w-3.5 h-3.5" />{isID ? "Tambah" : "Add"}
              </Button>
            </div>
            <div className="space-y-3">
              {segments.map((seg, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-violet-600/20 border border-violet-500/30 flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-bold text-violet-300">{i + 1}</span>
                  </div>
                  <div className="flex-1 grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-xs text-white/30 mb-1 block">{isID ? "Mulai (MM:SS)" : "Start (MM:SS)"}</label>
                      <Input type="text" placeholder="00:00" defaultValue={formatTime(seg.start)} onBlur={(e) => updateSegment(i, "start", e.target.value)} className="font-mono text-sm h-9" />
                    </div>
                    <div>
                      <label className="text-xs text-white/30 mb-1 block">{isID ? "Selesai (MM:SS)" : "End (MM:SS)"}</label>
                      <Input type="text" placeholder="02:00" defaultValue={formatTime(seg.end)} onBlur={(e) => updateSegment(i, "end", e.target.value)} className="font-mono text-sm h-9" />
                    </div>
                  </div>
                  <button onClick={() => removeSegment(i)} disabled={segments.length <= 1}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-white/20 hover:text-red-400 hover:bg-red-500/10 transition-all disabled:opacity-30 flex-shrink-0">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {error && (
          <div className="flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />{error}
          </div>
        )}

        <Button onClick={handleAnalyze} disabled={!url || !!urlError || step === "analyzing"} className="w-full h-12 text-base gap-3 shadow-lg shadow-violet-500/20" size="lg">
          {step === "analyzing" ? (
            <><Loader2 className="w-5 h-5 animate-spin" />{isID ? "AI sedang menganalisis..." : "AI is analyzing..."}</>
          ) : (
            <>{mode === "ai" ? <Sparkles className="w-5 h-5" /> : <Play className="w-5 h-5" />}
            {mode === "ai" ? (isID ? "Analisis dengan AI" : "Analyze with AI") : (isID ? "Proses Sekarang" : "Process Now")}
            <ChevronRight className="w-4 h-4 ml-auto" /></>
          )}
        </Button>
        {step === "analyzing" && (
          <p className="text-center text-xs text-white/25">{isID ? "Gemini sedang menganalisis video. Proses ini 15–60 detik." : "Gemini is analyzing the video. This takes 15–60 seconds."}</p>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {videoMeta && (
        <div className="flex items-center justify-between p-4 rounded-xl border border-white/8 bg-white/[0.02]">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate">{videoMeta.title}</p>
            <p className="text-xs text-white/40">{videoMeta.channel}</p>
          </div>
          <button onClick={handleReset} className="flex items-center gap-1.5 ml-4 flex-shrink-0 text-xs text-white/30 hover:text-white/60 transition-colors">
            <RotateCcw className="w-3.5 h-3.5" />{isID ? "Ganti video" : "Change video"}
          </button>
        </div>
      )}

      {step === "executing" && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-violet-600/10 border border-violet-500/20">
          <div className="w-5 h-5 rounded-full border-2 border-violet-400/30 border-t-violet-400 animate-spin flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold text-violet-300">{isID ? "Worker sedang memotong video..." : "Worker is cutting the video..."}</p>
            <p className="text-xs text-white/30 mt-0.5">{isID ? "Proses ini 3–10 menit" : "This takes 3–10 minutes"}</p>
          </div>
        </div>
      )}

      {step === "done" && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-600/10 border border-emerald-500/20">
          <div className="w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center flex-shrink-0">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-emerald-300">{isID ? "Semua klip siap didownload!" : "All clips ready to download!"}</p>
            <p className="text-xs text-white/30 mt-0.5">{isID ? "Tersimpan selama 3 hari" : "Stored for 3 days"}</p>
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />{error}
        </div>
      )}

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-white">{isID ? `${clips.length} Klip Direkomendasikan` : `${clips.length} Recommended Clips`}</h2>
          {step === "preview" && <span className="text-xs text-white/30">{isID ? "Review sebelum diproses" : "Review before processing"}</span>}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {clips.map((clip) => (
            <ClipCard key={clip.clip_index} clip={clip} ratio={ratio} isProcessing={step === "executing"} cloudinaryUrl={doneClips[clip.clip_index] ?? null} />
          ))}
        </div>
      </div>

      {step === "preview" && (
        <div className="sticky bottom-6">
          <div className="max-w-md mx-auto">
            <Button onClick={handleExecute} className="w-full h-12 text-base gap-3 shadow-2xl shadow-violet-500/30" size="lg">
              <Play className="w-5 h-5" />
              {isID ? `Proses & Potong ${clips.length} Klip` : `Process & Cut ${clips.length} Clips`}
              <ChevronRight className="w-4 h-4 ml-auto" />
            </Button>
            <p className="text-center text-xs text-white/25 mt-2">{isID ? "Credit sudah dipotong. Worker akan mulai memotong video." : "Credits deducted. Worker will start cutting."}</p>
          </div>
        </div>
      )}

      {step === "done" && (
        <div className="flex justify-center pt-4">
          <Button variant="outline" onClick={handleReset} className="gap-2">
            <Plus className="w-4 h-4" />{isID ? "Analisis Video Baru" : "Analyze New Video"}
          </Button>
        </div>
      )}
    </div>
  )
}
