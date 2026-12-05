"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

// "Bit", o alienzinho do site: de vez em quando surge do fundo preto num círculo
// que abre e fecha, como no encerramento dos desenhos antigos, e solta uma frase de um grande pensador.

const FRASES = [
  { texto: "Só sei que nada sei.", autor: "Sócrates" },
  { texto: "Somos aquilo que fazemos repetidamente. A excelência, então, não é um ato, mas um hábito.", autor: "Aristóteles" },
  { texto: "Nenhum homem entra duas vezes no mesmo rio.", autor: "Heráclito" },
  { texto: "Não é porque as coisas são difíceis que não ousamos; é porque não ousamos que elas são difíceis.", autor: "Sêneca" },
  { texto: "A sorte é o que acontece quando a preparação encontra a oportunidade.", autor: "Sêneca" },
  { texto: "Não importa o quão devagar você vá, desde que não pare.", autor: "Confúcio" },
  { texto: "A simplicidade é o último grau de sofisticação.", autor: "Leonardo da Vinci" },
  { texto: "A felicidade da sua vida depende da qualidade dos seus pensamentos.", autor: "Marco Aurélio" },
  { texto: "Penso, logo existo.", autor: "René Descartes" },
  { texto: "O começo é a parte mais importante do trabalho.", autor: "Platão" },
  { texto: "Conhece-te a ti mesmo.", autor: "Inscrição de Delfos" },
  { texto: "Tudo flui.", autor: "Heráclito" },
  { texto: "Eppur si muove. (E, no entanto, ela se move.)", autor: "Galileu Galilei" },
  { texto: "Quem tem um porquê para viver suporta quase qualquer como.", autor: "Friedrich Nietzsche" },
  { texto: "A imaginação é mais importante que o conhecimento.", autor: "Albert Einstein" },
];

const LADOS = ["esquerda", "direita"] as const;

function Bit({ falando }: { falando: boolean }) {
  return (
    <svg viewBox="0 0 120 130" className="h-full w-full drop-shadow-[0_0_12px_rgba(59,130,246,0.6)]" aria-hidden="true">
      {/* antena */}
      <motion.g
        animate={{ rotate: [0, 12, -10, 0] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        style={{ originX: "60px", originY: "34px" }}
      >
        <line x1="60" y1="34" x2="60" y2="12" stroke="#60a5fa" strokeWidth="4" strokeLinecap="round" />
        <circle cx="60" cy="9" r="7" fill="#93c5fd">
          <animate attributeName="opacity" values="1;0.4;1" dur="1.2s" repeatCount="indefinite" />
        </circle>
      </motion.g>

      {/* corpo */}
      <ellipse cx="60" cy="112" rx="30" ry="16" fill="#1d4ed8" />
      {/* cabeça */}
      <ellipse cx="60" cy="70" rx="44" ry="40" fill="#3b82f6" />
      <ellipse cx="46" cy="50" rx="14" ry="8" fill="#93c5fd" opacity="0.35" />

      {/* olhos */}
      <ellipse cx="44" cy="68" rx="12" ry="14" fill="white" />
      <ellipse cx="76" cy="68" rx="12" ry="14" fill="white" />
      <motion.g animate={{ x: [0, 3, -3, 0] }} transition={{ duration: 3, repeat: Infinity }}>
        <circle cx="46" cy="70" r="6" fill="#0b1220" />
        <circle cx="78" cy="70" r="6" fill="#0b1220" />
        <circle cx="48" cy="67" r="2" fill="white" />
        <circle cx="80" cy="67" r="2" fill="white" />
      </motion.g>
      {/* piscada */}
      <motion.rect
        x="30" y="52" width="60" height="32" fill="#3b82f6"
        animate={{ scaleY: [0, 0, 1, 0, 0] }}
        transition={{ duration: 4, repeat: Infinity, times: [0, 0.9, 0.93, 0.96, 1] }}
        style={{ originY: "52px" }}
      />

      {/* bochechas */}
      <circle cx="30" cy="86" r="5" fill="#f9a8d4" opacity="0.55" />
      <circle cx="90" cy="86" r="5" fill="#f9a8d4" opacity="0.55" />

      {/* boca */}
      <motion.ellipse
        cx="60" cy="92" rx="9" fill="#0b1220"
        animate={falando ? { ry: [2, 6, 3, 7, 2] } : { ry: 2 }}
        transition={falando ? { duration: 0.6, repeat: Infinity } : {}}
      />

      {/* mãozinha acenando */}
      <motion.g
        animate={{ rotate: [0, -25, 10, -25, 0] }}
        transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 0.6 }}
        style={{ originX: "100px", originY: "104px" }}
      >
        <line x1="88" y1="106" x2="106" y2="92" stroke="#1d4ed8" strokeWidth="6" strokeLinecap="round" />
        <circle cx="108" cy="90" r="6" fill="#3b82f6" />
      </motion.g>
    </svg>
  );
}

