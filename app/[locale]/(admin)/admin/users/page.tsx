import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Users, ChevronRight, Coins, Film, Shield } from "lucide-react"

const ACCESS_LABEL: Record<number, { label: string; color: string }> = {
  0: { label: "None", color: "text-red-300 bg-red-500/10 border-red-500/20" },
  1: { label: "Basic", color: "text-white/50 bg-white/5 border-white/10" },
  2: { label: "Prompts", color: "text-violet-300 bg-violet-500/10 border-violet-500/20" },
  3: { label: "Full", color: "text-emerald-300 bg-emerald-500/10 border-emerald-500/20" },
}

export default async function AdminUsersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const isID = locale === "id"
  const supabase = await createClient()
  const { data: users } = await supabase.from("profiles").select("id, email, credit_balance, access, created_at, jobs(count)").order("created_at", { ascending: false })

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-1"><Users className="w-5 h-5 text-violet-400" /><h1 className="text-2xl font-bold text-white">{isID ? "Pengguna" : "Users"}</h1></div>
        <p className="text-sm text-white/40">{isID ? `${users?.length ?? 0} pengguna terdaftar` : `${users?.length ?? 0} registered users`}</p>
      </div>
      <div className="rounded-2xl border border-white/8 bg-white/[0.02] overflow-hidden">
        <table className="w-full">
          <thead><tr className="border-b border-white/5">{["Email", isID ? "Kredit" : "Credits", "Access", "Jobs", isID ? "Bergabung" : "Joined", ""].map((h, i) => <th key={i} className="text-left px-5 py-3.5 text-xs font-semibold text-white/30 uppercase tracking-wider">{h}</th>)}</tr></thead>
          <tbody>
            {users?.map((user, i) => {
              const jobCount = (user.jobs as unknown as { count: number }[])?.[0]?.count ?? 0
              const access = (user.access as number) ?? 0
              const accessInfo = ACCESS_LABEL[access] ?? ACCESS_LABEL[0]
              return (
                <tr key={user.id} className={`border-b border-white/5 hover:bg-white/[0.02] ${i === (users.length - 1) ? "border-b-0" : ""}`}>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-violet-600/20 border border-violet-500/20 flex items-center justify-center flex-shrink-0"><span className="text-xs font-bold text-violet-300">{(user.email ?? "?")[0].toUpperCase()}</span></div>
                      <span className="text-sm text-white">{user.email ?? "-"}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4"><div className="flex items-center gap-1.5"><Coins className="w-3.5 h-3.5 text-violet-400" /><span className="text-sm font-semibold text-white">{user.credit_balance}</span></div></td>
                  <td className="px-5 py-4"><span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border font-medium ${accessInfo.color}`}><Shield className="w-3 h-3" />{accessInfo.label}</span></td>
                  <td className="px-5 py-4"><div className="flex items-center gap-1.5"><Film className="w-3.5 h-3.5 text-white/30" /><span className="text-sm text-white/60">{jobCount}</span></div></td>
                  <td className="px-5 py-4"><span className="text-sm text-white/40">{new Date(user.created_at).toLocaleDateString(isID ? "id-ID" : "en-US", { day: "numeric", month: "short", year: "numeric" })}</span></td>
                  <td className="px-5 py-4"><Link href={`/${locale}/admin/users/${user.id}`} className="flex items-center gap-1 text-xs text-violet-400 hover:text-violet-300 transition-colors">{isID ? "Detail" : "View"}<ChevronRight className="w-3.5 h-3.5" /></Link></td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {(!users || users.length === 0) && <div className="py-16 text-center text-sm text-white/25">{isID ? "Belum ada pengguna" : "No users yet"}</div>}
      </div>
    </div>
  )
}
