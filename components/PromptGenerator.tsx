"use client"
import { useState, useEffect, useCallback } from "react"
import { useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Sparkles, Loader2, Copy, Check, Wand2, Film, ImageIcon, FileText } from "lucide-react"

interface PromptRow {
  id: number
  name: string | null
  image: string | null
  storyboard: string | null
  video1: string | null
  note: string | null
}

interface PromptGeneratorProps {
  initialPrompts?: PromptRow[]
}

export default function PromptGenerator({ initialPrompts }: PromptGeneratorProps) {
  const params = useParams()
  const locale = (params.locale as string) || "id"
  const isID = locale === "id"

  const [allPrompts, setAllPrompts] = useState<PromptRow[]>(initialPrompts ?? [])
  const [loadingPrompts, setLoadingPrompts] = useState(!initialPrompts)
  const [loadError, setLoadError] = useState("")
  const [selectedPrompt, setSelectedPrompt] = useState<PromptRow | null>(null)
  const [isCustomMode, setIsCustomMode] = useState(false)

  const [productName, setProductName] = useState("")
  const [productAdvantages, setProductAdvantages] = useState("")
  const [gayaKonten, setGayaKonten] = useState("storytelling")
  const [productType, setProductType] = useState("")
  const [targetAudience, setTargetAudience] = useState("")
  const [additionalInfo, setAdditionalInfo] = useState("")
  const [cta, setCta] = useState("")
  const [durasi, setDurasi] = useState("30")
  const [background, setBackground] = useState("")
  const [character, setCharacter] = useState("wanita")
  const [sceneCount, setSceneCount] = useState(6)
  const [audioMode, setAudioMode] = useState("NORMAL")

  const gayaKontenOptions = [
    { value: "storytelling", labelId: "Storytelling", labelEn: "Storytelling" },
    { value: "santai", labelId: "Santai", labelEn: "Casual" },
    { value: "edukasi", labelId: "Edukasi", labelEn: "Educational" },
    { value: "softselling", labelId: "Soft Selling", labelEn: "Soft Selling" },
    { value: "hiburan", labelId: "Hiburan", labelEn: "Entertainment" },
  ]

  const [generating, setGenerating] = useState(false)
  const [analysed, setAnalysed] = useState(false)
  const [error, setError] = useState("")

  const [storyboardResult, setStoryboardResult] = useState("")
  const [videoResult1, setVideoResult1] = useState("")
  const [videoResult2, setVideoResult2] = useState("")
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null)

  useEffect(() => {
    if (initialPrompts) return
    async function load() {
      try {
        const res = await fetch("/api/prompts")
        const data = await res.json()
        if (res.ok) {
          setAllPrompts(data.prompts ?? [])
        } else {
          setLoadError(data.error ?? "Gagal memuat prompt")
        }
      } catch {
        setLoadError("Gagal terhubung ke server")
      } finally {
        setLoadingPrompts(false)
      }
    }
    load()
  }, [initialPrompts])

  function selectPrompt(p: PromptRow) {
    setSelectedPrompt(p)
    setIsCustomMode(false)
    resetForm()
  }

  function selectCustom() {
    setSelectedPrompt(null)
    setIsCustomMode(true)
    resetForm()
  }

  function resetForm() {
    setStoryboardResult("")
    setVideoResult1("")
    setVideoResult2("")
    setError("")
    setProductName("")
    setProductAdvantages("")
    setGayaKonten("storytelling")
    setProductType("")
    setTargetAudience("")
    setAdditionalInfo("")
    setCta("")
    setDurasi("30")
    setBackground("")
    setCharacter("wanita")
    setSceneCount(6)
    setAudioMode("NORMAL")
    setAnalysed(false)
  }

  async function handleGenerate() {
    if (isCustomMode && !gayaKonten) { setError(isID ? "Pilih gaya konten terlebih dahulu" : "Select a content style first"); return }
    if (!productName.trim()) { setError(isID ? "Nama produk wajib diisi" : "Product name is required"); return }
    if (!isCustomMode) {
      const template = selectedPrompt?.storyboard || selectedPrompt?.image
      if (!template?.trim()) { setError(isID ? "Template prompt wajib diisi" : "Prompt template is required"); return }
    }
    setError("")
    setAnalysed(true)
    setGenerating(true)
    setStoryboardResult("")
    setVideoResult1("")
    setVideoResult2("")

    try {
      const body: Record<string, unknown> = {
        product_name: productName.trim(),
        product_advantages: productAdvantages.trim() || undefined,
        background: background.trim() || undefined,
      }

      if (isCustomMode) {
        body.gaya_konten = gayaKonten
        body.product_type = productType.trim() || undefined
        body.target_audience = targetAudience.trim() || undefined
        body.additional_information = additionalInfo.trim() || undefined
        body.cta = cta.trim() || undefined
        body.duration = `${durasi} detik`
        body.storyboard_template = ""
      } else {
        body.storyboard_template = selectedPrompt?.storyboard || selectedPrompt?.image
        body.video_template = selectedPrompt?.video1
        body.character = character
        body.scene_count = sceneCount
        body.audio_mode = audioMode
      }

      const res = await fetch("/api/generate-prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error ?? "Error"); setGenerating(false); return }
      setStoryboardResult(data.storyboard_result ?? "")
      setVideoResult1(data.video_result1 ?? "")
      setVideoResult2(data.video_result2 ?? "")
    } catch {
      setError(isID ? "Gagal terhubung ke server" : "Failed to connect")
    } finally {
      setGenerating(false)
    }
  }

  const handleCopy = useCallback(async (text: string, idx: number) => {
    if (!text) return
    await navigator.clipboard.writeText(text)
    setCopiedIdx(idx)
    setTimeout(() => setCopiedIdx(null), 2000)
  }, [])

  if (loadingPrompts) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-6 h-6 animate-spin text-violet-400" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Sparkles className="w-5 h-5 text-violet-400" />
          <h1 className="text-2xl font-bold text-white">{isID ? "Generate Storyboard & Video" : "Generate Storyboard & Video"}</h1>
        </div>
        <p className="text-sm text-white/40">
          {isID
            ? "Pilih template, isi detail produk, lalu generate storyboard dan video prompt."
            : "Select a template, fill in product details, then generate storyboard and video prompts."}
        </p>
      </div>

      <div className="space-y-3">
        {allPrompts.length > 0 && allPrompts.map((p) => {
          const isSelected = selectedPrompt?.id === p.id
          return (
            <div key={p.id} className={`rounded-2xl border overflow-hidden transition-all ${isSelected ? "border-violet-500/30 bg-violet-600/5" : "border-white/10 bg-white/[0.03]"}`}>
              <button onClick={() => selectPrompt(p)}
                className="w-full flex items-center gap-3 px-5 py-4 text-left hover:bg-white/[0.02] transition-colors">
                <div className={`w-9 h-9 rounded-lg border flex items-center justify-center flex-shrink-0 ${isSelected ? "bg-violet-600/30 border-violet-500/30" : "bg-white/5 border-white/10"}`}>
                  <Sparkles className={`w-4 h-4 ${isSelected ? "text-violet-300" : "text-white/40"}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-sm font-semibold text-white block truncate">{p.name ?? "Untitled"}</span>
                    <span className="text-xs text-white/40 truncate block">{p.storyboard || p.image}</span>
                </div>
              </button>
            </div>
          )
        })}

        <div className={`rounded-2xl border overflow-hidden transition-all ${isCustomMode ? "border-violet-500/30 bg-violet-600/5" : "border-white/10 bg-white/[0.03] border-dashed"}`}>
          <button onClick={selectCustom}
            className="w-full flex items-center gap-3 px-5 py-4 text-left hover:bg-white/[0.02] transition-colors">
            <div className={`w-9 h-9 rounded-lg border flex items-center justify-center flex-shrink-0 ${isCustomMode ? "bg-violet-600/30 border-violet-500/30" : "bg-white/5 border-white/10"}`}>
              <FileText className={`w-4 h-4 ${isCustomMode ? "text-violet-300" : "text-white/40"}`} />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-sm font-semibold text-white block">{isID ? "Custom" : "Custom"}</span>
              <span className="text-xs text-white/40 truncate block">{isID ? "Buat script dengan gaya konten sendiri" : "Create script with your own content style"}</span>
            </div>
          </button>
        </div>
      </div>

      {isCustomMode && (
        <div className="rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-600/10 to-indigo-600/5 p-6 space-y-5">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-violet-400" />
            <h2 className="text-sm font-semibold text-white/70 uppercase tracking-wider">
              {isID ? "Custom Template" : "Custom Template"}
            </h2>
          </div>

          <div>
            <label className="text-xs text-white/30 mb-1.5 block">{isID ? "Gaya Konten *" : "Content Style *"}</label>
            <select value={gayaKonten} onChange={(e) => setGayaKonten(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white transition-all focus:outline-none focus:ring-2 focus:ring-violet-500/50 appearance-none cursor-pointer">
              {gayaKontenOptions.map((opt) => (
                <option key={opt.value} value={opt.value} className="bg-[#0a0a0f] text-white">
                  {isID ? opt.labelId : opt.labelEn}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-white/30 mb-1.5 block">{isID ? "Nama Produk *" : "Product Name *"}</label>
            <Input type="text" placeholder={isID ? "Contoh: Kemeja Flanel Premium" : "E.g. Premium Flannel Shirt"} value={productName} onChange={(e) => setProductName(e.target.value)} />
          </div>

          <div>
            <label className="text-xs text-white/30 mb-1.5 block">{isID ? "Jenis Produk" : "Product Type"}</label>
            <Input type="text" placeholder={isID ? "Contoh: Fashion Pria, Skincare, Makanan Ringan" : "E.g. Men's Fashion, Skincare, Snacks"} value={productType} onChange={(e) => setProductType(e.target.value)} />
          </div>

          <div>
            <label className="text-xs text-white/30 mb-1.5 block">{isID ? "Target Audiens" : "Target Audience"}</label>
            <Input type="text" placeholder={isID ? "Contoh: Wanita 25-40 tahun, pekerja kantoran" : "E.g. Women 25-40, office workers"} value={targetAudience} onChange={(e) => setTargetAudience(e.target.value)} />
          </div>

          <div>
            <label className="text-xs text-white/30 mb-1.5 block">{isID ? "Keunggulan Produk" : "Product Advantages"}</label>
            <Input type="text" placeholder={isID ? "Contoh: bahan katun lembut, anti kusut, nyaman dipakai" : "E.g. soft cotton, wrinkle-free, comfortable"} value={productAdvantages} onChange={(e) => setProductAdvantages(e.target.value)} />
          </div>

          <div>
            <label className="text-xs text-white/30 mb-1.5 block">{isID ? "Informasi Tambahan" : "Additional Information"}</label>
            <textarea value={additionalInfo} onChange={(e) => setAdditionalInfo(e.target.value)}
              placeholder={isID
                ? "Contoh: setting di taman, suasana santai, model menggunakan outfit kasual"
                : "E.g. garden setting, casual atmosphere, model wearing casual outfit"}
              className="w-full h-24 rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/20 transition-all focus:outline-none focus:ring-2 focus:ring-violet-500/50 resize-none" />
          </div>

          <div>
            <label className="text-xs text-white/30 mb-1.5 block">{isID ? "CTA (Call to Action)" : "CTA (Call to Action)"}</label>
            <Input type="text" placeholder={isID ? "Contoh: Klik link di bio, Order sekarang" : "E.g. Click link in bio, Order now"} value={cta} onChange={(e) => setCta(e.target.value)} />
          </div>

          <div>
            <label className="text-xs text-white/30 mb-1.5 block">{isID ? "Durasi Video" : "Video Duration"}</label>
            <Input type="text" placeholder={isID ? "Contoh: 30 detik, 1 menit, 2 menit" : "E.g. 30 seconds, 1 minute, 2 minutes"} value={durasi} onChange={(e) => setDurasi(e.target.value)} />
          </div>

          <Button onClick={handleGenerate} disabled={generating} className="w-full gap-2 shadow-lg shadow-violet-500/20 h-11">
            {generating ? <><Loader2 className="w-4 h-4 animate-spin" />{isID ? "Memproses..." : "Processing..."}</>
              : <><Sparkles className="w-4 h-4" />{isID ? "Generate Script" : "Generate Script"}</>}
          </Button>

          {error && <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400">{error}</div>}
        </div>
      )}

      {selectedPrompt && !isCustomMode && (
        <><div className="rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-600/10 to-indigo-600/5 p-6 space-y-5">
          <div className="flex items-center gap-2">
            <Wand2 className="w-4 h-4 text-violet-400" />
            <h2 className="text-sm font-semibold text-white/70 uppercase tracking-wider">
              {isID ? "Detail Produk" : "Product Details"}
            </h2>
          </div>

          <div>
            <label className="text-xs text-white/30 mb-1.5 block">{isID ? "Nama Produk *" : "Product Name *"}</label>
            <Input type="text" placeholder={isID ? "Contoh: Kemeja Flanel Premium" : "E.g. Premium Flannel Shirt"} value={productName} onChange={(e) => setProductName(e.target.value)} />
          </div>

          <div>
            <label className="text-xs text-white/30 mb-1.5 block">{isID ? "Keunggulan Produk" : "Product Advantages"}</label>
            <Input type="text" placeholder={isID ? "Contoh: bahan katun lembut, anti kusut, nyaman dipakai" : "E.g. soft cotton, wrinkle-free, comfortable"} value={productAdvantages} onChange={(e) => setProductAdvantages(e.target.value)} />
          </div>

          <div>
            <label className="text-xs text-white/30 mb-1.5 block">{isID ? "Background / Setting" : "Background / Setting"}</label>
            <Input type="text" placeholder={isID ? "Contoh: di taman, ruang tamu minimalis, studio putih" : "E.g. garden, minimalist living room, white studio"} value={background} onChange={(e) => setBackground(e.target.value)} />
          </div>

          <div>
            <label className="text-xs text-white/30 mb-1.5 block">{isID ? "Karakter" : "Character"}</label>
            <div className="flex gap-2">
              {[
                { value: "wanita", label: isID ? "Wanita" : "Female" },
                { value: "cowok", label: isID ? "Cowok" : "Male" },
                { value: "none", label: isID ? "Tanpa Orang" : "No Person" },
              ].map((opt) => (
                <button key={opt.value} onClick={() => setCharacter(opt.value)}
                  className={`flex-1 px-4 py-2.5 rounded-xl text-sm font-medium transition-all border ${character === opt.value ? "border-violet-500/40 bg-violet-600/20 text-violet-300" : "border-white/10 bg-white/[0.03] text-white/40 hover:text-white/70"}`}>
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-white/30 mb-1.5 block">{isID ? "Jumlah Scene" : "Scene Count"}</label>
              <div className="flex gap-2">
                  {[6, 8, 10].map((n) => (
                  <button key={n} onClick={() => setSceneCount(n)}
                    className={`flex-1 px-3 py-2 rounded-xl text-sm font-medium transition-all border ${sceneCount === n ? "border-violet-500/40 bg-violet-600/20 text-violet-300" : "border-white/10 bg-white/[0.03] text-white/40 hover:text-white/70"}`}>
                    {n}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs text-white/30 mb-1.5 block">{isID ? "Mode Audio" : "Audio Mode"}</label>
              <div className="flex gap-2">
                {["NORMAL", "ASMR"].map((mode) => (
                  <button key={mode} onClick={() => setAudioMode(mode)}
                    className={`flex-1 px-3 py-2 rounded-xl text-sm font-medium transition-all border ${audioMode === mode ? "border-violet-500/40 bg-violet-600/20 text-violet-300" : "border-white/10 bg-white/[0.03] text-white/40 hover:text-white/70"}`}>
                    {mode}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <Button onClick={handleGenerate} disabled={generating} className="w-full gap-2 shadow-lg shadow-violet-500/20 h-11">
            {generating ? <><Loader2 className="w-4 h-4 animate-spin" />{isID ? "Memproses..." : "Processing..."}</>
              : <><Sparkles className="w-4 h-4" />{isID ? "Generate Prompt" : "Generate Prompts"}</>}
          </Button>

          {error && <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400">{error}</div>}
        </div>

        <div className="rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-600/5 to-indigo-600/3 p-6 space-y-4">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-violet-400" />
            <h2 className="text-sm font-semibold text-white/70 uppercase tracking-wider">
              {isID ? "Data Template" : "Template Data"}
            </h2>
          </div>
          {[
            { key: "image", label: "Image", value: selectedPrompt.image, copyIdx: -20 },
            { key: "storyboard", label: "Storyboard", value: selectedPrompt.storyboard, copyIdx: -21 },
            { key: "video1", label: "Video 1", value: selectedPrompt.video1, copyIdx: -22 },
            { key: "note", label: "Note", value: selectedPrompt.note, copyIdx: -23 },
          ].filter(({ value }) => value).map(({ label, value, copyIdx }) => (
            <div key={copyIdx}>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs text-white/30">{label}</label>
                <button onClick={() => handleCopy(value ?? "", copyIdx)}
                  className="flex items-center gap-1 text-xs text-violet-400 hover:text-violet-300 transition-colors">
                  {copiedIdx === copyIdx ? <><Check className="w-3 h-3" />{isID ? "Tersalin" : "Copied"}</> : <><Copy className="w-3 h-3" />{isID ? "Salin" : "Copy"}</>}
                </button>
              </div>
              <div className="rounded-lg bg-[#0a0a0f] border border-white/10 p-4 max-h-40 overflow-y-auto">
                <pre className="text-xs text-white/80 whitespace-pre-wrap font-sans leading-relaxed">{value}</pre>
              </div>
            </div>
          ))}
        </div>
      </>)}

      {analysed && (
        <div className="space-y-5">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-violet-400" />
            <h2 className="text-base font-semibold text-white">{isID ? "Hasil Generate" : "Generated Results"}</h2>
          </div>

          {storyboardResult && (
            <div className="rounded-2xl border border-violet-500/30 bg-violet-600/8 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-violet-300 uppercase tracking-wider flex items-center gap-1">
                  <ImageIcon className="w-3 h-3" />{isID ? "Script Video (AI)" : "Video Script (AI)"}
                </span>
                <Button variant="outline" size="sm" onClick={() => handleCopy(storyboardResult, -1)} className="gap-1.5 h-7 text-xs px-3">
                  {copiedIdx === -1 ? <><Check className="w-3 h-3" />{isID ? "Tersalin" : "Copied"}</> : <><Copy className="w-3 h-3" />{isID ? "Salin" : "Copy"}</>}
                </Button>
              </div>
              <div className="rounded-lg bg-[#0a0a0f] border border-violet-500/10 p-4">
                <pre className="text-sm text-white/80 whitespace-pre-wrap font-sans leading-relaxed">{storyboardResult}</pre>
              </div>
            </div>
          )}

          {videoResult1 && (
            <div className="rounded-2xl border border-amber-500/30 bg-amber-600/8 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-amber-300 uppercase tracking-wider flex items-center gap-1">
                  <Film className="w-3 h-3" />{isID ? "Video 1 - Review Dinamis" : "Video 1 - Dynamic Review"}
                </span>
                <Button variant="outline" size="sm" onClick={() => handleCopy(videoResult1, -2)} className="gap-1.5 h-7 text-xs px-3">
                  {copiedIdx === -2 ? <><Check className="w-3 h-3" />{isID ? "Tersalin" : "Copied"}</> : <><Copy className="w-3 h-3" />{isID ? "Salin" : "Copy"}</>}
                </Button>
              </div>
              <div className="rounded-lg bg-[#0a0a0f] border border-amber-500/10 p-4">
                <pre className="text-sm text-white/80 whitespace-pre-wrap font-sans leading-relaxed">{videoResult1}</pre>
              </div>
            </div>
          )}

          {videoResult2 && (
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-600/8 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-emerald-300 uppercase tracking-wider flex items-center gap-1">
                  <Film className="w-3 h-3" />{isID ? "Video 2 - Cinematic Showcase" : "Video 2 - Cinematic Showcase"}
                </span>
                <Button variant="outline" size="sm" onClick={() => handleCopy(videoResult2, -3)} className="gap-1.5 h-7 text-xs px-3">
                  {copiedIdx === -3 ? <><Check className="w-3 h-3" />{isID ? "Tersalin" : "Copied"}</> : <><Copy className="w-3 h-3" />{isID ? "Salin" : "Copy"}</>}
                </Button>
              </div>
              <div className="rounded-lg bg-[#0a0a0f] border border-emerald-500/10 p-4">
                <pre className="text-sm text-white/80 whitespace-pre-wrap font-sans leading-relaxed">{videoResult2}</pre>
              </div>
            </div>
          )}

          {!storyboardResult && !videoResult1 && !videoResult2 && (
            <div className="flex flex-col items-center gap-3 py-8">
              {generating ? (
                <>
                  <Loader2 className="w-8 h-8 animate-spin text-violet-400" />
                  <span className="text-sm text-white/40">
                    {isID ? "Memproses..." : "Processing..."}
                  </span>
                </>
              ) : (
                <span className="text-sm text-white/40">
                  {isID ? "Hasil akan muncul di sini" : "Results will appear here"}
                </span>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}