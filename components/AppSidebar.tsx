"use client"
import Link from "next/link"
import { useParams, usePathname, useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Scissors, Sparkles, User, LogOut } from "lucide-react"

interface AppSidebarProps {
  email?: string
}

export default function AppSidebar({ email }: AppSidebarProps) {
  const params = useParams()
  const locale = (params.locale as string) || "id"
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()
  const isID = locale === "id"

  const navItems = [
    { href: `/${locale}/prompts`, icon: Sparkles, label: isID ? "Generate Prompt" : "Generate Prompts" },
  ]

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push(`/${locale}/login`)
    router.refresh()
  }

  function isActive(href: string) { return pathname.startsWith(href) }

  return (
    <aside className="w-60 flex-shrink-0 flex flex-col h-screen bg-[#0d0d14] border-r border-white/5">
      <div className="p-5 border-b border-white/5">
        <Link href={`/${locale}/prompts`} className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center group-hover:bg-violet-500 transition-colors">
            <Scissors className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-white">Kelapkelip</span>
        </Link>
      </div>
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map(({ href, icon: Icon, label }) => (
          <Link key={href} href={href} className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${isActive(href) ? "bg-violet-600/15 text-violet-300 border border-violet-500/20" : "text-white/50 hover:text-white hover:bg-white/5"}`}>
            <Icon className="w-4 h-4 flex-shrink-0" />
            {label}
            {isActive(href) && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-violet-400" />}
          </Link>
        ))}
      </nav>
      <div className="p-3 border-t border-white/5 space-y-1">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-white/[0.03]">
          <div className="w-8 h-8 rounded-full bg-violet-600/30 border border-violet-500/30 flex items-center justify-center flex-shrink-0">
            <User className="w-4 h-4 text-violet-300" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-white truncate">{email || "User"}</p>
            <p className="text-xs text-white/30">Member</p>
          </div>
        </div>
        <button onClick={handleLogout} className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm text-white/40 hover:text-red-400 hover:bg-red-500/5 transition-all">
          <LogOut className="w-4 h-4" />
          {isID ? "Keluar" : "Sign Out"}
        </button>
      </div>
    </aside>
  )
}
