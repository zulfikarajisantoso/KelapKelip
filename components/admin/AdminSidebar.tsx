"use client"
import Link from "next/link"
import { useParams, usePathname, useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Scissors, LayoutDashboard, Users, Film, Clapperboard, Coins, LogOut, Shield, Sparkles } from "lucide-react"

export default function AdminSidebar() {
  const params = useParams()
  const locale = (params.locale as string) || "id"
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()
  const isID = locale === "id"

  const navItems = [
    { href: `/${locale}/admin`,         icon: LayoutDashboard, label: "Overview" },
    { href: `/${locale}/admin/users`,   icon: Users,           label: isID ? "Pengguna" : "Users" },
    { href: `/${locale}/admin/jobs`,    icon: Film,            label: "Jobs" },
    { href: `/${locale}/admin/clips`,   icon: Clapperboard,    label: "Clips" },
    { href: `/${locale}/admin/credits`, icon: Coins,           label: isID ? "Transaksi" : "Transactions" },
    { href: `/${locale}/admin/prompts`, icon: Sparkles,        label: "Prompts" },
  ]

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push(`/${locale}/login`)
    router.refresh()
  }

  function isActive(href: string) {
    if (href === `/${locale}/admin`) return pathname === href
    return pathname.startsWith(href)
  }

  return (
    <aside className="w-56 flex-shrink-0 flex flex-col h-screen bg-[#0b0b12] border-r border-white/5">
      <div className="p-5 border-b border-white/5">
        <Link href={`/${locale}/admin`} className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center">
            <Scissors className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="font-bold text-white text-sm leading-none">Kelapkelip</div>
            <div className="text-xs text-violet-400 mt-0.5 flex items-center gap-1">
              <Shield className="w-2.5 h-2.5" /> Admin
            </div>
          </div>
        </Link>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {navItems.map(({ href, icon: Icon, label }) => (
          <Link key={href} href={href}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${isActive(href) ? "bg-violet-600/15 text-violet-300 border border-violet-500/20" : "text-white/50 hover:text-white hover:bg-white/5"}`}>
            <Icon className="w-4 h-4 flex-shrink-0" />{label}
          </Link>
        ))}
      </nav>
      <div className="p-3 border-t border-white/5 space-y-1">
        <Link href={`/${locale}/dashboard`} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-white/30 hover:text-white/60 hover:bg-white/5 transition-all">
          <LayoutDashboard className="w-4 h-4" />{isID ? "Ke User App" : "User App"}
        </Link>
        <button onClick={handleLogout} className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm text-white/30 hover:text-red-400 hover:bg-red-500/5 transition-all">
          <LogOut className="w-4 h-4" />{isID ? "Keluar" : "Sign Out"}
        </button>
      </div>
    </aside>
  )
}
