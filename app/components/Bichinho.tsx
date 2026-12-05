"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence, animate, useMotionTemplate, useMotionValue } from "framer-motion";

// O mascote do site (coruja robô): de vez em quando surge do fundo preto num círculo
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

function Mascote({ falando }: { falando: boolean }) {
  // a coruja robô: flutua, inclina a cabeça e "fala" com pulinhos enquanto o balão está aberto
  return (
    <motion.div
      className="relative h-full w-full"
      animate={falando ? { y: [0, -4, 0, -2, 0], rotate: [0, -4, 3, -2, 0] } : { rotate: [0, -10, 0] }}
      transition={falando ? { duration: 2.2, repeat: Infinity, ease: "easeInOut" } : { duration: 0.6 }}
      style={{ originY: 1 }}
    >
      <Image
        src="/mascote-coruja.webp"
        alt=""
        fill
        sizes="160px"
        className="object-contain object-bottom drop-shadow-[0_0_10px_rgba(45,212,191,0.55)]"
        draggable={false}
      />
      {/* brilho nas lentes dos óculos */}
      <motion.span
        className="pointer-events-none absolute left-[38%] top-[36%] h-[10%] w-[4%] rotate-45 rounded-full bg-white/90 blur-[1px]"
        animate={{ opacity: [0, 0, 1, 0, 0], x: [0, 0, 6, 12, 12] }}
        transition={{ duration: 3, repeat: Infinity, times: [0, 0.6, 0.7, 0.8, 1] }}
      />
      {/* "fala": ondinhas saindo do microfone */}
      {falando && (
        <motion.span
          className="pointer-events-none absolute left-[22%] top-[58%] h-3 w-3 rounded-full border-2 border-teal-300"
          animate={{ scale: [0.4, 1.6], opacity: [0.9, 0] }}
          transition={{ duration: 0.9, repeat: Infinity, ease: "easeOut" }}
        />
      )}
    </motion.div>
  );
}

