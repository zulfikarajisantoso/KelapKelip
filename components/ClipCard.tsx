import { formatTime, formatDuration, viralScoreColor } from "@/lib/helpers"
import type { ClipRecommendation } from "@/lib/types"
import { Clock, Flame, Quote } from "lucide-react"

interface ClipCardProps {
  clip: ClipRecommendation
  ratio: string
  isProcessing?: boolean
  cloudinaryUrl?: string | null
}

export default function ClipCard({ clip, ratio, isProcessing, cloudinaryUrl }: ClipCardProps) {
  const duration = clip.end_seconds - clip.start_seconds
  const scoreColor = viralScoreColor(clip.viral_score)

  return (
    <div className="rounded-2xl border border-white/8 bg-white/[0.02] hover:border-white/15 transition-all duration-200 overflow-hidden">
      <div className="px-4 py-2.5 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-white/30">#{clip.clip_index}</span>
          <span className="text-xs text-white/30 px-2 py-0.5 rounded bg-white/5 border border-white/8">{ratio}</span>
        </div>
        {clip.viral_score > 0 && (
          <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs font-bold ${scoreColor}`}>
            <Flame className="w-3 h-3" />{clip.viral_score}/10
          </div>
        )}
      </div>
      <div className="p-4 space-y-3">
        <h3 className="text-sm font-semibold text-white leading-snug line-clamp-2">{clip.title}</h3>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs text-white/40">
            <Clock className="w-3.5 h-3.5" />
            <span className="font-mono">{formatTime(clip.start_seconds)} → {formatTime(clip.end_seconds)}</span>
          </div>
          <div className="w-px h-3 bg-white/10" />
          <span className="text-xs text-white/30">{formatDuration(duration)}</span>
        </div>
        {clip.hook && (
          <div className="flex gap-2 p-3 rounded-xl bg-violet-600/8 border border-violet-500/15">
            <Quote className="w-3.5 h-3.5 text-violet-400 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-violet-200/70 leading-relaxed italic line-clamp-2">{clip.hook}</p>
          </div>
        )}
        {clip.reason && <p className="text-xs text-white/35 leading-relaxed line-clamp-2">{clip.reason}</p>}
        {cloudinaryUrl ? (
          <a href={cloudinaryUrl} target="_blank" rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full h-9 rounded-lg bg-emerald-600/20 border border-emerald-500/30 text-emerald-300 text-xs font-semibold hover:bg-emerald-600/30 transition-colors">
            ↓ Download MP4
          </a>
        ) : isProcessing ? (
          <div className="flex items-center justify-center gap-2 w-full h-9 rounded-lg bg-white/5 border border-white/8 text-white/30 text-xs">
            <div className="w-3 h-3 rounded-full border-2 border-white/20 border-t-violet-400 animate-spin" />
            Sedang diproses...
          </div>
        ) : null}
      </div>
    </div>
  )
}
