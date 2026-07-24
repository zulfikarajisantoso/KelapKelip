export type AccessLevel = 0 | 1 | 2 | 3
export type Ratio = "9:16" | "16:9" | "1:1"
export type JobMode = "ai" | "manual"
export type JobStatus =
  | "pending" | "downloading" | "analyzing"
  | "cutting" | "uploading" | "done" | "failed" | "queued"

export interface ManualSegment {
  start: number
  end: number
}

export interface AnalyzeRequest {
  youtube_url: string
  mode: JobMode
  ratio: Ratio
  clip_count?: number
  segments?: ManualSegment[]
}

export interface ClipRecommendation {
  clip_index: number
  title: string
  reason: string
  hook: string
  viral_score: number
  start_seconds: number
  end_seconds: number
}

export interface Clip extends ClipRecommendation {
  id: string
  job_id: string
  cloudinary_url: string | null
  cloudinary_public_id: string | null
  expires_at: string
  created_at: string
}

export interface Job {
  id: string
  user_id: string
  youtube_url: string
  mode: JobMode
  ratio: Ratio
  status: JobStatus
  video_title: string | null
  channel: string | null
  duration_sec: number | null
  credit_cost: number
  manual_segments: ManualSegment[] | null
  error_message: string | null
  created_at: string
  completed_at: string | null
  clips: Clip[]
}

export interface AnalyzeResponse {
  job_id: string
  video_title: string
  channel: string
  duration_sec: number
  clips: ClipRecommendation[]
}
