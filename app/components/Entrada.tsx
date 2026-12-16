"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

// Abertura do site: o computador liga sozinho, faz o boot do sistema
// e a câmera mergulha na tela até cair dentro do site. Dura uns 6 segundos,
// dá para pular (botão, Esc, Enter ou Espaço) e some para quem prefere menos movimento.

const LINHAS = [
  "Iniciando núcleo bruno_leal.sys",
  "Carregando módulos: next.js react typescript",
  "Conectando Claude AI",
  "Montando projetos: iris, dokstar +10",
  "Rede: Sorocaba_SP 23.50°S 47.45°W",
  "Interface pronta",
];

// linha do tempo (em segundos) de cada passo
const T = {
  led: 0.25,
  tela: 0.6,
  bios: 1.05,
  linhas: 1.65, // primeira linha; as outras vêm a cada 0.16s
  barra: 2.7,
  nome: 3.4,
  acesso: 3.8,
  zoom: 4.25,
  tunel: 5.2,
  sai: 5.85,
  fim: 6.5,
};

type Fase = "off" | "led" | "tela" | "bios" | "barra" | "nome" | "acesso" | "zoom" | "tunel" | "sai";
const ORDEM: Fase[] = ["off", "led", "tela", "bios", "barra", "nome", "acesso", "zoom", "tunel", "sai"];
const chegou = (atual: Fase, alvo: Fase) => ORDEM.indexOf(atual) >= ORDEM.indexOf(alvo);

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export default function Entrada({ onFim }: { onFim: () => void }) {
  const [fase, setFase] = useState<Fase>("off");
  const [linhas, setLinhas] = useState(0);
  const [ativa, setAtiva] = useState(true);
  const [zoom, setZoom] = useState({ escala: 6, y: 0, origem: "50% 40%" });
  const tela = useRef<HTMLDivElement | null>(null);
  const caixa = useRef<HTMLDivElement | null>(null);
  const memoria = useRef<HTMLSpanElement | null>(null);
  const barra = useRef<HTMLSpanElement | null>(null);
  const timers = useRef<number[]>([]);
  const terminou = useRef(false);
  const fimRef = useRef(onFim);
  useEffect(() => {
    fimRef.current = onFim;
  }, [onFim]);

  const limpar = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  };

  const encerrar = useCallback((rapido: boolean) => {
    if (terminou.current) return;
    terminou.current = true;
    limpar();
    setFase("sai");
    fimRef.current();
    window.setTimeout(() => setAtiva(false), rapido ? 400 : (T.fim - T.sai) * 1000);
  }, []);

  // mede quanto a tela do monitor precisa crescer para cobrir a janela
  const medir = useCallback(() => {
    const el = tela.current;
    const c = caixa.current;
    if (!el || !c) return;
    const t = el.getBoundingClientRect();
    const b = c.getBoundingClientRect();
    if (!t.width || !b.height) return;
    const cx = t.left + t.width / 2 - b.left;
    const cy = t.top + t.height / 2 - b.top;
    setZoom({
      escala: Math.max(window.innerWidth / t.width, window.innerHeight / t.height) * 1.15,
      y: window.innerHeight / 2 - (t.top + t.height / 2),
      origem: `${(cx / b.width) * 100}% ${(cy / b.height) * 100}%`,
    });
  }, []);

  useIsoLayoutEffect(() => {
    const pular =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      window.location.hash.length > 1 ||
      window.scrollY > 40 ||
      new URLSearchParams(window.location.search).has("semintro");
    if (pular) {
      terminou.current = true;
      setAtiva(false);
      fimRef.current();
      return;
    }

    window.scrollTo(0, 0);
    document.documentElement.style.overflow = "hidden";
    medir();

    const em = (s: number, f: () => void) => timers.current.push(window.setTimeout(f, s * 1000));
    em(T.led, () => setFase("led"));
    em(T.tela, () => setFase("tela"));
    em(T.bios, () => setFase("bios"));
    LINHAS.forEach((_, i) => em(T.linhas + i * 0.16, () => setLinhas(i + 1)));
    em(T.barra, () => setFase("barra"));
    em(T.nome, () => setFase("nome"));
    em(T.acesso, () => setFase("acesso"));
    em(T.zoom, () => {
      medir();
      setFase("zoom");
    });
    em(T.tunel, () => setFase("tunel"));
    em(T.sai, () => encerrar(false));

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        encerrar(true);
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", medir);
    return () => {
      limpar();
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", medir);
      document.documentElement.style.overflow = "";
    };
  }, [encerrar, medir]);

  // libera a rolagem assim que a intro começa a sair
  useEffect(() => {
    if (fase === "sai" || !ativa) document.documentElement.style.overflow = "";
  }, [fase, ativa]);

  // contador de memória e barra de carga, sem re-renderizar a cada quadro
  useEffect(() => {
    if (fase !== "bios" && fase !== "barra") return;
    const el = fase === "bios" ? memoria.current : barra.current;
    if (!el) return;
    const dur = fase === "bios" ? 550 : 650;
    const inicio = performance.now();
    let raf = 0;
    const passo = (agora: number) => {
      const p = Math.min((agora - inicio) / dur, 1);
      if (fase === "bios") el.textContent = String(Math.round(p * 65536)).padStart(5, "0");
      else {
        const n = Math.round(p * 24);
        el.textContent = `${"█".repeat(n)}${"░".repeat(24 - n)} ${String(Math.round(p * 100)).padStart(3, " ")}%`;
      }
      if (p < 1) raf = requestAnimationFrame(passo);
    };
    raf = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(raf);
  }, [fase]);

  if (!ativa) return null;

  const ligada = chegou(fase, "tela");
  const entrando = chegou(fase, "zoom");

  return (
    <motion.div
      className="intro fixed inset-0 z-[65] overflow-hidden bg-[#030405]"
      initial={false}
      animate={{ opacity: fase === "sai" ? 0 : 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      style={{ pointerEvents: fase === "sai" ? "none" : "auto" }}
    >
      <noscript>
        <style>{`.intro{display:none}`}</style>
      </noscript>

      <div className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
        {/* luz da tela batendo na sala */}
        <motion.div
          className="pointer-events-none absolute left-1/2 top-[44%] h-[70vh] w-[95vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-neon/[0.07] blur-3xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: ligada && !entrando ? 1 : 0 }}
          transition={{ duration: 0.8 }}
        />

        <motion.div
          ref={caixa}
          className="relative flex flex-col items-center will-change-transform"
          style={{ transformOrigin: zoom.origem }}
          initial={{ opacity: 0, y: 12 }}
          animate={entrando ? { opacity: 1, scale: zoom.escala, y: zoom.y } : { opacity: 1, scale: 1, y: 0 }}
          transition={
            entrando
              ? { duration: 1, ease: [0.65, 0, 0.85, 0.25] }
              : { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
          }
        >
          {/* monitor */}
          <div className="rounded-[14px] bg-[#16191e] p-2.5 shadow-[0_50px_100px_rgba(0,0,0,0.7)] ring-1 ring-white/10 sm:p-4">
            <div
              ref={tela}
              className="relative aspect-[4/5] w-[84vw] max-w-[780px] sm:aspect-[16/10] overflow-hidden rounded-[6px] bg-[#050607] sm:w-[64vw]"
            >
              {/* conteúdo da tela depois de ligar */}
              {ligada && (
                <div className="grade absolute inset-0 bg-fundo">
                  <div className="absolute inset-0 p-3 font-mono text-[10px] leading-[1.65] text-texto-2 sm:p-7 sm:text-[13px]">
                    {chegou(fase, "bios") && (
                      <>
                        <div className="flex justify-between text-apagado">
                          <span>LEAL BIOS v26.12</span>
                          <span>(c) 2026 Bruno Leal</span>
                        </div>
                        <p className="mt-1 sm:mt-2">
                          CPU: Neural Core IA-26 @ 4.20GHz <span className="text-apagado">x8</span>
                        </p>
                        <p>
                          Memória: <span ref={memoria}>00000</span>K <span className="text-neon">OK</span>
                        </p>
                        <div className="mt-1.5 sm:mt-3">
                          {LINHAS.slice(0, linhas).map((l) => (
                            <p key={l}>
                              <span className="text-neon">[ OK ]</span> {l}
                            </p>
                          ))}
                        </div>
                      </>
                    )}
                    {chegou(fase, "barra") && (
                      <p className="mt-1.5 sm:mt-3">
                        <span className="text-apagado">sistema </span>
                        <span ref={barra} className="text-neon">
                          {"░".repeat(24)}
                        </span>
                      </p>
                    )}
                    {chegou(fase, "nome") && (
                      <div className="absolute inset-x-3 bottom-3 sm:inset-x-7 sm:bottom-7">
                        <p className="intro-nome text-[3.4em] font-bold leading-none text-texto sm:text-[4.2em]">
                          BRUNO<span className="text-neon">_</span>LEAL
                        </p>
                        <p className={`mt-1.5 sm:mt-3 ${chegou(fase, "acesso") ? "text-neon" : "invisible"}`}>
                          &gt; acesso liberado. entrando no sistema<span className="pisca">_</span>
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* tubo ligando: uma linha clara que abre na vertical */}
              {fase === "tela" && <div className="intro-crt absolute inset-0 bg-texto" />}

              {/* clarão ao atravessar o vidro */}
              <motion.div
                className="absolute inset-0 bg-[radial-gradient(circle_at_center,#f4ffd0_0%,#d7ff3c_35%,#08090b_100%)]"
                initial={{ opacity: 0 }}
                animate={{ opacity: entrando ? 1 : 0 }}
                transition={{ duration: 0.9, ease: [0.7, 0, 0.84, 0] }}
              />

              {/* reflexo do vidro + linhas do monitor */}
              <div className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(to_bottom,rgba(255,255,255,0.035)_0_1px,transparent_1px_3px)]" />
              <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(125deg,rgba(255,255,255,0.06)_0%,transparent_35%)]" />
              <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_60px_rgba(0,0,0,0.65)]" />
            </div>
            <div className="mt-1.5 flex justify-center sm:mt-3">
              <span
                className={`h-1.5 w-1.5 rounded-full transition-all duration-300 ${
                  chegou(fase, "led") ? "bg-neon shadow-[0_0_8px_#d7ff3c]" : "bg-[#2a2e35]"
                }`}
              />
            </div>
          </div>
          {/* pé do monitor */}
          <motion.div className="flex flex-col items-center" animate={{ opacity: entrando ? 0 : 1 }} transition={{ duration: 0.3 }}>
            <div className="h-10 w-16 bg-gradient-to-b from-[#14161a] to-[#0d0f12] sm:h-14 sm:w-24" />
            <div className="h-2 w-40 rounded-t-md bg-[#16191e] sm:w-56" />
          </motion.div>
        </motion.div>

        {/* do outro lado da tela: túnel de dados até o site */}
        {chegou(fase, "tunel") && <Tunel />}
      </div>

      <AnimatePresence>
        {fase !== "sai" && (
          <motion.button
            type="button"
            onClick={() => encerrar(true)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ delay: 0.8, duration: 0.4 }}
            className="absolute bottom-5 right-5 z-10 font-mono text-[11px] uppercase tracking-[0.25em] text-apagado transition-colors hover:text-neon focus-visible:text-neon focus-visible:outline-none sm:bottom-8 sm:right-8"
          >
            Pular intro [esc]
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// riscos de luz correndo do centro para fora, com molduras de tela passando,
// como se a câmera atravessasse o computador
function Tunel() {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    cv.width = w * dpr;
    cv.height = h * dpr;
    ctx.scale(dpr, dpr);
    const cx = w / 2;
    const cy = h / 2;
    const raio = Math.hypot(cx, cy);

    const riscos = Array.from({ length: 220 }, () => ({
      a: Math.random() * Math.PI * 2,
      z: 0.05 + Math.random() * 0.95,
      v: 0.9 + Math.random() * 1.6,
      neon: Math.random() < 0.55,
    }));

    const inicio = performance.now();
    let raf = 0;
    const desenhar = (agora: number) => {
      const t = (agora - inicio) / 1000;
      ctx.fillStyle = `rgba(8,9,11,${t < 0.08 ? 1 : 0.38})`;
      ctx.fillRect(0, 0, w, h);

      // molduras do tamanho da tela passando pela câmera
      for (let k = 0; k < 7; k++) {
        const f = ((t * 1.6 + k / 7) % 1);
        const s = Math.pow(f, 2.4);
        const rw = w * s * 1.4;
        const rh = h * s * 1.4;
        ctx.strokeStyle = `rgba(215,255,60,${0.55 * (1 - f) * Math.min(t * 4, 1)})`;
        ctx.lineWidth = 1 + s * 3;
        ctx.strokeRect(cx - rw / 2, cy - rh / 2, rw, rh);
      }

      // riscos de dados
      for (const r of riscos) {
        r.z += r.v * 0.016;
        if (r.z > 1) {
          r.z = 0.05;
          r.a = Math.random() * Math.PI * 2;
        }
        const d1 = Math.pow(r.z, 2.2) * raio;
        const d2 = Math.pow(Math.max(r.z - 0.07 * r.v, 0), 2.2) * raio;
        ctx.strokeStyle = r.neon ? `rgba(215,255,60,${0.25 + r.z * 0.75})` : `rgba(233,236,239,${0.15 + r.z * 0.6})`;
        ctx.lineWidth = 0.6 + r.z * 2.2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(r.a) * d2, cy + Math.sin(r.a) * d2);
        ctx.lineTo(cx + Math.cos(r.a) * d1, cy + Math.sin(r.a) * d1);
        ctx.stroke();
      }
      if (t < 1.6) raf = requestAnimationFrame(desenhar);
    };
    raf = requestAnimationFrame(desenhar);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <motion.canvas
      ref={ref}
      className="absolute inset-0 h-full w-full"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.15 }}
    />
  );
}
