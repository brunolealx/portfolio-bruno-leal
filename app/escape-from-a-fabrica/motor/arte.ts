// Arte do ESCAPE FROM A FÁBRICA, toda gerada por código (nenhum arquivo de imagem).
// Texturas de parede 64x64, sprites 64x64 com transparência, armas e rosto do HUD.

export type Tex = { w: number; h: number; px: Uint32Array };

export const TAM = 64;

function aleatorio(semente: number) {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.imageSmoothingEnabled = false;
  return { c, ctx };
}

function paraTex(ctx: CanvasRenderingContext2D, w: number, h: number, transparente = false): Tex {
  const dados = ctx.getImageData(0, 0, w, h);
  const px = new Uint32Array(dados.data.buffer.slice(0));
  if (transparente) {
    for (let i = 0; i < px.length; i++) if (px[i] >>> 24 < 128) px[i] = 0;
    else px[i] = (px[i] | 0xff000000) >>> 0;
  }
  return { w, h, px };
}

function ruido(ctx: CanvasRenderingContext2D, w: number, h: number, intensidade: number, semente: number) {
  const r = aleatorio(semente);
  const d = ctx.getImageData(0, 0, w, h);
  for (let i = 0; i < d.data.length; i += 4) {
    if (d.data[i + 3] === 0) continue;
    const n = (r() - 0.5) * intensidade;
    d.data[i] = Math.max(0, Math.min(255, d.data[i] + n));
    d.data[i + 1] = Math.max(0, Math.min(255, d.data[i + 1] + n));
    d.data[i + 2] = Math.max(0, Math.min(255, d.data[i + 2] + n));
  }
  ctx.putImageData(d, 0, 0);
}

function rebite(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.fillStyle = "#1c1f24";
  ctx.fillRect(x, y + 1, 3, 2);
  ctx.fillStyle = "#9aa3ad";
  ctx.fillRect(x, y, 2, 2);
}

function faixaPerigo(ctx: CanvasRenderingContext2D, y: number, alt: number) {
  ctx.fillStyle = "#d4a017";
  ctx.fillRect(0, y, TAM, alt);
  ctx.fillStyle = "#151515";
  for (let x = -alt; x < TAM + alt; x += 12) {
    ctx.beginPath();
    ctx.moveTo(x, y + alt);
    ctx.lineTo(x + 6, y + alt);
    ctx.lineTo(x + 6 + alt, y);
    ctx.lineTo(x + alt, y);
    ctx.fill();
  }
  ctx.fillStyle = "rgba(0,0,0,0.5)";
  ctx.fillRect(0, y, TAM, 1);
  ctx.fillRect(0, y + alt - 1, TAM, 1);
}

/* ============ paredes ============ */

export enum P {
  Vazio = 0,
  Metal = 1,
  Ferrugem = 2,
  Canos = 3,
  Perigo = 4,
  Maquina = 5,
  Porta = 6,
  PortaVermelha = 7,
  PortaAzul = 8,
  Saida = 9,
  Emblema = 10,
  SaidaLigada = 11,
}

function texMetal(s = 1) {
  const { ctx } = canvas(TAM, TAM);
  ctx.fillStyle = "#4b525b";
  ctx.fillRect(0, 0, TAM, TAM);
  ctx.fillStyle = "#3a4048";
  ctx.fillRect(0, 31, TAM, 2);
  ctx.fillRect(31, 0, 2, TAM);
  ctx.fillStyle = "#5d656f";
  ctx.fillRect(0, 0, TAM, 1);
  ctx.fillRect(0, 33, TAM, 1);
  for (const [x, y] of [[3, 3], [27, 3], [36, 3], [59, 3], [3, 27], [27, 27], [36, 27], [59, 27], [3, 36], [27, 36], [36, 36], [59, 36], [3, 59], [27, 59], [36, 59], [59, 59]]) rebite(ctx, x, y);
  ruido(ctx, TAM, TAM, 22, s);
  const r = aleatorio(s + 7);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = `rgba(110,55,30,${0.15 + r() * 0.2})`;
    ctx.fillRect(r() * 60, r() * 40, 2 + r() * 3, 6 + r() * 18);
  }
  return paraTex(ctx, TAM, TAM);
}

