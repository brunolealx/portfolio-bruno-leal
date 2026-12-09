// Fases do ESCAPE FROM A FÁBRICA. Cada fase é montada "escavando" salas num bloco de paredes.
import { P } from "./arte";

export type TipoEnt =
  | "servo"
  | "sentinela"
  | "barril"
  | "vida"
  | "vidaGrande"
  | "armadura"
  | "rebites"
  | "cartuchos"
  | "chaveVermelha"
  | "escopeta"
  | "lampada"
  | "tanque";

export type Fase = {
  nome: string;
  w: number;
  h: number;
  mapa: Uint8Array;
  inicio: { x: number; y: number; ang: number };
  ents: { tipo: TipoEnt; x: number; y: number }[];
};

type Sala = { x1: number; y1: number; x2: number; y2: number; parede: P };

function montar(
  nome: string,
  w: number,
  h: number,
  salas: Sala[],
  corredores: { x1: number; y1: number; x2: number; y2: number }[],
  portas: { x: number; y: number; tipo: P }[],
  pilares: { x: number; y: number; tipo: P }[],
  detalhes: { x: number; y: number; tipo: P }[],
  inicio: Fase["inicio"],
  ents: Fase["ents"],
): Fase {
  const mapa = new Uint8Array(w * h).fill(255); // 255 = parede ainda sem textura
  const salaDe = new Int16Array(w * h).fill(-1);
  salas.forEach((s, i) => {
    for (let y = s.y1; y <= s.y2; y++)
      for (let x = s.x1; x <= s.x2; x++) {
        mapa[y * w + x] = 0;
        salaDe[y * w + x] = i;
      }
  });
  for (const c of corredores)
    for (let y = c.y1; y <= c.y2; y++)
      for (let x = c.x1; x <= c.x2; x++) mapa[y * w + x] = 0;

  // textura das paredes: herda da sala vizinha
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (mapa[i] !== 255) continue;
      let tex = P.Metal;
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const nx = x + dx,
          ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const s = salaDe[ny * w + nx];
        if (s >= 0) {
          tex = salas[s].parede;
          break;
        }
      }
      mapa[i] = tex;
    }
  for (const d of detalhes) mapa[d.y * w + d.x] = d.tipo;
  for (const p of pilares) mapa[p.y * w + p.x] = p.tipo;
  for (const p of portas) mapa[p.y * w + p.x] = p.tipo;
  // bordas sempre fechadas
  for (let x = 0; x < w; x++) {
    if (mapa[x] === 0) mapa[x] = P.Metal;
    if (mapa[(h - 1) * w + x] === 0) mapa[(h - 1) * w + x] = P.Metal;
  }
  for (let y = 0; y < h; y++) {
    if (mapa[y * w] === 0) mapa[y * w] = P.Metal;
    if (mapa[y * w + w - 1] === 0) mapa[y * w + w - 1] = P.Metal;
  }
  return { nome, w, h, mapa, inicio, ents };
}

