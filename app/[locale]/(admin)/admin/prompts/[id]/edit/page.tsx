"use client"
import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ArrowLeft, Sparkles, Loader2, Check } from "lucide-react"

export default function EditPromptPage() {
  const params = useParams()
  const locale = (params.locale as string) || "id"
  const router = useRouter()
  const id = params.id as string
  const isID = locale === "id"

  const [name, setName] = useState("")
  const [image, setImage] = useState("")
  const [storyboard, setStoryboard] = useState("")
  const [video1, setVideo1] = useState("")
  const [note, setNote] = useState("")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/prompts")
        const data = await res.json()
        if (res.ok) {
          const prompts: { id: number; name: string | null; image: string | null; storyboard: string | null; video1: string | null; note: string | null }[] = data.prompts ?? []
          const found = prompts.find((p) => String(p.id) === id)
          if (found) {
            setName(found.name ?? "")
            setImage(found.image ?? "")
            setStoryboard(found.storyboard ?? "")
            setVideo1(found.video1 ?? "")
            setNote(found.note ?? "")
          } else {
            setNotFound(true)
          }
        }
      } catch {} finally { setLoading(false) }
    }
    load()
  }, [id])

  async function handleSave() {
    setSaving(true); setError(""); setSuccess("")
    try {
      const res = await fetch(`/api/admin/prompts/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim() || null,
          image: image.trim() || null,
          storyboard: storyboard.trim() || null,
          video1: video1.trim() || null,
          note: note.trim() || null,
        }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error ?? "Failed"); return }
      setSuccess(isID ? "Prompt berhasil diupdate" : "Prompt updated successfully")
      setTimeout(() => router.push(`/${locale}/admin/prompts`), 1000)
    } finally { setSaving(false) }
  }

  if (loading) return <div className="flex items-center justify-center py-24"><Loader2 className="w-6 h-6 animate-spin text-violet-400" /></div>
  if (notFound) return <div className="py-16 text-center text-sm text-white/25">{isID ? "Prompt tidak ditemukan" : "Prompt not found"}</div>

  return (
    <div className="max-w-2xl space-y-6">
      <Link href={`/${locale}/admin/prompts`} className="inline-flex items-center gap-1.5 text-sm text-white/40 hover:text-white/70 transition-colors">
        <ArrowLeft className="w-4 h-4" />{isID ? "Kembali" : "Back"}
      </Link>

      <div>
        <div className="flex items-center gap-2 mb-1"><Sparkles className="w-5 h-5 text-violet-400" /><h1 className="text-2xl font-bold text-white">{isID ? "Edit Prompt" : "Edit Prompt"}</h1></div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 space-y-4">
        <div>
          <label className="text-xs text-white/30 mb-1.5 block">{isID ? "Nama Prompt" : "Prompt Name"}</label>
          <Input type="text" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label className="text-xs text-white/30 mb-1.5 block">Image</label>
          <Input type="text" value={image} onChange={(e) => setImage(e.target.value)} />
        </div>
        <div>
          <label className="text-xs text-white/30 mb-1.5 block">Storyboard</label>
          <textarea value={storyboard} onChange={(e) => setStoryboard(e.target.value)}
            className="w-full h-32 rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/30 transition-all focus:outline-none focus:ring-2 focus:ring-violet-500/50 resize-none" />
        </div>
        <div>
          <label className="text-xs text-white/30 mb-1.5 block">Video 1</label>
          <textarea value={video1} onChange={(e) => setVideo1(e.target.value)}
            className="w-full h-24 rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/30 transition-all focus:outline-none focus:ring-2 focus:ring-violet-500/50 resize-none" />
        </div>
        <div>
          <label className="text-xs text-white/30 mb-1.5 block">{isID ? "Catatan" : "Note"}</label>
          <Input type="text" value={note} onChange={(e) => setNote(e.target.value)} />
        </div>

        {error && <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400">{error}</div>}
        {success && <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-sm text-emerald-400"><Check className="w-4 h-4" />{success}</div>}

        <Button onClick={handleSave} disabled={saving} className="w-full h-11">
          {saving ? <><Loader2 className="w-4 h-4 animate-spin" />{isID ? "Menyimpan..." : "Saving..."}</> : isID ? "Update Prompt" : "Update Prompt"}
        </Button>
      </div>
    </div>
  )
}
