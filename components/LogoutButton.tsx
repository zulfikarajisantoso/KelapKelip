"use client"
import { useParams, useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { LogOut } from "lucide-react"

export default function LogoutButton() {
  const params = useParams()
  const locale = (params.locale as string) || "id"
  const router = useRouter()
  const supabase = createClient()

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push(`/${locale}/login`)
    router.refresh()
  }

  return (
    <button
      onClick={handleLogout}
      className="inline-flex items-center gap-2 px-4 py-2 text-sm text-red-400 border border-red-500/20 rounded-lg hover:bg-red-500/10 transition-colors"
    >
      <LogOut className="w-4 h-4" />
      {locale === "id" ? "Keluar" : "Sign Out"}
    </button>
  )
}