export default function Bichinho({ pausado }: { pausado: boolean }) {
  const [aparicao, setAparicao] = useState<{ frase: (typeof FRASES)[number]; lado: (typeof LADOS)[number]; id: number } | null>(null);

  // agenda as aparições: a primeira depois de ~20s, depois a cada 45–90s
  useEffect(() => {
    if (pausado) {
      setAparicao(null);
      return;
    }
    let timer: ReturnType<typeof setTimeout>;
    let primeira = true;

    const agendar = () => {
      // ?bit=1 na URL faz ele aparecer logo (bom para testar)
      const teste = new URLSearchParams(window.location.search).has("bit");
      const espera = primeira ? (teste ? 2500 : 20000) : teste ? 12000 : 45000 + Math.random() * 45000;
      primeira = false;
      timer = setTimeout(() => {
        setAparicao({
          frase: FRASES[Math.floor(Math.random() * FRASES.length)],
          lado: LADOS[Math.floor(Math.random() * LADOS.length)],
          id: Date.now(),
        });
        timer = setTimeout(() => {
          setAparicao(null);
          agendar();
        }, 9000);
      }, espera);
    };

    agendar();
    return () => clearTimeout(timer);
  }, [pausado]);

  const esquerda = aparicao?.lado === "esquerda";

  return (
    <AnimatePresence>
      {aparicao && (
        <motion.div
          key={aparicao.id}
          className={`fixed bottom-20 z-30 flex items-end gap-3 md:bottom-28 ${esquerda ? "left-3 md:left-36 flex-row" : "right-3 md:right-36 flex-row-reverse"}`}
          onClick={() => setAparicao(null)}
        >
          {/* círculo que abre e fecha (íris) */}
          <motion.div
            initial={{ clipPath: "circle(0% at 50% 50%)" }}
            animate={{ clipPath: "circle(50% at 50% 50%)" }}
            exit={{ clipPath: "circle(0% at 50% 50%)" }}
            transition={{ duration: 0.7, ease: [0.65, 0, 0.35, 1] }}
            className="relative h-28 w-28 shrink-0 overflow-hidden rounded-full border-2 border-blue-400 bg-gradient-to-b from-[#0b1a33] to-black shadow-[0_0_40px_rgba(59,130,246,0.55)] md:h-36 md:w-36"
          >
            <motion.div
              initial={{ y: "70%" }}
              animate={{ y: "12%" }}
              exit={{ y: "80%" }}
              transition={{ delay: 0.45, type: "spring", stiffness: 160, damping: 12 }}
              className="absolute inset-x-3 bottom-0 top-2"
            >
              <Bit falando />
            </motion.div>
          </motion.div>

          {/* balão com a frase */}
          <motion.div
            initial={{ opacity: 0, scale: 0.6, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={{ delay: 0.9, type: "spring", stiffness: 220, damping: 18 }}
            className={`relative mb-16 max-w-[200px] rounded-2xl border border-blue-400/60 bg-black/90 px-4 py-3 text-left shadow-[0_0_24px_rgba(59,130,246,0.35)] backdrop-blur-sm sm:max-w-[260px] ${esquerda ? "origin-bottom-left" : "origin-bottom-right"}`}
          >
            <p className="text-sm leading-snug text-white">“{aparicao.frase.texto}”</p>
            <p className="mt-2 text-xs font-semibold uppercase tracking-[0.15em] text-blue-300">— {aparicao.frase.autor}</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
