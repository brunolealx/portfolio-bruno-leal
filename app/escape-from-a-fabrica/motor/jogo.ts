// Motor do ESCAPE FROM A FÁBRICA: raycasting no estilo dos jogos de tiro dos anos 90,
// com iluminação por lâmpadas, luzes dinâmicas, partículas e espada.
import { P, TAM, Tex, Sprites, ArmaVisual, Expressao, criarParedes, criarSprites, criarArmas, texChao, texTeto, desenharRosto } from "./arte";
import { Fase, TipoEnt, FASES } from "./fases";
import { Som } from "./som";

export type Entrada = {
  frente: number; // -1..1
  lado: number; // -1..1 (passo lateral)
  giro: number; // -1..1 (setas / botões)
  giroAcumulado: number; // radianos (mouse / arrastar)
  atirar: boolean;
  usar: boolean;
  correr: boolean;
  trocarArma: number | null;
  proximaArma: boolean;
};

export type EstadoHUD = {
  vida: number;
  armadura: number;
  municao: number | string;
  arma: number;
  nomeArma: string;
  temEscopeta: boolean;
  chaveVermelha: boolean;
  mortes: number;
  totalInimigos: number;
  mensagem: string;
  fase: string;
};

export type Resultado = { venceu: boolean; mortes: number; totalInimigos: number; itens: number; totalItens: number; tempo: number; fase: string; ultimaFase: boolean };

type Inimigo = {
  tipo: "servo" | "sentinela";
  x: number;
  y: number;
  vida: number;
  estado: "parado" | "caca" | "ataque" | "dor" | "morrendo" | "morto";
  t: number; // tempo no estado
  recarga: number;
  anim: number;
  desvio: number;
  desvioAng: number;
  atirou: boolean;
  flash: number; // pisca branco ao levar dano
};
type Barril = { x: number; y: number; vida: number; explodiu: boolean; pavio: number };
type Item = { tipo: TipoEnt; x: number; y: number; pego: boolean };
type Decor = { tipo: "lampada" | "tanque"; x: number; y: number; bloqueia: boolean };
type Projetil = { x: number; y: number; vx: number; vy: number; dano: number; vivo: boolean };
type Efeito = { tipo: "explosao" | "faisca"; x: number; y: number; t: number; dur: number };
// partícula no mundo: z = altura (0 chão, 1 teto)
type Particula = { x: number; y: number; z: number; vx: number; vy: number; vz: number; vida: number; cor: number; tam: number; brilha: boolean };
type LuzDinamica = { x: number; y: number; raio: number; forca: number; t: number; dur: number };

const RAIO_JOGADOR = 0.24;
const ARMAS: { nome: string; recarga: number; municao: "rebites" | "cartuchos" | null }[] = [
  { nome: "Lâmina Térmica", recarga: 0.42, municao: null },
  { nome: "Rebitadora", recarga: 0.3, municao: "rebites" },
  { nome: "Escopeta de Pressão", recarga: 0.85, municao: "cartuchos" },
];
const ESPADA = 0,
  REBITADORA = 1,
  ESCOPETA = 2;
const DURACAO_GOLPE = 0.34;
const LUZ_RES = 4; // amostras de luz por célula do mapa
const LUZ_AMBIENTE = 0.72;

const cor = (r: number, g: number, b: number) => ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
const NEBLINA = { r: 10, g: 6, b: 6 };
const COR_OLEO = cor(40, 30, 26);

// cor iluminada: l = luz (0..~1.6), q = brilho quente de fogo/disparo, f = neblina
function iluminar(c: number, l: number, q: number, f: number, nr: number, ng: number, nb: number) {
  let r = (c & 255) * l + q * 110,
    g = ((c >>> 8) & 255) * l + q * 52,
    b = ((c >>> 16) & 255) * l + q * 8;
  r = r * f + nr * (1 - f);
  g = g * f + ng * (1 - f);
  b = b * f + nb * (1 - f);
  if (r > 255) r = 255;
  if (g > 255) g = 255;
  if (b > 255) b = 255;
  return ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
}

export class Jogo {
  private ctx: CanvasRenderingContext2D;
  private buf!: ImageData;
  private px!: Uint32Array;
  private zbuf!: Float32Array;
  W = 320;
  H = 200;

  private paredes: Tex[];
  private chao: Tex;
  private teto: Tex;
  private tetoLuz: Tex;
  private spr: Sprites;
  private armasVis: ArmaVisual[];
  som = new Som();

  // mundo
  private fase!: Fase;
  private faseIdx = 0;
  private inicioFase = { vida: 100, armadura: 0, rebites: 50, cartuchos: 0, temEscopeta: false };
  private mapa!: Uint8Array;
  private portas!: Float32Array; // abertura 0..1
  private portaAbrindo!: Int8Array;
  private portaTimer!: Float32Array;
  private inimigos: Inimigo[] = [];
  private barris: Barril[] = [];
  private itens: Item[] = [];
  private decor: Decor[] = [];
  private projeteis: Projetil[] = [];
  private efeitos: Efeito[] = [];
  private particulas: Particula[] = [];
  private luzMapa = new Float32Array(1);
  private luzW = 1;
  private luzH = 1;
  private luzes: LuzDinamica[] = []; // clarões passageiros
  private luzesQuadro: LuzDinamica[] = []; // tudo o que ilumina neste quadro
  private vinheta: HTMLCanvasElement | null = null;
  private armaTela: HTMLCanvasElement | null = null;

  // jogador
  x = 0;
  y = 0;
  ang = 0;
  vida = 100;
  armadura = 0;
  rebites = 50;
  cartuchos = 0;
  temEscopeta = false;
  chaveVermelha = false;
  arma = REBITADORA;
  private recargaArma = 0;
  private golpeT = 0;
  private golpePendente = -1;
  private tremor = 0;
  private acertoT = 0;
  private gingado = 0; // balanço lateral da arma ao girar
  private trocaArmaT = 0;
  private armaPendente = -1;
  private flashTiro = 0;
  private balanco = 0;
  private flashDano = 0;
  private flashItem = 0;
  private tempo = 0;
  private mortes = 0;
  private itensPegos = 0;
  private totalItens = 0;
  private mensagem = "";
  private mensagemT = 0;
  private usarAntes = false;
  private expr: Expressao = "normal";
  private exprT = 0;
  private olhar: -1 | 0 | 1 = 0;
  private olharT = 0;
  private terminou = false;
  private pulso = 0;

  entrada: Entrada = { frente: 0, lado: 0, giro: 0, giroAcumulado: 0, atirar: false, usar: false, correr: false, trocarArma: null, proximaArma: false };

  private rodando = false;
  private ultimo = 0;
  private raf = 0;
  private hudT = 0;

  constructor(
    private canvas: HTMLCanvasElement,
    private rostoCanvas: HTMLCanvasElement | null,
    private aoHUD: (h: EstadoHUD) => void,
    private aoFim: (r: Resultado) => void,
  ) {
    this.ctx = canvas.getContext("2d")!;
    this.paredes = criarParedes();
    this.chao = texChao();
    this.teto = texTeto(false);
    this.tetoLuz = texTeto(true);
    this.spr = criarSprites();
    this.armasVis = criarArmas();
    this.redimensionar(320, 200);
  }

  redimensionar(w: number, h: number) {
    this.W = Math.max(160, Math.round(w));
    this.H = Math.max(100, Math.round(h));
    this.canvas.width = this.W;
    this.canvas.height = this.H;
    this.ctx = this.canvas.getContext("2d")!;
    this.ctx.imageSmoothingEnabled = false;
    this.buf = this.ctx.createImageData(this.W, this.H);
    this.px = new Uint32Array(this.buf.data.buffer);
    this.zbuf = new Float32Array(this.W);
    // vinheta: escurece as bordas da tela
    const v = document.createElement("canvas");
    v.width = this.W;
    v.height = this.H;
    const vc = v.getContext("2d")!;
    const g = vc.createRadialGradient(this.W / 2, this.H / 2, this.H * 0.35, this.W / 2, this.H / 2, Math.hypot(this.W, this.H) * 0.62);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(0,0,0,0.55)");
    vc.fillStyle = g;
    vc.fillRect(0, 0, this.W, this.H);
    this.vinheta = v;
    if (!this.armaTela) {
      this.armaTela = document.createElement("canvas");
      this.armaTela.width = 128;
      this.armaTela.height = 96;
    }
  }

