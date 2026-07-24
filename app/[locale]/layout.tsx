import type { Metadata } from "next"
import { NextIntlClientProvider } from "next-intl"
import { getMessages } from "next-intl/server"
import { notFound } from "next/navigation"
import { routing } from "@/i18n/routing"
import "../globals.css"

export const metadata: Metadata = {
  title: "Kelapkelip — AI Prompt Generator untuk Kreator",
  description: "Generate storyboard dan video prompt untuk konten viral dengan AI. Bantu kreator bikin skrip video lebih cepat.",
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!routing.locales.includes(locale as "id" | "en")) notFound()
  const messages = await getMessages()
  return (
    <NextIntlClientProvider messages={messages}>{children}</NextIntlClientProvider>
  )
}
