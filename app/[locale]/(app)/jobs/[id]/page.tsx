import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import JobDetailClient from "./JobDetailClient"

export default async function JobDetailPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data: job } = await supabase.from("jobs").select("*, clips(*)").eq("id", id).eq("user_id", user!.id).single()
  if (!job) notFound()
  return <JobDetailClient job={job} locale={locale} />
}
