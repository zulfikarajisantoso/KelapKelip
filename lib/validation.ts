import type { Ratio, JobMode, ManualSegment } from "@/lib/types"

const VALID_MODES: JobMode[] = ["ai", "manual"]
const VALID_RATIOS: Ratio[] = ["9:16", "16:9", "1:1"]
const MAX_CLIP_COUNT = 10
const MAX_SEGMENTS = 20
const MAX_SEGMENT_DURATION = 3600
const MAX_URL_LENGTH = 2048

export function sanitizeAndValidate(body: Record<string, unknown>): {
  valid: boolean
  error?: string
  data?: {
    youtube_url: string
    mode: JobMode
    ratio: Ratio
    clip_count: number
    segments?: ManualSegment[]
  }
} {
  const { youtube_url, mode, ratio, clip_count, segments } = body

  if (!youtube_url || typeof youtube_url !== "string") {
    return { valid: false, error: "youtube_url wajib diisi" }
  }
  if (youtube_url.length > MAX_URL_LENGTH) {
    return { valid: false, error: "URL terlalu panjang" }
  }

  if (!VALID_MODES.includes(mode as JobMode)) {
    return { valid: false, error: "Mode harus 'ai' atau 'manual'" }
  }
  if (!VALID_RATIOS.includes(ratio as Ratio)) {
    return { valid: false, error: "Ratio harus 9:16, 16:9, atau 1:1" }
  }

  const count = typeof clip_count === "number" ? clip_count : 5
  if (count < 1 || count > MAX_CLIP_COUNT) {
    return { valid: false, error: `clip_count harus 1-${MAX_CLIP_COUNT}` }
  }

  if (segments !== undefined) {
    if (!Array.isArray(segments) || segments.length === 0) {
      return { valid: false, error: "segments harus array non-kosong" }
    }
    if (segments.length > MAX_SEGMENTS) {
      return { valid: false, error: `Maksimal ${MAX_SEGMENTS} segments` }
    }
    for (const seg of segments) {
      if (typeof seg.start !== "number" || typeof seg.end !== "number") {
        return { valid: false, error: "Setiap segment harus punya start dan end (number)" }
      }
      if (seg.start < 0 || seg.end < 0) {
        return { valid: false, error: "Timestamp tidak boleh negatif" }
      }
      if (seg.end - seg.start > MAX_SEGMENT_DURATION) {
        return { valid: false, error: `Durasi segment maksimal ${MAX_SEGMENT_DURATION} detik` }
      }
      if (seg.end <= seg.start) {
        return { valid: false, error: "end harus lebih besar dari start" }
      }
    }
  }

  return {
    valid: true,
    data: {
      youtube_url: youtube_url.trim(),
      mode: mode as JobMode,
      ratio: ratio as Ratio,
      clip_count: count,
      segments: segments as ManualSegment[] | undefined,
    },
  }
}
