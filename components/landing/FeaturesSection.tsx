"use client"
import { useTranslations } from "next-intl"
import { Sparkles, Scissors, Maximize2, Zap } from "lucide-react"

const FEATURES = [
  { key: "ai",     icon: Sparkles,  gradient: "from-violet-500 to-purple-600",  glow: "group-hover:shadow-violet-500/20" },
  { key: "manual", icon: Scissors,  gradient: "from-indigo-500 to-blue-600",    glow: "group-hover:shadow-indigo-500/20" },
  { key: "ratio",  icon: Maximize2, gradient: "from-emerald-500 to-teal-600",   glow: "group-hover:shadow-emerald-500/20" },
  { key: "fast",   icon: Zap,       gradient: "from-amber-500 to-orange-600",   glow: "group-hover:shadow-amber-500/20" },
] as const

export default function FeaturesSection() {
  const t = useTranslations("features")
  return (
    <section id="features" className="py-32 relative">
      <div className="absolute inset-0 pointer-events-none"><div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-violet-600/5 rounded-full blur-[100px]" /></div>
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4">{t("title")}</h2>
          <p className="text-lg text-white/40 max-w-2xl mx-auto">{t("subtitle")}</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {FEATURES.map(({ key, icon: Icon, gradient, glow }) => (
            <div key={key} className={`group relative rounded-2xl border border-white/8 bg-white/[0.03] p-6 hover:border-white/15 hover:bg-white/[0.05] transition-all duration-300 hover:shadow-xl ${glow}`}>
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center mb-5 shadow-lg group-hover:scale-110 transition-transform duration-300`}><Icon className="w-6 h-6 text-white" /></div>
              <h3 className="text-base font-semibold text-white mb-2">{t(`${key}.title`)}</h3>
              <p className="text-sm text-white/45 leading-relaxed">{t(`${key}.desc`)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
