"use client"
import Link from "next/link"
import { useParams } from "next/navigation"
import { useTranslations } from "next-intl"
import { Scissors } from "lucide-react"

export default function Footer() {
  const tFooter = useTranslations("footer")
  const params = useParams()
  const locale = (params.locale as string) || "id"

  const columns: { heading: string; links: { label: string; href: string; external?: boolean }[] }[] = [
    { heading: tFooter("product"), links: [{ label: tFooter("features"), href: "#features" }, { label: tFooter("changelog"), href: "/changelog" }] },
    { heading: tFooter("company"), links: [{ label: "Instagram", href: "https://instagram.com/ajiantiair", external: true }, { label: "LinkedIn", href: "https://www.linkedin.com/in/zulfikar-aji-santoso-504a08221", external: true }, { label: "TikTok", href: "https://tiktok.com/@laperman35", external: true }] },
    { heading: tFooter("legal"),   links: [{ label: tFooter("privacy"), href: "/privacy" }, { label: tFooter("terms"), href: "/terms" }] },
  ]

  return (
    <footer className="border-t border-white/5 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 mb-12">
            <div className="col-span-2 sm:col-span-1">
              <Link href={`/${locale}`} className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center"><Scissors className="w-4 h-4 text-white" /></div>
                <span className="font-bold text-white">kelapkelip</span>
              </Link>
              <p className="text-sm text-white/35 leading-relaxed">{tFooter("tagline")}</p>
            </div>
            {columns.map(({ heading, links }) => (
              <div key={heading}>
                <h4 className="text-xs font-semibold text-white/50 uppercase tracking-widest mb-4">{heading}</h4>
                <div className="space-y-3">
                  {links.map(({ label, href, external }) =>
                    external ? (
                      <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="block text-sm text-white/40 hover:text-white/70 transition-colors">{label}</a>
                    ) : (
                      <Link key={label} href={`/${locale}${href}`} className="block text-sm text-white/40 hover:text-white/70 transition-colors">{label}</Link>
                    )
                  )}
                </div>
              </div>
            ))}
          </div>
          <div className="pt-8 border-t border-white/5 text-center">
            <p className="text-xs text-white/25">© {new Date().getFullYear()} Kelapkelip. {tFooter("rights")}</p>
          </div>
        </div>
      </footer>
  )
}
