"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";

// Abertura do site: um monitor numa sala escura. Conforme a pessoa rola,
// a câmera entra na tela até ela ocupar tudo, e o site "de dentro do computador" começa.

const LINHAS = [
  "> boot bruno_leal.sys",
  "> carregando módulos: next.js, react, claude_ai, godot",
  "> verificando projetos ........ 12 ok",
  "> conexão com Sorocaba_SP ...... ok",
  "> role para entrar no sistema",
];

function Linha({ texto, i, progresso }: { texto: string; i: number; progresso: MotionValue<number> }) {
  // cada linha aparece num ponto do começo da rolagem (a primeira já está lá)
  const opacidade = useTransform(progresso, [i * 0.03, i * 0.03 + 0.02], [i === 0 ? 1 : 0, 1]);
  return (
    <motion.p style={{ opacity: i < 2 ? 1 : opacidade }} className={i === LINHAS.length - 1 ? "text-neon" : ""}>
      {texto}
      {i === LINHAS.length - 1 && <span className="pisca">_</span>}
    </motion.p>
  );
}

export default function Entrada() {
  const reduzido = useReducedMotion();
  const alvo = useRef<HTMLDivElement | null>(null);
  const tela = useRef<HTMLDivElement | null>(null);
  const caixa = useRef<HTMLDivElement | null>(null);
  const escalaFinal = useRef(6);
  const [origemY, setOrigemY] = useState("40%");

  const { scrollYProgress } = useScroll({ target: alvo, offset: ["start start", "end end"] });

  // quanto a tela precisa crescer para cobrir a janela inteira
  useEffect(() => {
    const medir = () => {
      const el = tela.current;
      if (!el) return;
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      if (!w || !h) return;
      escalaFinal.current = Math.max(window.innerWidth / w, window.innerHeight / h) * 1.08;
      // a câmera entra pelo centro da tela, não pelo centro do monitor com o pé
      const c = caixa.current?.getBoundingClientRect();
      const t = el.getBoundingClientRect();
      if (c && c.height) setOrigemY(`${((t.top + t.height / 2 - c.top) / c.height) * 100}%`);
    };
    medir();
    window.addEventListener("resize", medir);
    return () => window.removeEventListener("resize", medir);
  }, []);

  // fica parado no começo, depois acelera para dentro da tela (curva exponencial parece uma câmera entrando)
  const escala = useTransform(scrollYProgress, (p) => {
    const t = Math.min(Math.max((p - 0.15) / 0.7, 0), 1);
    return Math.pow(escalaFinal.current, t);
  });
  const textoSome = useTransform(scrollYProgress, [0.45, 0.65], [1, 0]);
  const salaSome = useTransform(scrollYProgress, [0.2, 0.6], [1, 0]);
  const brilho = useTransform(scrollYProgress, [0.6, 0.9], [0, 1]);
  const dicaSome = useTransform(scrollYProgress, [0, 0.08], [1, 0]);

  if (reduzido) return null;

  return (
    <div ref={alvo} className="relative h-[280vh]" aria-hidden="true">
      <div className="sticky top-0 flex h-[100svh] items-center justify-center overflow-hidden bg-[#050607]">
        {/* luz da tela batendo na sala */}
        <motion.div
          style={{ opacity: salaSome }}
          className="pointer-events-none absolute left-1/2 top-[45%] h-[70vh] w-[90vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-neon/[0.06] blur-3xl"
        />

        <motion.div ref={caixa} style={{ scale: escala, originY: origemY }} className="relative flex flex-col items-center will-change-transform">
          {/* monitor */}
          <div className="rounded-[14px] bg-[#1a1d22] p-3 shadow-[0_40px_80px_rgba(0,0,0,0.6)] ring-1 ring-white/10 sm:p-4">
            <div
              ref={tela}
              className="grade relative aspect-[16/10] w-[78vw] max-w-[760px] overflow-hidden rounded-[6px] bg-fundo sm:w-[64vw]"
            >
              <motion.div style={{ opacity: textoSome }} className="absolute inset-0 p-4 font-mono text-[9px] leading-relaxed text-texto-2 sm:p-7 sm:text-sm">
                <div className="mb-3 flex items-center gap-1.5 sm:mb-5">
                  <span className="h-2 w-2 rounded-full bg-alerta" />
                  <span className="h-2 w-2 rounded-full bg-neon" />
                  <span className="h-2 w-2 rounded-full bg-texto/30" />
                  <span className="ml-2 text-apagado">terminal — bruno@leal</span>
                </div>
                {LINHAS.map((l, i) => (
                  <Linha key={l} texto={l} i={i} progresso={scrollYProgress} />
                ))}
                <p className="mt-4 text-[2.4em] font-bold leading-none text-texto sm:mt-6">
                  BRUNO<span className="text-neon">_</span>LEAL
                </p>
              </motion.div>
              {/* clarão ao atravessar a tela */}
              <motion.div style={{ opacity: brilho }} className="absolute inset-0 bg-fundo" />
              <div className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(to_bottom,rgba(255,255,255,0.03)_0_1px,transparent_1px_3px)]" />
            </div>
            <div className="mt-2 flex justify-center sm:mt-3">
              <span className="h-1.5 w-1.5 rounded-full bg-neon shadow-[0_0_6px_#d7ff3c]" />
            </div>
          </div>
          {/* pé do monitor */}
          <motion.div style={{ opacity: salaSome }} className="flex flex-col items-center">
            <div className="h-10 w-16 bg-gradient-to-b from-[#16181c] to-[#0f1114] sm:h-14 sm:w-24" />
            <div className="h-2 w-40 rounded-t-md bg-[#1a1d22] sm:w-56" />
          </motion.div>
        </motion.div>

        <motion.p
          style={{ opacity: dicaSome }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 font-mono text-xs uppercase tracking-[0.3em] text-apagado"
        >
          role para entrar ↓
        </motion.p>
      </div>
    </div>
  );
}
