import type { Metadata, Viewport } from "next"
import { Inter, Crimson_Pro } from "next/font/google"
import "./globals.css"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
})

const crimsonPro = Crimson_Pro({
  subsets: ["latin"],
  variable: "--font-serif",
})

export const metadata: Metadata = {
  title: "MEDCARDS.AI - Preparacao Inteligente para Residencia",
  description:
    "Plataforma de preparacao para provas de residencia medica com IA adaptativa. Casos clinicos personalizados, feedback instantaneo e tutor AI.",
  keywords: [
    "residencia medica",
    "REVALIDA",
    "casos clinicos",
    "IA medica",
    "preparacao medica",
  ],
  authors: [{ name: "MEDCARDS.AI" }],
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#0A2463" },
    { media: "(prefers-color-scheme: dark)", color: "#06D6A0" },
  ],
  width: "device-width",
  initialScale: 1,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR" className="dark">
      <body
        className={`${inter.variable} ${crimsonPro.variable} font-sans antialiased`}
      >
        {children}
      </body>
    </html>
  )
}
