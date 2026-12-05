"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useAnimate } from "framer-motion";
import { Orbitron, Inter } from "next/font/google";

const orbitron = Orbitron({ subsets: ["latin"], weight: ["700"] });
const inter = Inter({ subsets: ["latin"], weight: ["400", "600"] });

/* ================= configuração ================= */

const FIGURAS = ["🚀", "🛸", "🪐", "🌙", "⭐", "☄️", "🤖", "👾", "🎮", "💾", "🧠", "⚡", "🔥", "💎", "🎯", "🧩", "🛰️", "🔭", "🧬", "🦉", "🐙", "🦊", "🍕", "🎲"];

type Nivel = { pares: number; colunas: number; tempo: number; espiada: number; embaralha: number };

function nivelConfig(n: number): Nivel {
  const tabela: Nivel[] = [
    { pares: 6, colunas: 3, tempo: 40, espiada: 2000, embaralha: 0 },
    { pares: 8, colunas: 4, tempo: 50, espiada: 1800, embaralha: 0 },
    { pares: 10, colunas: 4, tempo: 55, espiada: 1500, embaralha: 0 },
    { pares: 12, colunas: 4, tempo: 60, espiada: 1200, embaralha: 3 },
    { pares: 15, colunas: 5, tempo: 66, espiada: 1000, embaralha: 2 },
  ];
  if (n <= tabela.length) return tabela[n - 1];
  // do nível 6 em diante: 6x6, menos tempo a cada nível e embaralha a cada erro
  return { pares: 18, colunas: 6, tempo: Math.max(40, 75 - (n - 6) * 5), espiada: 800, embaralha: 1 };
}

type Carta = { id: number; figura: string; virada: boolean; achada: boolean };
type Fase = "menu" | "espiada" | "jogando" | "passou" | "fim";
type Pop = { id: number; texto: string; x: number; y: number; cor: string };

const embaralhar = <T,>(lista: T[]) => {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

function lerRecorde(): number {
  try {
    return Number(localStorage.getItem("memoria-extreme-recorde") || 0);
  } catch {
    return 0;
  }
}
function salvarRecorde(v: number) {
  try {
    localStorage.setItem("memoria-extreme-recorde", String(v));
  } catch {
    /* sem armazenamento: tudo bem */
  }
}

/* ================= sons (gerados, sem arquivos) ================= */

function useSom() {
  const ctxRef = useRef<AudioContext | null>(null);
  const [mudo, setMudo] = useState(false);

  const tocar = useCallback(
    (notas: number[], dur = 0.09, tipo: OscillatorType = "square", volume = 0.05) => {
      if (mudo) return;
      try {
        if (!ctxRef.current) ctxRef.current = new AudioContext();
        const ctx = ctxRef.current;
        notas.forEach((freq, i) => {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = tipo;
          o.frequency.value = freq;
          const t = ctx.currentTime + i * dur;
          g.gain.setValueAtTime(volume, t);
          g.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.95);
          o.connect(g).connect(ctx.destination);
          o.start(t);
          o.stop(t + dur);
        });
      } catch {
        /* navegador sem áudio */
      }
    },
    [mudo],
  );

  return { tocar, mudo, setMudo };
}

const vibrar = (p: number | number[]) => {
  try {
    navigator.vibrate?.(p);
  } catch {
    /* sem vibração */
  }
};

/* ================= jogo ================= */