  /* ================= ciclo ================= */

  novoJogo() {
    this.vida = 100;
    this.armadura = 0;
    this.rebites = 50;
    this.cartuchos = 0;
    this.temEscopeta = false;
    this.arma = REBITADORA;
    this.carregarFase(0);
  }

  carregarFase(i: number) {
    this.faseIdx = i;
    this.inicioFase = { vida: this.vida, armadura: this.armadura, rebites: this.rebites, cartuchos: this.cartuchos, temEscopeta: this.temEscopeta };
    this.fase = FASES[i]();
    const f = this.fase;
    this.mapa = new Uint8Array(f.mapa);
    this.portas = new Float32Array(f.w * f.h);
    this.portaAbrindo = new Int8Array(f.w * f.h);
    this.portaTimer = new Float32Array(f.w * f.h);
    this.x = f.inicio.x;
    this.y = f.inicio.y;
    this.ang = f.inicio.ang;
    this.chaveVermelha = false;
    this.inimigos = [];
    this.barris = [];
    this.itens = [];
    this.decor = [];
    this.projeteis = [];
    this.efeitos = [];
    this.particulas = [];
    this.golpeT = 0;
    this.golpePendente = -1;
    this.tremor = 0;
    this.tempo = 0;
    this.mortes = 0;
    this.itensPegos = 0;
    this.terminou = false;
    for (const e of f.ents) {
      if (e.tipo === "servo" || e.tipo === "sentinela")
        this.inimigos.push({ tipo: e.tipo, x: e.x, y: e.y, vida: e.tipo === "servo" ? 40 : 60, estado: "parado", t: 0, recarga: 1 + Math.random(), anim: Math.random() * 10, desvio: 0, desvioAng: 0, atirou: false, flash: 0 });
      else if (e.tipo === "barril") this.barris.push({ x: e.x, y: e.y, vida: 20, explodiu: false, pavio: -1 });
      else if (e.tipo === "lampada" || e.tipo === "tanque") this.decor.push({ tipo: e.tipo, x: e.x, y: e.y, bloqueia: e.tipo === "tanque" });
      else this.itens.push({ tipo: e.tipo, x: e.x, y: e.y, pego: false });
    }
    this.totalItens = this.itens.length;
    this.calcularLuz();
    this.msg(f.nome);
  }

  // mapa de luz das lâmpadas, calculado uma vez por fase (com sombra das paredes)
  private calcularLuz() {
    const f = this.fase;
    this.luzW = f.w * LUZ_RES;
    this.luzH = f.h * LUZ_RES;
    this.luzMapa = new Float32Array(this.luzW * this.luzH);
    const lampadas = this.decor.filter((d) => d.tipo === "lampada");
    const RAIO = 6;
    for (let sy = 0; sy < this.luzH; sy++)
      for (let sx = 0; sx < this.luzW; sx++) {
        let wx = (sx + 0.5) / LUZ_RES,
          wy = (sy + 0.5) / LUZ_RES;
        // amostras dentro de parede pegam a luz da beira da parede
        wx = Math.min(f.w - 0.01, Math.max(0.01, wx));
        wy = Math.min(f.h - 0.01, Math.max(0.01, wy));
        let l = LUZ_AMBIENTE;
        for (const lp of lampadas) {
          const d = Math.hypot(lp.x - wx, lp.y - wy);
          if (d >= RAIO) continue;
          if (d > 0.8 && !this.visaoLuz(lp.x, lp.y, wx, wy)) continue;
          const k = 1 - d / RAIO;
          l += 1.0 * k * k;
        }
        this.luzMapa[sy * this.luzW + sx] = Math.min(1.55, l);
      }
  }

  // linha de visão para luz: a última célula (a parede iluminada) não bloqueia
  private visaoLuz(ax: number, ay: number, bx: number, by: number) {
    const dx = bx - ax,
      dy = by - ay;
    const d = Math.hypot(dx, dy);
    const passos = Math.ceil(d / 0.2);
    const fimX = Math.floor(bx),
      fimY = Math.floor(by);
    for (let i = 1; i < passos; i++) {
      const t = i / passos;
      const cx = Math.floor(ax + dx * t),
        cy = Math.floor(ay + dy * t);
      if (cx === fimX && cy === fimY) return true;
      const c = this.celula(cx, cy);
      if (c !== 0 && !this.ehPorta(c)) return false;
    }
    return true;
  }

  // luz estática com interpolação bilinear
  private luzEm(x: number, y: number) {
    const lx = x * LUZ_RES - 0.5,
      ly = y * LUZ_RES - 0.5;
    let x0 = Math.floor(lx),
      y0 = Math.floor(ly);
    const fx = lx - x0,
      fy = ly - y0;
    const W = this.luzW,
      H = this.luzH;
    if (x0 < 0) x0 = 0;
    if (y0 < 0) y0 = 0;
    if (x0 > W - 2) x0 = W - 2;
    if (y0 > H - 2) y0 = H - 2;
    const m = this.luzMapa,
      i = y0 * W + x0;
    const a = m[i] + (m[i + 1] - m[i]) * fx;
    const b = m[i + W] + (m[i + W + 1] - m[i + W]) * fx;
    return a + (b - a) * fy;
  }

  private clarao(x: number, y: number, raio: number, forca: number, dur = 0.16) {
    this.luzes.push({ x, y, raio, forca, t: 0, dur });
  }

  // brilho quente das luzes dinâmicas (explosões, plasma, disparos)
  private quenteEm(x: number, y: number) {
    let q = 0;
    for (const L of this.luzesQuadro) {
      const d2 = (L.x - x) ** 2 + (L.y - y) ** 2;
      if (d2 >= L.raio * L.raio) continue;
      const k = 1 - Math.sqrt(d2) / L.raio;
      q += L.forca * k * k;
    }
    return q > 1.4 ? 1.4 : q;
  }

  // morreu: volta ao começo do setor com o que tinha ao entrar nele
  tentarDeNovo() {
    const s = this.inicioFase;
    this.vida = Math.max(60, s.vida);
    this.armadura = s.armadura;
    this.rebites = Math.max(30, s.rebites);
    this.cartuchos = s.cartuchos;
    this.temEscopeta = s.temEscopeta;
    this.arma = REBITADORA;
    this.expr = "normal";
    this.carregarFase(this.faseIdx);
  }

  temProximaFase() {
    return this.faseIdx + 1 < FASES.length;
  }

  proximaFase() {
    if (this.temProximaFase()) this.carregarFase(this.faseIdx + 1);
  }

