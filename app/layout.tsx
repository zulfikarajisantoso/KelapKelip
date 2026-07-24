import type { Metadata } from "next"

export const metadata: Metadata = {
  icons: { icon: "/icon.png" },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className="scroll-smooth">
      <body className="bg-[#0a0a0f] text-white antialiased">{children}</body>
    </html>
  )
}
