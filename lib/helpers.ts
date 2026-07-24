export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`
}

export function parseTime(mmss: string): number {
  const parts = mmss.split(":").map(Number)
  if (parts.length === 2) return (parts[0] ?? 0) * 60 + (parts[1] ?? 0)
  if (parts.length === 3) return (parts[0] ?? 0) * 3600 + (parts[1] ?? 0) * 60 + (parts[2] ?? 0)
  return 0
}

export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  if (m === 0) return `${s}s`
  if (s === 0) return `${m}m`
  return `${m}m ${s}s`
}

export function extractYouTubeId(url: string): string | null {
  const m = url.match(/(?:v=|youtu\.be\/|shorts\/)([A-Za-z0-9_-]{11})/)
  return m ? (m[1] ?? null) : null
}

export function isValidYouTubeUrl(url: string): boolean {
  return extractYouTubeId(url) !== null
}

export function viralScoreColor(score: number): string {
  if (score >= 9) return "text-emerald-300 bg-emerald-500/10 border-emerald-500/30"
  if (score >= 7) return "text-violet-300 bg-violet-500/10 border-violet-500/30"
  if (score >= 5) return "text-amber-300 bg-amber-500/10 border-amber-500/30"
  return "text-white/40 bg-white/5 border-white/10"
}
