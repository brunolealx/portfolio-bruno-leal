"use client";

import { useEffect, useRef, useState } from "react";

// "Por dentro do sistema": um editor de código que acompanha a rolagem.
// Cada passo da explicação acende as linhas do código que fazem aquilo.
// O código é um pseudocódigo simplificado, só para mostrar a ideia de cada sistema.

type Passo = { titulo: string; texto: string; linhas: [number, number] };
type Sistema = { id: string; nome: string; arquivo: string; codigo: string; passos: Passo[] };

const SISTEMAS: Sistema[] = [
  {
    id: "iris",
    nome: "Iris",
    arquivo: "iris/atendimento.ts",
    codigo: `export async function aoReceberMensagem(evento) {
  const msg = lerWebhook(evento);      // WhatsApp ou Mercado Livre
  const loja = await supabase.loja(msg.destino);

  const contexto = await buscarConhecimento(loja, msg.texto);

  const resposta = await claude.responder({
    modelo: "haiku",                   // rápido e barato
    instrucoes: loja.tomDeVoz,
    contexto,
    limiteTokens: loja.plano.tokens,
  });

  if (resposta.precisaHumano) return passarParaAtendente(msg);
  await salvarLead(loja, msg.cliente);
  return enviar(msg.canal, resposta.texto);
}`,
    passos: [
      {
        titulo: "A mensagem chega",
        texto: "Um cliente manda mensagem no WhatsApp (API oficial da Meta) ou pergunta num anúncio do Mercado Livre. Um webhook avisa a Iris na hora, e ela descobre de qual loja é a conversa.",
        linhas: [1, 3],
      },
      {
        titulo: "Ela busca o que a loja sabe",
        texto: "Antes de responder, a Iris consulta a base de conhecimento da loja: preços, prazos, perguntas frequentes. Assim ela não inventa informação.",
        linhas: [5, 5],
      },
      {
        titulo: "O Claude escreve a resposta",
        texto: "O modelo recebe o tom de voz da loja e o contexto. Uso o Claude Haiku para ser rápido e barato, com limite de tokens por plano para controlar o custo.",
        linhas: [7, 12],
      },
      {
        titulo: "Venda ou humano",
        texto: "Se a conversa pede uma pessoa, a Iris passa para o atendente. Se não, ela responde, salva o contato como lead e segue atendendo 24 horas por dia.",
        linhas: [14, 16],
      },
    ],
  },
  {
    id: "dokstar",
    nome: "Dokstar",
    arquivo: "dokstar/fase.gd",
    codigo: `func gerar_fase(semente):
    var salas = Gerador.salas(semente, 12)
    salas.ultima().colocar(Chefe.sortear())
    return salas

func _on_jogador_morreu():
    Laboratorio.guardar(progresso)   # evolui entre partidas
    recomecar()

# tools/arte.py      -> gera sprites, sons e músicas
# .github/apk.yml    -> compila e publica o APK`,
    passos: [
      {
        titulo: "Cada partida é uma fase nova",
        texto: "O jogo monta a fase juntando salas a partir de uma semente, e a última sala sempre guarda um chefe. Nenhuma partida é igual à outra.",
        linhas: [1, 4],
      },
      {
        titulo: "Morrer faz parte",
        texto: "É um roguelite: quando a nave cai, o progresso vai para o Laboratório, onde o jogador evolui antes de tentar de novo no planeta Veyra-9.",
        linhas: [6, 8],
      },
      {
        titulo: "Tudo gerado por código",
        texto: "A arte, os sons e as músicas saem de scripts em Python. A cada versão, o GitHub Actions compila o APK e publica sozinho.",
        linhas: [10, 11],
      },
    ],
  },
];

// destaque de sintaxe bem simples: comentários, textos e palavras-chave
const CHAVES = /\b(export|async|function|const|await|return|if|func|var)\b/g;
function colorir(linha: string) {
  const partes: { t: string; c?: string }[] = [];
  const iComentario = linha.search(/\/\/|#/);
  const codigo = iComentario >= 0 ? linha.slice(0, iComentario) : linha;
  const comentario = iComentario >= 0 ? linha.slice(iComentario) : "";
  codigo.split(/("[^"]*")/).forEach((trecho) => {
    if (trecho.startsWith('"')) {
      partes.push({ t: trecho, c: "text-[#ffb86b]" });
      return;
    }
    let ultimo = 0;
    for (const m of trecho.matchAll(CHAVES)) {
      if (m.index! > ultimo) partes.push({ t: trecho.slice(ultimo, m.index) });
      partes.push({ t: m[0], c: "text-alerta" });
      ultimo = m.index! + m[0].length;
    }
    partes.push({ t: trecho.slice(ultimo) });
  });
  if (comentario) partes.push({ t: comentario, c: "text-apagado" });
  return partes;
}

