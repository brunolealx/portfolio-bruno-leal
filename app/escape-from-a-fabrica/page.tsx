"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode, type TouchEvent as ToqueEvento } from "react";
import Link from "next/link";
import { Orbitron } from "next/font/google";
import type { EstadoHUD, Jogo, Resultado } from "./motor/jogo";

const orbitron = Orbitron({ subsets: ["latin"], weight: ["700"] });

type Tela = "menu" | "jogando" | "pausa" | "fim";

export default function EscapeFromAFabrica() {
  const areaRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rostoRef = useRef<HTMLCanvasElement | null>(null);
  const jogoRef = useRef<Jogo | null>(null);
  const raizRef = useRef<HTMLDivElement | null>(null);

  const [tela, setTela] = useState<Tela>("menu");
  const [hud, setHud] = useState<EstadoHUD | null>(null);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [toque, setToque] = useState(false);
  const [retrato, setRetrato] = useState(false);
  const [mudo, setMudo] = useState(false);
  const [carregando, setCarregando] = useState(true);

  /* ---------- cria o jogo ---------- */
  useEffect(() => {
    let vivo = true;
    setToque(window.matchMedia("(pointer: coarse)").matches || "ontouchstart" in window);
    import("./motor/jogo").then(({ Jogo }) => {
      if (!vivo || !canvasRef.current) return;
      const j = new Jogo(
        canvasRef.current,
        rostoRef.current,
        (h) => setHud(h),
        (r) => {
          setResultado(r);
          setTela("fim");
          document.exitPointerLock?.();
        },
      );
      jogoRef.current = j;
      j.novoJogo();
      redimensionar();
      setCarregando(false);
    });
    return () => {
      vivo = false;
      jogoRef.current?.destruir();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------- tamanho (resolução baixa, estilo anos 90) ---------- */
  const redimensionar = useCallback(() => {
    const area = areaRef.current;
    const j = jogoRef.current;
    if (!area || !j) return;
    const { width, height } = area.getBoundingClientRect();
    if (!width || !height) return;
    // resolução maior em telas grandes, mantendo o visual de pixel
    const H = height < 420 ? 170 : height < 720 ? 210 : 250;
    const W = Math.min(560, Math.max(200, Math.round((H * width) / height)));
    j.redimensionar(W, H);
    setRetrato(height > width * 1.1);
  }, []);

  useEffect(() => {
    const ro = new ResizeObserver(() => redimensionar());
    if (areaRef.current) ro.observe(areaRef.current);
    return () => ro.disconnect();
  }, [redimensionar]);

  /* ---------- iniciar / pausar ---------- */
  const proximoSetor = () => {
    const j = jogoRef.current;
    if (!j) return;
    j.proximaFase();
    setResultado(null);
    setTela("jogando");
    j.som.setMudo(mudo);
    j.iniciar();
    if (!toque) canvasRef.current?.requestPointerLock?.();
  };

  const tentarDeNovo = () => {
    const j = jogoRef.current;
    if (!j) return;
    j.tentarDeNovo();
    setResultado(null);
    setTela("jogando");
    j.som.setMudo(mudo);
    j.iniciar();
    if (!toque) canvasRef.current?.requestPointerLock?.();
  };

  const comecar = () => {
    const j = jogoRef.current;
    if (!j) return;
    if (tela === "fim" || tela === "menu") {
      if (tela === "fim") j.novoJogo();
      setResultado(null);
    }
    setTela("jogando");
    j.som.setMudo(mudo);
    j.iniciar();
    if (toque) {
      const raiz = raizRef.current;
      raiz?.requestFullscreen?.().catch(() => {});
      try {
        const orientacao = screen.orientation as unknown as { lock?: (o: string) => Promise<void> };
        orientacao?.lock?.("landscape")?.catch(() => {});
      } catch {
        /* sem suporte */
      }
    } else {
      canvasRef.current?.requestPointerLock?.();
    }
  };

  const pausar = useCallback(() => {
    const j = jogoRef.current;
    if (!j) return;
    j.pausar();
    zerarEntrada();
    setTela((t) => (t === "jogando" ? "pausa" : t));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const zerarEntrada = () => {
    const e = jogoRef.current?.entrada;
    if (!e) return;
    e.frente = 0;
    e.lado = 0;
    e.giro = 0;
    e.atirar = false;
    e.usar = false;
    e.correr = false;
  };

  /* ---------- teclado e mouse ---------- */
  useEffect(() => {
    if (tela !== "jogando") return;
    const teclas = new Set<string>();
    const aplicar = () => {
      const e = jogoRef.current?.entrada;
      if (!e) return;
      const t = (c: string) => teclas.has(c);
      e.frente = (t("KeyW") || t("ArrowUp") ? 1 : 0) - (t("KeyS") || t("ArrowDown") ? 1 : 0);
      e.lado = (t("KeyD") ? 1 : 0) - (t("KeyA") ? 1 : 0);
      e.giro = (t("ArrowRight") ? 1 : 0) - (t("ArrowLeft") ? 1 : 0);
      e.atirar = t("Space") || t("ControlLeft") || t("ControlRight") || mouseAtirando;
      e.usar = t("KeyE") || t("Enter");
      e.correr = t("ShiftLeft") || t("ShiftRight");
    };
    let mouseAtirando = false;
    const baixo = (ev: KeyboardEvent) => {
      if (ev.code === "Escape" || ev.code === "KeyP") {
        pausar();
        return;
      }
      if (ev.code === "Digit1") jogoRef.current!.entrada.trocarArma = 0;
      if (ev.code === "Digit2") jogoRef.current!.entrada.trocarArma = 1;
      if (ev.code === "Digit3") jogoRef.current!.entrada.trocarArma = 2;
      if (ev.code === "KeyQ") jogoRef.current!.entrada.proximaArma = true;
      teclas.add(ev.code);
      aplicar();
      if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(ev.code)) ev.preventDefault();
    };
    const cima = (ev: KeyboardEvent) => {
      teclas.delete(ev.code);
      aplicar();
    };
    const mover = (ev: MouseEvent) => {
      if (document.pointerLockElement === canvasRef.current && jogoRef.current) jogoRef.current.entrada.giroAcumulado += ev.movementX * 0.0026;
    };
    const mDown = (ev: MouseEvent) => {
      if (toque) return;
      if (document.pointerLockElement !== canvasRef.current) {
        canvasRef.current?.requestPointerLock?.();
        return;
      }
      if (ev.button === 0) {
        mouseAtirando = true;
        aplicar();
      }
    };
    const mUp = () => {
      mouseAtirando = false;
      aplicar();
    };
    const roda = (ev: WheelEvent) => {
      if (jogoRef.current) jogoRef.current.entrada.proximaArma = true;
      ev.preventDefault();
    };
    const travaMudou = () => {
      if (!toque && document.pointerLockElement !== canvasRef.current) pausar();
    };
    const visibilidade = () => document.hidden && pausar();
    window.addEventListener("keydown", baixo);
    window.addEventListener("keyup", cima);
    window.addEventListener("mousemove", mover);
    window.addEventListener("mousedown", mDown);
    window.addEventListener("mouseup", mUp);
    window.addEventListener("wheel", roda, { passive: false });
    document.addEventListener("pointerlockchange", travaMudou);
    document.addEventListener("visibilitychange", visibilidade);
    return () => {
      window.removeEventListener("keydown", baixo);
      window.removeEventListener("keyup", cima);
      window.removeEventListener("mousemove", mover);
      window.removeEventListener("mousedown", mDown);
      window.removeEventListener("mouseup", mUp);
      window.removeEventListener("wheel", roda);
      document.removeEventListener("pointerlockchange", travaMudou);
      document.removeEventListener("visibilitychange", visibilidade);
    };
  }, [tela, toque, pausar]);

  /* ---------- controles de toque ---------- */
  const analogico = useRef<{ id: number; ox: number; oy: number } | null>(null);
  const giroToque = useRef<{ id: number; x: number } | null>(null);
  const [pinoAnalogico, setPinoAnalogico] = useState<{ ox: number; oy: number; dx: number; dy: number } | null>(null);

  const toqueInicio = (ev: ToqueEvento) => {
    const area = areaRef.current?.getBoundingClientRect();
    if (!area) return;
    for (const t of Array.from(ev.changedTouches)) {
      const x = t.clientX - area.left;
      if (x < area.width * 0.45 && !analogico.current) {
        analogico.current = { id: t.identifier, ox: t.clientX, oy: t.clientY };
        setPinoAnalogico({ ox: x, oy: t.clientY - area.top, dx: 0, dy: 0 });
      } else if (!giroToque.current) {
        giroToque.current = { id: t.identifier, x: t.clientX };
      }
    }
  };
  const toqueMove = (ev: ToqueEvento) => {
    const e = jogoRef.current?.entrada;
    if (!e) return;
    for (const t of Array.from(ev.changedTouches)) {
      if (analogico.current?.id === t.identifier) {
        const raio = 48;
        let dx = t.clientX - analogico.current.ox;
        let dy = t.clientY - analogico.current.oy;
        const d = Math.hypot(dx, dy);
        if (d > raio) {
          dx = (dx / d) * raio;
          dy = (dy / d) * raio;
        }
        e.frente = -dy / raio;
        e.lado = dx / raio;
        // analógico no talo = correr
        e.correr = d >= raio;
        setPinoAnalogico((p) => (p ? { ...p, dx, dy } : p));
      } else if (giroToque.current?.id === t.identifier) {
        e.giroAcumulado += (t.clientX - giroToque.current.x) * 0.0085;
        giroToque.current.x = t.clientX;
      }
    }
  };
  const toqueFim = (ev: ToqueEvento) => {
    const e = jogoRef.current?.entrada;
    for (const t of Array.from(ev.changedTouches)) {
      if (analogico.current?.id === t.identifier) {
        analogico.current = null;
        setPinoAnalogico(null);
        if (e) {
          e.frente = 0;
          e.lado = 0;
          e.correr = false;
        }
      } else if (giroToque.current?.id === t.identifier) giroToque.current = null;
    }
  };

  const botao = (acao: "atirar" | "usar", valor: boolean) => (ev: ToqueEvento) => {
    ev.stopPropagation();
    const e = jogoRef.current?.entrada;
    if (e) e[acao] = valor;
  };

  const alternarSom = () => {
    const m = !mudo;
    setMudo(m);
    jogoRef.current?.som.setMudo(m);
  };

  const fmtTempo = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

  const vidaCor = (hud?.vida ?? 100) > 50 ? "text-emerald-300" : (hud?.vida ?? 100) > 25 ? "text-yellow-300" : "text-red-400";

  return (
    <div ref={raizRef} className="fixed inset-0 flex select-none flex-col bg-black text-white" style={{ touchAction: "none" }}>
      {/* área do jogo */}
      <div
        ref={areaRef}
        className="relative min-h-0 flex-1 overflow-hidden"
        onTouchStart={tela === "jogando" ? toqueInicio : undefined}
        onTouchMove={tela === "jogando" ? toqueMove : undefined}
        onTouchEnd={tela === "jogando" ? toqueFim : undefined}
        onTouchCancel={tela === "jogando" ? toqueFim : undefined}
      >
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" style={{ imageRendering: "pixelated" }} />

        {/* mensagem */}
        {tela === "jogando" && hud?.mensagem && (
          <div className={`${orbitron.className} pointer-events-none absolute left-1/2 top-3 -translate-x-1/2 whitespace-nowrap rounded bg-black/60 px-3 py-1 text-xs tracking-[0.15em] text-yellow-300 sm:text-sm`}>
            {hud.mensagem}
          </div>
        )}

        {/* botões do topo */}
        {tela === "jogando" && (
          <div className="absolute right-2 top-2 flex gap-2">
            <button onClick={alternarSom} onTouchStart={(e) => e.stopPropagation()} className="h-9 w-9 rounded border border-white/30 bg-black/50 text-sm" aria-label="Som">
              {mudo ? "🔇" : "🔊"}
            </button>
            <button onClick={pausar} onTouchStart={(e) => e.stopPropagation()} className="h-9 w-9 rounded border border-white/30 bg-black/50 text-sm font-bold" aria-label="Pausar">
              ❚❚
            </button>
          </div>
        )}

        {/* controles de toque */}
        {tela === "jogando" && toque && (
          <>
            {pinoAnalogico ? (
              <div className="pointer-events-none absolute" style={{ left: pinoAnalogico.ox - 56, top: pinoAnalogico.oy - 56 }}>
                <div className="h-28 w-28 rounded-full border-2 border-white/30 bg-white/5" />
                <div
                  className="absolute h-12 w-12 rounded-full border-2 border-white/60 bg-white/25"
                  style={{ left: 32 + pinoAnalogico.dx, top: 32 + pinoAnalogico.dy }}
                />
              </div>
            ) : (
              <div className="pointer-events-none absolute bottom-6 left-6 flex h-24 w-24 items-center justify-center rounded-full border-2 border-dashed border-white/20 text-[10px] text-white/40">
                ANDAR
              </div>
            )}
            <div className="pointer-events-none absolute right-1/4 top-1/2 -translate-y-1/2 text-[10px] text-white/25">⟵ arraste pra mirar ⟶</div>
            <div className="absolute bottom-4 right-4 flex items-end gap-3">
              <div className="flex flex-col gap-3">
                <button
                  onTouchStart={(ev) => {
                    ev.stopPropagation();
                    if (jogoRef.current) jogoRef.current.entrada.proximaArma = true;
                  }}
                  className="h-12 w-12 rounded-full border-2 border-sky-300/70 bg-sky-500/20 text-[10px] font-bold text-sky-200"
                >
                  ARMA
                </button>
                <button
                  onTouchStart={botao("usar", true)}
                  onTouchEnd={botao("usar", false)}
                  className="h-12 w-12 rounded-full border-2 border-emerald-300/70 bg-emerald-500/20 text-[10px] font-bold text-emerald-200"
                >
                  USAR
                </button>
              </div>
              <button
                onTouchStart={botao("atirar", true)}
                onTouchEnd={botao("atirar", false)}
                onTouchCancel={botao("atirar", false)}
                className="h-20 w-20 rounded-full border-2 border-red-400 bg-red-600/30 text-xs font-bold text-red-100 active:bg-red-600/60"
              >
                {hud?.arma === 0 ? "GOLPEAR" : "ATIRAR"}
              </button>
            </div>
          </>
        )}

        {/* aviso de retrato */}
        {toque && retrato && tela === "jogando" && (
          <div className="pointer-events-none absolute inset-x-0 top-12 mx-auto w-fit rounded bg-black/70 px-3 py-1 text-xs text-yellow-200">↻ Vire o celular para jogar melhor</div>
        )}

        {/* telas */}
        {tela === "menu" && (
          <Painel>
            <p className="text-xs uppercase tracking-[0.4em] text-red-400">Bruno Leal apresenta</p>
            <h1 className={`${orbitron.className} mt-2 text-3xl leading-tight tracking-[0.1em] text-white drop-shadow-[0_0_18px_rgba(239,68,68,0.6)] sm:text-5xl`}>
              ESCAPE FROM A <span className="text-red-500">FÁBRICA</span>
            </h1>
            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-white/70">
              As máquinas da fábrica acordaram com vontade própria. Você é o último operário do turno da noite, armado com uma Lâmina Térmica. Atravesse dois setores, ache os cartões vermelhos, derrube os robôs e escape pela alavanca de saída.
            </p>
            <div className="mx-auto mt-5 grid max-w-md gap-2 text-left text-xs text-white/60 sm:grid-cols-2">
              {toque ? (
                <>
                  <p>🕹️ Lado esquerdo: andar</p>
                  <p>👉 Lado direito: arraste pra mirar</p>
                  <p>🔴 ATIRAR/GOLPEAR · 🟢 USAR (alavanca)</p>
                  <p>🗡️ ARMA troca espada/armas · analógico no talo corre</p>
                </>
              ) : (
                <>
                  <p>⌨️ WASD: andar · Shift: correr</p>
                  <p>🖱️ Mouse: mirar · Clique/Espaço: atacar</p>
                  <p>1 espada · 2 rebitadora · 3 escopeta · Q</p>
                  <p>E: usar · Esc: pausar</p>
                </>
              )}
            </div>
            <BotaoJogo onClick={comecar} desativado={carregando}>
              {carregando ? "CARREGANDO..." : "JOGAR"}
            </BotaoJogo>
            <Link href="/#projetos" className="mt-4 inline-block text-xs text-white/50 underline-offset-4 hover:text-white hover:underline">
              ← Voltar ao portfólio
            </Link>
          </Painel>
        )}

        {tela === "pausa" && (
          <Painel>
            <h2 className={`${orbitron.className} text-3xl tracking-[0.15em] text-yellow-300`}>PAUSADO</h2>
            <BotaoJogo onClick={comecar}>CONTINUAR</BotaoJogo>
            <button onClick={alternarSom} className="mt-3 block w-full rounded border border-white/30 py-2.5 text-sm">
              Som: {mudo ? "desligado" : "ligado"}
            </button>
            <Link href="/#projetos" className="mt-3 block w-full rounded border border-white/30 py-2.5 text-sm">
              Sair para o portfólio
            </Link>
          </Painel>
        )}

        {tela === "fim" && resultado && (
          <Painel>
            <h2 className={`${orbitron.className} text-3xl tracking-[0.12em] sm:text-4xl ${resultado.venceu ? "text-emerald-400" : "text-red-500"}`}>
              {!resultado.venceu ? "VOCÊ CAIU" : resultado.ultimaFase ? "VOCÊ ESCAPOU!" : "SETOR LIBERADO!"}
            </h2>
            <p className="mt-2 text-sm text-white/60">{resultado.venceu && resultado.ultimaFase ? "Você saiu vivo da fábrica. Por enquanto." : resultado.fase}</p>
            <div className="mx-auto mt-5 grid max-w-sm grid-cols-3 gap-2">
              {[
                { r: "Robôs", v: `${resultado.mortes}/${resultado.totalInimigos}` },
                { r: "Itens", v: `${resultado.itens}/${resultado.totalItens}` },
                { r: "Tempo", v: fmtTempo(resultado.tempo) },
              ].map((c) => (
                <div key={c.r} className="rounded border border-white/15 bg-white/5 py-2">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-red-300">{c.r}</p>
                  <p className={`${orbitron.className} text-lg`}>{c.v}</p>
                </div>
              ))}
            </div>
            {!resultado.venceu ? (
              <BotaoJogo onClick={tentarDeNovo}>TENTAR DE NOVO</BotaoJogo>
            ) : resultado.ultimaFase ? (
              <BotaoJogo onClick={comecar}>JOGAR DE NOVO</BotaoJogo>
            ) : (
              <BotaoJogo onClick={proximoSetor}>PRÓXIMO SETOR</BotaoJogo>
            )}
            <Link href="/#projetos" className="mt-4 inline-block text-xs text-white/50 hover:text-white">
              ← Voltar ao portfólio
            </Link>
          </Painel>
        )}
      </div>

      {/* painel de status */}
      <div className={`${orbitron.className} flex h-14 shrink-0 items-stretch gap-1 border-t-2 border-[#3a3f47] bg-[#16181b] px-1 py-1 sm:h-[72px] sm:gap-2 sm:px-2`}>
        <Caixa rotulo="Vida">
          <span className={vidaCor}>{hud?.vida ?? 100}%</span>
        </Caixa>
        <Caixa rotulo="Armadura">
          <span className="text-sky-300">{hud?.armadura ?? 0}%</span>
        </Caixa>
        <div className="flex aspect-square h-full shrink-0 items-center justify-center rounded border border-[#3a3f47] bg-black">
          <canvas ref={rostoRef} width={32} height={32} className="h-full w-full" style={{ imageRendering: "pixelated" }} />
        </div>
        <Caixa rotulo={hud?.nomeArma ?? "Rebitadora"}>
          <span className="text-yellow-300">{hud?.municao ?? 50}</span>
        </Caixa>
        <div className="flex shrink-0 flex-col items-center justify-center rounded border border-[#3a3f47] bg-black px-2">
          <p className="text-[8px] uppercase tracking-[0.15em] text-white/40 sm:text-[9px]">Cartão</p>
          <div className={`mt-1 h-3 w-5 rounded-sm border sm:h-4 sm:w-6 ${hud?.chaveVermelha ? "border-red-300 bg-red-600 shadow-[0_0_8px_#ef4444]" : "border-white/20 bg-transparent"}`} />
        </div>
        <Caixa rotulo="Robôs" pequena>
          <span className="text-white/80">
            {hud?.mortes ?? 0}/{hud?.totalInimigos ?? 0}
          </span>
        </Caixa>
      </div>
    </div>
  );
}

function Caixa({ rotulo, children, pequena }: { rotulo: string; children: ReactNode; pequena?: boolean }) {
  return (
    <div className={`flex min-w-0 flex-1 flex-col items-center justify-center rounded border border-[#3a3f47] bg-black px-1 ${pequena ? "hidden min-[480px]:flex" : ""}`}>
      <p className="w-full truncate text-center text-[8px] uppercase tracking-[0.12em] text-white/40 sm:text-[9px]">{rotulo}</p>
      <p className="text-base leading-tight sm:text-2xl">{children}</p>
    </div>
  );
}

function Painel({ children }: { children: ReactNode }) {
  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-[2px]">
      <div className="w-full max-w-lg py-4 text-center">{children}</div>
    </div>
  );
}

function BotaoJogo({ onClick, children, desativado }: { onClick: () => void; children: ReactNode; desativado?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={desativado}
      className={`${orbitron.className} mt-6 w-full max-w-xs rounded border-2 border-red-500 bg-red-600 px-6 py-3 text-base tracking-[0.2em] text-white shadow-[0_0_24px_rgba(239,68,68,0.45)] transition hover:bg-red-500 disabled:opacity-50`}
    >
      {children}
    </button>
  );
}
