import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import AdminUserDetailClient from "./AdminUserDetailClient"

export default async function AdminUserDetailPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params
  const supabase = await createClient()
  const [{ data: profile }, { data: jobs }, { data: transactions }] = await Promise.all([
    supabase.from("profiles").select("id, email, credit_balance, access, created_at").eq("id", id).single(),
    supabase.from("jobs").select("id, video_title, status, mode, ratio, credit_cost, created_at").eq("user_id", id).order("created_at", { ascending: false }).limit(20),
    supabase.from("credit_transactions").select("id, amount, type, created_at").eq("user_id", id).order("created_at", { ascending: false }).limit(20),
  ])
  if (!profile) notFound()
  return <AdminUserDetailClient profile={profile} jobs={jobs ?? []} transactions={transactions ?? []} locale={locale} />
}
