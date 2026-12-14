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
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "#f2eee5",
          color: "#141412",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: "#4a4740" }}>
          <span>Engenheiro de software / IA aplicada</span>
          <span>lealcreativex.com</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 168, fontWeight: 800, letterSpacing: -6, lineHeight: 0.9 }}>BRUNO LEAL</div>
          <div style={{ marginTop: 28, fontSize: 40, color: "#e2482b" }}>Produtos com IA que gente de verdade usa.</div>
        </div>
      </div>
    ),
    size,
  )
}