export function fase1(): Fase {
  return montar(
    "Setor 1 — Linha de Montagem",
    32,
    24,
    [
      { x1: 1, y1: 1, x2: 5, y2: 5, parede: P.Metal }, // A: início
      { x1: 7, y1: 1, x2: 15, y2: 9, parede: P.Canos }, // B: casa de canos
      { x1: 7, y1: 11, x2: 15, y2: 16, parede: P.Maquina }, // C: sala de máquinas
      { x1: 17, y1: 1, x2: 30, y2: 11, parede: P.Ferrugem }, // D: galpão
      { x1: 1, y1: 11, x2: 5, y2: 22, parede: P.Metal }, // E: depósito
      { x1: 17, y1: 13, x2: 30, y2: 22, parede: P.Perigo }, // F: área de saída
      { x1: 8, y1: 18, x2: 14, y2: 22, parede: P.Ferrugem }, // G: fornalha
    ],
    [
      { x1: 3, y1: 6, x2: 3, y2: 10 }, // A -> E
      { x1: 11, y1: 17, x2: 11, y2: 17 }, // C -> G
    ],
    [
      { x: 6, y: 3, tipo: P.Porta },
      { x: 11, y: 10, tipo: P.Porta },
      { x: 16, y: 5, tipo: P.Porta },
      { x: 6, y: 14, tipo: P.Porta },
      { x: 24, y: 12, tipo: P.PortaVermelha },
    ],
    [
      { x: 20, y: 4, tipo: P.Emblema },
      { x: 27, y: 4, tipo: P.Emblema },
      { x: 20, y: 8, tipo: P.Emblema },
      { x: 27, y: 8, tipo: P.Emblema },
      { x: 23, y: 17, tipo: P.Maquina },
      { x: 26, y: 17, tipo: P.Maquina },
    ],
    [
      { x: 24, y: 23, tipo: P.Saida },
      { x: 23, y: 0, tipo: P.Emblema },
      { x: 3, y: 0, tipo: P.Perigo },
      { x: 11, y: 0, tipo: P.Maquina },
      { x: 31, y: 6, tipo: P.Emblema },
      { x: 16, y: 13, tipo: P.Emblema },
      { x: 0, y: 16, tipo: P.Perigo },
    ],
    { x: 2.5, y: 2.5, ang: 0 },
    [
      // A
      { tipo: "lampada", x: 3.5, y: 3.5 },
      { tipo: "rebites", x: 4.5, y: 1.5 },
      // B
      { tipo: "servo", x: 11.5, y: 3.5 },
      { tipo: "servo", x: 13.5, y: 7.5 },
      { tipo: "barril", x: 9.5, y: 8.5 },
      { tipo: "barril", x: 14.5, y: 1.5 },
      { tipo: "vida", x: 7.5, y: 1.5 },
      { tipo: "lampada", x: 11.5, y: 5.5 },
      { tipo: "tanque", x: 8.5, y: 4.5 },
      // C
      { tipo: "escopeta", x: 11.5, y: 13.5 },
      { tipo: "sentinela", x: 14.5, y: 15.5 },
      { tipo: "servo", x: 8.5, y: 15.5 },
      { tipo: "cartuchos", x: 9.5, y: 11.5 },
      { tipo: "barril", x: 13.5, y: 11.5 },
      { tipo: "lampada", x: 11.5, y: 14.5 },
      // G (fornalha, opcional)
      { tipo: "servo", x: 9.5, y: 21.5 },
      { tipo: "servo", x: 13.5, y: 21.5 },
      { tipo: "armadura", x: 11.5, y: 21.5 },
      { tipo: "barril", x: 8.5, y: 18.5 },
      { tipo: "barril", x: 14.5, y: 18.5 },
      // E
      { tipo: "servo", x: 2.5, y: 16.5 },
      { tipo: "servo", x: 4.5, y: 18.5 },
      { tipo: "cartuchos", x: 4.5, y: 12.5 },
      { tipo: "vidaGrande", x: 1.5, y: 21.5 },
      { tipo: "rebites", x: 5.5, y: 21.5 },
      { tipo: "tanque", x: 1.5, y: 12.5 },
      { tipo: "lampada", x: 3.5, y: 17.5 },
      // D
      { tipo: "servo", x: 19.5, y: 2.5 },
      { tipo: "servo", x: 25.5, y: 6.5 },
      { tipo: "servo", x: 29.5, y: 10.5 },
      { tipo: "sentinela", x: 23.5, y: 3.5 },
      { tipo: "sentinela", x: 28.5, y: 2.5 },
      { tipo: "barril", x: 22.5, y: 6.5 },
      { tipo: "barril", x: 23.5, y: 6.2 },
      { tipo: "barril", x: 18.5, y: 10.5 },
      { tipo: "chaveVermelha", x: 30.5, y: 1.5 },
      { tipo: "vida", x: 17.5, y: 11.5 },
      { tipo: "cartuchos", x: 24.5, y: 10.5 },
      { tipo: "lampada", x: 23.5, y: 2.5 },
      { tipo: "lampada", x: 23.5, y: 9.5 },
      // F
      { tipo: "sentinela", x: 20.5, y: 16.5 },
      { tipo: "sentinela", x: 28.5, y: 15.5 },
      { tipo: "servo", x: 18.5, y: 20.5 },
      { tipo: "servo", x: 29.5, y: 21.5 },
      { tipo: "servo", x: 24.5, y: 19.5 },
      { tipo: "barril", x: 21.5, y: 21.5 },
      { tipo: "barril", x: 27.5, y: 14.5 },
      { tipo: "vidaGrande", x: 17.5, y: 13.5 },
      { tipo: "lampada", x: 24.5, y: 15.5 },
      { tipo: "lampada", x: 24.5, y: 21.5 },
    ],
  );
}

