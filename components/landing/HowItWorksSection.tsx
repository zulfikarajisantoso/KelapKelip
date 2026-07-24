"use client"
import { useTranslations } from "next-intl"
import { Link2, Settings2, Download } from "lucide-react"

const STEPS = [
  { icon: Link2,     color: "bg-violet-600", shadow: "shadow-violet-500/30" },
  { icon: Settings2, color: "bg-indigo-600", shadow: "shadow-indigo-500/30" },
  { icon: Download,  color: "bg-emerald-600",shadow: "shadow-emerald-500/30" },
]

export default function HowItWorksSection() {
  const t = useTranslations("howItWorks")
  return (
    <section className="py-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4">{t("title")}</h2>
          <p className="text-lg text-white/40 max-w-xl mx-auto">{t("subtitle")}</p>
        </div>
        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8">
          <div className="hidden md:block absolute top-10 left-[calc(16.67%+40px)] right-[calc(16.67%+40px)] h-px bg-gradient-to-r from-violet-600/40 via-indigo-600/40 to-emerald-600/40" />
          {STEPS.map(({ icon: Icon, color, shadow }, i) => (
            <div key={i} className="flex flex-col items-center text-center group">
              <div className="relative mb-6">
                <div className={`w-20 h-20 rounded-2xl ${color} flex items-center justify-center shadow-2xl ${shadow} group-hover:scale-110 transition-transform duration-300`}><Icon className="w-8 h-8 text-white" /></div>
                <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-[#0a0a0f] border border-white/15 flex items-center justify-center text-xs font-bold text-white/50">0{i + 1}</div>
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">{t(`step${i + 1}Title`)}</h3>
              <p className="text-sm text-white/45 leading-relaxed max-w-xs">{t(`step${i + 1}Desc`)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
