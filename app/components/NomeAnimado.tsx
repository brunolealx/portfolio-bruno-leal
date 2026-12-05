"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, AnimatePresence, useAnimate } from "framer-motion";

// O nome "BRUNO LEAL" com um bonequinho do tamanho de uma letra que, de vez em quando,
// aparece, pula de letra em letra, mexe com algumas delas e vai embora soltando uma frase.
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

/* ---------- personagens (originais, estilo desenho: contorno grosso) ---------- */

function Svg({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 40 48" className="h-full w-full overflow-visible" aria-hidden="true">
      {children}
    </svg>
  );
}

const Olhos = ({ y = 20, cor = TINTA }: { y?: number; cor?: string }) => (
  <>
    <ellipse cx="15" cy={y} rx="3.6" ry="4.4" fill="white" stroke={TINTA} strokeWidth="1.8" />
    <ellipse cx="25" cy={y} rx="3.6" ry="4.4" fill="white" stroke={TINTA} strokeWidth="1.8" />
    <circle cx="16" cy={y + 0.8} r="1.8" fill={cor} />
    <circle cx="26" cy={y + 0.8} r="1.8" fill={cor} />
  </>
);

const Robo = () => (
  <Svg>
    <line x1="20" y1="10" x2="20" y2="4" stroke={TINTA} strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="20" cy="3.5" r="2.8" fill="#facc15" stroke={TINTA} strokeWidth="2" />
    <rect x="7" y="9" width="26" height="21" rx="6" fill="#60a5fa" stroke={TINTA} strokeWidth="2.8" />
    <Olhos y={19} />
    <path d="M16 26 h8" stroke={TINTA} strokeWidth="2" strokeLinecap="round" />
    <rect x="12" y="30" width="16" height="11" rx="3" fill="#2563eb" stroke={TINTA} strokeWidth="2.6" />
    <path d="M16 41 v6 M24 41 v6" stroke={TINTA} strokeWidth="3" strokeLinecap="round" />
  </Svg>
);

const Gota = () => (
  <Svg>
    <path d="M20 5 C30 17 36 25 36 34 a16 13 0 0 1 -32 0 C4 25 10 17 20 5 z" fill="#34d399" stroke={TINTA} strokeWidth="2.8" strokeLinejoin="round" />
    <path d="M12 26 q2 -6 6 -9" stroke="white" strokeWidth="2.2" fill="none" strokeLinecap="round" opacity="0.7" />
    <Olhos y={30} />
    <path d="M16 38 q4 3 8 0" stroke={TINTA} strokeWidth="2" fill="none" strokeLinecap="round" />
  </Svg>
);

const Gato = () => (
  <Svg>
    <path d="M33 42 q8 -2 5 -12" stroke={TINTA} strokeWidth="5" fill="none" strokeLinecap="round" />
    <path d="M33 42 q8 -2 5 -12" stroke="#f59e0b" strokeWidth="2.4" fill="none" strokeLinecap="round" />
    <ellipse cx="20" cy="39" rx="11" ry="8" fill="#f59e0b" stroke={TINTA} strokeWidth="2.6" />
    <path d="M7 14 L9 3 L16 9 M33 14 L31 3 L24 9" fill="#f59e0b" stroke={TINTA} strokeWidth="2.4" strokeLinejoin="round" />
    <ellipse cx="20" cy="19" rx="14" ry="12" fill="#f59e0b" stroke={TINTA} strokeWidth="2.8" />
    <Olhos y={18} />
    <path d="M18.5 23 l1.5 1.5 l1.5 -1.5" stroke={TINTA} strokeWidth="1.6" fill="#fb7185" strokeLinejoin="round" />
    <path d="M4 21 h6 M4 24 l6 -1 M36 21 h-6 M36 24 l-6 -1" stroke={TINTA} strokeWidth="1.2" strokeLinecap="round" />
    <path d="M15 46 v1 M25 46 v1" stroke={TINTA} strokeWidth="3" strokeLinecap="round" />
  </Svg>
);

const Astronauta = () => (
  <Svg>
    <rect x="5" y="26" width="6" height="12" rx="2" fill="#cbd5e1" stroke={TINTA} strokeWidth="2.2" />
    <rect x="9" y="28" width="22" height="14" rx="5" fill="white" stroke={TINTA} strokeWidth="2.6" />
    <circle cx="20" cy="16" r="13" fill="white" stroke={TINTA} strokeWidth="2.8" />
    <rect x="10" y="10" width="20" height="13" rx="6" fill="#1e3a8a" stroke={TINTA} strokeWidth="2.2" />
    <path d="M13 14 q3 -2 6 -1" stroke="#93c5fd" strokeWidth="2" fill="none" strokeLinecap="round" />
    <circle cx="16" cy="17" r="1.6" fill="#93c5fd" />
    <circle cx="24" cy="17" r="1.6" fill="#93c5fd" />
    <path d="M15 42 v5 M25 42 v5" stroke={TINTA} strokeWidth="3.2" strokeLinecap="round" />
  </Svg>
);

