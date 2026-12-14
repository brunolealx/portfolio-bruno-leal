import "./globals.css"
import type { Metadata } from "next"
import { Bricolage_Grotesque, Instrument_Serif, JetBrains_Mono } from "next/font/google"

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--fonte-display", display: "swap" })
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--fonte-serif", display: "swap" })
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--fonte-mono", display: "swap" })

const SITE = "https://lealcreativex.com"
const TITULO = "Bruno Leal | Engenheiro de Software focado em IA"
const DESCRICAO =
  "Portfólio de Bruno Leal, engenheiro de software full stack (Next.js, React, TypeScript) focado em inteligência artificial. Projetos: Iris (IA de atendimento no WhatsApp e Mercado Livre), Dokstar (jogo Android) e mais."

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: TITULO,
  description: DESCRICAO,
  keywords: [
    "Bruno Leal",
    "engenheiro de software",
    "desenvolvedor full stack",
    "desenvolvedor Next.js",
    "React",
    "TypeScript",
    "inteligência artificial",
    "Sorocaba",
    "portfólio",
  ],
  authors: [{ name: "Bruno Leal", url: SITE }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    locale: "pt_BR",
    url: SITE,
    siteName: "Bruno Leal",
    title: TITULO,
    description: DESCRICAO,
  },
  twitter: {
    card: "summary_large_image",
    title: TITULO,
    description: DESCRICAO,
  },
  robots: { index: true, follow: true },
}

const pessoa = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Bruno Leal",
  url: SITE,
  image: `${SITE}/bruno-perfil.jpeg`,
  jobTitle: "Engenheiro de Software",
  email: "mailto:lealbruno759@gmail.com",
  address: { "@type": "PostalAddress", addressLocality: "Sorocaba", addressRegion: "SP", addressCountry: "BR" },
  knowsAbout: ["Next.js", "React", "TypeScript", "Inteligência Artificial", "Python", "Java"],
  sameAs: [
    "https://github.com/brunolealx",
    "https://www.linkedin.com/in/brunolealx",
    "https://www.instagram.com/lealcreativex",
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${display.variable} ${serif.variable} ${mono.variable}`}>
      <body className="font-display antialiased">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pessoa) }} />
        {children}
      </body>
    </html>
  )
}
