"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useAnimate } from "framer-motion";

// O nome "BRUNO LEAL" com um fantasminha 2D que, de vez em quando, aparece flutuando,
// passa voando por cima das letras (assustando algumas delas) e vai embora soltando uma frase.
// Para ver logo: ?bit=1 na URL.

const NOME = "BRUNO LEAL";
const TINTA = "#0b0b0b";

const FRASES = [
  { texto: "Só sei que nada sei.", autor: "Sócrates" },
  { texto: "Conhece-te a ti mesmo.", autor: "Delfos" },
  { texto: "Tudo flui.", autor: "Heráclito" },
  { texto: "Penso, logo existo.", autor: "Descartes" },
  { texto: "A simplicidade é o último grau de sofisticação.", autor: "Da Vinci" },
  { texto: "Não importa o quão devagar você vá, desde que não pare.", autor: "Confúcio" },
  { texto: "O começo é a parte mais importante do trabalho.", autor: "Platão" },
  { texto: "A sorte é o que acontece quando a preparação encontra a oportunidade.", autor: "Sêneca" },
  { texto: "A excelência não é um ato, mas um hábito.", autor: "Aristóteles" },
  { texto: "Nenhum homem entra duas vezes no mesmo rio.", autor: "Heráclito" },
  { texto: "E, no entanto, ela se move.", autor: "Galileu" },
  { texto: "A imaginação é mais importante que o conhecimento.", autor: "Einstein" },
];

/* ---------- fantasma 2D (original, estilo desenho: contorno grosso) ---------- */

// barra de baixo ondulando: dois quadros com os mesmos comandos, o SVG interpola entre eles
const ONDA_A = "M6 22 a14 14 0 0 1 28 0 v18 q-2.33 4 -4.67 0 q-2.33 -3 -4.67 0 q-2.33 4 -4.67 0 q-2.33 -3 -4.67 0 q-2.33 4 -4.67 0 q-2.33 -3 -4.67 0 z";
const ONDA_B = "M6 22 a14 14 0 0 1 28 0 v18 q-2.33 -3 -4.67 0 q-2.33 4 -4.67 0 q-2.33 -3 -4.67 0 q-2.33 4 -4.67 0 q-2.33 -3 -4.67 0 q-2.33 4 -4.67 0 z";

const Fantasma = () => (
  <svg viewBox="0 0 40 48" className="h-full w-full overflow-visible" aria-hidden="true">
    {/* bracinho de trás */}
    <path d="M7 27 q-5 1 -5 6" stroke={TINTA} strokeWidth="4.6" fill="none" strokeLinecap="round" />
    <path d="M7 27 q-5 1 -5 6" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round" />
    {/* corpo */}
    <path d={ONDA_A} fill="white" stroke={TINTA} strokeWidth="2.8" strokeLinejoin="round">
      <animate attributeName="d" values={`${ONDA_A};${ONDA_B};${ONDA_A}`} dur="0.9s" repeatCount="indefinite" />
    </path>
    {/* brilho */}
    <path d="M11 17 q2 -5 7 -6" stroke="#dbeafe" strokeWidth="2.4" fill="none" strokeLinecap="round" />
    {/* olhos olhando pra frente (direita) */}
    <ellipse cx="18" cy="22" rx="2.6" ry="3.6" fill={TINTA} />
    <ellipse cx="27" cy="22" rx="2.6" ry="3.6" fill={TINTA} />
    <circle cx="19" cy="20.6" r="0.9" fill="white" />
    <circle cx="28" cy="20.6" r="0.9" fill="white" />
    <ellipse cx="14" cy="28.5" rx="2.4" ry="1.5" fill="#f9a8d4" />
    <ellipse cx="31" cy="28.5" rx="2.4" ry="1.5" fill="#f9a8d4" />
    <ellipse cx="22.5" cy="29.5" rx="2" ry="2.6" fill={TINTA} />
    {/* bracinho da frente, acenando */}
    <g>
      <path d="M33 27 q5 0 6 -5" stroke={TINTA} strokeWidth="4.6" fill="none" strokeLinecap="round" />
      <path d="M33 27 q5 0 6 -5" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round" />
      <animateTransform attributeName="transform" type="rotate" values="0 33 27;-18 33 27;0 33 27" dur="0.9s" repeatCount="indefinite" />
    </g>
  </svg>
);

/* ---------- componente ---------- */

type Aparicao = { id: number; frase: (typeof FRASES)[number]; daEsquerda: boolean };

const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));
const sorteio = <T,>(lista: T[]) => lista[Math.floor(Math.random() * lista.length)];
const novaAparicao = (): Aparicao => ({ id: Date.now(), frase: sorteio(FRASES), daEsquerda: Math.random() < 0.5 });

