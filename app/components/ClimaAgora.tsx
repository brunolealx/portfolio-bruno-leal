"use client";

import { useEffect, useState } from "react";

// Uma linha discreta com o clima de agora na cidade de quem visita.
// Usa a mesma rota /api/clima (localização aproximada pela Vercel) e a Open-Meteo.

function rotulo(codigo: number, dia: boolean) {
  if (codigo >= 95) return "tempestade";
  if ((codigo >= 71 && codigo <= 77) || codigo === 85 || codigo === 86) return "neve";
  if ((codigo >= 51 && codigo <= 67) || (codigo >= 80 && codigo <= 82)) return "chuva";
  if (codigo === 45 || codigo === 48) return "neblina";
  if (codigo === 3 || codigo === 2) return "céu nublado";
  return dia ? "céu limpo" : "noite limpa";
}

export default function ClimaAgora({ className = "" }: { className?: string }) {
  const [texto, setTexto] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;
    fetch("/api/clima")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(async (local: { lat: number; lon: number; cidade: string }) => {
        const r = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${local.lat}&longitude=${local.lon}&current=temperature_2m,weather_code,is_day&timezone=auto`,
        );
        if (!r.ok) throw new Error("clima indisponível");
        const atual = (await r.json()).current ?? {};
        const graus = Math.round(atual.temperature_2m);
        const desc = rotulo(atual.weather_code, atual.is_day === 1);
        const onde = local.cidade ? `em ${local.cidade}` : "aí";
        if (ativo && Number.isFinite(graus)) setTexto(`Agora ${onde}: ${graus}°, ${desc}.`);
      })
      .catch(() => {});
    return () => {
      ativo = false;
    };
  }, []);

  if (!texto) return null;
  return <p className={className}>{texto}</p>;
}