const Fantasma = () => (
  <Svg>
    <path d="M6 22 a14 14 0 0 1 28 0 v22 l-4.6 -3.5 l-4.6 3.5 l-4.8 -3.5 l-4.6 3.5 l-4.8 -3.5 l-4.6 3.5 z" fill="white" stroke={TINTA} strokeWidth="2.8" strokeLinejoin="round" />
    <ellipse cx="15" cy="22" rx="2.6" ry="3.6" fill={TINTA} />
    <ellipse cx="25" cy="22" rx="2.6" ry="3.6" fill={TINTA} />
    <ellipse cx="11" cy="29" rx="2.6" ry="1.6" fill="#f9a8d4" />
    <ellipse cx="29" cy="29" rx="2.6" ry="1.6" fill="#f9a8d4" />
    <ellipse cx="20" cy="30" rx="2.2" ry="2.8" fill={TINTA} />
  </Svg>
);

const PERSONAGENS = [Robo, Gota, Gato, Astronauta, Fantasma];

/* ---------- componente ---------- */

type Aparicao = { id: number; personagem: number; frase: (typeof FRASES)[number]; daEsquerda: boolean };

const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));
const sorteio = <T,>(lista: T[]) => lista[Math.floor(Math.random() * lista.length)];

export default function NomeAnimado({ className, ativo }: { className: string; ativo: boolean }) {
  const h1Ref = useRef<HTMLHeadingElement | null>(null);
  const letrasRef = useRef<(HTMLSpanElement | null)[]>([]);
  const corpoRef = useRef<HTMLDivElement | null>(null);
  const [scope, animate] = useAnimate<HTMLDivElement>();

  const [aparicao, setAparicao] = useState<Aparicao | null>(null);
  const [tamanho, setTamanho] = useState(28);
  const [falando, setFalando] = useState(false);
  const [baloesADireita, setBaloesADireita] = useState(false);

  // agenda as aparições
  useEffect(() => {
    if (!ativo) {
      setAparicao(null);
      setFalando(false);
      return;
    }
    const teste = new URLSearchParams(window.location.search).has("bit");
    const timer = setTimeout(
      () =>
        setAparicao({
          id: Date.now(),
          personagem: Math.floor(Math.random() * PERSONAGENS.length),
          frase: sorteio(FRASES),
          daEsquerda: Math.random() < 0.5,
        }),
      aparicao === null ? (teste ? 2500 : 12000 + Math.random() * 10000) : 0,
    );
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ativo]);

  // roteiro de cada aparição
  useEffect(() => {
    if (!aparicao || !ativo) return;
    let cancelado = false;
    const h1 = h1Ref.current;
    const boneco = scope.current;
    const corpo = corpoRef.current;
    if (!h1 || !boneco || !corpo) return;

    const resetarLetras = () =>
      letrasRef.current.forEach((el) => el && animate(el, { x: 0, y: 0, rotate: 0, scaleY: 1, opacity: 1 }, { duration: 0.2 }));

    const rodar = async () => {
      const base = h1.getBoundingClientRect();
      const letras = letrasRef.current
        .map((el, i) => {
          if (!el || NOME[i] === " ") return null;
          const r = el.getBoundingClientRect();
          const fonte = parseFloat(getComputedStyle(el).fontSize);
          const altLetra = fonte * 0.72; // altura visível de uma maiúscula
          const topoLetra = r.top - base.top + (r.height - altLetra) / 2;
          return { el, cx: r.left - base.left + (r.width - fonte * 0.12) / 2, topo: topoLetra, alt: altLetra };
        })
        .filter((l): l is NonNullable<typeof l> => l !== null);
      if (!letras.length) return;

      const alt = letras[0].alt * 1.15; // boneco do tamanho de uma letra
      const larg = alt / 1.2;
      setTamanho(larg);
      await espera(30);

      const ordem = aparicao.daEsquerda ? letras : [...letras].reverse();
      const dir = aparicao.daEsquerda ? 1 : -1;
      corpo.style.setProperty("--vira", dir === 1 ? "1" : "-1");

      const pos = (l: (typeof letras)[number]) => ({ x: l.cx - larg / 2, y: l.topo - alt + 1 });

      // entra pulando de fora do nome
      const primeiro = pos(ordem[0]);
      let atual = { x: primeiro.x - dir * larg * 4, y: primeiro.y + alt * 0.6 };
      await animate(boneco, { x: atual.x, y: atual.y, opacity: 0 }, { duration: 0 });
      await animate(boneco, { opacity: 1 }, { duration: 0.15 });

      const pular = async (para: { x: number; y: number }, altura = alt * 1.1, dur = 0.42) => {
        const pico = Math.min(atual.y, para.y) - altura;
        animate(corpo, { scaleY: [1, 1.15, 1], scaleX: [1, 0.9, 1] }, { duration: dur * 0.6 });
        await animate(
          boneco,
          { x: [atual.x, para.x], y: [atual.y, pico, para.y] },
          { x: { duration: dur, ease: "linear" }, y: { duration: dur, times: [0, 0.45, 1], ease: ["easeOut", "easeIn"] } },
        );
        atual = para;
      };
      const pousar = (letra?: HTMLSpanElement) => {
        animate(corpo, { scaleY: [1, 0.72, 1.08, 1], scaleX: [1, 1.25, 0.92, 1] }, { duration: 0.3 });
        if (letra) animate(letra, { y: [0, alt * 0.12, 0], scaleY: [1, 0.9, 1] }, { duration: 0.28 });
      };

      // escolhe 1 ou 2 letras do meio para "interagir"
      const meio = ordem.slice(1, -1).map((_, i) => i + 1);
      const interacoes = new Map<number, string>();
      const tipos = ["derruba", "pisa", "tropeca", "danca"];
      for (let k = 0; k < (Math.random() < 0.5 ? 1 : 2) && meio.length; k++) {
        const idx = meio.splice(Math.floor(Math.random() * meio.length), 1)[0];
        interacoes.set(idx, sorteio(tipos));
      }

      for (let i = 0; i < ordem.length; i++) {
        if (cancelado) return;
        const letra = ordem[i];
        await pular(pos(letra));
        pousar(letra.el);
        await espera(90);

        const tipo = interacoes.get(i);
        if (tipo === "pisa") {
          for (let k = 0; k < 3; k++) {
            if (cancelado) return;
            await pular(pos(letra), alt * 0.35, 0.22);
            pousar();
            await animate(letra.el, { y: [0, alt * 0.22 * (k + 1), 0] }, { duration: 0.22 });
          }
        } else if (tipo === "tropeca") {
          animate(letra.el, { rotate: [0, 16 * dir, -8 * dir, 0] }, { duration: 0.9 });
          await animate(corpo, { rotate: [0, -25 * dir, 15 * dir, 0] }, { duration: 0.7 });
        } else if (tipo === "danca") {
          await animate(corpo, { rotate: [0, 360] }, { duration: 0.6, ease: "easeInOut" });
          animate(corpo, { rotate: 0 }, { duration: 0 });
          await pular(pos(letra), alt * 0.5, 0.3);
          pousar(letra.el);
        } else if (tipo === "derruba") {
          // a letra treme, ele pula pra próxima e ela cai e depois volta pro lugar
          await animate(letra.el, { rotate: [0, -6, 6, -6, 0] }, { duration: 0.35 });
          const proxima = ordem[i + 1];
          if (proxima) {
            const salto = pular(pos(proxima));
            animate(letra.el, { y: [0, alt * 1.8], rotate: [0, 70 * dir], opacity: [1, 0] }, { duration: 0.5, ease: "easeIn" });
            await salto;
            pousar(proxima.el);
            i++;
            setTimeout(() => {
              if (!cancelado) animate(letra.el, { y: [-alt * 0.8, 0], rotate: 0, opacity: 1 }, { type: "spring", stiffness: 300, damping: 12 });
            }, 900);
          }
        }
        await espera(60);
      }
      if (cancelado) return;

      // para na última letra e solta a frase
      setBaloesADireita(atual.x > base.width / 2);
      setFalando(true);
      await espera(Math.min(2200 + aparicao.frase.texto.length * 45, 5200));
      setFalando(false);
      await espera(250);
      if (cancelado) return;

      // vaza pulando pra fora
      const fora = { x: atual.x + dir * larg * 5, y: atual.y + alt * 2 };
      animate(boneco, { opacity: [1, 1, 0] }, { duration: 0.5, times: [0, 0.7, 1] });
      await pular(fora, alt * 1.4, 0.5);
    };

    rodar().finally(() => {
      if (cancelado) return;
      resetarLetras();
      setAparicao(null);
      // próxima aparição
      const teste = new URLSearchParams(window.location.search).has("bit");
      const t = setTimeout(
        () =>
          setAparicao({
            id: Date.now(),
            personagem: Math.floor(Math.random() * PERSONAGENS.length),
            frase: sorteio(FRASES),
            daEsquerda: Math.random() < 0.5,
          }),
        teste ? 6000 : 30000 + Math.random() * 30000,
      );
      proximoRef.current = t;
    });

    return () => {
      cancelado = true;
      resetarLetras();
      setFalando(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aparicao?.id, ativo]);

  const proximoRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (proximoRef.current) clearTimeout(proximoRef.current);
  }, []);
  useEffect(() => {
    if (!ativo && proximoRef.current) clearTimeout(proximoRef.current);
  }, [ativo]);

  const Personagem = aparicao ? PERSONAGENS[aparicao.personagem] : null;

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
          className="inline-block"
          aria-hidden="true"
        >
          {c === " " ? " " : c}
        </span>
      ))}

      {/* bonequinho */}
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
              <p className="relative mt-0.5 text-[8px] sm:text-[10px] font-bold uppercase text-blue-600" style={{ letterSpacing: "0.08em" }}>
                {aparicao.frase.autor}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <div ref={corpoRef} className="h-full w-full" style={{ transformOrigin: "50% 100%" }}>
          <div className="h-full w-full drop-shadow-[0_0_6px_rgba(59,130,246,0.55)]" style={{ transform: "scaleX(var(--vira, 1))" }}>
            {Personagem && <Personagem />}
          </div>
        </div>
      </div>
    </motion.h1>
  );
}