function Bloco({ sistema, indice }: { sistema: Sistema; indice: number }) {
  const [ativo, setAtivo] = useState(0);
  const passosRef = useRef<(HTMLDivElement | null)[]>([]);
  const linhas = sistema.codigo.split("\n");
  const [de, ate] = sistema.passos[ativo].linhas;

  // o passo que está no meio da tela é o ativo
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((e) => {
          if (e.isIntersecting) setAtivo(Number((e.target as HTMLElement).dataset.passo));
        });
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    passosRef.current.forEach((el) => el && obs.observe(el));
    return () => obs.disconnect();
  }, []);

  return (
    <div className="grid gap-8 md:grid-cols-12 md:gap-12">
      {/* editor */}
      <div className="hidden min-w-0 self-start md:sticky md:top-24 md:col-span-7 md:block">
        <div className="corte overflow-hidden bg-[#0d0f12] ring-1 ring-inset ring-texto/15 shadow-[0_20px_60px_rgba(0,0,0,0.5)]">
          <div className="flex items-center gap-2 border-b border-texto/10 px-4 py-2.5 font-mono text-[11px] text-apagado">
            <span className="h-2 w-2 rounded-full bg-alerta" />
            <span className="h-2 w-2 rounded-full bg-neon" />
            <span className="h-2 w-2 rounded-full bg-texto/30" />
            <span className="ml-2 text-texto-2">{sistema.arquivo}</span>
            <span className="ml-auto hidden sm:inline">pseudocódigo simplificado</span>
          </div>
          <pre className="overflow-x-auto py-3 font-mono text-[10.5px] leading-[1.7] sm:text-[13px]">
            {linhas.map((l, i) => {
              const n = i + 1;
              const aceso = n >= de && n <= ate;
              return (
                <div
                  key={i}
                  className={`flex border-l-2 pr-4 transition-all duration-300 ${aceso ? "border-neon bg-neon/[0.07] opacity-100" : "border-transparent opacity-35"}`}
                >
                  <span className="w-10 shrink-0 select-none pr-3 text-right text-apagado">{n}</span>
                  <code className="whitespace-pre text-texto">
                    {colorir(l).map((p, k) => (
                      <span key={k} className={p.c}>
                        {p.t}
                      </span>
                    ))}
                    {l === "" && " "}
                  </code>
                </div>
              );
            })}
          </pre>
          <div className="flex items-center justify-between border-t border-texto/10 px-4 py-2 font-mono text-[10px] uppercase tracking-wider text-apagado">
            <span>
              <span className="text-neon">●</span> {sistema.nome.toLowerCase()} · linhas {de}–{ate}
            </span>
            <span>
              passo {ativo + 1}/{sistema.passos.length}
            </span>
          </div>
        </div>
      </div>

      {/* explicação */}
      <div className="min-w-0 md:col-span-5">
        <p className="font-mono text-xs uppercase tracking-widest text-neon">
          sistema {String(indice + 1).padStart(2, "0")} {"//"} {sistema.nome}
        </p>
        {sistema.passos.map((p, i) => (
          <div
            key={p.titulo}
            ref={(el) => {
              passosRef.current[i] = el;
            }}
            data-passo={i}
            className="flex flex-col justify-center py-8 md:min-h-[70vh]"
          >
            <div className={`transition-opacity duration-300 ${ativo === i ? "opacity-100" : "md:opacity-30"}`}>
              <p className="font-mono text-xs text-apagado">
                {String(i + 1).padStart(2, "0")}/{String(sistema.passos.length).padStart(2, "0")}
              </p>
              <h3 className="mt-2 text-3xl font-bold uppercase leading-none sm:text-4xl">{p.titulo}</h3>
              <p className="mt-4 text-lg leading-relaxed text-texto-2">{p.texto}</p>
              {/* no celular, cada passo mostra só o trecho de código dele */}
              <pre className="corte mt-5 overflow-x-auto bg-[#0d0f12] py-3 font-mono text-[11px] leading-[1.7] ring-1 ring-inset ring-texto/15 md:hidden">
                {linhas.slice(p.linhas[0] - 1, p.linhas[1]).map((l, k) => (
                  <div key={k} className="flex border-l-2 border-neon pr-4">
                    <span className="w-8 shrink-0 select-none pr-2 text-right text-apagado">{p.linhas[0] + k}</span>
                    <code className="whitespace-pre text-texto">
                      {colorir(l).map((parte, j) => (
                        <span key={j} className={parte.c}>
                          {parte.t}
                        </span>
                      ))}
                      {l === "" && " "}
                    </code>
                  </div>
                ))}
              </pre>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function PorDentro() {
  return (
    <div className="space-y-24 sm:space-y-32">
      {SISTEMAS.map((s, i) => (
        <Bloco key={s.id} sistema={s} indice={i} />
      ))}
    </div>
  );
}