function texFerrugem() {
  const { ctx } = canvas(TAM, TAM);
  ctx.fillStyle = "#2a1a14";
  ctx.fillRect(0, 0, TAM, TAM);
  const r = aleatorio(22);
  for (let linha = 0; linha < 8; linha++) {
    const off = linha % 2 ? 8 : 0;
    for (let x = -16; x < TAM; x += 16) {
      const tom = 70 + r() * 30;
      ctx.fillStyle = `rgb(${tom + 20},${tom * 0.5},${tom * 0.38})`;
      ctx.fillRect(x + off + 1, linha * 8 + 1, 14, 6);
    }
  }
  for (let i = 0; i < 14; i++) {
    ctx.fillStyle = `rgba(${150 + r() * 60},${70 + r() * 30},20,${0.25 + r() * 0.3})`;
    ctx.beginPath();
    ctx.arc(r() * TAM, r() * TAM, 1 + r() * 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ruido(ctx, TAM, TAM, 26, 23);
  return paraTex(ctx, TAM, TAM);
}

function texCanos() {
  const { ctx } = canvas(TAM, TAM);
  ctx.fillStyle = "#242b29";
  ctx.fillRect(0, 0, TAM, TAM);
  const canos = [
    { x: 4, l: 14 },
    { x: 24, l: 10 },
    { x: 40, l: 18 },
  ];
  for (const c of canos) {
    for (let i = 0; i < c.l; i++) {
      const t = Math.sin((i / c.l) * Math.PI);
      const v = 50 + t * 70;
      ctx.fillStyle = `rgb(${v * 0.8},${v},${v * 0.85})`;
      ctx.fillRect(c.x + i, 0, 1, TAM);
    }
    for (const y of [10, 42]) {
      ctx.fillStyle = "#1a1f1e";
      ctx.fillRect(c.x - 1, y, c.l + 2, 5);
      ctx.fillStyle = "#7d8a86";
      ctx.fillRect(c.x - 1, y, c.l + 2, 1);
    }
  }
  ctx.fillStyle = "rgba(90,40,20,0.45)";
  ctx.fillRect(46, 15, 3, 26);
  ctx.fillRect(9, 47, 2, 17);
  ruido(ctx, TAM, TAM, 18, 31);
  return paraTex(ctx, TAM, TAM);
}

function texPerigo() {
  const { ctx } = canvas(TAM, TAM);
  ctx.fillStyle = "#3f454d";
  ctx.fillRect(0, 0, TAM, TAM);
  ctx.fillStyle = "#30353b";
  ctx.fillRect(0, 0, TAM, 4);
  ctx.fillRect(0, 60, TAM, 4);
  faixaPerigo(ctx, 22, 16);
  for (const x of [4, 20, 36, 52]) {
    rebite(ctx, x, 8);
    rebite(ctx, x, 52);
  }
  ruido(ctx, TAM, TAM, 20, 41);
  return paraTex(ctx, TAM, TAM);
}

function texMaquina() {
  const { ctx } = canvas(TAM, TAM);
  ctx.fillStyle = "#1d2126";
  ctx.fillRect(0, 0, TAM, TAM);
  ctx.fillStyle = "#2c3239";
  ctx.fillRect(2, 2, 60, 60);
  // tela
  ctx.fillStyle = "#0b1a10";
  ctx.fillRect(8, 8, 30, 20);
  ctx.fillStyle = "#3ddc84";
  for (let y = 11; y < 26; y += 3) ctx.fillRect(10, y, 6 + ((y * 7) % 18), 1);
  // luzes
  const cores = ["#ff3b30", "#ffcc00", "#ff3b30", "#34c759"];
  cores.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect(44 + (i % 2) * 8, 10 + Math.floor(i / 2) * 8, 4, 4);
  });
  // grade de ventilação
  ctx.fillStyle = "#111418";
  for (let y = 36; y < 58; y += 4) ctx.fillRect(8, y, 48, 2);
  ruido(ctx, TAM, TAM, 14, 51);
  return paraTex(ctx, TAM, TAM);
}

function texPorta(cor: "metal" | "vermelha" | "azul") {
  const { ctx } = canvas(TAM, TAM);
  ctx.fillStyle = "#59616b";
  ctx.fillRect(0, 0, TAM, TAM);
  ctx.fillStyle = "#3d434b";
  ctx.fillRect(31, 0, 2, TAM);
  for (const y of [8, 28, 48]) {
    ctx.fillStyle = "#454c55";
    ctx.fillRect(0, y, TAM, 6);
    ctx.fillStyle = "#737c87";
    ctx.fillRect(0, y, TAM, 1);
  }
  if (cor !== "metal") {
    const c = cor === "vermelha" ? "#b3261e" : "#1e5bb3";
    const l = cor === "vermelha" ? "#ff6b5e" : "#6ba8ff";
    ctx.fillStyle = c;
    ctx.fillRect(0, 18, TAM, 6);
    ctx.fillRect(0, 38, TAM, 6);
    ctx.fillStyle = l;
    ctx.fillRect(26, 22, 12, 16);
    ctx.fillStyle = "#111";
    ctx.fillRect(29, 26, 6, 8);
  } else {
    faixaPerigo(ctx, 56, 8);
  }
  ruido(ctx, TAM, TAM, 16, cor.length * 3);
  return paraTex(ctx, TAM, TAM);
}

function texSaida(ligada: boolean) {
  const { ctx } = canvas(TAM, TAM);
  ctx.fillStyle = "#2f353c";
  ctx.fillRect(0, 0, TAM, TAM);
  ctx.fillStyle = "#1b1f24";
  ctx.fillRect(10, 6, 44, 52);
  ctx.fillStyle = ligada ? "#1ee36b" : "#0e3b20";
  ctx.fillRect(14, 10, 36, 18);
  // seta para cima
  ctx.fillStyle = ligada ? "#eafff0" : "#2a8a4c";
  ctx.beginPath();
  ctx.moveTo(32, 12);
  ctx.lineTo(40, 20);
  ctx.lineTo(35, 20);
  ctx.lineTo(35, 26);
  ctx.lineTo(29, 26);
  ctx.lineTo(29, 20);
  ctx.lineTo(24, 20);
  ctx.fill();
  // alavanca
  ctx.fillStyle = "#555c64";
  ctx.fillRect(28, 34, 8, 20);
  ctx.fillStyle = ligada ? "#1ee36b" : "#d42a1e";
  ctx.fillRect(ligada ? 24 : 24, ligada ? 34 : 46, 16, 6);
  faixaPerigo(ctx, 58, 6);
  ruido(ctx, TAM, TAM, 12, 61);
  return paraTex(ctx, TAM, TAM);
}