export default function NomeAnimado({ className, ativo }: { className: string; ativo: boolean }) {
  const h1Ref = useRef<HTMLHeadingElement | null>(null);
  const letrasRef = useRef<(HTMLSpanElement | null)[]>([]);
  const corpoRef = useRef<HTMLDivElement | null>(null);
  const proximoRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [scope, animate] = useAnimate<HTMLDivElement>();

  const [aparicao, setAparicao] = useState<Aparicao | null>(null);
  const [tamanho, setTamanho] = useState(28);
  const [falando, setFalando] = useState(false);
  const [baloesADireita, setBaloesADireita] = useState(false);

  // agenda a primeira aparição
  useEffect(() => {
    if (!ativo) {
      setAparicao(null);
      setFalando(false);
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const teste = new URLSearchParams(window.location.search).has("bit");
    const timer = setTimeout(() => setAparicao(novaAparicao()), aparicao === null ? (teste ? 2500 : 12000 + Math.random() * 10000) : 0);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ativo]);

  // roteiro de cada aparição
  useEffect(() => {
    if (!aparicao || !ativo) return;
    let cancelado = false;
    const h1 = h1Ref.current;
    const fantasma = scope.current;
    const corpo = corpoRef.current;
    if (!h1 || !fantasma || !corpo) return;

    const resetarLetras = () =>
      letrasRef.current.forEach((el) => el && animate(el, { x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 }, { duration: 0.2 }));

    const rodar = async () => {
      const base = h1.getBoundingClientRect();
      const letras = letrasRef.current
        .map((el, i) => {
          if (!el || NOME[i] === " ") return null;
          const r = el.getBoundingClientRect();
          const estilo = getComputedStyle(el);
          const fonte = parseFloat(estilo.fontSize);
          const espaco = parseFloat(estilo.letterSpacing) || 0; // o espaçamento fica à direita da letra
          const altLetra = fonte * 0.72; // altura visível de uma maiúscula
          const topoLetra = r.top - base.top + (r.height - altLetra) / 2;
          return { el, cx: r.left - base.left + (r.width - espaco) / 2, topo: topoLetra, alt: altLetra };
        })
        .filter((l): l is NonNullable<typeof l> => l !== null);
      if (!letras.length) return;

      const alt = letras[0].alt * 1.1; // fantasma do tamanho de uma letra
      const larg = alt / 1.2;
      setTamanho(larg);
      await espera(30);

      const ordem = aparicao.daEsquerda ? letras : [...letras].reverse();
      const dir = aparicao.daEsquerda ? 1 : -1;
      corpo.style.setProperty("--vira", dir === 1 ? "1" : "-1");

      // flutua logo acima da letra
      const acima = (l: (typeof letras)[number]) => ({ x: l.cx - larg / 2, y: l.topo - alt * 0.9 });
      let atual = { x: 0, y: 0 };
      const voar = async (para: { x: number; y: number }, dur: number, ease: "linear" | "easeOut" | "easeIn" | "easeInOut" = "linear") => {
        await animate(fantasma, { x: para.x, y: para.y }, { duration: dur, ease });
        atual = para;
      };
      // a letra sente o arrepio quando o fantasma passa
      const arrepio = (letra: HTMLSpanElement) =>
        animate(letra, { y: [0, -alt * 0.08, 0], rotate: [0, -5 * dir, 4 * dir, 0], opacity: [1, 0.6, 1] }, { duration: 0.5 });

      // entra flutuando de fora do nome, aparecendo aos poucos
      const primeiro = acima(ordem[0]);
      atual = { x: primeiro.x - dir * larg * 4, y: primeiro.y - alt * 0.6 };
      await animate(fantasma, { x: atual.x, y: atual.y, opacity: 0 }, { duration: 0 });
      animate(fantasma, { opacity: 0.92 }, { duration: 0.7 });
      await voar(primeiro, 0.9, "easeOut");

      // escolhe 1 ou 2 letras do meio para "assombrar"
      const meio = ordem.slice(1, -1).map((_, i) => i + 1);
      const sustos = new Map<number, string>();
      const tipos = ["bu", "atravessa", "some", "gira"];
      for (let k = 0; k < (Math.random() < 0.5 ? 1 : 2) && meio.length; k++) {
        const idx = meio.splice(Math.floor(Math.random() * meio.length), 1)[0];
        sustos.set(idx, sorteio(tipos));
      }

      for (let i = 0; i < ordem.length; i++) {
        if (cancelado) return;
        const letra = ordem[i];
        if (i > 0) await voar(acima(letra), 0.4);
        arrepio(letra.el);

        const tipo = sustos.get(i);
        if (tipo === "bu") {
          // estufa e dá um susto: a letra pula de medo
          await espera(120);
          animate(corpo, { scale: [1, 1.4, 1] }, { duration: 0.55 });
          await animate(letra.el, { y: [0, -alt * 0.55, 0], rotate: [0, -14 * dir, 0] }, { duration: 0.6, ease: "easeOut" });
        } else if (tipo === "atravessa") {
          // desce atravessando a letra, que fica transparente
          const dentro = { x: atual.x, y: letra.topo + letra.alt / 2 - alt / 2 };
          const volta = atual;
          animate(fantasma, { opacity: 0.5 }, { duration: 0.3 });
          animate(letra.el, { opacity: [1, 0.25, 0.25, 1], scale: [1, 0.92, 0.92, 1] }, { duration: 0.95, times: [0, 0.3, 0.7, 1] });
          await voar(dentro, 0.35, "easeInOut");
          await espera(200);
          animate(fantasma, { opacity: 0.92 }, { duration: 0.3 });
          await voar(volta, 0.35, "easeInOut");
        } else if (tipo === "some") {
          // some e reaparece na próxima letra
          const proxima = ordem[i + 1];
          if (proxima) {
            await animate(fantasma, { opacity: 0 }, { duration: 0.25 });
            const destino = acima(proxima);
            await animate(fantasma, { x: destino.x, y: destino.y }, { duration: 0 });
            atual = destino;
            await espera(250);
            animate(fantasma, { opacity: 0.92 }, { duration: 0.3 });
            arrepio(proxima.el);
            i++;
          }
        } else if (tipo === "gira") {
          // dá uma cambalhota no ar
          await animate(corpo, { rotate: [0, 360 * dir] }, { duration: 0.7, ease: "easeInOut" });
          animate(corpo, { rotate: 0 }, { duration: 0 });
        }
        await espera(40);
      }
      if (cancelado) return;

      // para na última letra e solta a frase
      setBaloesADireita(atual.x > base.width / 2);
      setFalando(true);
      await espera(Math.min(2200 + aparicao.frase.texto.length * 45, 5200));
      setFalando(false);
      await espera(250);
      if (cancelado) return;

      // vai embora subindo e sumindo
      animate(fantasma, { opacity: 0 }, { duration: 0.8 });
      await voar({ x: atual.x + dir * larg * 4, y: atual.y - alt * 1.5 }, 0.9, "easeIn");
    };

    rodar().finally(() => {
      if (cancelado) return;
      resetarLetras();
      setAparicao(null);
      // próxima aparição
      const teste = new URLSearchParams(window.location.search).has("bit");
      proximoRef.current = setTimeout(() => setAparicao(novaAparicao()), teste ? 6000 : 30000 + Math.random() * 30000);
    });

    return () => {
      cancelado = true;
      resetarLetras();
      setFalando(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aparicao?.id, ativo]);

  useEffect(() => () => {
    if (proximoRef.current) clearTimeout(proximoRef.current);
  }, []);
  useEffect(() => {
    if (!ativo && proximoRef.current) clearTimeout(proximoRef.current);
  }, [ativo]);

  return (
    <motion.h1
      ref={h1Ref}
      initial={{ opacity: 0, y: -50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1 }}
      className={className}
      aria-label={NOME}
    >
      {NOME.split("").map((c, i) => (
        <span
          key={i}
          ref={(el) => {
            letrasRef.current[i] = el;
          }}
          className={c === " " ? undefined : "inline-block"}
          aria-hidden="true"
        >
          {c}
        </span>
      ))}

      {/* fantasminha */}
      <div
        ref={scope}
        className="pointer-events-none absolute left-0 top-0 tracking-normal"
        style={{ width: tamanho, height: tamanho * 1.2, opacity: 0, visibility: aparicao ? "visible" : "hidden" }}
        aria-hidden="true"
      >
        <AnimatePresence>
          {falando && aparicao && (
            <motion.div
              key="balao"
              initial={{ opacity: 0, scale: 0.4, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.4 }}
              transition={{ type: "spring", stiffness: 320, damping: 20 }}
              className={`absolute bottom-full mb-2 w-max max-w-[150px] sm:max-w-[200px] rounded-xl border-2 border-black bg-white px-2.5 py-1.5 text-left font-sans shadow-[2px_2px_0_#0b0b0b] ${
                baloesADireita ? "right-0 origin-bottom-right" : "left-0 origin-bottom-left"
              }`}
            >
              <span
                className={`absolute -bottom-[7px] h-3 w-3 rotate-45 border-b-2 border-r-2 border-black bg-white ${baloesADireita ? "right-2" : "left-2"}`}
              />
              <p className="relative text-[10px] sm:text-xs font-semibold normal-case leading-tight text-black" style={{ letterSpacing: 0 }}>
                “{aparicao.frase.texto}”
              </p>
              <p className="relative mt-0.5 text-[8px] sm:text-[10px] font-bold uppercase text-brasa" style={{ letterSpacing: "0.08em" }}>
                {aparicao.frase.autor}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <div ref={corpoRef} className="h-full w-full" style={{ transformOrigin: "50% 60%" }}>
          {/* flutua para cima e para baixo o tempo todo */}
          <motion.div
            className="h-full w-full"
            animate={{ y: ["0%", "-14%", "0%"], rotate: [-4, 4, -4] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          >
            <div className="h-full w-full drop-shadow-[3px_4px_0_rgba(20,20,18,0.18)]" style={{ transform: "scaleX(var(--vira, 1))" }}>
              {aparicao && <Fantasma />}
            </div>
          </motion.div>
        </div>
      </div>
    </motion.h1>
  );
}
