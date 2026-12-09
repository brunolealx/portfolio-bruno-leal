import type { MetadataRoute } from "next"

const SITE = "https://lealcreativex.com"

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE}/escape-from-a-fabrica`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE}/jogo-da-memoria`, changeFrequency: "monthly", priority: 0.5 },
  ]
}
