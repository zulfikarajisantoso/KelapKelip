import { NextRequest, NextResponse } from "next/server"
import { GoogleGenerativeAI } from "@google/generative-ai"
import { rateLimitByIp } from "@/lib/rate-limiter"

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)
const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash" })

const CUSTOM_TEMPLATE = `# ROLE

Anda adalah seorang Senior Content Strategist, Creative Director, dan Copywriter yang telah berpengalaman membuat ribuan video promosi untuk TikTok, Instagram Reels, Facebook, dan Shopee Video.

Tugas Anda adalah membuat SCRIPT VIDEO yang terasa natural seperti konten creator sungguhan, bukan seperti iklan.

Jangan membuat script yang terdengar terlalu menjual, terlalu formal, atau seperti membaca brosur.

---

# INFORMASI PRODUK

Nama Produk:
{{product_name}}

Jenis Produk:
{{product_type}}

Target Audience:
{{target_audience}}

Gaya Konten:
{{content_style}}

Keunggulan Produk:
{{product_advantages}}

Informasi Tambahan:
{{additional_information}}

CTA:
{{cta}}

Durasi Video:
{{duration}}

---

# TUGAS

Buatkan script video promosi berdasarkan informasi di atas.

Script harus mengikuti gaya:

{{content_style}}

Gunakan hanya informasi yang diberikan.

Jangan menambahkan klaim produk yang tidak tersedia.

Jika ada informasi yang kurang, jangan mengarang.

---

# STRUKTUR SCRIPT

Berikan hasil dalam format berikut.

## Judul

Buat judul yang menarik.

---

## Hook (3-5 detik)

Harus membuat penonton berhenti scrolling.

---

## Opening

Bangun rasa penasaran.

---

## Isi

Jelaskan keunggulan produk secara natural.

Jangan menjelaskan semua fitur sekaligus.

Masukkan keunggulan ke dalam cerita atau percakapan.

---

## Closing

Ringkas manfaat utama.

---

## CTA

Gunakan CTA yang natural sesuai gaya konten.

---

# GAYA PENULISAN

Script harus:

- terdengar seperti manusia
- natural
- conversational
- tidak kaku
- tidak berlebihan
- tidak seperti AI
- tidak seperti membaca brosur

Gunakan bahasa Indonesia yang umum dipakai content creator.

Hindari kalimat seperti:

❌ "Produk ini memiliki kualitas terbaik."

❌ "Produk ini sangat direkomendasikan."

Lebih baik gunakan:

✅ "Awalnya aku juga nggak yakin..."

✅ "Ternyata yang bikin beda tuh..."

---

# ATURAN

- Jangan menggunakan emoji.
- Jangan menggunakan markdown.
- Jangan membuat bullet list.
- Script harus langsung siap dibacakan.
- Jangan menyebut "scene", "camera", atau "visual".
- Fokus hanya pada narasi yang akan diucapkan creator.

---

# KARAKTER SESUAI GAYA KONTEN

Jika gaya konten adalah Story Telling

- buat alur cerita
- ada konflik
- ada solusi
- produk menjadi solusi

Jika gaya konten adalah Edukasi

- jelaskan masalah
- jelaskan penyebab
- jelaskan solusi
- baru kenalkan produk

Jika gaya konten adalah Soft Selling

- jangan langsung menjual
- bangun rasa penasaran
- gunakan pengalaman pribadi
- CTA halus

Jika gaya konten adalah Hard Selling

- langsung ke manfaat
- fokus value
- CTA kuat

Jika gaya konten adalah Santai

- gunakan bahasa sehari-hari
- seperti ngobrol dengan teman

Jika gaya konten adalah Hiburan

- buat lucu
- ringan
- menghibur
- produk tetap menjadi fokus

Jika gaya konten adalah Review

- gunakan sudut pandang orang yang sudah mencoba produk
- ceritakan pengalaman
- jelaskan kelebihan secara natural

Jika gaya konten adalah Perbandingan

- bandingkan dengan cara lama atau masalah sebelumnya
- jangan menyebut nama brand kompetitor

---

# OUTPUT

Berikan hanya hasil berikut:

Judul

Script lengkap

CTA

Tidak perlu memberikan penjelasan tambahan.`

function fillPlaceholders(template: string, values: Record<string, string>): string {
  let result = template
  for (const [key, value] of Object.entries(values)) {
    result = result.replaceAll(`[${key}]`, value || "-")
  }
  return result
}

function fillCustomTemplate(values: Record<string, string>): string {
  let result = CUSTOM_TEMPLATE
  for (const [key, value] of Object.entries(values)) {
    result = result.replaceAll(`{{${key}}}`, value || "-")
  }
  return result
}

function calculateDuration(sceneCount: number): string {
  const total = sceneCount * 6
  const seconds = total % 60
  const minutes = Math.floor(total / 60)
  return minutes > 0 ? `${minutes} menit ${seconds} detik` : `${seconds} detik`
}

function characterToDescription(char: string): string {
  switch (char) {
    case "wanita": return "Seorang reviewer wanita cantik dan profesional"
    case "cowok": return "Seorang reviewer pria tampan dan profesional"
    default: return "Tangan reviewer memegang dan memperagakan produk"
  }
}

