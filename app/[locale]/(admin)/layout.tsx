import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import AdminSidebar from "@/components/admin/AdminSidebar"

export default async function AdminLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect(`/${locale}/login`)
  const isAdmin = user.user_metadata?.role === "admin" || user.app_metadata?.role === "admin"
  if (!isAdmin) redirect(`/${locale}/dashboard`)
  return (
    <div className="flex h-screen bg-[#0a0a0f] overflow-hidden">
      <AdminSidebar />
      <main className="flex-1 overflow-y-auto"><div className="max-w-7xl mx-auto px-6 py-8">{children}</div></main>
    </div>
  )
}
