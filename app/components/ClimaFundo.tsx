"use client";

import { useEffect, useRef, useState } from "react";

// Fundo animado que imita o clima de agora na cidade de quem visita o site.
// Para testar outro clima, use ?clima=sol | noite | nublado | chuva | tempestade | neve | neblina

export type Clima = "sol" | "noite" | "nublado" | "chuva" | "tempestade" | "neve" | "neblina";

type Info = { cidade: string; temperatura: number; clima: Clima; vento: number };

const ROTULOS: Record<Clima, string> = {
  sol: "Céu limpo",
  noite: "Noite limpa",
  nublado: "Nublado",
  chuva: "Chuva",
  tempestade: "Tempestade",
  neve: "Neve",
  neblina: "Neblina",
};

const ICONES: Record<Clima, string> = {
  sol: "☀️",
  noite: "🌙",
  nublado: "☁️",
  chuva: "🌧️",
  tempestade: "⛈️",
  neve: "❄️",
  neblina: "🌫️",
};

// Códigos de tempo da OMM usados pela Open-Meteo
function climaDoCodigo(codigo: number, dia: boolean): Clima {
  if (codigo >= 95) return "tempestade";
  if ((codigo >= 71 && codigo <= 77) || codigo === 85 || codigo === 86) return "neve";
  if ((codigo >= 51 && codigo <= 67) || (codigo >= 80 && codigo <= 82)) return "chuva";
  if (codigo === 45 || codigo === 48) return "neblina";
  if (codigo === 3 || codigo === 2) return "nublado";
  return dia ? "sol" : "noite";
}

type P = { x: number; y: number; vx: number; vy: number; r: number; a: number; t: number };

