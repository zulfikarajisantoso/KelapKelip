"use client"
import Link from "next/link"
import { useParams } from "next/navigation"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Check, Sparkles, Scissors, Zap } from "lucide-react"

const PACKAGES = {
  id: [
    { label: "Starter", credits: 10,  price: "Rp2.500",  popular: false },
    { label: "Creator", credits: 50,  price: "Rp11.000", popular: true },
    { label: "Pro",     credits: 100, price: "Rp22.000", popular: false },
  ],
  en: [
    { label: "Starter", credits: 10,  price: "$0.50", popular: false },
    { label: "Creator", credits: 50,  price: "$2.00", popular: true },
    { label: "Pro",     credits: 100, price: "$4.00", popular: false },
  ],
}

export default function PricingSection() {
  const t = useTranslations("pricing")
  const params = useParams()
  const locale = (params.locale as string) || "id"
  const packages = PACKAGES[locale as "id" | "en"] ?? PACKAGES.id

  return (
    <section id="pricing" className="py-32 relative">
      <div className="absolute inset-0 pointer-events-none"><div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[500px] h-[300px] bg-violet-600/8 rounded-full blur-[80px]" /></div>
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4">{t("title")}</h2>
          <p className="text-lg text-white/40 max-w-xl mx-auto">{t("subtitle")}</p>
        </div>
        <div className="max-w-lg mx-auto mb-12 grid grid-cols-2 gap-4">
          {[
            { icon: Sparkles, label: t("aiMode"),     cost: "2", color: "violet" },
            { icon: Scissors, label: t("manualMode"), cost: "1", color: "indigo" },
          ].map(({ icon: Icon, label, cost, color }) => (
            <div key={label} className={`rounded-xl border p-4 text-center ${color === "violet" ? "border-violet-500/20 bg-violet-500/5" : "border-indigo-500/20 bg-indigo-500/5"}`}>
              <div className={`inline-flex items-center justify-center w-9 h-9 rounded-lg mb-2 ${color === "violet" ? "bg-violet-600/30" : "bg-indigo-600/30"}`}>
                <Icon className={`w-4 h-4 ${color === "violet" ? "text-violet-300" : "text-indigo-300"}`} />
              </div>
              <div className="text-2xl font-bold text-white mb-0.5">{cost} <span className="text-sm font-normal text-white/40">{t("creditsLabel")}</span></div>
              <div className="text-xs text-white/40">{label}</div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {packages.map(({ label, credits, price, popular }) => (
            <div key={label} className={`relative rounded-2xl p-6 flex flex-col ${popular ? "border-2 border-violet-500/50 bg-violet-600/10 shadow-2xl shadow-violet-500/10" : "border border-white/10 bg-white/[0.03]"}`}>
              {popular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 flex items-center gap-1 px-3 py-1 rounded-full bg-violet-600 text-white text-xs font-semibold whitespace-nowrap">
                  <Zap className="w-3 h-3" />{t("popular")}
                </div>
              )}
              <div className="mb-5">
                <div className="text-sm text-white/50 mb-1 font-medium">{label}</div>
                <div className="text-4xl font-bold text-white mb-1">{credits}<span className="text-lg font-normal text-white/40 ml-1">{t("creditsLabel")}</span></div>
                <div className="text-xl font-semibold text-white/80">{price}</div>
              </div>
              <div className="space-y-2.5 mb-6 flex-1">
                {[
                  `${Math.floor(credits / 2)} ${locale === "id" ? "video mode AI" : "AI mode videos"}`,
                  `${credits} ${locale === "id" ? "video mode manual" : "manual mode videos"}`,
                  locale === "id" ? "Klip tersimpan 3 hari" : "Clips stored 3 days",
                  locale === "id" ? "Download MP4 kualitas tinggi" : "High-quality MP4 download",
                ].map((item) => (
                  <div key={item} className="flex items-center gap-2.5 text-sm text-white/55">
                    <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />{item}
                  </div>
                ))}
              </div>
              <Link href={`/${locale}/register`}>
                <Button variant={popular ? "default" : "outline"} className="w-full">{t("buyCredits")}</Button>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