function engrenagem(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, dentes: number, cor: string) {
  ctx.fillStyle = cor;
  ctx.beginPath();
  for (let i = 0; i < dentes * 2; i++) {
    const a = (i / (dentes * 2)) * Math.PI * 2;
    const rr = i % 2 ? r : r * 1.22;
    ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fill();
}

function texEmblema() {
  const { ctx } = canvas(TAM, TAM);
  ctx.fillStyle = "#2a2d32";
  ctx.fillRect(0, 0, TAM, TAM);
  // estandarte
  ctx.fillStyle = "#4a0f0f";
  ctx.beginPath();
  ctx.moveTo(10, 0);
  ctx.lineTo(54, 0);
  ctx.lineTo(54, 56);
  ctx.lineTo(32, 64);
  ctx.lineTo(10, 56);
  ctx.fill();
  ctx.fillStyle = "#6b1717";
  ctx.fillRect(10, 0, 44, 3);
  engrenagem(ctx, 32, 28, 15, 10, "#a08a4a");
  ctx.fillStyle = "#4a0f0f";
  ctx.beginPath();
  ctx.arc(32, 28, 10, 0, Math.PI * 2);
  ctx.fill();
  // caveira mecânica
  ctx.fillStyle = "#d8d2bc";
  ctx.beginPath();
  ctx.arc(32, 26, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(28, 30, 8, 5);
  ctx.fillStyle = "#1a0606";
  ctx.fillRect(28, 24, 3, 3);
  ctx.fillRect(33, 24, 3, 3);
  ctx.fillRect(30, 33, 1, 2);
  ctx.fillRect(33, 33, 1, 2);
  ctx.fillStyle = "#ff3b30";
  ctx.fillRect(33, 25, 2, 1);
  ruido(ctx, TAM, TAM, 16, 71);
  return paraTex(ctx, TAM, TAM);
}

export function texChao() {
  const { ctx } = canvas(TAM, TAM);
  ctx.fillStyle = "#2c2e31";
  ctx.fillRect(0, 0, TAM, TAM);
  ctx.fillStyle = "#17181a";
  for (let y = 2; y < TAM; y += 8) for (let x = 2; x < TAM; x += 8) ctx.fillRect(x, y, 5, 5);
  ctx.fillStyle = "#3d4044";
  for (let y = 0; y < TAM; y += 8) ctx.fillRect(0, y, TAM, 1);
  for (let x = 0; x < TAM; x += 8) ctx.fillRect(x, 0, 1, TAM);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.fillRect(0, 0, TAM, 1);
  ctx.fillRect(0, 0, 1, TAM);
  ruido(ctx, TAM, TAM, 18, 81);
  return paraTex(ctx, TAM, TAM);
}

export function texTeto(luz: boolean) {
  const { ctx } = canvas(TAM, TAM);
  ctx.fillStyle = "#1b1d21";
  ctx.fillRect(0, 0, TAM, TAM);
  ctx.fillStyle = "#26292e";
  ctx.fillRect(1, 1, 62, 62);
  ctx.fillStyle = "#121316";
  ctx.fillRect(0, 31, TAM, 2);
  ctx.fillRect(31, 0, 2, TAM);
  if (luz) {
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, "rgba(255,240,200,0.55)");
    g.addColorStop(1, "rgba(255,240,200,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, TAM, TAM);
    ctx.fillStyle = "#fff4d6";
    ctx.fillRect(20, 26, 24, 12);
    ctx.fillStyle = "#c9bf9e";
    ctx.fillRect(20, 26, 24, 1);
  }
  ruido(ctx, TAM, TAM, 10, luz ? 91 : 92);
  return paraTex(ctx, TAM, TAM);
}

export function criarParedes(): Tex[] {
  const t: Tex[] = [];
  t[P.Metal] = texMetal(1);
  t[P.Ferrugem] = texFerrugem();
  t[P.Canos] = texCanos();
  t[P.Perigo] = texPerigo();
  t[P.Maquina] = texMaquina();
  t[P.Porta] = texPorta("metal");
  t[P.PortaVermelha] = texPorta("vermelha");
  t[P.PortaAzul] = texPorta("azul");
  t[P.Saida] = texSaida(false);
  t[P.SaidaLigada] = texSaida(true);
  t[P.Emblema] = texEmblema();
  return t;
}

/* ============ sprites ============ */

type Desenho = (ctx: CanvasRenderingContext2D) => void;
function sprite(d: Desenho, w = TAM, h = TAM): Tex {
  const { ctx } = canvas(w, h);
  d(ctx);
  return paraTex(ctx, w, h, true);
}

function contorno(ctx: CanvasRenderingContext2D) {
  // contorno escuro de 1px em volta do que foi desenhado (visual de cartucho antigo)
  const d = ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height);
  const w = d.width;
  const src = new Uint8ClampedArray(d.data);
  for (let y = 0; y < d.height; y++)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (src[i + 3] > 0) continue;
      const viz = [
        [x - 1, y],
        [x + 1, y],
        [x, y - 1],
        [x, y + 1],
      ].some(([a, b]) => a >= 0 && b >= 0 && a < w && b < d.height && src[(b * w + a) * 4 + 3] > 128);
      if (viz) {
        d.data[i] = 10;
        d.data[i + 1] = 8;
        d.data[i + 2] = 8;
        d.data[i + 3] = 255;
      }
    }
  ctx.putImageData(d, 0, 0);
}