export default function ClimaFundo() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [info, setInfo] = useState<Info | null>(null);
  const [escondido, setEscondido] = useState(false);

  // esconde o selo do clima quando o visitante rola a página, para não cobrir o conteúdo
  useEffect(() => {
    const onScroll = () => setEscondido(window.scrollY > 80);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // busca o clima (ou usa ?clima= para demonstração)
  useEffect(() => {
    const forcado = new URLSearchParams(window.location.search).get("clima") as Clima | null;
    let ativo = true;

    fetch("/api/clima")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(async (local: { lat: number; lon: number; cidade: string }) => {
        const url =
          `https://api.open-meteo.com/v1/forecast?latitude=${local.lat}&longitude=${local.lon}` +
          `&current=temperature_2m,weather_code,is_day,wind_speed_10m&timezone=auto`;
        const r = await fetch(url);
        if (!r.ok) throw new Error("clima indisponível");
        const atual = (await r.json()).current ?? {};
        return {
          cidade: local.cidade,
          temperatura: Math.round(atual.temperature_2m),
          codigo: atual.weather_code as number,
          dia: atual.is_day === 1,
          vento: (atual.wind_speed_10m as number) ?? 0,
        };
      })
      .then((d) => {
        if (!ativo) return;
        const clima = forcado && forcado in ROTULOS ? forcado : climaDoCodigo(d.codigo, d.dia);
        setInfo({ cidade: d.cidade, temperatura: d.temperatura, clima, vento: d.vento });
      })
      .catch(() => {
        if (!ativo) return;
        const hora = new Date().getHours();
        const clima = forcado && forcado in ROTULOS ? forcado : hora >= 6 && hora < 18 ? "sol" : "noite";
        setInfo({ cidade: "", temperatura: NaN, clima, vento: 0 });
      });

    return () => {
      ativo = false;
    };
  }, []);

  // animação
  useEffect(() => {
    if (!info) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const clima = info.clima;
    const inclinacao = Math.min(info.vento, 40) / 40; // 0..1, inclina chuva e neve
    let w = 0;
    let h = 0;
    let particulas: P[] = [];
    let cadentes: P[] = [];
    let nuvens: P[] = [];
    let flash = 0;
    let raio: { x: number; pontos: [number, number][] } | null = null;
    let quadro = 0;
    let id = 0;

    const novo = (inicio: boolean): P => {
      const x = Math.random() * w;
      const y = inicio ? Math.random() * h : -20;
      switch (clima) {
        case "chuva":
        case "tempestade": {
          const v = (clima === "tempestade" ? 16 : 11) + Math.random() * 6;
          return { x, y, vx: v * (0.12 + inclinacao * 0.35), vy: v, r: 10 + Math.random() * 14, a: 0.15 + Math.random() * 0.35, t: 0 };
        }
        case "neve":
          return { x, y, vx: 0.3 + inclinacao, vy: 0.6 + Math.random() * 1.2, r: 1.2 + Math.random() * 2.8, a: 0.4 + Math.random() * 0.5, t: Math.random() * 100 };
        case "noite":
          return { x, y: Math.random() * h, vx: 0, vy: 0, r: Math.random() * 1.4 + 0.3, a: Math.random(), t: Math.random() * Math.PI * 2 };
        default: // sol, nublado, neblina: poeira luminosa flutuando
          return { x, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.25, vy: -0.1 - Math.random() * 0.25, r: Math.random() * 1.8 + 0.6, a: 0.1 + Math.random() * 0.35, t: Math.random() * 100 };
      }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const area = (w * h) / (1280 * 800);
      const base = { chuva: 260, tempestade: 380, neve: 160, noite: 220, sol: 50, nublado: 40, neblina: 30 }[clima];
      const total = Math.round(base * Math.max(0.35, Math.min(area, 1.6)) * (reduzido ? 0.3 : 1));
      particulas = Array.from({ length: total }, () => novo(true));

      const qtdNuvens = clima === "nublado" ? 7 : clima === "chuva" || clima === "tempestade" ? 6 : clima === "neblina" ? 9 : 0;
      nuvens = Array.from({ length: qtdNuvens }, () => ({
        x: Math.random() * w,
        y: clima === "neblina" ? Math.random() * h : Math.random() * h * 0.45,
        vx: 0.08 + Math.random() * 0.18 + inclinacao * 0.3,
        vy: 0,
        r: (clima === "neblina" ? 260 : 180) + Math.random() * 220,
        a: clima === "neblina" ? 0.07 : 0.09,
        t: 0,
      }));
    };

    const desenharFundo = () => {
      ctx.clearRect(0, 0, w, h);

      if (clima === "sol") {
        const g = ctx.createRadialGradient(w * 0.85, h * 0.05, 0, w * 0.85, h * 0.05, Math.max(w, h) * 0.75);
        g.addColorStop(0, "rgba(96,165,250,0.22)");
        g.addColorStop(0.35, "rgba(59,130,246,0.08)");
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }
      if (clima === "noite") {
        const g = ctx.createRadialGradient(w * 0.82, h * 0.12, 0, w * 0.82, h * 0.12, 90);
        g.addColorStop(0, "rgba(191,219,254,0.18)");
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }
      if (flash > 0) {
        ctx.fillStyle = `rgba(147,197,253,${flash * 0.25})`;
        ctx.fillRect(0, 0, w, h);
      }
    };

    const desenharNuvens = () => {
      for (const n of nuvens) {
        n.x += reduzido ? 0 : n.vx;
        if (n.x - n.r > w) n.x = -n.r;
        const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r);
        const cor = clima === "tempestade" ? "71,85,105" : "148,163,184";
        g.addColorStop(0, `rgba(${cor},${n.a})`);
        g.addColorStop(1, `rgba(${cor},0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const desenharRaio = () => {
      if (clima !== "tempestade" || reduzido) return;
      if (!raio && Math.random() < 0.004) {
        const pontos: [number, number][] = [];
        let x = w * (0.15 + Math.random() * 0.7);
        let y = 0;
        while (y < h * (0.45 + Math.random() * 0.3)) {
          pontos.push([x, y]);
          x += (Math.random() - 0.5) * 60;
          y += 20 + Math.random() * 40;
        }
        raio = { x, pontos };
        flash = 1;
      }
      if (raio && flash > 0.4) {
        ctx.strokeStyle = `rgba(219,234,254,${flash})`;
        ctx.lineWidth = 2;
        ctx.shadowColor = "#93c5fd";
        ctx.shadowBlur = 18;
        ctx.beginPath();
        raio.pontos.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.stroke();
        ctx.shadowBlur = 0;
      }
      flash *= 0.9;
      if (flash < 0.02) {
        flash = 0;
        raio = null;
      }
    };

    const desenharParticulas = () => {
      for (let i = 0; i < particulas.length; i++) {
        const p = particulas[i];

        if (clima === "chuva" || clima === "tempestade") {
          if (!reduzido) {
            p.x += p.vx;
            p.y += p.vy;
          }
          ctx.strokeStyle = `rgba(147,197,253,${p.a})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * (p.r / p.vy), p.y - p.r);
          ctx.stroke();
        } else if (clima === "neve") {
          p.t += 0.02;
          if (!reduzido) {
            p.x += p.vx + Math.sin(p.t) * 0.5;
            p.y += p.vy;
          }
          ctx.fillStyle = `rgba(219,234,254,${p.a})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        } else if (clima === "noite") {
          p.t += 0.03;
          const brilho = 0.25 + 0.75 * Math.abs(Math.sin(p.t)) * p.a;
          ctx.fillStyle = `rgba(191,219,254,${brilho})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          p.t += 0.01;
          if (!reduzido) {
            p.x += p.vx + Math.sin(p.t) * 0.15;
            p.y += p.vy;
          }
          ctx.fillStyle = `rgba(96,165,250,${p.a})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // recicla quem saiu da tela
        if (p.y > h + 30 || p.x > w + 40 || p.y < -40) particulas[i] = novo(clima !== "chuva" && clima !== "tempestade" && clima !== "neve");
        if (p.y < -40) particulas[i].y = h + 10;
      }

      // estrela cadente ocasional à noite
      if (clima === "noite" && !reduzido && quadro % 400 === 0 && Math.random() < 0.6) {
        cadentes.push({ x: Math.random() * w * 0.7, y: Math.random() * h * 0.3, vx: 9, vy: 4, r: 0, a: 1, t: 0 });
      }
      cadentes = cadentes.filter((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.a -= 0.02;
        ctx.strokeStyle = `rgba(219,234,254,${Math.max(p.a, 0)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 8, p.y - p.vy * 8);
        ctx.stroke();
        return p.a > 0;
      });
    };

    const loop = () => {
      quadro++;
      desenharFundo();
      desenharNuvens();
      desenharParticulas();
      desenharRaio();
      id = requestAnimationFrame(loop);
    };

    resize();
    window.addEventListener("resize", resize);
    loop();

    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("resize", resize);
    };
  }, [info]);

  return (
    <>
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-0" aria-hidden="true" />

      {info && (
        <div className={`pointer-events-none fixed bottom-5 left-1/2 z-30 -translate-x-1/2 md:left-auto md:right-8 md:bottom-8 md:translate-x-0 transition-opacity duration-300 ${escondido ? "opacity-0" : "opacity-100"}`}>
          <div className="flex items-center gap-2 whitespace-nowrap rounded-full border border-blue-400/40 bg-black/70 px-4 py-2 text-xs text-blue-200 shadow-[0_0_20px_rgba(59,130,246,0.25)] backdrop-blur-sm sm:text-sm">
            <span aria-hidden="true">{ICONES[info.clima]}</span>
            {info.cidade && <span className="font-semibold text-white">{info.cidade}</span>}
            {Number.isFinite(info.temperatura) && <span>{info.temperatura}°C</span>}
            <span className="text-blue-300/80">· {ROTULOS[info.clima]}</span>
          </div>
        </div>
      )}
    </>
  );
}
