import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { GoogleGenerativeAI } from "@google/generative-ai"
import type { ClipRecommendation } from "@/lib/types"
import { sanitizeAndValidate } from "@/lib/validation"
import { rateLimitByIp } from "@/lib/rate-limiter"

const CLIP_MIN_SEC = 60
const CLIP_MAX_SEC = 120

export async function POST(request: NextRequest) {
  try {
    const { allowed } = rateLimitByIp(request, 10, 60_000)
    if (!allowed) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 })
    }

    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const body: Record<string, unknown> = await request.json()
    const validated = sanitizeAndValidate(body)
    if (!validated.valid || !validated.data) {
      return NextResponse.json({ error: validated.error }, { status: 400 })
    }

    const { youtube_url, mode, ratio, clip_count, segments } = validated.data
    const creditCost = mode === "ai" ? 2 : 1

    const admin = createAdminClient()
    const { data: job, error: jobError } = await admin
      .from("jobs")
      .insert({ user_id: user.id, youtube_url, mode, ratio, status: "analyzing", credit_cost: creditCost, manual_segments: segments ?? null })
      .select()
      .single()

    if (jobError || !job) {
      console.error("Job insert error:", jobError)
      return NextResponse.json({ error: `Gagal membuat job: ${jobError?.message}` }, { status: 500 })
    }

    // Fetch YouTube metadata via oEmbed
    const meta = await fetchYouTubeMeta(youtube_url)

    if (mode === "ai") {
      try {
        const clips = await analyzeWithGemini(youtube_url, clip_count)

        await admin.from("jobs").update({ status: "queued", video_title: meta.title, channel: meta.channel }).eq("id", job.id)

        await admin.from("clips").insert(
          clips.map(c => ({ job_id: job.id, clip_index: c.clip_index, title: c.title, reason: c.reason, hook: c.hook, viral_score: c.viral_score, start_seconds: c.start_seconds, end_seconds: c.end_seconds }))
        )

        await pushToRedisQueue({ job_id: job.id, youtube_url, ratio, clips: clips.map(c => ({ clip_index: c.clip_index, start_seconds: c.start_seconds, end_seconds: c.end_seconds })) })

        return NextResponse.json({ job_id: job.id, video_title: meta.title, channel: meta.channel, duration_sec: meta.duration, clips })
      } catch {
        await admin.from("jobs").update({ status: "failed", error_message: "AI analysis failed" }).eq("id", job.id)
        return NextResponse.json({ error: "Gagal menganalisis video. Coba lagi." }, { status: 500 })
      }
    }

    // Mode manual
    if (mode === "manual" && segments) {
      const manualClips: ClipRecommendation[] = segments.map((seg, i) => ({
        clip_index: i + 1, title: `Clip ${i + 1}`, reason: "Manual cut", hook: "", viral_score: 0, start_seconds: seg.start, end_seconds: seg.end,
      }))

      await admin.from("clips").insert(manualClips.map(c => ({ job_id: job.id, clip_index: c.clip_index, title: c.title, reason: c.reason, hook: c.hook, viral_score: c.viral_score, start_seconds: c.start_seconds, end_seconds: c.end_seconds })))
      await admin.from("jobs").update({ status: "queued", video_title: meta.title, channel: meta.channel }).eq("id", job.id)
      await pushToRedisQueue({ job_id: job.id, youtube_url, ratio, clips: manualClips.map(c => ({ clip_index: c.clip_index, start_seconds: c.start_seconds, end_seconds: c.end_seconds })) })

      return NextResponse.json({ job_id: job.id, video_title: meta.title, channel: meta.channel, duration_sec: meta.duration, clips: manualClips })
    }

    return NextResponse.json({ error: "Invalid request" }, { status: 400 })
  } catch (error) {
    console.error("=== ANALYZE ERROR ===", error)
    if (error instanceof Error) console.error("Stack:", error.stack)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

async function analyzeWithGemini(youtubeUrl: string, clipCount: number): Promise<ClipRecommendation[]> {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)
  const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash" })  

  const prompt = `
Kamu adalah Produser Konten Viral. Tonton video YouTube ini dan ekstrak ${clipCount} segmen terbaik untuk klip viral.

Video: ${youtubeUrl}

SYARAT TEKNIS (WAJIB):
- Durasi tiap clip: MINIMAL ${CLIP_MIN_SEC} detik, MAKSIMAL ${CLIP_MAX_SEC} detik
- Jangan potong di tengah kalimat
- Timestamp dalam detik (format float, contoh: 3011.0)
- JANGAN overlap antar clip
- Urutkan dari viral_score tertinggi (pilih viral_score >= 6 saja)

Balas HANYA dengan JSON valid tanpa teks lain:
{
  "clips": [
    {
      "clip_index": 1,
      "title": "Judul clickbait max 60 karakter",
      "start_seconds": 135.0,
      "end_seconds": 242.0,
      "reason": "Alasan psikologis kenapa orang akan share segmen ini",
      "viral_score": 9,
      "hook": "Kalimat pertama yang didengar penonton di detik pertama"
    }
  ]
}`

  const result = await model.generateContent([
    { fileData: { mimeType: "video/mp4", fileUri: youtubeUrl } },
    { text: prompt },
  ])

  const raw = result.response.text().trim().replace(/```json\s*|\s*```/g, "").trim()
  const parsed = JSON.parse(raw)

  return (parsed.clips as ClipRecommendation[]).map((clip, i) => {
    const start = Number(clip.start_seconds)
    let end = Number(clip.end_seconds)
    const dur = end - start
    if (dur < CLIP_MIN_SEC) end = start + CLIP_MIN_SEC
    if (dur > CLIP_MAX_SEC) end = start + CLIP_MAX_SEC
    return { ...clip, clip_index: i + 1, start_seconds: start, end_seconds: end }
  })
}

async function fetchYouTubeMeta(url: string) {
  try {
    const res = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`)
    if (!res.ok) throw new Error("oEmbed failed")
    const data = await res.json()
    return { title: data.title ?? "Untitled Video", channel: data.author_name ?? "Unknown Channel", duration: null as number | null }
  } catch {
    return { title: "Untitled Video", channel: "Unknown Channel", duration: null }
  }
}

async function pushToRedisQueue(payload: { job_id: string; youtube_url: string; ratio: string; clips: { clip_index: number; start_seconds: number; end_seconds: number }[] }) {
  const redisUrl = process.env.REDIS_URL
  if (!redisUrl) { console.warn("REDIS_URL tidak diset — skip push to queue"); return }
  try {
    const { default: Redis } = await import("ioredis")
    const redis = new Redis(redisUrl, { lazyConnect: true, connectTimeout: 5000 })
    await redis.connect()
    const jobData = JSON.stringify({
      id: `job-${payload.job_id}`,
      name: "cut-video",
      data: payload,
      opts: { attempts: 3, backoff: { type: "exponential", delay: 5000 } },
      timestamp: Date.now(),
    })
    await redis.lpush("clipper:jobs", jobData)
    await redis.quit()
    console.log(`✅ Job ${payload.job_id} pushed to Redis queue`)
  } catch (err) {
    console.error("Redis push error:", err)
  }
}
