import Navbar from "@/components/Navbar"
import Link from "next/link"

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <main>{children}</main>
      <div className="fixed bottom-6 right-6 z-50">
        <Link href="https://saweria.co/laperrman" target="_blank" rel="noopener noreferrer"
          className="group flex items-center gap-3 rounded-2xl border border-white/10 bg-[#0d0d14]/90 backdrop-blur-xl px-4 py-3 shadow-xl shadow-violet-500/5 hover:border-violet-500/30 hover:shadow-violet-500/10 transition-all duration-300">
          <div className="flex flex-col items-end gap-0.5">
            <span className="text-[11px] font-semibold text-white/60 group-hover:text-violet-300 transition-colors">Trakteer Kopi Creator</span>
          </div>
          <img src="https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=https://saweria.co/laperrman"
            alt="Saweria" className="w-12 h-12 rounded-xl border border-white/10 group-hover:border-violet-500/30 transition-all duration-300" />
        </Link>
      </div>
    </>
  )
}