type PoseServo = "andaA" | "andaB" | "ataque" | "dor" | "morre1" | "morre2" | "corpo";

function desenharServo(pose: PoseServo): Desenho {
  return (ctx) => {
    if (pose === "corpo" || pose === "morre2") {
      // carcaça no chão
      ctx.fillStyle = "#3b4048";
      ctx.fillRect(12, 52, 40, 9);
      ctx.fillStyle = "#c9a227";
      ctx.fillRect(22, 53, 14, 4);
      ctx.fillStyle = "#555d67";
      ctx.fillRect(40, 48, 12, 9);
      ctx.fillStyle = pose === "morre2" ? "#ff6a00" : "#3a0a0a";
      ctx.fillRect(44, 51, 3, 2);
      ctx.fillStyle = "#1a1c20";
      ctx.fillRect(8, 58, 10, 4);
      if (pose === "morre2") {
        ctx.fillStyle = "#ffd60a";
        ctx.fillRect(30, 44, 2, 2);
        ctx.fillRect(36, 40, 1, 1);
      }
      contorno(ctx);
      return;
    }
    const inclina = pose === "dor" ? 3 : pose === "morre1" ? 8 : 0;
    ctx.save();
    ctx.translate(32, 60);
    ctx.rotate((inclina * Math.PI) / 180);
    ctx.translate(-32, -60);
    const pA = pose === "andaB" ? 3 : pose === "andaA" ? -3 : 0;
    // pernas
    ctx.fillStyle = "#2b2f35";
    ctx.fillRect(22 + pA, 44, 7, 16);
    ctx.fillRect(35 - pA, 44, 7, 16);
    ctx.fillStyle = "#1a1c20";
    ctx.fillRect(20 + pA, 58, 10, 4);
    ctx.fillRect(34 - pA, 58, 10, 4);
    // tronco
    ctx.fillStyle = "#4a515a";
    ctx.fillRect(18, 24, 28, 22);
    ctx.fillStyle = "#c9a227";
    ctx.fillRect(22, 30, 20, 8);
    ctx.fillStyle = "#151515";
    for (let x = 22; x < 42; x += 6) ctx.fillRect(x, 30, 3, 8);
    ctx.fillStyle = "#636b75";
    ctx.fillRect(18, 24, 28, 2);
    // cabeça
    ctx.fillStyle = "#3a4048";
    ctx.fillRect(24, 10, 16, 14);
    ctx.fillStyle = "#59616b";
    ctx.fillRect(24, 10, 16, 2);
    ctx.fillStyle = "#0e0e10";
    ctx.fillRect(26, 15, 12, 5);
    ctx.fillStyle = pose === "dor" ? "#ffffff" : "#ff2a1a";
    ctx.fillRect(30, 16, 4, 3);
    ctx.fillStyle = "#2b2f35";
    ctx.fillRect(31, 5, 2, 5);
    // braços e rebitadora
    ctx.fillStyle = "#3a4048";
    ctx.fillRect(12, 26, 6, 16);
    if (pose === "ataque") {
      ctx.fillRect(44, 22, 6, 8);
      ctx.fillStyle = "#23262b";
      ctx.fillRect(40, 20, 16, 6);
      ctx.fillStyle = "#ffd60a";
      ctx.beginPath();
      ctx.arc(58, 23, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff6c2";
      ctx.fillRect(56, 21, 4, 4);
    } else {
      ctx.fillRect(46, 26, 6, 14);
      ctx.fillStyle = "#23262b";
      ctx.fillRect(44, 38, 14, 5);
    }
    if (pose === "morre1") {
      ctx.fillStyle = "#ff6a00";
      ctx.beginPath();
      ctx.arc(30, 30, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffd60a";
      ctx.beginPath();
      ctx.arc(31, 29, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    contorno(ctx);
  };
}

type PoseSentinela = "a" | "b" | "ataque" | "dor" | "destrocos";

function desenharSentinela(pose: PoseSentinela): Desenho {
  return (ctx) => {
    if (pose === "destrocos") {
      ctx.fillStyle = "#3b4048";
      ctx.beginPath();
      ctx.ellipse(32, 58, 16, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#2a1010";
      ctx.fillRect(28, 55, 8, 4);
      ctx.fillStyle = "#59616b";
      ctx.fillRect(18, 53, 6, 4);
      ctx.fillRect(42, 54, 7, 3);
      contorno(ctx);
      return;
    }
    // propulsores
    const chama = pose === "b" ? 7 : 4;
    ctx.fillStyle = "#4fa3ff";
    ctx.fillRect(16, 46, 6, chama);
    ctx.fillRect(42, 46, 6, chama);
    ctx.fillStyle = "#cfe6ff";
    ctx.fillRect(18, 46, 2, chama - 2);
    ctx.fillRect(44, 46, 2, chama - 2);
    ctx.fillStyle = "#2b2f35";
    ctx.fillRect(14, 38, 10, 8);
    ctx.fillRect(40, 38, 10, 8);
    // corpo esférico
    ctx.fillStyle = "#4a515a";
    ctx.beginPath();
    ctx.arc(32, 30, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#636b75";
    ctx.beginPath();
    ctx.arc(28, 25, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#4a515a";
    ctx.beginPath();
    ctx.arc(32, 30, 12, 0, Math.PI * 2);
    ctx.fill();
    // anel
    ctx.fillStyle = "#2b2f35";
    ctx.fillRect(13, 28, 38, 4);
    ctx.fillStyle = "#c9a227";
    for (let x = 15; x < 50; x += 7) ctx.fillRect(x, 29, 3, 2);
    // olho
    ctx.fillStyle = "#0e0e10";
    ctx.beginPath();
    ctx.arc(32, 30, 8, 0, Math.PI * 2);
    ctx.fill();
    const corOlho = pose === "dor" ? "#ffffff" : pose === "ataque" ? "#ffb3a8" : "#ff2a1a";
    ctx.fillStyle = corOlho;
    ctx.beginPath();
    ctx.arc(32, 30, pose === "ataque" ? 6 : 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.fillRect(30, 28, 2, 2);
    // antenas
    ctx.fillStyle = "#2b2f35";
    ctx.fillRect(22, 10, 2, 6);
    ctx.fillRect(40, 10, 2, 6);
    ctx.fillStyle = "#ff2a1a";
    ctx.fillRect(22, 8, 2, 2);
    ctx.fillRect(40, 8, 2, 2);
    contorno(ctx);
  };
}

function desenharBarril(ctx: CanvasRenderingContext2D) {
  for (let i = 0; i < 24; i++) {
    const t = Math.sin((i / 24) * Math.PI);
    const v = 60 + t * 80;
    ctx.fillStyle = `rgb(${v * 1.1},${v * 0.55},${v * 0.3})`;
    ctx.fillRect(20 + i, 30, 1, 32);
  }
  ctx.fillStyle = "#d4a017";
  ctx.fillRect(20, 40, 24, 10);
  ctx.fillStyle = "#151515";
  ctx.beginPath();
  ctx.moveTo(32, 41);
  ctx.lineTo(37, 49);
  ctx.lineTo(27, 49);
  ctx.fill();
  ctx.fillStyle = "#d4a017";
  ctx.fillRect(31, 43, 2, 3);
  ctx.fillRect(31, 47, 2, 1);
  ctx.fillStyle = "#3a1d0f";
  ctx.fillRect(20, 30, 24, 2);
  ctx.fillRect(20, 60, 24, 2);
  ctx.fillStyle = "#5bd65b";
  ctx.fillRect(24, 29, 16, 2);
  contorno(ctx);
}

function desenharExplosao(etapa: number): Desenho {
  return (ctx) => {
    const r = [10, 20, 26, 22][etapa];
    const g = ctx.createRadialGradient(32, 40, 1, 32, 40, r);
    const alfa = etapa === 3 ? 0.6 : 1;
    g.addColorStop(0, `rgba(255,255,220,${alfa})`);
    g.addColorStop(0.35, `rgba(255,214,10,${alfa})`);
    g.addColorStop(0.7, `rgba(255,106,0,${alfa})`);
    g.addColorStop(1, "rgba(120,20,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(32, 40, r, 0, Math.PI * 2);
    ctx.fill();
    if (etapa >= 2) {
      ctx.fillStyle = "rgba(60,55,50,0.9)";
      for (const [x, y, rr] of [[20, 26, 7], [42, 24, 8], [32, 18, 9]]) {
        ctx.beginPath();
        ctx.arc(x, y, rr, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };
}

function desenharFaisca(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#ffd60a";
  ctx.fillRect(30, 30, 4, 4);
  ctx.fillStyle = "#fff6c2";
  ctx.fillRect(31, 31, 2, 2);
  ctx.fillStyle = "#ff6a00";
  ctx.fillRect(26, 31, 2, 1);
  ctx.fillRect(36, 33, 2, 1);
  ctx.fillRect(32, 26, 1, 2);
}

function desenharPlasma(ctx: CanvasRenderingContext2D) {
  const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 10);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(0.4, "#ff6b5e");
  g.addColorStop(1, "rgba(200,20,10,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(32, 32, 10, 0, Math.PI * 2);
  ctx.fill();
}

function caixa(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, cor: string, topo: string) {
  ctx.fillStyle = cor;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = topo;
  ctx.fillRect(x, y, w, 2);
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  ctx.fillRect(x, y + h - 2, w, 2);
}

const itens = {
  vida: (ctx: CanvasRenderingContext2D) => {
    caixa(ctx, 22, 48, 20, 14, "#e8e8e8", "#ffffff");
    ctx.fillStyle = "#d42a1e";
    ctx.fillRect(30, 50, 4, 10);
    ctx.fillRect(27, 53, 10, 4);
    contorno(ctx);
  },
  vidaGrande: (ctx: CanvasRenderingContext2D) => {
    caixa(ctx, 16, 42, 32, 20, "#e8e8e8", "#ffffff");
    ctx.fillStyle = "#d42a1e";
    ctx.fillRect(29, 45, 6, 14);
    ctx.fillRect(25, 49, 14, 6);
    ctx.fillStyle = "#9aa3ad";
    ctx.fillRect(28, 38, 8, 4);
    contorno(ctx);
  },
  armadura: (ctx: CanvasRenderingContext2D) => {
    ctx.fillStyle = "#4d6b4a";
    ctx.beginPath();
    ctx.moveTo(20, 38);
    ctx.lineTo(44, 38);
    ctx.lineTo(46, 52);
    ctx.lineTo(32, 62);
    ctx.lineTo(18, 52);
    ctx.fill();
    ctx.fillStyle = "#6f9a6a";
    ctx.fillRect(24, 40, 16, 4);
    ctx.fillStyle = "#a08a4a";
    ctx.beginPath();
    ctx.arc(32, 50, 4, 0, Math.PI * 2);
    ctx.fill();
    contorno(ctx);
  },
  rebites: (ctx: CanvasRenderingContext2D) => {
    caixa(ctx, 22, 50, 20, 12, "#b8860b", "#e0b33a");
    ctx.fillStyle = "#111";
    ctx.fillRect(26, 54, 12, 4);
    ctx.fillStyle = "#9aa3ad";
    for (let x = 27; x < 38; x += 3) ctx.fillRect(x, 55, 2, 2);
    contorno(ctx);
  },
  cartuchos: (ctx: CanvasRenderingContext2D) => {
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = "#b3261e";
      ctx.fillRect(22 + i * 5, 48, 4, 10);
      ctx.fillStyle = "#c9a227";
      ctx.fillRect(22 + i * 5, 58, 4, 4);
    }
    contorno(ctx);
  },
  chaveVermelha: (ctx: CanvasRenderingContext2D) => {
    caixa(ctx, 24, 50, 16, 11, "#b3261e", "#ff6b5e");
    ctx.fillStyle = "#ffd60a";
    ctx.fillRect(27, 53, 5, 4);
    ctx.fillStyle = "#111";
    ctx.fillRect(34, 55, 4, 1);
    contorno(ctx);
  },
  escopeta: (ctx: CanvasRenderingContext2D) => {
    ctx.fillStyle = "#3a2a1a";
    ctx.fillRect(14, 54, 12, 6);
    ctx.fillStyle = "#2b2f35";
    ctx.fillRect(24, 52, 28, 4);
    ctx.fillRect(24, 56, 26, 3);
    ctx.fillStyle = "#59616b";
    ctx.fillRect(24, 52, 28, 1);
    contorno(ctx);
  },
  lampada: (ctx: CanvasRenderingContext2D) => {
    ctx.fillStyle = "#2b2f35";
    ctx.fillRect(31, 0, 2, 10);
    ctx.fillStyle = "#454c55";
    ctx.beginPath();
    ctx.moveTo(22, 16);
    ctx.lineTo(42, 16);
    ctx.lineTo(36, 10);
    ctx.lineTo(28, 10);
    ctx.fill();
    ctx.fillStyle = "#fff4d6";
    ctx.fillRect(27, 16, 10, 3);
    contorno(ctx);
  },
  tanque: (ctx: CanvasRenderingContext2D) => {
    for (let i = 0; i < 28; i++) {
      const t = Math.sin((i / 28) * Math.PI);
      const v = 50 + t * 60;
      ctx.fillStyle = `rgb(${v * 0.7},${v},${v * 0.8})`;
      ctx.fillRect(18 + i, 14, 1, 48);
    }
    ctx.fillStyle = "rgba(61,220,132,0.75)";
    ctx.fillRect(22, 22, 20, 32);
    ctx.fillStyle = "rgba(200,255,220,0.8)";
    ctx.fillRect(25, 30, 2, 2);
    ctx.fillRect(34, 40, 3, 3);
    ctx.fillRect(29, 47, 2, 2);
    ctx.fillStyle = "#2b2f35";
    ctx.fillRect(16, 10, 32, 5);
    ctx.fillRect(16, 58, 32, 5);
    contorno(ctx);
  },
};

export type Sprites = ReturnType<typeof criarSprites>;

export function criarSprites() {
  return {
    servo: {
      andaA: sprite(desenharServo("andaA")),
      andaB: sprite(desenharServo("andaB")),
      ataque: sprite(desenharServo("ataque")),
      dor: sprite(desenharServo("dor")),
      morre1: sprite(desenharServo("morre1")),
      morre2: sprite(desenharServo("morre2")),
      corpo: sprite(desenharServo("corpo")),
    },
    sentinela: {
      a: sprite(desenharSentinela("a")),
      b: sprite(desenharSentinela("b")),
      ataque: sprite(desenharSentinela("ataque")),
      dor: sprite(desenharSentinela("dor")),
      destrocos: sprite(desenharSentinela("destrocos")),
    },
    barril: sprite(desenharBarril),
    explosao: [0, 1, 2, 3].map((i) => sprite(desenharExplosao(i))),
    faisca: sprite(desenharFaisca),
    plasma: sprite(desenharPlasma),
    vida: sprite(itens.vida),
    vidaGrande: sprite(itens.vidaGrande),
    armadura: sprite(itens.armadura),
    rebites: sprite(itens.rebites),
    cartuchos: sprite(itens.cartuchos),
    chaveVermelha: sprite(itens.chaveVermelha),
    escopeta: sprite(itens.escopeta),
    lampada: sprite(itens.lampada),
    tanque: sprite(itens.tanque),
  };
}

/* ============ armas (vista em primeira pessoa) ============ */

export type ArmaVisual = { normal: HTMLCanvasElement; tiro: HTMLCanvasElement; golpe?: HTMLCanvasElement[] };

function mao(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.fillStyle = "#2a2d33";
  ctx.fillRect(x, y, 22, 30);
  ctx.fillStyle = "#3a3f47";
  ctx.fillRect(x + 2, y, 18, 6);
  ctx.fillStyle = "#1a1c20";
  for (let i = 0; i < 4; i++) ctx.fillRect(x + 2 + i * 5, y + 6, 1, 8);
}

function desenharRebitadora(tiro: boolean): HTMLCanvasElement {
  const { c, ctx } = canvas(128, 96);
  if (tiro) {
    ctx.fillStyle = "#ffd60a";
    ctx.beginPath();
    ctx.arc(64, 22, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff6c2";
    ctx.beginPath();
    ctx.arc(64, 24, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#23262b";
  ctx.fillRect(56, 30, 16, 40);
  ctx.fillStyle = "#4a515a";
  ctx.fillRect(50, 44, 28, 26);
  ctx.fillStyle = "#c9a227";
  ctx.fillRect(52, 50, 24, 6);
  ctx.fillStyle = "#151515";
  for (let x = 52; x < 76; x += 6) ctx.fillRect(x, 50, 3, 6);
  ctx.fillStyle = "#636b75";
  ctx.fillRect(50, 44, 28, 2);
  ctx.fillStyle = "#59616b";
  ctx.fillRect(58, 30, 3, 14);
  mao(ctx, 53, 68);
  contorno(ctx);
  return c;
}

function desenharEscopetaFPS(tiro: boolean): HTMLCanvasElement {
  const { c, ctx } = canvas(128, 96);
  if (tiro) {
    ctx.fillStyle = "#ff6a00";
    ctx.beginPath();
    ctx.arc(64, 18, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffd60a";
    ctx.beginPath();
    ctx.arc(64, 20, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff6c2";
    ctx.beginPath();
    ctx.arc(64, 22, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#1f2226";
  ctx.fillRect(52, 26, 11, 46);
  ctx.fillRect(65, 26, 11, 46);
  ctx.fillStyle = "#4a515a";
  ctx.fillRect(54, 26, 3, 46);
  ctx.fillRect(67, 26, 3, 46);
  ctx.fillStyle = "#3a2a1a";
  ctx.fillRect(46, 58, 36, 16);
  ctx.fillStyle = "#5a4027";
  ctx.fillRect(46, 58, 36, 3);
  ctx.fillStyle = "#b3261e";
  ctx.fillRect(46, 66, 36, 3);
  mao(ctx, 38, 70);
  mao(ctx, 68, 70);
  contorno(ctx);
  return c;
}

/* ---------- Lâmina Térmica (espada) ---------- */

// polígono da lâmina no eixo x local (0 = guarda, comp = ponta)
function caminhoLamina(ctx: CanvasRenderingContext2D, comp: number) {
  ctx.beginPath();
  ctx.moveTo(6, -6);
  ctx.lineTo(comp - 16, -6);
  ctx.lineTo(comp, 0);
  ctx.lineTo(comp - 16, 6);
  ctx.lineTo(6, 6);
  ctx.closePath();
}

function desenharLamina(ctx: CanvasRenderingContext2D, px: number, py: number, ang: number, comp: number) {
  ctx.save();
  ctx.translate(px, py);
  // antebraço saindo da borda de baixo da tela
  ctx.fillStyle = "#23262b";
  ctx.beginPath();
  ctx.moveTo(-6, -2);
  ctx.lineTo(10, 6);
  ctx.lineTo(44, 60);
  ctx.lineTo(14, 70);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#3a3f47";
  ctx.fillRect(4, 18, 16, 4);
  ctx.rotate(ang);
  // pomo e cabo
  ctx.fillStyle = "#9aa3ad";
  ctx.fillRect(-24, -5, 5, 10);
  ctx.fillStyle = "#2a1d14";
  ctx.fillRect(-19, -4, 19, 8);
  // luva segurando o cabo
  ctx.fillStyle = "#2a2d33";
  ctx.fillRect(-17, -8, 14, 16);
  ctx.fillStyle = "#3a3f47";
  ctx.fillRect(-17, -8, 14, 3);
  ctx.fillStyle = "#1a1c20";
  for (let i = 0; i < 3; i++) ctx.fillRect(-15 + i * 4, -5, 1, 11);
  // guarda com núcleo aceso
  ctx.fillStyle = "#3a3f47";
  ctx.fillRect(0, -14, 6, 28);
  ctx.fillStyle = "#c9a227";
  ctx.fillRect(1, -12, 4, 24);
  ctx.fillStyle = "#ff6a00";
  ctx.fillRect(2, -3, 2, 6);
  // lâmina: aço no meio, fio superaquecido nas bordas
  const g = ctx.createLinearGradient(0, -6, 0, 6);
  g.addColorStop(0, "#fff1c9");
  g.addColorStop(0.16, "#ff8a1f");
  g.addColorStop(0.34, "#d8dde3");
  g.addColorStop(0.6, "#9aa3ad");
  g.addColorStop(0.84, "#6a3a1e");
  g.addColorStop(1, "#ff6a00");
  ctx.fillStyle = g;
  caminhoLamina(ctx, comp);
  ctx.fill();
  ctx.fillStyle = "#5d656f";
  ctx.fillRect(10, -1, comp - 34, 2);
  ctx.fillStyle = "#ffd60a";
  for (let x = 14; x < comp - 22; x += 11) ctx.fillRect(x, -5, 4, 1);
  ctx.restore();
}

// rastro do golpe: lâminas fantasmas alaranjadas entre duas poses
function rastroLamina(ctx: CanvasRenderingContext2D, de: [number, number, number], ate: [number, number, number], comp: number) {
  for (let i = 1; i <= 5; i++) {
    const t = i / 6;
    ctx.save();
    ctx.translate(de[0] + (ate[0] - de[0]) * t, de[1] + (ate[1] - de[1]) * t);
    ctx.rotate(de[2] + (ate[2] - de[2]) * t);
    ctx.fillStyle = `rgba(255,${120 + i * 18},40,${0.12 + t * 0.2})`;
    caminhoLamina(ctx, comp);
    ctx.fill();
    ctx.restore();
  }
}

const POSES_ESPADA: [number, number, number][] = [
  [96, 86, -2.25], // descanso
  [110, 72, -1.7], // preparando
  [72, 72, -2.75], // meio do golpe
  [38, 90, -3.0], // fim do golpe
];

function desenharEspada(quadro: number): HTMLCanvasElement {
  const { c, ctx } = canvas(128, 96);
  const comp = 74;
  const [x, y, a] = POSES_ESPADA[quadro];
  desenharLamina(ctx, x, y, a, comp);
  contorno(ctx);
  // o rastro vem depois do contorno para ficar translúcido, sem borda preta
  if (quadro >= 2) {
    ctx.globalCompositeOperation = "destination-over";
    rastroLamina(ctx, POSES_ESPADA[quadro - 1], POSES_ESPADA[quadro], comp);
    ctx.globalCompositeOperation = "source-over";
  }
  return c;
}

export function criarArmas(): ArmaVisual[] {
  return [
    { normal: desenharEspada(0), tiro: desenharEspada(2), golpe: [desenharEspada(1), desenharEspada(2), desenharEspada(3)] },
    { normal: desenharRebitadora(false), tiro: desenharRebitadora(true) },
    { normal: desenharEscopetaFPS(false), tiro: desenharEscopetaFPS(true) },
  ];
}

/* ============ rosto do HUD ============ */

export type Expressao = "normal" | "dor" | "sorriso" | "morto";

export function desenharRosto(ctx: CanvasRenderingContext2D, ferimento: number, expr: Expressao, olhar: -1 | 0 | 1) {
  const w = 32;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, w, w);
  ctx.fillStyle = "#1a1c20";
  ctx.fillRect(0, 0, w, w);
  // capacete
  ctx.fillStyle = "#4a515a";
  ctx.fillRect(5, 2, 22, 10);
  ctx.fillRect(4, 6, 24, 6);
  ctx.fillStyle = "#636b75";
  ctx.fillRect(6, 2, 20, 2);
  ctx.fillStyle = "#c9a227";
  ctx.fillRect(14, 4, 4, 4);
  // rosto
  ctx.fillStyle = expr === "morto" ? "#8a8070" : "#c8946e";
  ctx.fillRect(7, 11, 18, 16);
  ctx.fillStyle = "#a8775a";
  ctx.fillRect(7, 24, 18, 3);
  // olhos
  if (expr === "morto") {
    ctx.fillStyle = "#1a0606";
    for (const ox of [10, 18]) {
      ctx.fillRect(ox, 14, 1, 1);
      ctx.fillRect(ox + 2, 14, 1, 1);
      ctx.fillRect(ox + 1, 15, 1, 1);
      ctx.fillRect(ox, 16, 1, 1);
      ctx.fillRect(ox + 2, 16, 1, 1);
    }
  } else {
    ctx.fillStyle = "#f2efe6";
    ctx.fillRect(9, 14, 5, 3);
    ctx.fillRect(18, 14, 5, 3);
    ctx.fillStyle = "#1e3a8a";
    const d = expr === "dor" ? 0 : olhar;
    ctx.fillRect(11 + d, 14, 2, 3);
    ctx.fillRect(20 + d, 14, 2, 3);
    ctx.fillStyle = "#4a2e1e";
    if (expr === "dor") {
      ctx.fillRect(8, 12, 6, 1);
      ctx.fillRect(18, 12, 6, 1);
    } else {
      ctx.fillRect(9, 12, 5, 1);
      ctx.fillRect(18, 12, 5, 1);
    }
  }
  // boca
  ctx.fillStyle = "#5a2a1e";
  if (expr === "sorriso") {
    ctx.fillRect(12, 21, 8, 1);
    ctx.fillRect(11, 20, 1, 1);
    ctx.fillRect(20, 20, 1, 1);
    ctx.fillStyle = "#f2efe6";
    ctx.fillRect(12, 20, 8, 1);
  } else if (expr === "dor") {
    ctx.fillRect(13, 20, 6, 3);
  } else if (expr === "morto") {
    ctx.fillRect(12, 22, 8, 1);
  } else {
    ctx.fillRect(12, 21, 8, 1);
  }
  // ferimentos
  const r = aleatorio(9);
  ctx.fillStyle = "#8a0f0f";
  for (let i = 0; i < ferimento * 4; i++) ctx.fillRect(7 + Math.floor(r() * 17), 11 + Math.floor(r() * 15), 1 + Math.floor(r() * 2), 1 + Math.floor(r() * 3));
  if (ferimento >= 3) {
    ctx.fillStyle = "#3a3f47";
    ctx.fillRect(22, 6, 3, 2);
    ctx.fillStyle = "#1a1c20";
    ctx.fillRect(23, 5, 1, 4);
  }
}
