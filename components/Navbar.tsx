"use client"
import { useState, useEffect } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Scissors, Menu, X, Globe, Sparkles } from "lucide-react"

export default function Navbar() {
  const t = useTranslations("nav")
  const params = useParams()
  const locale = params.locale as string
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const otherLocale = locale === "id" ? "en" : "id"

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? "bg-[#0a0a0f]/90 backdrop-blur-xl border-b border-white/5" : "bg-transparent"}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href={`/${locale}`} className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center group-hover:bg-violet-500 transition-colors">
              <Scissors className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-white text-lg">Kelapkelip</span>
          </Link>
          <div className="hidden md:flex items-center gap-1">
            <Link href={`/${locale}/#features`} className="px-4 py-2 text-sm text-white/60 hover:text-white transition-colors rounded-lg hover:bg-white/5">{t("features")}</Link>
          </div>
          <div className="hidden md:flex items-center gap-3">
            <Link href={`/${otherLocale}`} className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-white/50 hover:text-white/80 transition-colors rounded-md hover:bg-white/5">
              <Globe className="w-3.5 h-3.5" />
              <span className="uppercase font-semibold">{otherLocale}</span>
            </Link>
            <Link href={`/${locale}/prompts`}>
              <Button size="sm" className="gap-2">
                <Sparkles className="w-3.5 h-3.5" />
                {locale === "id" ? "Generate Prompt" : "Generate Prompts"}
              </Button>
            </Link>
          </div>
          <button className="md:hidden p-2 text-white/60 hover:text-white" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>
      {menuOpen && (
        <div className="md:hidden bg-[#0d0d14] border-t border-white/5 px-4 pb-4 pt-2 space-y-1">
          <Link href={`/${locale}/#features`} className="block px-4 py-2.5 text-sm text-white/70 hover:text-white hover:bg-white/5 rounded-lg" onClick={() => setMenuOpen(false)}>{t("features")}</Link>
          <div className="pt-2 flex flex-col gap-2">
            <Link href={`/${locale}/prompts`} onClick={() => setMenuOpen(false)}>
              <Button className="w-full gap-2">
                <Sparkles className="w-3.5 h-3.5" />
                {locale === "id" ? "Generate Prompt" : "Generate Prompts"}
              </Button>
            </Link>
          </div>
        </div>
      )}
    </nav>
  )
}
