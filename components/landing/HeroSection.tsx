"use client"
import Link from "next/link"
import { useParams } from "next/navigation"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { ArrowRight, Play, Sparkles, TrendingUp, Users, Star } from "lucide-react"

export default function HeroSection() {
  const t = useTranslations("hero")
  const params = useParams()
  const locale = params.locale as string
  return (
    <section className="relative min-h-screen flex items-center pt-16 overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-violet-600/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] bg-purple-600/8 rounded-full blur-[80px]" />
        <div className="absolute inset-0 opacity-[0.025]" style={{ backgroundImage: `linear-gradient(rgba(255,255,255,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.15) 1px, transparent 1px)`, backgroundSize: "64px 64px" }} />
      </div>
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-violet-500/30 bg-violet-500/10 text-violet-300 text-sm font-medium mb-8">
          <Sparkles className="w-3.5 h-3.5" />{t("badge")}
        </div>
        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.1] tracking-tight mb-6">
          <span className="text-white">{t("title")}</span><br />
          <span className="bg-gradient-to-r from-violet-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent">{t("titleHighlight")}</span><br />
          <span className="text-white">{t("titleEnd")}</span>
        </h1>
        <p className="text-lg sm:text-xl text-white/50 max-w-2xl mx-auto mb-10 leading-relaxed">{t("subtitle")}</p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
          <Link href={`/${locale}/prompts`}>
            <Button size="xl" className="group gap-3 shadow-lg shadow-violet-500/25">
              <Sparkles className="w-5 h-5" />{t("cta")}<ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Button>
          </Link>
          <button className="flex items-center gap-2.5 px-6 py-3 text-white/60 hover:text-white transition-colors group">
            <div className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center group-hover:border-white/40 group-hover:bg-white/5 transition-all">
              <Play className="w-4 h-4 fill-current ml-0.5" />
            </div>
            {t("watchDemo")}
          </button>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-8 sm:gap-12 mb-20">
          {[{ icon: TrendingUp, value: "2.4M+", label: t("statsClips") }, { icon: Users, value: "18K+", label: t("statsUsers") }, { icon: Star, value: "4.9/5", label: t("statsRating") }].map(({ icon: Icon, value, label }) => (
            <div key={label} className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center"><Icon className="w-4 h-4 text-violet-400" /></div>
              <div className="text-left"><div className="text-xl font-bold text-white">{value}</div><div className="text-xs text-white/40">{label}</div></div>
            </div>
          ))}
        </div>
        <div className="relative max-w-4xl mx-auto">
          <div className="absolute inset-0 bg-gradient-to-t from-violet-600/20 via-transparent to-transparent blur-2xl scale-110" />
          <div className="relative rounded-2xl border border-white/10 bg-white/[0.03] overflow-hidden shadow-2xl shadow-black/50">
            <div className="flex items-center gap-2 px-5 py-3.5 border-b border-white/5 bg-white/[0.02]">
              <div className="flex gap-1.5"><div className="w-3 h-3 rounded-full bg-red-500/60" /><div className="w-3 h-3 rounded-full bg-yellow-500/60" /><div className="w-3 h-3 rounded-full bg-green-500/60" /></div>
              <div className="flex-1 mx-4 h-6 rounded-md bg-white/5 border border-white/5 flex items-center px-3 gap-2"><div className="w-2 h-2 rounded-full bg-violet-400/60" /><div className="h-2.5 w-48 rounded bg-white/10" /></div>
            </div>
            <div className="p-6 space-y-4">
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center px-4 gap-2"><div className="w-3 h-3 rounded-full bg-red-500/70" /><div className="h-2.5 w-3/4 rounded bg-white/15" /></div>
                  <div className="h-10 w-28 rounded-lg bg-violet-600/70 border border-violet-500/50 flex items-center justify-center"><div className="h-2 w-12 rounded bg-white/40" /></div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                {[{ label: "Mode", items: ["AI Analyze", "Manual"] }, { label: "Ratio", items: ["9:16", "16:9", "1:1"] }, { label: "Clips", items: ["3", "5", "7", "10"] }].map(({ label, items }) => (
                  <div key={label} className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                    <div className="text-xs text-white/30 mb-3 font-medium uppercase tracking-wider">{label}</div>
                    <div className="flex gap-1.5 flex-wrap">
                      {items.map((item, i) => (
                        <div key={item} className={`flex-1 min-w-0 h-9 rounded-lg border flex items-center justify-center text-xs font-semibold ${i === 0 ? "border-violet-500/50 bg-violet-600/20 text-violet-300" : "border-white/10 bg-white/[0.03] text-white/25"}`}>{item}</div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div className="h-12 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 flex items-center justify-center opacity-80"><div className="h-2.5 w-24 rounded bg-white/40" /></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
