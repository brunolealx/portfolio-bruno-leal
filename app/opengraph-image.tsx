import { ImageResponse } from "next/og"

// Imagem que aparece quando o link do site é compartilhado (WhatsApp, LinkedIn etc.)
export const alt = "Bruno Leal — Engenheiro de Software focado em IA"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default function Imagem() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "radial-gradient(circle at 50% 40%, #0b1a3a 0%, #000 70%)",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 96, fontWeight: 800, letterSpacing: 24 }}>BRUNO LEAL</div>
        <div style={{ marginTop: 24, fontSize: 40, color: "#60a5fa" }}>Engenheiro de Software focado em IA</div>
        <div style={{ marginTop: 20, fontSize: 28, color: "rgba(255,255,255,0.65)" }}>
          Next.js · React · TypeScript · IA aplicada a produtos reais
        </div>
        <div
          style={{
            marginTop: 48,
            padding: "12px 32px",
            border: "2px solid #60a5fa",
            borderRadius: 12,
            fontSize: 28,
            color: "#93c5fd",
          }}
        >
          lealcreativex.com
        </div>
      </div>
    ),
    size,
  )
}