  iniciar() {
    if (this.rodando) return;
    this.rodando = true;
    this.som.iniciar();
    this.som.musica(true);
    this.ultimo = performance.now();
    const loop = (t: number) => {
      if (!this.rodando) return;
      const dt = Math.min(0.05, (t - this.ultimo) / 1000);
      this.ultimo = t;
      this.atualizar(dt);
      this.desenhar();
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  pausar() {
    this.rodando = false;
    cancelAnimationFrame(this.raf);
    this.som.musica(false);
  }

  destruir() {
    this.pausar();
    this.som.parar();
  }

  private msg(t: string) {
    this.mensagem = t;
    this.mensagemT = 3;
  }

  /* ================= mapa ================= */

  private celula(x: number, y: number) {
    const f = this.fase;
    if (x < 0 || y < 0 || x >= f.w || y >= f.h) return P.Metal;
    return this.mapa[y * f.w + x];
  }
  private ehPorta(t: number) {
    return t === P.Porta || t === P.PortaVermelha || t === P.PortaAzul;
  }
  private solido(x: number, y: number) {
    const cx = Math.floor(x),
      cy = Math.floor(y);
    const t = this.celula(cx, cy);
    if (t === 0) return false;
    if (this.ehPorta(t)) return this.portas[cy * this.fase.w + cx] < 0.85;
    return true;
  }
  private livre(x: number, y: number, r: number, ignorar?: unknown) {
    if (this.solido(x - r, y - r) || this.solido(x + r, y - r) || this.solido(x - r, y + r) || this.solido(x + r, y + r)) return false;
    for (const b of this.barris) if (!b.explodiu && b !== ignorar && Math.abs(b.x - x) < r + 0.25 && Math.abs(b.y - y) < r + 0.25) return false;
    for (const d of this.decor) if (d.bloqueia && Math.abs(d.x - x) < r + 0.3 && Math.abs(d.y - y) < r + 0.3) return false;
    return true;
  }
  private visao(ax: number, ay: number, bx: number, by: number) {
    const dx = bx - ax,
      dy = by - ay;
    const d = Math.hypot(dx, dy);
    const passos = Math.ceil(d / 0.15);
    for (let i = 1; i < passos; i++) {
      const t = i / passos;
      const cx = Math.floor(ax + dx * t),
        cy = Math.floor(ay + dy * t);
      const c = this.celula(cx, cy);
      if (c !== 0 && !(this.ehPorta(c) && this.portas[cy * this.fase.w + cx] >= 0.85)) return false;
    }
    return true;
  }

  private abrirPorta(cx: number, cy: number, porJogador: boolean) {
    const t = this.celula(cx, cy);
    if (!this.ehPorta(t)) return false;
    const i = cy * this.fase.w + cx;
    if (this.portas[i] > 0 || this.portaAbrindo[i] === 1) {
      this.portaTimer[i] = 0;
      return true;
    }
    if (t === P.PortaVermelha && !this.chaveVermelha) {
      if (porJogador && this.mensagemT < 2.2) {
        this.msg("Precisa do cartão VERMELHO");
        this.som.negado();
      }
      return false;
    }
    this.portaAbrindo[i] = 1;
    this.portaTimer[i] = 0;
    this.som.porta();
    return true;
  }

  /* ================= atualização ================= */

  private atualizar(dt: number) {
    if (this.terminou) return;
    this.tempo += dt;
    this.pulso += dt;
    const e = this.entrada;

    if (this.vida > 0) {
      // girar
      const giro = e.giro * 2.6 * dt + e.giroAcumulado;
      this.ang += giro;
      e.giroAcumulado = 0;
      // a arma "atrasa" um pouco quando a câmera gira
      this.gingado += (Math.max(-1, Math.min(1, -giro * 18)) - this.gingado) * Math.min(1, dt * 10);
      // andar (Shift corre)
      const vel = e.correr ? 4.9 : 3.4;
      const cos = Math.cos(this.ang),
        sin = Math.sin(this.ang);
      let mx = (cos * e.frente - sin * e.lado) * vel * dt;
      let my = (sin * e.frente + cos * e.lado) * vel * dt;
      const tam = Math.hypot(mx, my);
      const max = vel * dt;
      if (tam > max) {
        mx *= max / tam;
        my *= max / tam;
      }
      if (tam > 0.0001) {
        // empurrar porta abre automaticamente
        const fx = Math.floor(this.x + Math.sign(mx) * (RAIO_JOGADOR + 0.15));
        const fy = Math.floor(this.y + Math.sign(my) * (RAIO_JOGADOR + 0.15));
        if (mx !== 0) this.abrirPorta(fx, Math.floor(this.y), true);
        if (my !== 0) this.abrirPorta(Math.floor(this.x), fy, true);
        if (this.livre(this.x + mx, this.y, RAIO_JOGADOR)) this.x += mx;
        if (this.livre(this.x, this.y + my, RAIO_JOGADOR)) this.y += my;
        this.balanco += tam * 3.2;
      }

      // usar
      if (e.usar && !this.usarAntes) this.usar();
      this.usarAntes = e.usar;

      // armas
      if (e.trocarArma !== null) {
        this.trocar(e.trocarArma);
        e.trocarArma = null;
      }
      if (e.proximaArma) {
        let i = this.arma;
        do i = (i + 1) % ARMAS.length;
        while (i === ESCOPETA && !this.temEscopeta);
        this.trocar(i);
        e.proximaArma = false;
      }
      this.recargaArma -= dt;
      this.golpeT = Math.max(0, this.golpeT - dt);
      if (this.golpePendente >= 0) {
        this.golpePendente -= dt;
        if (this.golpePendente < 0) this.acertarGolpe();
      }
      if (this.trocaArmaT > 0) {
        this.trocaArmaT -= dt;
        if (this.trocaArmaT <= 0.15 && this.armaPendente >= 0) {
          this.arma = this.armaPendente;
          this.armaPendente = -1;
        }
      } else if (e.atirar && this.recargaArma <= 0) this.atirar();
    }

    this.flashTiro = Math.max(0, this.flashTiro - dt);
    this.tremor = Math.max(0, this.tremor - dt * 2.2);
    this.acertoT = Math.max(0, this.acertoT - dt);
    this.flashDano = Math.max(0, this.flashDano - dt);
    this.flashItem = Math.max(0, this.flashItem - dt);
    this.mensagemT = Math.max(0, this.mensagemT - dt);
    this.exprT -= dt;
    if (this.exprT <= 0 && this.expr !== "morto") this.expr = "normal";
    this.olharT -= dt;
    if (this.olharT <= 0) {
      this.olhar = ([-1, 0, 0, 1] as const)[Math.floor(Math.random() * 4)];
      this.olharT = 0.8 + Math.random() * 1.5;
    }

    this.atualizarPortas(dt);
    this.atualizarInimigos(dt);
    this.atualizarProjeteis(dt);
    this.atualizarBarris(dt);
    this.pegarItens();
    this.atualizarParticulas(dt);
    for (const L of this.luzes) L.t += dt;
    this.luzes = this.luzes.filter((L) => L.t < L.dur);
    for (const ef of this.efeitos) ef.t += dt;
    this.efeitos = this.efeitos.filter((ef) => ef.t < ef.dur);

    // HUD ~ 10x por segundo
    this.hudT -= dt;
    if (this.hudT <= 0) {
      this.hudT = 0.1;
      this.enviarHUD();
    }

    if (this.vida <= 0 && !this.terminou) {
      this.vida = 0;
      this.expr = "morto";
      this.terminou = true;
      this.som.musica(false);
      this.som.derrota();
      this.enviarHUD();
      setTimeout(() => this.aoFim(this.resultado(false)), 1200);
    }
  }

  private resultado(venceu: boolean): Resultado {
    return {
      venceu,
      mortes: this.mortes,
      totalInimigos: this.inimigos.length,
      itens: this.itensPegos,
      totalItens: this.totalItens,
      tempo: this.tempo,
      fase: this.fase.nome,
      ultimaFase: !this.temProximaFase(),
    };
  }

  private enviarHUD() {
    const a = ARMAS[this.arma];
    this.aoHUD({
      vida: Math.ceil(this.vida),
      armadura: Math.ceil(this.armadura),
      municao: a.municao === null ? "∞" : a.municao === "rebites" ? this.rebites : this.cartuchos,
      arma: this.arma,
      nomeArma: a.nome,
      temEscopeta: this.temEscopeta,
      chaveVermelha: this.chaveVermelha,
      mortes: this.mortes,
      totalInimigos: this.inimigos.length,
      mensagem: this.mensagemT > 0 ? this.mensagem : "",
      fase: this.fase.nome,
    });
    if (this.rostoCanvas) {
      const c = this.rostoCanvas.getContext("2d");
      const ferimento = this.vida > 80 ? 0 : this.vida > 60 ? 1 : this.vida > 40 ? 2 : this.vida > 20 ? 3 : 4;
      if (c) desenharRosto(c, ferimento, this.vida <= 0 ? "morto" : this.expr, this.olhar);
    }
  }

  private atualizarPortas(dt: number) {
    const f = this.fase;
    for (let i = 0; i < this.portas.length; i++) {
      if (this.portaAbrindo[i] === 1) {
        this.portas[i] = Math.min(1, this.portas[i] + dt * 2.8);
        if (this.portas[i] >= 1) this.portaAbrindo[i] = 0;
      } else if (this.portaAbrindo[i] === -1) {
        this.portas[i] = Math.max(0, this.portas[i] - dt * 2.8);
        if (this.portas[i] <= 0) this.portaAbrindo[i] = 0;
      } else if (this.portas[i] >= 1) {
        this.portaTimer[i] += dt;
        if (this.portaTimer[i] > 4) {
          const cx = i % f.w,
            cy = Math.floor(i / f.w);
          const ocupada =
            (Math.floor(this.x) === cx && Math.floor(this.y) === cy) ||
            this.inimigos.some((e) => e.estado !== "morto" && e.estado !== "morrendo" && Math.floor(e.x) === cx && Math.floor(e.y) === cy) ||
            Math.hypot(this.x - (cx + 0.5), this.y - (cy + 0.5)) < 0.9;
          if (!ocupada) {
            this.portaAbrindo[i] = -1;
            this.som.porta();
          } else this.portaTimer[i] = 3;
        }
      }
    }
  }

  private usar() {
    const alcance = 1.3;
    const cx = Math.floor(this.x + Math.cos(this.ang) * alcance);
    const cy = Math.floor(this.y + Math.sin(this.ang) * alcance);
    const t = this.celula(cx, cy);
    if (this.ehPorta(t)) {
      this.abrirPorta(cx, cy, true);
      return;
    }
    if (t === P.Saida) {
      this.mapa[cy * this.fase.w + cx] = P.SaidaLigada;
      this.terminou = true;
      this.som.musica(false);
      this.som.vitoria();
      this.expr = "sorriso";
      this.enviarHUD();
      setTimeout(() => this.aoFim(this.resultado(true)), 1400);
    }
  }

  private trocar(i: number) {
    if (i === this.arma || this.trocaArmaT > 0) return;
    if (i === ESCOPETA && !this.temEscopeta) return;
    this.armaPendente = i;
    this.trocaArmaT = 0.3;
  }

  /* ---------- tiro do jogador ---------- */

  private atirar() {
    const a = ARMAS[this.arma];
    if (a.municao === null) {
      // golpe de espada: o dano sai no meio da animação
      this.recargaArma = a.recarga;
      this.golpeT = DURACAO_GOLPE;
      this.golpePendente = 0.09;
      this.som.espadaGolpe();
      return;
    }
    const mun = a.municao === "rebites" ? this.rebites : this.cartuchos;
    if (mun <= 0) {
      this.recargaArma = 0.3;
      this.som.vazio();
      if (this.arma === ESCOPETA && this.rebites > 0) this.trocar(REBITADORA);
      else {
        this.trocar(ESPADA);
        if (this.mensagemT < 2) this.msg("Sem munição: Lâmina Térmica!");
      }
      return;
    }
    if (a.municao === "rebites") this.rebites--;
    else this.cartuchos--;
    this.recargaArma = a.recarga;
    this.flashTiro = 0.09;
    const mira = this.ang + this.ajudaMira();
    this.clarao(this.x + Math.cos(this.ang) * 0.6, this.y + Math.sin(this.ang) * 0.6, 3.5, this.arma === ESCOPETA ? 0.9 : 0.55);
    if (this.arma === REBITADORA) {
      this.tremor = Math.max(this.tremor, 0.06);
      this.som.tiroRebite();
      this.disparoRaio(mira + (Math.random() - 0.5) * 0.02, 9 + Math.random() * 8);
    } else {
      this.som.tiroEscopeta();
      this.tremor = Math.max(this.tremor, 0.22);
      for (let i = 0; i < 7; i++) this.disparoRaio(mira + (Math.random() - 0.5) * 0.2, 6 + Math.random() * 6);
    }
    // barulho acorda inimigos próximos
    for (const e of this.inimigos) if (e.estado === "parado" && Math.hypot(e.x - this.x, e.y - this.y) < 9) this.acordar(e);
  }

  // acerta tudo que estiver num arco curto à frente (corta vários de uma vez)
  private acertarGolpe() {
    const ALCANCE = 1.75,
      ARCO = 0.75;
    let acertou = false;
    const naFrente = (x: number, y: number, raio: number) => {
      const d = Math.hypot(x - this.x, y - this.y);
      if (d > ALCANCE + raio) return false;
      let dif = Math.atan2(y - this.y, x - this.x) - this.ang;
      dif = Math.atan2(Math.sin(dif), Math.cos(dif));
      return (Math.abs(dif) < ARCO || d < 0.55) && this.visao(this.x, this.y, x, y);
    };
    for (const e of this.inimigos) {
      if (e.estado === "morto" || e.estado === "morrendo") continue;
      if (!naFrente(e.x, e.y, 0.3)) continue;
      acertou = true;
      this.ferirInimigo(e, 26 + Math.random() * 16, true);
      // empurrão
      const d = Math.hypot(e.x - this.x, e.y - this.y) || 1;
      const ex = e.x + ((e.x - this.x) / d) * 0.35,
        ey = e.y + ((e.y - this.y) / d) * 0.35;
      if (this.livre(ex, ey, 0.28)) {
        e.x = ex;
        e.y = ey;
      }
      this.faiscas(e.x, e.y, 0.5, 14, true);
    }
    for (const b of this.barris) {
      if (b.explodiu || !naFrente(b.x, b.y, 0.25)) continue;
      acertou = true;
      b.vida -= 30;
      if (b.vida <= 0 && b.pavio < 0) b.pavio = 0.25;
      this.faiscas(b.x, b.y, 0.4, 6, true);
    }
    if (acertou) {
      this.som.espadaAcerto();
      this.tremor = Math.max(this.tremor, 0.14);
    } else {
      const d = this.distParede(this.ang);
      if (d < ALCANCE) {
        this.som.espadaParede();
        const px = this.x + Math.cos(this.ang) * (d - 0.08),
          py = this.y + Math.sin(this.ang) * (d - 0.08);
        this.faiscas(px, py, 0.5, 10, true);
        this.clarao(px, py, 1.6, 0.5);
      }
    }
    // o barulho do metal acorda quem está perto
    for (const e of this.inimigos) if (e.estado === "parado" && Math.hypot(e.x - this.x, e.y - this.y) < 4) this.acordar(e);
  }

  // ajuda de mira: puxa o tiro para o inimigo visível mais perto do centro da tela
  private ajudaMira() {
    let melhor = 0,
      menor = 0.09;
    for (const e of this.inimigos) {
      if (e.estado === "morto" || e.estado === "morrendo") continue;
      const d = Math.hypot(e.x - this.x, e.y - this.y);
      if (d > 16) continue;
      let dif = Math.atan2(e.y - this.y, e.x - this.x) - this.ang;
      dif = Math.atan2(Math.sin(dif), Math.cos(dif));
      const tol = Math.max(menor, 0.35 / d);
      if (Math.abs(dif) < tol && Math.abs(dif) < Math.abs(melhor || 9) && this.visao(this.x, this.y, e.x, e.y)) melhor = dif;
    }
    return melhor;
  }

  private distParede(ang: number) {
    const dx = Math.cos(ang),
      dy = Math.sin(ang);
    let d = 0;
    while (d < 30) {
      d += 0.05;
      if (this.solido(this.x + dx * d, this.y + dy * d)) return d;
    }
    return 30;
  }

  private disparoRaio(ang: number, dano: number) {
    const dx = Math.cos(ang),
      dy = Math.sin(ang);
    const limite = this.distParede(ang);
    let melhor: { d: number; alvo: Inimigo | Barril; tipo: "i" | "b" } | null = null;
    const testar = (ox: number, oy: number, raio: number) => {
      const rx = ox - this.x,
        ry = oy - this.y;
      const t = rx * dx + ry * dy;
      if (t <= 0 || t > limite) return -1;
      const perp = Math.abs(rx * dy - ry * dx);
      return perp < raio ? t : -1;
    };
    for (const e of this.inimigos) {
      if (e.estado === "morto" || e.estado === "morrendo") continue;
      const t = testar(e.x, e.y, 0.38);
      if (t > 0 && (!melhor || t < melhor.d)) melhor = { d: t, alvo: e, tipo: "i" };
    }
    for (const b of this.barris) {
      if (b.explodiu) continue;
      const t = testar(b.x, b.y, 0.3);
      if (t > 0 && (!melhor || t < melhor.d)) melhor = { d: t, alvo: b, tipo: "b" };
    }
    if (melhor) {
      if (melhor.tipo === "i") this.ferirInimigo(melhor.alvo as Inimigo, dano);
      else {
        const b = melhor.alvo as Barril;
        b.vida -= dano;
        if (b.vida <= 0 && b.pavio < 0) b.pavio = 0.05;
      }
      this.efeitos.push({ tipo: "faisca", x: this.x + dx * (melhor.d - 0.3), y: this.y + dy * (melhor.d - 0.3), t: 0, dur: 0.15 });
    } else {
      const px = this.x + dx * (limite - 0.08),
        py = this.y + dy * (limite - 0.08);
      this.efeitos.push({ tipo: "faisca", x: px, y: py, t: 0, dur: 0.15 });
      this.faiscas(px, py, 0.5, 3, false);
    }
  }

  private ferirInimigo(e: Inimigo, dano: number, corte = false) {
    if (e.estado === "morto" || e.estado === "morrendo") return;
    e.vida -= dano;
    e.flash = 0.08;
    this.acertoT = 0.12;
    this.acordar(e);
    const alt = e.tipo === "sentinela" ? 0.62 : 0.45;
    this.oleo(e.x, e.y, alt, corte ? 9 : 4);
    if (e.vida <= 0) {
      e.estado = "morrendo";
      e.t = 0;
      this.mortes++;
      this.som.morteInimigo();
      this.sucata(e.x, e.y, alt, e.tipo === "sentinela" ? 16 : 10);
      if (e.tipo === "sentinela") {
        this.efeitos.push({ tipo: "explosao", x: e.x, y: e.y, t: 0, dur: 0.45 });
        this.clarao(e.x, e.y, 3.5, 1.1, 0.45);
      }
      // às vezes derruba munição
      if (Math.random() < 0.45) this.itens.push({ tipo: e.tipo === "servo" ? "rebites" : "cartuchos", x: e.x + 0.15, y: e.y + 0.1, pego: false });
    } else if (Math.random() < 0.6) {
      e.estado = "dor";
      e.t = 0;
      this.som.dorInimigo();
    }
  }

  private acordar(e: Inimigo) {
    if (e.estado === "parado") {
      e.estado = "caca";
      e.t = 0;
      e.recarga = 0.6 + Math.random() * 0.8;
      this.som.alerta();
    }
  }

  private ferirJogador(dano: number, deX: number) {
    if (this.vida <= 0 || this.terminou) return;
    if (this.armadura > 0) {
      const abs = Math.min(this.armadura, dano / 3);
      this.armadura -= abs;
      dano -= abs;
    }
    this.vida -= dano;
    this.flashDano = 0.25;
    this.expr = "dor";
    this.exprT = 0.5;
    const lado = Math.sin(Math.atan2(0, deX - this.x) - this.ang);
    this.olhar = lado > 0 ? 1 : -1;
    this.som.dorJogador();
    try {
      navigator.vibrate?.(60);
    } catch {
      /* sem vibração */
    }
  }

  /* ---------- inimigos ---------- */

  private atualizarInimigos(dt: number) {
    for (const e of this.inimigos) {
      e.t += dt;
      e.anim += dt;
      e.flash = Math.max(0, e.flash - dt);
      if (e.estado === "morto") continue;
      if (e.estado === "morrendo") {
        if (e.t > 0.5) e.estado = "morto";
        continue;
      }
      const dx = this.x - e.x,
        dy = this.y - e.y;
      const dist = Math.hypot(dx, dy);
      const vendo = dist < 15 && this.visao(e.x, e.y, this.x, this.y);

      if (e.estado === "parado") {
        if (vendo && dist < 11) this.acordar(e);
        continue;
      }
      if (e.estado === "dor") {
        if (e.t > 0.22) {
          e.estado = "caca";
          e.t = 0;
        }
        continue;
      }
      if (e.estado === "ataque") {
        const momento = e.tipo === "servo" ? 0.18 : 0.3;
        if (!e.atirou && e.t >= momento) {
          e.atirou = true;
          if (this.vida > 0) {
            if (e.tipo === "servo") {
              this.som.tiroInimigo();
              this.clarao(e.x, e.y, 2.5, 0.6, 0.1);
              if (vendo) {
                const chance = Math.max(0.25, Math.min(0.85, 1 - dist / 14));
                if (Math.random() < chance) this.ferirJogador(3 + Math.random() * 6, e.x);
              }
            } else {
              this.som.plasma();
              const vel = 5.5;
              this.projeteis.push({ x: e.x, y: e.y, vx: (dx / dist) * vel, vy: (dy / dist) * vel, dano: 8 + Math.random() * 7, vivo: true });
            }
          }
        }
        if (e.t > (e.tipo === "servo" ? 0.45 : 0.6)) {
          e.estado = "caca";
          e.t = 0;
          e.recarga = e.tipo === "servo" ? 1.1 + Math.random() * 1.1 : 1.8 + Math.random() * 1.2;
        }
        continue;
      }
      // caçando
      e.recarga -= dt;
      if (vendo && e.recarga <= 0 && dist < (e.tipo === "servo" ? 11 : 13) && this.vida > 0) {
        e.estado = "ataque";
        e.t = 0;
        e.atirou = false;
        continue;
      }
      const parar = e.tipo === "servo" ? 1.6 : 3.2;
      if (dist > parar || !vendo) {
        const vel = (e.tipo === "servo" ? 1.35 : 1.8) * dt;
        let ang = Math.atan2(dy, dx);
        if (e.desvio > 0) {
          e.desvio -= dt;
          ang = e.desvioAng;
        }
        const mx = Math.cos(ang) * vel,
          my = Math.sin(ang) * vel;
        let moveu = false;
        if (this.livreInimigo(e, e.x + mx, e.y)) {
          e.x += mx;
          moveu = true;
        } else this.abrirPorta(Math.floor(e.x + Math.sign(mx) * 0.6), Math.floor(e.y), false);
        if (this.livreInimigo(e, e.x, e.y + my)) {
          e.y += my;
          moveu = true;
        } else this.abrirPorta(Math.floor(e.x), Math.floor(e.y + Math.sign(my) * 0.6), false);
        if (!moveu && e.desvio <= 0) {
          e.desvio = 0.5 + Math.random() * 0.5;
          e.desvioAng = ang + (Math.random() < 0.5 ? 1 : -1) * (Math.PI / 2 + Math.random() * 0.6);
        }
      }
    }
  }

  private livreInimigo(e: Inimigo, x: number, y: number) {
    if (!this.livre(x, y, 0.28)) return false;
    if (Math.hypot(x - this.x, y - this.y) < 0.6) return false;
    for (const o of this.inimigos) {
      if (o === e || o.estado === "morto" || o.estado === "morrendo") continue;
      if (Math.hypot(o.x - x, o.y - y) < 0.55 && Math.hypot(o.x - e.x, o.y - e.y) >= Math.hypot(o.x - x, o.y - y)) return false;
    }
    return true;
  }

  private atualizarProjeteis(dt: number) {
    for (const p of this.projeteis) {
      if (!p.vivo) continue;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (this.solido(p.x, p.y)) {
        p.vivo = false;
        this.efeitos.push({ tipo: "faisca", x: p.x - p.vx * dt, y: p.y - p.vy * dt, t: 0, dur: 0.2 });
        continue;
      }
      if (Math.hypot(p.x - this.x, p.y - this.y) < 0.4) {
        p.vivo = false;
        this.ferirJogador(p.dano, p.x);
        continue;
      }
      for (const b of this.barris) {
        if (!b.explodiu && Math.hypot(p.x - b.x, p.y - b.y) < 0.3) {
          p.vivo = false;
          b.vida = 0;
          if (b.pavio < 0) b.pavio = 0.05;
        }
      }
    }
    this.projeteis = this.projeteis.filter((p) => p.vivo);
  }

  private atualizarBarris(dt: number) {
    for (const b of this.barris) {
      if (b.explodiu || b.pavio < 0) continue;
      b.pavio -= dt;
      if (b.pavio <= 0) this.explodir(b);
    }
  }

  private explodir(b: Barril) {
    b.explodiu = true;
    this.som.explosao();
    this.efeitos.push({ tipo: "explosao", x: b.x, y: b.y, t: 0, dur: 0.5 });
    this.clarao(b.x, b.y, 5, 1.6, 0.55);
    this.faiscas(b.x, b.y, 0.3, 22, true);
    this.sucata(b.x, b.y, 0.3, 10);
    const R = 2.6;
    this.tremor = Math.max(this.tremor, Math.max(0, 0.5 - Math.hypot(this.x - b.x, this.y - b.y) * 0.06));
    const dj = Math.hypot(this.x - b.x, this.y - b.y);
    if (dj < R && this.visao(b.x, b.y, this.x, this.y)) this.ferirJogador(55 * (1 - dj / R) + 5, b.x);
    for (const e of this.inimigos) {
      const d = Math.hypot(e.x - b.x, e.y - b.y);
      if (d < R) this.ferirInimigo(e, 110 * (1 - d / R) + 10);
    }
    for (const o of this.barris) {
      if (o.explodiu || o.pavio >= 0) continue;
      if (Math.hypot(o.x - b.x, o.y - b.y) < R) o.pavio = 0.18;
    }
  }

  /* ---------- partículas ---------- */

  private emitir(x: number, y: number, z: number, n: number, cores: number[], vel: number, subida: number, vida: number, tam: number, brilha: boolean) {
    if (this.particulas.length > 600) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2,
        v = vel * (0.3 + Math.random() * 0.7);
      this.particulas.push({
        x,
        y,
        z,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        vz: subida * (0.4 + Math.random()),
        vida: vida * (0.6 + Math.random() * 0.6),
        cor: cores[Math.floor(Math.random() * cores.length)],
        tam: tam * (0.7 + Math.random() * 0.6),
        brilha,
      });
    }
  }
  private faiscas(x: number, y: number, z: number, n: number, fortes: boolean) {
    this.emitir(x, y, z, n, [cor(255, 214, 10), cor(255, 246, 194), cor(255, 106, 0)], fortes ? 3.2 : 1.8, fortes ? 2.6 : 1.6, fortes ? 0.55 : 0.35, 0.025, true);
  }
  private oleo(x: number, y: number, z: number, n: number) {
    this.emitir(x, y, z, n, [COR_OLEO, cor(22, 18, 16), cor(70, 52, 30)], 1.6, 1.8, 0.9, 0.035, false);
  }
  private sucata(x: number, y: number, z: number, n: number) {
    this.emitir(x, y, z, n, [cor(120, 128, 138), cor(75, 82, 91), cor(201, 162, 39), cor(40, 44, 50)], 2.4, 3.2, 1.6, 0.05, false);
  }

  private atualizarParticulas(dt: number) {
    for (const p of this.particulas) {
      p.vida -= dt;
      p.vz -= 7.5 * dt;
      const nx = p.x + p.vx * dt,
        ny = p.y + p.vy * dt;
      if (this.solido(nx, p.y)) p.vx *= -0.4;
      else p.x = nx;
      if (this.solido(p.x, ny)) p.vy *= -0.4;
      else p.y = ny;
      p.z += p.vz * dt;
      if (p.z < 0) {
        p.z = 0;
        p.vz *= -0.35;
        p.vx *= 0.55;
        p.vy *= 0.55;
      }
      if (p.z > 0.98) {
        p.z = 0.98;
        p.vz = -Math.abs(p.vz) * 0.3;
      }
    }
    this.particulas = this.particulas.filter((p) => p.vida > 0);
  }

  private pegarItens() {
    if (this.vida <= 0) return;
    for (const it of this.itens) {
      if (it.pego || Math.hypot(it.x - this.x, it.y - this.y) > 0.55) continue;
      let ok = true;
      let texto = "";
      switch (it.tipo) {
        case "vida":
          if (this.vida >= 100) ok = false;
          else {
            this.vida = Math.min(100, this.vida + 15);
            texto = "Kit de reparo +15";
          }
          break;
        case "vidaGrande":
          if (this.vida >= 100) ok = false;
          else {
            this.vida = Math.min(100, this.vida + 35);
            texto = "Kit médico +35";
          }
          break;
        case "armadura":
          if (this.armadura >= 100) ok = false;
          else {
            this.armadura = Math.min(100, this.armadura + 60);
            texto = "Placa de armadura!";
          }
          break;
        case "rebites":
          if (this.rebites >= 200) ok = false;
          else {
            this.rebites = Math.min(200, this.rebites + 20);
            texto = "Rebites +20";
          }
          break;
        case "cartuchos":
          if (this.cartuchos >= 50) ok = false;
          else {
            this.cartuchos = Math.min(50, this.cartuchos + 8);
            texto = "Cartuchos +8";
          }
          break;
        case "chaveVermelha":
          this.chaveVermelha = true;
          texto = "Cartão VERMELHO!";
          break;
        case "escopeta":
          this.temEscopeta = true;
          this.cartuchos = Math.min(50, this.cartuchos + 10);
          texto = "ESCOPETA DE PRESSÃO! (tecla 2)";
          this.som.pegarArma();
          this.expr = "sorriso";
          this.exprT = 1.6;
          this.trocar(1);
          break;
      }
      if (!ok) continue;
      it.pego = true;
      this.itensPegos++;
      this.flashItem = 0.15;
      this.msg(texto);
      if (it.tipo !== "escopeta") this.som.pegar();
    }
  }

  /* ================= desenho ================= */

  private desenhar() {
    const { W, H, px } = this;
    const meio = H >> 1;
    // tremor de tela: pequena oscilação do ângulo da câmera
    const angVista = this.ang + (this.tremor > 0 ? (Math.random() - 0.5) * this.tremor * 0.09 : 0);
    const dirX = Math.cos(angVista),
      dirY = Math.sin(angVista);
    const fov = 0.66;
    const planoX = -dirY * fov,
      planoY = dirX * fov;
    const distNeblina = 10;
    const alarme = 0.5 + 0.5 * Math.sin(this.pulso * 2.2);
    const nr = NEBLINA.r + alarme * 14,
      ng = NEBLINA.g,
      nb = NEBLINA.b;

    // luzes dinâmicas deste quadro: clarões (somem com o tempo) + plasma voando
    const lq = this.luzesQuadro;
    lq.length = 0;
    for (const L of this.luzes) lq.push({ x: L.x, y: L.y, raio: L.raio, forca: L.forca * (1 - L.t / L.dur), t: 0, dur: 1 });
    for (const p of this.projeteis) lq.push({ x: p.x, y: p.y, raio: 1.8, forca: 0.45, t: 0, dur: 1 });
    const temQuente = lq.length > 0;

    /* chão e teto (com mapa de luz) */
    const tch = this.chao.px,
      tte = this.teto.px,
      tlz = this.tetoLuz.px;
    const r0x = dirX - planoX,
      r0y = dirY - planoY,
      r1x = dirX + planoX,
      r1y = dirY + planoY;
    for (let y = meio + 1; y < H; y++) {
      const p = y - meio;
      const dl = meio / p;
      const sx = (dl * (r1x - r0x)) / W,
        sy = (dl * (r1y - r0y)) / W;
      let fx = this.x + dl * r0x,
        fy = this.y + dl * r0y;
      const f = Math.max(0, 1 - dl / distNeblina);
      const yt = H - y - 1;
      const lc = y * W,
        lt = yt * W;
      for (let x = 0; x < W; x++) {
        const cx = Math.floor(fx),
          cy = Math.floor(fy);
        const tx = Math.floor(TAM * (fx - cx)) & (TAM - 1);
        const ty = Math.floor(TAM * (fy - cy)) & (TAM - 1);
        const ti = ty * TAM + tx;
        let l = 0,
          q = 0;
        if (f > 0) {
          l = this.luzEm(fx, fy);
          if (temQuente) q = this.quenteEm(fx, fy);
        }
        fx += sx;
        fy += sy;
        px[lc + x] = iluminar(tch[ti], l, q, f, nr, ng, nb);
        const painel = (cx * 7 + cy * 13) % 9 === 0;
        px[lt + x] = iluminar(painel ? tlz[ti] : tte[ti], painel ? l + 0.45 : l * 0.88, q * 0.7, f, nr, ng, nb);
      }
    }
    // faixa do horizonte
    for (let x = 0; x < W; x++) px[meio * W + x] = cor(nr, ng, nb);

    /* paredes */
    const f = this.fase;
    for (let x = 0; x < W; x++) {
      const camX = (2 * x) / W - 1;
      const rdx = dirX + planoX * camX,
        rdy = dirY + planoY * camX;
      let mx = Math.floor(this.x),
        my = Math.floor(this.y);
      const ddx = Math.abs(1 / rdx),
        ddy = Math.abs(1 / rdy);
      let stepX: number, stepY: number, sdx: number, sdy: number;
      if (rdx < 0) {
        stepX = -1;
        sdx = (this.x - mx) * ddx;
      } else {
        stepX = 1;
        sdx = (mx + 1 - this.x) * ddx;
      }
      if (rdy < 0) {
        stepY = -1;
        sdy = (this.y - my) * ddy;
      } else {
        stepY = 1;
        sdy = (my + 1 - this.y) * ddy;
      }
      let lado = 0,
        tipo = 0,
        abertura = 0;
      for (let n = 0; n < 64; n++) {
        if (sdx < sdy) {
          sdx += ddx;
          mx += stepX;
          lado = 0;
        } else {
          sdy += ddy;
          my += stepY;
          lado = 1;
        }
        if (mx < 0 || my < 0 || mx >= f.w || my >= f.h) {
          tipo = P.Metal;
          break;
        }
        const c = this.mapa[my * f.w + mx];
        if (c === 0) continue;
        if (this.ehPorta(c)) {
          abertura = this.portas[my * f.w + mx];
          if (abertura >= 1) continue;
        } else abertura = 0;
        tipo = c;
        break;
      }
      const perp = Math.max(0.0001, lado === 0 ? sdx - ddx : sdy - ddy);
      this.zbuf[x] = perp;
      const alt = Math.floor(H / perp);
      const ini = meio - (alt >> 1);
      let wx = lado === 0 ? this.y + perp * rdy : this.x + perp * rdx;
      wx -= Math.floor(wx);
      let tx = Math.floor(wx * TAM);
      if ((lado === 0 && rdx > 0) || (lado === 1 && rdy < 0)) tx = TAM - tx - 1;
      const tex = this.paredes[tipo] ?? this.paredes[P.Metal];
      const fw = Math.max(0, 1 - perp / distNeblina);
      // luz no ponto atingido, um pouquinho antes da parede (do lado de quem olha)
      const hx = this.x + (perp - 0.03) * rdx,
        hy = this.y + (perp - 0.03) * rdy;
      const lw = this.luzEm(hx, hy) * (lado === 1 ? 0.8 : 1);
      const qw = temQuente ? this.quenteEm(hx, hy) : 0;
      // porta subindo: só a parte de cima continua visível
      const visivel = abertura > 0 ? Math.floor(alt * (1 - abertura)) : alt;
      const passo = TAM / alt;
      const y0 = Math.max(0, ini),
        y1 = Math.min(H - 1, ini + visivel - 1);
      let ty0 = (y0 - ini) * passo + abertura * TAM;
      for (let y = y0; y <= y1; y++) {
        const ty = Math.floor(ty0) & (TAM - 1);
        ty0 += passo;
        px[y * W + x] = iluminar(tex.px[ty * TAM + tx], lw, qw, fw, nr, ng, nb);
      }
    }

    /* sprites */
    type S = { x: number; y: number; tex: Tex; escala: number; desce: number; d: number; brilha: boolean; branco: boolean };
    const lista: S[] = [];
    const add = (x: number, y: number, tex: Tex, escala = 1, desce = 0, brilha = false, branco = false) => {
      const d = (x - this.x) ** 2 + (y - this.y) ** 2;
      lista.push({ x, y, tex, escala, desce, d, brilha, branco });
    };
    const sp = this.spr;
    for (const d of this.decor) {
      // lâmpadas muito perto da câmera ficam gigantes: some quando você passa embaixo
      if (d.tipo === "lampada" && (d.x - this.x) ** 2 + (d.y - this.y) ** 2 < 1.6) continue;
      add(d.x, d.y, d.tipo === "lampada" ? sp.lampada : sp.tanque, 1, 0, d.tipo === "lampada");
    }
    for (const it of this.itens) if (!it.pego) add(it.x, it.y, sp[it.tipo as "vida"] ?? sp.vida, 1, Math.sin(this.pulso * 3 + it.x) * 0.025, it.tipo === "chaveVermelha");
    for (const b of this.barris) if (!b.explodiu) add(b.x, b.y, sp.barril);
    for (const e of this.inimigos) {
      let tex: Tex;
      const branco = e.flash > 0;
      if (e.tipo === "servo") {
        const s = sp.servo;
        if (e.estado === "morto") tex = s.corpo;
        else if (e.estado === "morrendo") tex = e.t < 0.25 ? s.morre1 : s.morre2;
        else if (e.estado === "dor") tex = s.dor;
        else if (e.estado === "ataque") tex = e.t > 0.1 && e.t < 0.3 ? s.ataque : s.andaA;
        else if (e.estado === "caca") tex = Math.floor(e.anim * 5) % 2 ? s.andaA : s.andaB;
        else tex = s.andaA;
        add(e.x, e.y, tex, 1, 0, false, branco);
      } else {
        const s = sp.sentinela;
        if (e.estado === "morto" || e.estado === "morrendo") {
          add(e.x, e.y, s.destrocos);
          continue;
        }
        if (e.estado === "dor") tex = s.dor;
        else if (e.estado === "ataque") tex = s.ataque;
        else tex = Math.floor(e.anim * 8) % 2 ? s.a : s.b;
        add(e.x, e.y, tex, 0.8, -0.18 + Math.sin(e.anim * 3) * 0.04, e.estado === "ataque", branco);
      }
    }
    for (const p of this.projeteis) add(p.x, p.y, sp.plasma, 0.6, -0.05, true);
    for (const ef of this.efeitos) {
      if (ef.tipo === "faisca") add(ef.x, ef.y, sp.faisca, 0.6, -0.05, true);
      else add(ef.x, ef.y, sp.explosao[Math.min(3, Math.floor((ef.t / ef.dur) * 4))], 1.4, -0.1, true);
    }
    lista.sort((a, b) => b.d - a.d);

    const invDet = 1 / (planoX * dirY - dirX * planoY);
    for (const s of lista) {
      const sx = s.x - this.x,
        sy = s.y - this.y;
      const tX = invDet * (dirY * sx - dirX * sy);
      const tY = invDet * (-planoY * sx + planoX * sy);
      if (tY <= 0.1) continue;
      const telaX = Math.floor((W / 2) * (1 + tX / tY));
      const tam = Math.abs(Math.floor(H / tY)) * s.escala;
      const desloc = Math.floor((s.desce * H) / tY + (H / tY) * (1 - s.escala) * 0.5);
      const y0 = Math.floor(meio - tam / 2 + desloc),
        y1 = y0 + tam;
      const x0 = Math.floor(telaX - tam / 2),
        x1 = x0 + tam;
      let fs = Math.max(0, 1 - tY / distNeblina);
      let ls = this.luzEm(s.x, s.y);
      const qs = temQuente ? this.quenteEm(s.x, s.y) : 0;
      if (s.brilha) {
        fs = Math.max(fs, 0.95);
        ls = Math.max(ls, 1.25);
      }
      if (s.branco) ls = 2.6;
      const tex = s.tex;
      for (let x = Math.max(0, x0); x < Math.min(W, x1); x++) {
        if (tY >= this.zbuf[x]) continue;
        const txx = Math.floor(((x - x0) * tex.w) / tam);
        for (let y = Math.max(0, y0); y < Math.min(H, y1); y++) {
          const tyy = Math.floor(((y - y0) * tex.h) / tam);
          const c = tex.px[tyy * tex.w + txx];
          if (c === 0) continue;
          px[y * W + x] = iluminar(c, ls, qs, fs, nr, ng, nb);
        }
      }
    }

    /* partículas (faíscas, óleo, sucata) */
    for (const p of this.particulas) {
      const sx = p.x - this.x,
        sy = p.y - this.y;
      const tY = invDet * (-planoY * sx + planoX * sy);
      if (tY <= 0.15) continue;
      const tX = invDet * (dirY * sx - dirX * sy);
      const cxp = Math.floor((W / 2) * (1 + tX / tY));
      if (cxp < 0 || cxp >= W || tY >= this.zbuf[cxp]) continue;
      const cyp = Math.floor(meio + ((0.5 - p.z) * H) / tY);
      const t = Math.max(1, Math.round((p.tam * H) / tY));
      const fp = Math.max(0, 1 - tY / distNeblina);
      const c = p.brilha ? iluminar(p.cor, 1.2, 0, Math.max(fp, 0.9), nr, ng, nb) : iluminar(p.cor, this.luzEm(p.x, p.y), 0, fp, nr, ng, nb);
      const xa = Math.max(0, cxp - (t >> 1)),
        xb = Math.min(W, cxp - (t >> 1) + t),
        ya = Math.max(0, cyp - (t >> 1)),
        yb = Math.min(H, cyp - (t >> 1) + t);
      for (let yy = ya; yy < yb; yy++) for (let xx = xa; xx < xb; xx++) px[yy * W + xx] = c;
    }

    this.ctx.putImageData(this.buf, 0, 0);

    /* arma (iluminada pela luz do lugar onde você está) */
    const vis = this.armasVis[this.arma];
    let img = vis.normal;
    if (this.arma === ESPADA && this.golpeT > 0 && vis.golpe) {
      const p = 1 - this.golpeT / DURACAO_GOLPE;
      img = p < 0.22 ? vis.golpe[0] : p < 0.5 ? vis.golpe[1] : p < 0.8 ? vis.golpe[2] : vis.normal;
    } else if (this.flashTiro > 0) img = vis.tiro;
    const escala = (H * 0.62) / 96;
    const aw = 128 * escala,
      ah = 96 * escala;
    const tremX = this.tremor > 0 ? (Math.random() - 0.5) * this.tremor * 16 * escala : 0;
    const bx = Math.cos(this.balanco) * 5 * escala + this.gingado * 9 * escala + tremX;
    const by = Math.abs(Math.sin(this.balanco)) * 4 * escala;
    const troca = this.trocaArmaT > 0 ? Math.sin((this.trocaArmaT / 0.3) * Math.PI) * ah * 0.7 : 0;
    const recuo = this.flashTiro > 0 && this.arma !== ESPADA ? 6 * escala : 0;
    if (this.vida > 0 && this.armaTela) {
      const ac = this.armaTela.getContext("2d")!;
      ac.globalCompositeOperation = "source-over";
      ac.clearRect(0, 0, 128, 96);
      ac.drawImage(img, 0, 0);
      let la = Math.min(1.2, this.luzEm(this.x, this.y));
      if (this.flashTiro > 0) la = Math.max(la, 1);
      const qa = this.quenteEm(this.x, this.y);
      ac.globalCompositeOperation = "source-atop";
      if (la < 1) {
        ac.fillStyle = `rgba(0,0,0,${((1 - la) * 0.9).toFixed(3)})`;
        ac.fillRect(0, 0, 128, 96);
      } else if (la > 1.02) {
        ac.fillStyle = `rgba(255,236,200,${((la - 1) * 0.35).toFixed(3)})`;
        ac.fillRect(0, 0, 128, 96);
      }
      if (qa > 0.02) {
        ac.fillStyle = `rgba(255,140,50,${Math.min(0.45, qa * 0.45).toFixed(3)})`;
        ac.fillRect(0, 0, 128, 96);
      }
      ac.globalCompositeOperation = "source-over";
      this.ctx.drawImage(this.armaTela, Math.floor(W / 2 - aw / 2 + bx), Math.floor(H - ah + by + troca + recuo + 2), Math.floor(aw), Math.floor(ah));
    }

    /* vinheta */
    if (this.vinheta) this.ctx.drawImage(this.vinheta, 0, 0);

    /* mira (fica branca e abre um X quando acerta) */
    const cxm = Math.floor(W / 2);
    if (this.acertoT > 0) {
      this.ctx.fillStyle = "rgba(255,255,255,0.95)";
      for (let i = 2; i < 5; i++) {
        this.ctx.fillRect(cxm - i, meio - i, 1, 1);
        this.ctx.fillRect(cxm + i, meio - i, 1, 1);
        this.ctx.fillRect(cxm - i, meio + i, 1, 1);
        this.ctx.fillRect(cxm + i, meio + i, 1, 1);
      }
    } else {
      this.ctx.fillStyle = "rgba(255,80,60,0.85)";
      this.ctx.fillRect(cxm - 3, meio, 2, 1);
      this.ctx.fillRect(cxm + 2, meio, 2, 1);
      this.ctx.fillRect(cxm, meio - 3, 1, 2);
      this.ctx.fillRect(cxm, meio + 2, 1, 2);
    }

    /* telas de dano / item / vida baixa */
    if (this.vida > 0 && this.vida <= 30) {
      this.ctx.fillStyle = `rgba(170,0,0,${(0.1 + 0.07 * Math.sin(this.pulso * 6)).toFixed(3)})`;
      this.ctx.fillRect(0, 0, W, H);
    }
    if (this.flashDano > 0) {
      this.ctx.fillStyle = `rgba(200,0,0,${this.flashDano * 1.4})`;
      this.ctx.fillRect(0, 0, W, H);
    }
    if (this.flashItem > 0) {
      this.ctx.fillStyle = `rgba(255,214,10,${this.flashItem * 1.2})`;
      this.ctx.fillRect(0, 0, W, H);
    }
    if (this.vida <= 0) {
      this.ctx.fillStyle = "rgba(120,0,0,0.45)";
      this.ctx.fillRect(0, 0, W, H);
    }
  }
}