export function fase2(): Fase {
  return montar(
    "Setor 2 — Fundição",
    30,
    26,
    [
      { x1: 1, y1: 1, x2: 6, y2: 5, parede: P.Metal }, // A: elevador de chegada
      { x1: 8, y1: 1, x2: 20, y2: 4, parede: P.Canos }, // B: galeria de canos
      { x1: 8, y1: 7, x2: 22, y2: 15, parede: P.Ferrugem }, // C: fundição
      { x1: 24, y1: 2, x2: 28, y2: 12, parede: P.Maquina }, // D: sala de controle
      { x1: 1, y1: 8, x2: 6, y2: 15, parede: P.Metal }, // E: almoxarifado
      { x1: 8, y1: 18, x2: 22, y2: 24, parede: P.Perigo }, // F: portão final
      { x1: 24, y1: 16, x2: 28, y2: 24, parede: P.Ferrugem }, // G: forno (opcional)
    ],
    [
      { x1: 14, y1: 5, x2: 14, y2: 5 }, // B -> C
      { x1: 15, y1: 17, x2: 15, y2: 17 }, // C -> F
    ],
    [
      { x: 7, y: 3, tipo: P.Porta },
      { x: 14, y: 6, tipo: P.Porta },
      { x: 23, y: 10, tipo: P.Porta },
      { x: 7, y: 12, tipo: P.Porta },
      { x: 15, y: 16, tipo: P.PortaVermelha },
      { x: 23, y: 20, tipo: P.Porta },
    ],
    [
      { x: 11, y: 10, tipo: P.Maquina },
      { x: 19, y: 10, tipo: P.Maquina },
      { x: 11, y: 13, tipo: P.Maquina },
      { x: 19, y: 13, tipo: P.Maquina },
      { x: 12, y: 21, tipo: P.Emblema },
      { x: 18, y: 21, tipo: P.Emblema },
    ],
    [
      { x: 15, y: 25, tipo: P.Saida },
      { x: 3, y: 0, tipo: P.Perigo },
      { x: 15, y: 0, tipo: P.Emblema },
      { x: 29, y: 7, tipo: P.Emblema },
      { x: 0, y: 11, tipo: P.Perigo },
    ],
    { x: 2.5, y: 3, ang: 0 },
    [
      // A
      { tipo: "lampada", x: 3.5, y: 3 },
      { tipo: "rebites", x: 5.5, y: 1.5 },
      { tipo: "vida", x: 1.5, y: 5.5 },
      // B
      { tipo: "servo", x: 12.5, y: 2.5 },
      { tipo: "servo", x: 18.5, y: 3.5 },
      { tipo: "barril", x: 10.5, y: 1.5 },
      { tipo: "barril", x: 20.5, y: 1.5 },
      { tipo: "cartuchos", x: 19.5, y: 1.5 },
      { tipo: "lampada", x: 14.5, y: 2.5 },
      // C
      { tipo: "sentinela", x: 15.5, y: 9.5 },
      { tipo: "sentinela", x: 20.5, y: 14.5 },
      { tipo: "servo", x: 9.5, y: 8.5 },
      { tipo: "servo", x: 21.5, y: 8.5 },
      { tipo: "servo", x: 15.5, y: 13.5 },
      { tipo: "servo", x: 9.5, y: 14.5 },
      { tipo: "barril", x: 13.5, y: 11.5 },
      { tipo: "barril", x: 17.5, y: 11.5 },
      { tipo: "barril", x: 21.5, y: 11.5 },
      { tipo: "tanque", x: 17.5, y: 8.5 },
      { tipo: "vida", x: 8.5, y: 15.5 },
      { tipo: "rebites", x: 22.5, y: 15.5 },
      { tipo: "lampada", x: 12.5, y: 8.5 },
      { tipo: "lampada", x: 18.5, y: 14.5 },
      // D
      { tipo: "chaveVermelha", x: 27.5, y: 2.5 },
      { tipo: "servo", x: 25.5, y: 4.5 },
      { tipo: "sentinela", x: 27.5, y: 8.5 },
      { tipo: "servo", x: 25.5, y: 11.5 },
      { tipo: "cartuchos", x: 24.5, y: 2.5 },
      { tipo: "barril", x: 28.5, y: 12.5 },
      { tipo: "lampada", x: 26.5, y: 7.5 },
      // E
      { tipo: "armadura", x: 1.5, y: 8.5 },
      { tipo: "servo", x: 3.5, y: 10.5 },
      { tipo: "servo", x: 5.5, y: 14.5 },
      { tipo: "rebites", x: 1.5, y: 15.5 },
      { tipo: "cartuchos", x: 5.5, y: 8.5 },
      { tipo: "tanque", x: 1.5, y: 12.5 },
      { tipo: "lampada", x: 3.5, y: 12.5 },
      // F
      { tipo: "sentinela", x: 10.5, y: 20.5 },
      { tipo: "sentinela", x: 20.5, y: 20.5 },
      { tipo: "servo", x: 9.5, y: 23.5 },
      { tipo: "servo", x: 21.5, y: 23.5 },
      { tipo: "servo", x: 15.5, y: 19.5 },
      { tipo: "servo", x: 12.5, y: 23.5 },
      { tipo: "barril", x: 17.5, y: 18.5 },
      { tipo: "barril", x: 13.5, y: 18.5 },
      { tipo: "vidaGrande", x: 8.5, y: 18.5 },
      { tipo: "lampada", x: 15.5, y: 22 },
      { tipo: "lampada", x: 10.5, y: 18.5 },
      // G
      { tipo: "vidaGrande", x: 28.5, y: 24.5 },
      { tipo: "armadura", x: 26.5, y: 16.5 },
      { tipo: "servo", x: 25.5, y: 19.5 },
      { tipo: "servo", x: 27.5, y: 22.5 },
      { tipo: "sentinela", x: 26.5, y: 20.5 },
      { tipo: "barril", x: 24.5, y: 24.5 },
      { tipo: "lampada", x: 26.5, y: 18.5 },
    ],
  );
}

export const FASES = [fase1, fase2];
