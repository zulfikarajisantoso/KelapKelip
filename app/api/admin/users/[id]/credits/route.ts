import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { rateLimitByIp } from "@/lib/rate-limiter"

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { allowed } = rateLimitByIp(request, 30, 60_000)
    if (!allowed) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 })
    }

    const { id } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const isAdmin = user.user_metadata?.role === "admin" || user.app_metadata?.role === "admin"
    if (!isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 })

    const { amount, action } = await request.json()
    if (!amount || amount <= 0) return NextResponse.json({ error: "Invalid amount" }, { status: 400 })

    if (action === "add") {
      const orderId = `admin-adjust-${Date.now()}`
      const { error } = await supabase.rpc("add_credit", { p_user_id: id, p_amount: amount, p_midtrans_order_id: orderId })
      if (error) return NextResponse.json({ error: "Gagal menambah kredit" }, { status: 500 })
    } else if (action === "subtract") {
      const { data: profile } = await supabase.from("profiles").select("credit_balance").eq("id", id).single()
      const newBalance = Math.max(0, (profile?.credit_balance ?? 0) - amount)
      const { error } = await supabase.from("profiles").update({ credit_balance: newBalance }).eq("id", id)
      if (error) return NextResponse.json({ error: "Gagal mengurangi kredit" }, { status: 500 })
      await supabase.from("credit_transactions").insert({ user_id: id, amount: -amount, type: "usage" })
    }

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
