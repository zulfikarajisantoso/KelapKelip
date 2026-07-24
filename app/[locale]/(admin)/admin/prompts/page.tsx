import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Sparkles, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import AdminPromptsClient from "./AdminPromptsClient"

export default async function AdminPromptsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const isID = locale === "id"
  const supabase = await createClient()
  const { data: prompts } = await supabase.from("prompts").select("id, name, image, storyboard, video1, note, created_at").order("created_at", { ascending: false })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1"><Sparkles className="w-5 h-5 text-violet-400" /><h1 className="text-2xl font-bold text-white">{isID ? "Prompt" : "Prompts"}</h1></div>
          <p className="text-sm text-white/40">{isID ? `${prompts?.length ?? 0} prompt tersedia` : `${prompts?.length ?? 0} prompts available`}</p>
        </div>
        <Link href={`/${locale}/admin/prompts/new`}>
          <Button size="sm" className="gap-1.5"><Plus className="w-4 h-4" />{isID ? "Tambah Prompt" : "Add Prompt"}</Button>
        </Link>
      </div>

      <AdminPromptsClient prompts={prompts ?? []} locale={locale} />
    </div>
  )
}
