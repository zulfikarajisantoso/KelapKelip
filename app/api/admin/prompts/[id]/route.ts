import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const isAdmin = user.user_metadata?.role === "admin" || user.app_metadata?.role === "admin"
    if (!isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 })

    const { id } = await params
    const body = await request.json()
    const { name, image, storyboard, video1, note } = body as {
      name?: string
      image?: string
      storyboard?: string
      video1?: string
      note?: string
    }

    const updates: Record<string, string | null> = {}
    if (name !== undefined) updates.name = name
    if (image !== undefined) updates.image = image
    if (storyboard !== undefined) updates.storyboard = storyboard
    if (video1 !== undefined) updates.video1 = video1
    if (note !== undefined) updates.note = note

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: "Tidak ada data yang diupdate" }, { status: 400 })
    }

    const admin = createAdminClient()
    const { data, error } = await admin.from("prompts").update(updates).eq("id", id).select().single()
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    return NextResponse.json({ prompt: data })
  } catch (error) {
    console.error("=== UPDATE PROMPT ERROR ===", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const isAdmin = user.user_metadata?.role === "admin" || user.app_metadata?.role === "admin"
    if (!isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 })

    const { id } = await params
    const admin = createAdminClient()
    const { error } = await admin.from("prompts").delete().eq("id", id)
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("=== DELETE PROMPT ERROR ===", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