export default function JogoDaMemoria() {
  const [fase, setFase] = useState<Fase>("menu");
  const [nivel, setNivel] = useState(1);
  const [cartas, setCartas] = useState<Carta[]>([]);
  const [selecionadas, setSelecionadas] = useState<number[]>([]);
  const [travado, setTravado] = useState(false);
  const [pontos, setPontos] = useState(0);
  const [combo, setCombo] = useState(0);
  const [melhorCombo, setMelhorCombo] = useState(0);
  const [tempo, setTempo] = useState(0);
  const [errosSeguidos, setErrosSeguidos] = useState(0);
  const [revelar, setRevelar] = useState(1);
  const [congelar, setCongelar] = useState(1);
  const [congeladoAte, setCongeladoAte] = useState(0);
  const [recorde, setRecorde] = useState(0);
  const [novoRecorde, setNovoRecorde] = useState(false);
  const [pops, setPops] = useState<Pop[]>([]);
  const [bonusNivel, setBonusNivel] = useState(0);
  const { tocar, mudo, setMudo } = useSom();
  const [tabuleiroRef, animarTabuleiro] = useAnimate<HTMLDivElement>();

  const cfg = nivelConfig(nivel);
  const congelado = congeladoAte > Date.now();

  useEffect(() => setRecorde(lerRecorde()), []);

  const pop = useCallback((texto: string, cor = "#60a5fa", el?: HTMLElement | null) => {
    const base = tabuleiroRef.current?.getBoundingClientRect();
    const r = el?.getBoundingClientRect();
    const x = r && base ? r.left - base.left + r.width / 2 : (base?.width ?? 300) / 2;
    const y = r && base ? r.top - base.top : (base?.height ?? 300) / 2;
    const id = Math.random();
    setPops((p) => [...p, { id, texto, x, y, cor }]);
    setTimeout(() => setPops((p) => p.filter((q) => q.id !== id)), 900);
  }, []);

  /* ---------- começar nível ---------- */
  const comecarNivel = useCallback(
    (n: number) => {
      const c = nivelConfig(n);
      const figuras = embaralhar(FIGURAS).slice(0, c.pares);
      const baralho = embaralhar([...figuras, ...figuras]).map((figura, id) => ({ id, figura, virada: true, achada: false }));
      setNivel(n);
      setCartas(baralho);
      setSelecionadas([]);
      setTravado(true);
      setTempo(c.tempo);
      setErrosSeguidos(0);
      setCongeladoAte(0);
      setFase("espiada");
      tocar([392, 523, 659], 0.08, "triangle");
      setTimeout(() => {
        setCartas((cs) => cs.map((k) => ({ ...k, virada: false })));
        setTravado(false);
        setFase("jogando");
      }, c.espiada);
    },
    [tocar],
  );

  const novoJogo = () => {
    setPontos(0);
    setCombo(0);
    setMelhorCombo(0);
    setRevelar(1);
    setCongelar(1);
    setNovoRecorde(false);
    comecarNivel(1);
  };

  /* ---------- relógio ---------- */
  useEffect(() => {
    if (fase !== "jogando") return;
    const t = setInterval(() => {
      if (Date.now() < congeladoAte) return;
      setTempo((s) => {
        const novo = Math.max(0, s - 0.1);
        if (novo <= 10 && Math.floor(novo) !== Math.floor(s) && novo > 0) tocar([880], 0.05, "square", 0.03);
        return novo;
      });
    }, 100);
    return () => clearInterval(t);
  }, [fase, congeladoAte, tocar]);

  // acabou o tempo
  useEffect(() => {
    if (fase === "jogando" && tempo <= 0) {
      setFase("fim");
      setTravado(true);
      setCartas((cs) => cs.map((k) => ({ ...k, virada: true })));
      tocar([392, 330, 262, 196], 0.16, "sawtooth", 0.04);
      vibrar([200, 80, 200]);
      if (pontos > lerRecorde()) {
        salvarRecorde(pontos);
        setRecorde(pontos);
        setNovoRecorde(true);
      }
    }
  }, [tempo, fase, pontos, tocar]);

  /* ---------- clique na carta ---------- */
  const clicar = (idx: number, el: HTMLElement) => {
    if (fase !== "jogando" || travado) return;
    const carta = cartas[idx];
    if (carta.virada || carta.achada) return;

    tocar([660], 0.04, "triangle", 0.035);
    const viradas = cartas.map((k, i) => (i === idx ? { ...k, virada: true } : k));
    setCartas(viradas);
    const sel = [...selecionadas, idx];
    setSelecionadas(sel);
    if (sel.length < 2) return;

    setTravado(true);
    const [a, b] = sel;

    if (viradas[a].figura === viradas[b].figura) {
      // acertou
      const novoCombo = combo + 1;
      const mult = Math.min(novoCombo, 8);
      const ganho = 100 * mult;
      setCombo(novoCombo);
      setMelhorCombo((m) => Math.max(m, novoCombo));
      setPontos((p) => p + ganho);
      setErrosSeguidos(0);
      pop(`+${ganho}${mult > 1 ? `  x${mult}` : ""}`, mult >= 4 ? "#facc15" : "#60a5fa", el);
      tocar([523 + mult * 40, 659 + mult * 40, 784 + mult * 40], 0.06, "triangle");
      vibrar(30);
      if (novoCombo % 3 === 0) {
        setRevelar((r) => Math.min(r + 1, 3));
        setTimeout(() => pop("⚡ +1 Revelar", "#a78bfa"), 250);
      }
      if (novoCombo % 5 === 0) {
        setCongelar((c) => Math.min(c + 1, 3));
        setTimeout(() => pop("❄️ +1 Congelar", "#67e8f9"), 450);
      }
      if (novoCombo === 4) setTimeout(() => pop("EM CHAMAS! 🔥", "#fb923c"), 150);

      setTimeout(() => {
        const finais = viradas.map((k, i) => (i === a || i === b ? { ...k, achada: true } : k));
        setCartas(finais);
        setSelecionadas([]);
        setTravado(false);
        if (finais.every((k) => k.achada)) {
          const bonus = Math.round(tempo * 20 * nivel);
          setBonusNivel(bonus);
          setPontos((p) => p + bonus);
          setFase("passou");
          setTravado(true);
          tocar([523, 659, 784, 1047, 784, 1047], 0.09, "triangle");
          vibrar([40, 40, 40, 40, 120]);
        }
      }, 320);
    } else {
      // errou
      setCombo(0);
      animarTabuleiro(tabuleiroRef.current, { x: [0, -8, 8, -6, 6, -3, 0] }, { duration: 0.35 });
      tocar([200, 150], 0.09, "sawtooth", 0.035);
      vibrar(80);
      const erros = errosSeguidos + 1;
      setErrosSeguidos(erros);
      setTimeout(() => {
        let novas = viradas.map((k, i) => (i === a || i === b ? { ...k, virada: false } : k));
        // modo extremo: embaralha as cartas que faltam
        if (cfg.embaralha && erros >= cfg.embaralha) {
          const posicoes = novas.map((k, i) => (k.achada ? -1 : i)).filter((i) => i >= 0);
          const misturadas = embaralhar(posicoes.map((i) => novas[i]));
          novas = [...novas];
          posicoes.forEach((p, j) => (novas[p] = misturadas[j]));
          setErrosSeguidos(0);
          pop("🌀 EMBARALHOU!", "#f472b6");
          tocar([300, 450, 300, 450], 0.05, "square", 0.03);
        }
        setCartas(novas);
        setSelecionadas([]);
        setTravado(false);
      }, 650);
    }
  };

  /* ---------- poderes ---------- */
  const usarRevelar = () => {
    if (fase !== "jogando" || travado || revelar <= 0) return;
    setRevelar((r) => r - 1);
    setTravado(true);
    tocar([784, 988, 1175], 0.06, "triangle");
    const antes = cartas;
    setCartas((cs) => cs.map((k) => ({ ...k, virada: true })));
    setTimeout(() => {
      setCartas(antes.map((k, i) => ({ ...k, virada: k.achada || selecionadas.includes(i) })));
      setTravado(false);
    }, 900);
  };

  const usarCongelar = () => {
    if (fase !== "jogando" || congelar <= 0 || congelado) return;
    setCongelar((c) => c - 1);
    setCongeladoAte(Date.now() + 6000);
    tocar([1175, 988, 784], 0.07, "sine", 0.06);
    pop("❄️ TEMPO CONGELADO", "#67e8f9");
  };

  /* ---------- layout ---------- */
  const achadas = cartas.filter((k) => k.achada).length / 2;
  const pctTempo = Math.max(0, Math.min(1, tempo / cfg.tempo));
  const corTempo = pctTempo > 0.5 ? "bg-blue-400" : pctTempo > 0.25 ? "bg-yellow-400" : "bg-red-500";
  const linhas = Math.ceil((cfg.pares * 2) / cfg.colunas);

  return (
    <main className={`${inter.className} relative flex min-h-[100dvh] flex-col items-center bg-black px-3 pb-6 pt-4 text-white sm:px-6`}>
      {/* topo */}
      <div className="flex w-full max-w-3xl items-center justify-between gap-2">
        <Link href="/#projetos" className="rounded-md border border-blue-400/60 px-3 py-1.5 text-sm text-blue-300 transition hover:bg-blue-400 hover:text-black">
          ← Voltar
        </Link>
        <h1 className={`${orbitron.className} text-center text-sm tracking-[0.2em] text-blue-400 sm:text-lg`}>MEMÓRIA EXTREME</h1>
        <button
          onClick={() => setMudo((m) => !m)}
          className="rounded-md border border-blue-400/60 px-3 py-1.5 text-sm text-blue-300 transition hover:bg-blue-400 hover:text-black"
          aria-label={mudo ? "Ligar som" : "Desligar som"}
        >
          {mudo ? "🔇" : "🔊"}
        </button>
      </div>

      {fase !== "menu" && (
        <>
          {/* placar */}
          <div className="mt-4 grid w-full max-w-3xl grid-cols-4 gap-2 text-center">
            {[
              { r: "Nível", v: nivel },
              { r: "Pontos", v: pontos.toLocaleString("pt-BR") },
              { r: "Combo", v: combo > 1 ? `x${Math.min(combo, 8)}` : "-" },
              { r: "Pares", v: `${achadas}/${cfg.pares}` },
            ].map((c) => (
              <div key={c.r} className="rounded-lg border border-white/10 bg-white/[0.03] px-1 py-2">
                <p className="text-[10px] uppercase tracking-[0.2em] text-blue-300/80">{c.r}</p>
                <motion.p key={String(c.v)} initial={{ scale: 1.3 }} animate={{ scale: 1 }} className={`${orbitron.className} mt-0.5 text-sm sm:text-lg`}>
                  {c.v}
                </motion.p>
              </div>
            ))}
          </div>

          {/* tempo */}
          <div className="mt-3 w-full max-w-3xl">
            <div className="mb-1 flex justify-between text-xs text-white/60">
              <span>{congelado ? "❄️ congelado" : fase === "espiada" ? "👀 memorize!" : "Tempo"}</span>
              <span className={`${orbitron.className} ${tempo <= 10 ? "text-red-400" : ""}`}>{tempo.toFixed(1)}s</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
              <motion.div
                className={`h-full rounded-full ${congelado ? "bg-cyan-300" : corTempo}`}
                animate={{ width: `${pctTempo * 100}%` }}
                transition={{ duration: 0.1, ease: "linear" }}
              />
            </div>
          </div>
        </>
      )}

      {/* tabuleiro */}
      <motion.div
        ref={tabuleiroRef}
        className="relative mt-4 grid w-full gap-1.5 sm:gap-2.5"
        style={{
          gridTemplateColumns: `repeat(${cfg.colunas}, minmax(0, 1fr))`,
          maxWidth: `min(48rem, calc((100dvh - 15rem) * ${cfg.colunas / linhas}))`,
          perspective: 900,
        }}
      >
        {fase !== "menu" &&
          cartas.map((carta, i) => (
            <motion.button
              layout
              transition={{ layout: { type: "spring", stiffness: 300, damping: 26 } }}
              key={carta.id}
              onClick={(e) => clicar(i, e.currentTarget)}
              className="relative aspect-square w-full"
              style={{ transformStyle: "preserve-3d" }}
              aria-label={carta.virada || carta.achada ? carta.figura : "Carta virada"}
            >
              <motion.div
                className="absolute inset-0"
                style={{ transformStyle: "preserve-3d" }}
                animate={{ rotateY: carta.virada || carta.achada ? 180 : 0, scale: carta.achada ? 0.92 : 1 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
              >
                {/* verso */}
                <div
                  className="absolute inset-0 flex items-center justify-center rounded-lg border border-blue-400/60 bg-[radial-gradient(circle_at_30%_25%,#1e3a8a,#020617_75%)] shadow-[0_0_12px_rgba(59,130,246,0.25)] sm:rounded-xl"
                  style={{ backfaceVisibility: "hidden" }}
                >
                  <span className={`${orbitron.className} text-[10px] text-blue-400/50 sm:text-sm`}>BL</span>
                </div>
                {/* frente */}
                <div
                  className={`absolute inset-0 flex items-center justify-center rounded-lg border sm:rounded-xl ${
                    carta.achada ? "border-emerald-400 bg-emerald-400/15 shadow-[0_0_18px_rgba(52,211,153,0.5)]" : "border-blue-300 bg-slate-900"
                  }`}
                  style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
                >
                  <span className="select-none" style={{ fontSize: "clamp(1rem, 6vw, 2.6rem)" }}>
                    {carta.figura}
                  </span>
                </div>
              </motion.div>
            </motion.button>
          ))}

        {/* textos que pulam */}
        <AnimatePresence>
          {pops.map((p) => (
            <motion.span
              key={p.id}
              initial={{ opacity: 0, y: 0, scale: 0.6 }}
              animate={{ opacity: [0, 1, 1, 0], y: -60, scale: 1.1 }}
              transition={{ duration: 0.9 }}
              className={`${orbitron.className} pointer-events-none absolute z-20 -translate-x-1/2 whitespace-nowrap text-sm font-bold drop-shadow-[0_0_8px_rgba(0,0,0,1)] sm:text-lg`}
              style={{ left: p.x, top: p.y, color: p.cor }}
            >
              {p.texto}
            </motion.span>
          ))}
        </AnimatePresence>
      </motion.div>

      {/* poderes */}
      {fase !== "menu" && (
        <div className="mt-4 flex w-full max-w-3xl gap-3">
          <button
            onClick={usarRevelar}
            disabled={revelar <= 0 || fase !== "jogando"}
            className="flex-1 rounded-lg border border-violet-400/70 px-3 py-2.5 text-sm font-semibold text-violet-300 transition enabled:hover:bg-violet-400 enabled:hover:text-black disabled:opacity-35"
          >
            ⚡ Revelar <span className="text-xs opacity-80">({revelar})</span>
          </button>
          <button
            onClick={usarCongelar}
            disabled={congelar <= 0 || fase !== "jogando" || congelado}
            className="flex-1 rounded-lg border border-cyan-300/70 px-3 py-2.5 text-sm font-semibold text-cyan-200 transition enabled:hover:bg-cyan-300 enabled:hover:text-black disabled:opacity-35"
          >
            ❄️ Congelar <span className="text-xs opacity-80">({congelar})</span>
          </button>
        </div>
      )}

      {/* telas */}
      <AnimatePresence>
        {fase === "menu" && (
          <Tela key="menu">
            <p className="text-5xl">🧠⚡</p>
            <h2 className={`${orbitron.className} mt-4 text-2xl tracking-[0.15em] text-blue-400 sm:text-4xl`}>MEMÓRIA EXTREME</h2>
            <ul className="mx-auto mt-5 max-w-xs space-y-1.5 text-left text-sm text-white/70">
              <li>👀 Memorize as cartas antes que elas virem</li>
              <li>🔥 Acertos seguidos multiplicam os pontos (até x8)</li>
              <li>⚡ Combo de 3 ganha <b>Revelar</b>, combo de 5 ganha <b>Congelar</b></li>
              <li>🌀 A partir do nível 4, errar embaralha as cartas</li>
              <li>⏱️ Cada nível tem mais cartas e menos tempo</li>
            </ul>
            {recorde > 0 && <p className="mt-5 text-sm text-yellow-300">🏆 Seu recorde: {recorde.toLocaleString("pt-BR")}</p>}
            <BotaoGrande onClick={novoJogo}>JOGAR</BotaoGrande>
          </Tela>
        )}

        {fase === "passou" && (
          <Tela key="passou">
            <p className="text-5xl">🎉</p>
            <h2 className={`${orbitron.className} mt-3 text-2xl text-emerald-400 sm:text-3xl`}>NÍVEL {nivel} COMPLETO!</h2>
            <p className="mt-3 text-white/70">
              Bônus de tempo: <b className="text-yellow-300">+{bonusNivel.toLocaleString("pt-BR")}</b>
            </p>
            <p className="mt-1 text-white/70">Total: {pontos.toLocaleString("pt-BR")} pontos</p>
            <p className="mt-4 text-sm text-blue-300">
              Próximo: {nivelConfig(nivel + 1).pares} pares em {nivelConfig(nivel + 1).tempo}s
              {nivelConfig(nivel + 1).embaralha ? " · 🌀 embaralha" : ""}
            </p>
            <BotaoGrande onClick={() => comecarNivel(nivel + 1)}>PRÓXIMO NÍVEL →</BotaoGrande>
          </Tela>
        )}

        {fase === "fim" && (
          <Tela key="fim">
            <p className="text-5xl">{novoRecorde ? "🏆" : "⏰"}</p>
            <h2 className={`${orbitron.className} mt-3 text-2xl sm:text-3xl ${novoRecorde ? "text-yellow-300" : "text-red-400"}`}>
              {novoRecorde ? "NOVO RECORDE!" : "ACABOU O TEMPO"}
            </h2>
            <div className="mx-auto mt-4 grid max-w-xs grid-cols-3 gap-2 text-center">
              {[
                { r: "Pontos", v: pontos.toLocaleString("pt-BR") },
                { r: "Nível", v: nivel },
                { r: "Combo", v: `x${Math.min(melhorCombo, 8)}` },
              ].map((c) => (
                <div key={c.r} className="rounded-lg border border-white/10 py-2">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-blue-300/80">{c.r}</p>
                  <p className={`${orbitron.className} text-lg`}>{c.v}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 text-sm text-white/60">🏆 Recorde: {Math.max(recorde, pontos).toLocaleString("pt-BR")}</p>
            <BotaoGrande onClick={novoJogo}>JOGAR DE NOVO</BotaoGrande>
          </Tela>
        )}
      </AnimatePresence>
    </main>
  );
}

function Tela({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/85 p-5 backdrop-blur-sm"
    >
      <motion.div
        initial={{ scale: 0.85, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
        className="w-full max-w-md rounded-2xl border border-blue-400 bg-black p-6 text-center shadow-[0_0_40px_rgba(59,130,246,0.35)] sm:p-8"
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

function BotaoGrande({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <motion.button
      onClick={onClick}
      whileTap={{ scale: 0.95 }}
      animate={{ boxShadow: ["0 0 0px #3b82f6", "0 0 28px #3b82f6", "0 0 0px #3b82f6"] }}
      transition={{ duration: 1.8, repeat: Infinity }}
      className={`${orbitron.className} mt-6 w-full rounded-lg border border-blue-400 bg-blue-400 px-6 py-3.5 text-base tracking-[0.15em] text-black transition hover:bg-blue-300`}
    >
      {children}
    </motion.button>
  );
}
