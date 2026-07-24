import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const isAdmin = user.user_metadata?.role === "admin" || user.app_metadata?.role === "admin"
    if (!isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 })

    const body = await request.json()
    const { name, image, storyboard, video1, note } = body as {
      name?: string
      image?: string
      storyboard?: string
      video1?: string
      note?: string
    }

    const admin = createAdminClient()
    const { data, error } = await admin
      .from("prompts")
      .insert({ name: name || null, image: image || null, storyboard: storyboard || null, video1: video1 || null, note: note || null })
      .select()
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    return NextResponse.json({ prompt: data })
  } catch (error) {
    console.error("=== CREATE PROMPT ERROR ===", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
