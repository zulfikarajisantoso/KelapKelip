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
    const { access } = body as { access: number }

    if (![0, 1, 2, 3].includes(access)) {
      return NextResponse.json({ error: "Access must be 0, 1, 2, or 3" }, { status: 400 })
    }

    const admin = createAdminClient()
    const { error: updateError } = await admin.from("profiles").update({ access }).eq("id", id)
    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, access })
  } catch (error) {
    console.error("=== UPDATE ACCESS ERROR ===", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
