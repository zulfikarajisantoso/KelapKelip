import { createAdminClient } from "@/lib/supabase/admin"
import PromptGenerator from "@/components/PromptGenerator"

export default async function PublicPromptsPage() {
  const admin = createAdminClient()
  const { data: prompts } = await admin
    .from("prompts")
    .select("id, name, image, storyboard, video1, note")
    .order("created_at", { ascending: false })

  return (
    <div className="min-h-screen bg-[#0a0a0f] pt-24 pb-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <PromptGenerator initialPrompts={prompts ?? []} />
      </div>
    </div>
  )
}