export default function Bichinho({ pausado }: { pausado: boolean }) {
  type Aparicao = { frase: (typeof FRASES)[number]; lado: (typeof LADOS)[number]; id: number; saindo: boolean };
  const [aparicao, setAparicao] = useState<Aparicao | null>(null);
  const [irisVisivel, setIrisVisivel] = useState(false);
  const circuloRef = useRef<HTMLDivElement | null>(null);

  // íris de tela cheia: um buraco que fecha em volta do mascote, como no fim dos desenhos antigos
  const cx = useMotionValue(0);
  const cy = useMotionValue(0);
  const raio = useMotionValue(0);
  const fundoIris = useMotionTemplate`radial-gradient(circle at ${cx}px ${cy}px, transparent ${raio}px, #000 calc(${raio}px + 1.5px))`;

  const aparicaoRef = useRef<Aparicao | null>(null);
  useEffect(() => {
    aparicaoRef.current = aparicao;
  }, [aparicao]);

  const sair = useCallback(() => {
    const atual = aparicaoRef.current;
    if (!atual || atual.saindo) return;
    const el = circuloRef.current;
    if (!el) {
      setAparicao(null);
      return;
    }

    const r = el.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height * 0.45;
    const max = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const rosto = r.width * 0.4;

    cx.set(x);
    cy.set(y);
    raio.set(max);
    setIrisVisivel(true);
    setAparicao({ ...atual, saindo: true });

    animate(raio, [max, rosto, rosto, 0], {
      duration: 1.6,
      times: [0, 0.5, 0.8, 1],
      ease: ["easeIn", "linear", "easeIn"],
    }).then(() => {
      setAparicao(null);
      setIrisVisivel(false);
    });
  }, [cx, cy, raio]);

  // agenda as aparições: a primeira depois de ~20s, depois a cada 45–90s
  useEffect(() => {
    if (pausado) {
      setAparicao(null);
      setIrisVisivel(false);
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
          saindo: false,
        });
        timer = setTimeout(() => {
          sair();
          timer = setTimeout(agendar, 2500);
        }, 8000);
      }, espera);
    };

    agendar();
    return () => clearTimeout(timer);
  }, [pausado, sair]);

  const esquerda = aparicao?.lado === "esquerda";

  return (
    <>
      <AnimatePresence>
        {aparicao && (
          <motion.div
            key={aparicao.id}
            exit={{ opacity: 0, transition: { duration: 0 } }}
            className={`fixed bottom-20 z-30 flex items-end gap-3 md:bottom-28 ${esquerda ? "left-3 md:left-36 flex-row" : "right-3 md:right-36 flex-row-reverse"}`}
            onClick={sair}
          >
            {/* círculo onde o mascote aparece */}
            <motion.div
              ref={circuloRef}
              initial={{ clipPath: "circle(0% at 50% 50%)" }}
              animate={{ clipPath: "circle(50% at 50% 50%)" }}
              transition={{ duration: 0.7, ease: [0.65, 0, 0.35, 1] }}
              className="relative h-28 w-28 shrink-0 overflow-hidden rounded-full border-[3px] border-teal-300 bg-[radial-gradient(circle_at_50%_35%,#134e4a,#0b1220_70%)] shadow-[0_0_0_3px_#0b0b0b,0_0_40px_rgba(45,212,191,0.55)] md:h-36 md:w-36"
            >
              <motion.div
                initial={{ y: "80%", scaleX: 1, scaleY: 1 }}
                animate={{ y: ["80%", "-4%", "14%", "10%"], scaleX: [1, 0.82, 1.18, 1], scaleY: [1, 1.22, 0.85, 1] }}
                transition={{ delay: 0.45, duration: 0.7, times: [0, 0.45, 0.75, 1], ease: "easeOut" }}
                style={{ originY: 1 }}
                className="absolute inset-x-2 -bottom-3 top-3"
              >
                <Mascote falando={!aparicao.saindo} />
              </motion.div>
            </motion.div>

            {/* estrelinhas de "boing" */}
            <div className="pointer-events-none absolute bottom-14 h-0 w-0 md:bottom-18" style={esquerda ? { left: "3.5rem" } : { right: "3.5rem" }}>
              {[0, 1, 2, 3, 4, 5].map((i) => {
                const ang = (i / 6) * Math.PI * 2;
                return (
                  <motion.span
                    key={i}
                    initial={{ x: 0, y: 0, opacity: 0, scale: 0.4 }}
                    animate={{ x: Math.cos(ang) * 90, y: Math.sin(ang) * 90, opacity: [0, 1, 0], scale: [0.4, 1.1, 0.6], rotate: 180 }}
                    transition={{ delay: 0.55, duration: 0.8, ease: "easeOut" }}
                    className="absolute text-xl text-yellow-300 drop-shadow-[0_0_6px_rgba(250,204,21,0.8)]"
                  >
                    ✦
                  </motion.span>
                );
              })}
            </div>

            {/* balão de gibi com a frase (some antes da íris fechar) */}
            <AnimatePresence>
              {!aparicao.saindo && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.6, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.2 } }}
                  transition={{ delay: 0.9, type: "spring", stiffness: 220, damping: 18 }}
                  className={`relative mb-16 max-w-[200px] rounded-[22px] border-[3px] border-black bg-white px-4 py-3 text-left shadow-[4px_4px_0_#0b0b0b,0_0_24px_rgba(59,130,246,0.45)] sm:max-w-[260px] ${esquerda ? "origin-bottom-left" : "origin-bottom-right"}`}
                >
                  <span
                    className={`absolute -bottom-[11px] h-5 w-5 rotate-45 border-b-[3px] border-r-[3px] border-black bg-white ${esquerda ? "left-5" : "right-5"}`}
                    aria-hidden="true"
                  />
                  <p className="relative text-sm font-semibold leading-snug text-black">“{aparicao.frase.texto}”</p>
                  <p className="relative mt-2 text-xs font-bold uppercase tracking-[0.15em] text-blue-600">— {aparicao.frase.autor}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* íris de tela cheia fechando no mascote */}
      <AnimatePresence>
        {irisVisivel && (
          <motion.div
            key="iris"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.45 } }}
            className="pointer-events-none fixed inset-0 z-[45]"
            style={{ backgroundImage: fundoIris }}
          />
        )}
      </AnimatePresence>
    </>
  );
}