async function enhanceWithGemini(template: string, instructions: string): Promise<string> {
  const prompt = `You are an expert AI prompt enhancer for affiliate marketing content.

Below is a storyboard/video prompt template that has been filled with user input.

Your task:
- Enhance the prompt to be more descriptive and cinematic
- Keep all the original structure and place names/info intact
- Add rich visual details, lighting descriptions, and camera directions
- Make it feel like a professional film director's prompt
- Return ONLY the enhanced prompt, no explanations

Instructions: ${instructions}

PROMPT TO ENHANCE:
"""
${template}
"""`

  const result = await model.generateContent(prompt)
  return result.response.text()
    .trim()
    .replace(/```(text|plain)?\s*|\s*```/g, "")
    .trim()
}

export async function POST(request: NextRequest) {
  try {
    const { allowed } = rateLimitByIp(request, 20, 60_000)
    if (!allowed) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 })
    }

    const body = await request.json()
    const {
      storyboard_template,
      video_template,
      product_name,
      product_advantages,
      product_type,
      target_audience,
      additional_information,
      cta,
      duration,
      background,
      character,
      scene_count,
      audio_mode,
      gaya_konten,
    } = body as {
      storyboard_template: string
      video_template?: string
      product_name: string
      product_advantages?: string
      product_type?: string
      target_audience?: string
      additional_information?: string
      cta?: string
      duration?: string
      background: string
      character: string
      scene_count: number
      audio_mode: string
      gaya_konten?: string
    }

    if (!product_name) {
      return NextResponse.json({ error: "Nama produk wajib diisi" }, { status: 400 })
    }

    const dur = calculateDuration(scene_count || 7)
    const charDesc = characterToDescription(character || "wanita")

    let storyboardResult = ""

    if (gaya_konten) {
      const filledPrompt = fillCustomTemplate({
        product_name,
        product_type: product_type || "-",
        target_audience: target_audience || "-",
        content_style: gaya_konten,
        product_advantages: product_advantages || "-",
        additional_information: additional_information || "-",
        cta: cta || "Beli sekarang",
        duration: duration || "30 detik",
      })

      const result = await model.generateContent(filledPrompt)
      storyboardResult = result.response.text()
        .trim()
        .replace(/```(text|plain)?\s*|\s*```/g, "")
        .trim()
    } else {
      if (!storyboard_template) {
        return NextResponse.json({ error: "Storyboard template wajib diisi" }, { status: 400 })
      }

      const filledStoryboard = fillPlaceholders(storyboard_template, {
        PRODUCT_NAME: product_name,
        PRODUCT_ADVANTAGES: product_advantages || "-",
        BACKGROUND: `${background || "Studio minimalis"} · ${charDesc}`,
        DURATION: dur,
        NUMBER_OF_SCENES: String(scene_count || 7),
      })

      storyboardResult = await enhanceWithGemini(
        filledStoryboard,
        `Product: ${product_name}. Advantages: ${product_advantages || "-"}. Scene count: ${scene_count || 7}. Create a premium cinematic storyboard.`
      )
    }

    let videoResult1 = ""
    let videoResult2 = ""

    if (video_template || gaya_konten) {
      const videoSection = video_template
        ? `\nVideo template:\n"""\n${fillPlaceholders(video_template, {
            AUDIO_MODE: audio_mode || "NORMAL",
            BACKGROUND: background || "Studio minimalis",
            DURATION: dur,
          })}\n"""`
        : ""

      const videoEnhancePrompt = `You are an expert AI video prompt writer.

Storyboard plan:
"""
${storyboardResult}
"""
${videoSection}
Product: ${product_name}
Advantages: ${product_advantages || "-"}
Character: ${charDesc}

Generate TWO distinct video prompts based on the storyboard above.

PROMPT 1 - Dynamic Review:
Create an energetic, engaging affiliate review video that follows the storyboard scenes. Focus on natural product handling, realistic movements, and enthusiastic presentation.

PROMPT 2 - Cinematic Showcase:
Create a slow, aesthetic, premium product showcase video. Focus on cinematic lighting, smooth camera movements, elegant composition, and desirable product presentation.

OUTPUT FORMAT:
PROMPT 1
<first prompt>

---

PROMPT 2
<second prompt>

Return only the two prompts without explanations.`

      const videoResult = await model.generateContent(videoEnhancePrompt)
      const videoText = videoResult.response.text()
        .trim()
        .replace(/```(text|plain)?\s*|\s*```/g, "")
        .trim()

      const parts = videoText.split("---").map(s => s.trim()).filter(Boolean)
      const clean = (value: string) =>
        value
          .replace(/^PROMPT\s*1\s*:?\s*/i, "")
          .replace(/^PROMPT\s*2\s*:?\s*/i, "")
          .trim()

      videoResult1 = clean(parts[0] || "")
      videoResult2 = clean(parts[1] || "")
    }

    return NextResponse.json({
      storyboard_result: storyboardResult,
      video_result1: videoResult1,
      video_result2: videoResult2,
    })
  } catch (error) {
    console.error("=== GENERATE PROMPT ERROR ===", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}