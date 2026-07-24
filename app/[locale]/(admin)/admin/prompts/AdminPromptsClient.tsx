"use client"
import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Sparkles, ChevronRight, Trash2, Loader2 } from "lucide-react"

interface PromptRow {
  id: number
  name: string | null
  image: string | null
  storyboard: string | null
  video1: string | null
  note: string | null
  created_at: string
}

export default function AdminPromptsClient({ prompts: initial, locale }: { prompts: PromptRow[]; locale: string }) {
  const isID = locale === "id"
  const router = useRouter()
  const [prompts, setPrompts] = useState(initial)
  const [deleting, setDeleting] = useState<number | null>(null)

  async function handleDelete(id: number) {
    if (!confirm(isID ? "Hapus prompt ini?" : "Delete this prompt?")) return
    setDeleting(id)
    try {
      const res = await fetch(`/api/admin/prompts/${id}`, { method: "DELETE" })
      if (res.ok) {
        setPrompts((prev) => prev.filter((p) => p.id !== id))
        router.refresh()
      }
    } finally {
      setDeleting(null)
    }
  }

  if (prompts.length === 0) {
    return <div className="py-16 text-center text-sm text-white/25">{isID ? "Belum ada prompt" : "No prompts yet"}</div>
  }

  return (
    <div className="space-y-2">
      {prompts.map((p) => (
        <div key={p.id} className="flex items-center gap-4 px-5 py-3.5 rounded-2xl border border-white/8 bg-white/[0.02] hover:bg-white/[0.03] transition-colors">
          <Sparkles className="w-4 h-4 text-violet-400 flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white truncate">{p.name ?? "Untitled"}</p>
            <p className="text-xs text-white/40 truncate">{p.storyboard || p.image || "-"}</p>
          </div>
          <div className="flex items-center gap-3 text-xs text-white/30 flex-shrink-0">
            <span>{p.video1 ? "V: 1/1" : ""}</span>
            <span>{new Date(p.created_at).toLocaleDateString(isID ? "id-ID" : "en-US", { day: "numeric", month: "short" })}</span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => handleDelete(p.id)} disabled={deleting === p.id}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-white/20 hover:text-red-400 hover:bg-red-500/10 transition-all disabled:opacity-30">
              {deleting === p.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
            </button>
            <Link href={`/${locale}/admin/prompts/${p.id}/edit`}
              className="flex items-center gap-1 text-xs text-violet-400 hover:text-violet-300 transition-colors">
              {isID ? "Edit" : "Edit"}<ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      ))}
    </div>
  )
}
