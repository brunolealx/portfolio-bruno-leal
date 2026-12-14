'use client';

import { useState, useEffect, type ReactNode } from "react";
import Image from "next/image";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import { projetos, aprendizadosIA, stack, type Projeto } from "./data/projects";
import NomeAnimado from "./components/NomeAnimado";
import ClimaAgora from "./components/ClimaAgora";

const FOTO = "/bruno-perfil.jpeg";
const GITHUB = "https://github.com/brunolealx";
const LINKEDIN = "https://www.linkedin.com/in/brunolealx";
const CV = "/cv-bruno-leal.pdf";

const SECOES = [
  { id: "trabalho", rotulo: "Trabalho" },
  { id: "sobre", rotulo: "Sobre" },
  { id: "ferramentas", rotulo: "Ferramentas" },
  { id: "certificados", rotulo: "Certificados" },
  { id: "contato", rotulo: "Contato" },
];

// cursos mais ligados à área de tecnologia primeiro
const certificados = [
  {
    nome: "Análise de Dados com Python",
    descricao: "Curso de análise de dados com Python, abordando manipulação, interpretação e uso de dados para apoiar decisões.",
    arquivo: "/certificados/analise-de-dados-com-python.pdf",
    preview: "/certificados/previews/analise-de-dados-com-python.png",
  },
  {
    nome: "IOT e Programação de Sensores",
    descricao: "Curso sobre Internet das Coisas e programação de sensores, com foco em lógica, coleta de dados e dispositivos conectados.",
    arquivo: "/certificados/programacao-de-sensores.pdf",
    preview: "/certificados/previews/programacao-de-sensores.png",
  },
  {
    nome: "Tecnologia, Direito Digital e Propriedade Intelectual",
    descricao: "Curso sobre fundamentos de direito digital, propriedade intelectual, proteção de conteúdo e uso responsável da tecnologia.",
    arquivo: "/certificados/direito-digital.pdf",
    preview: "/certificados/previews/direito-digital.png",
  },
  {
    nome: "Inglês: Incrementando o Vocabulário",
    descricao: "Curso focado na ampliação de vocabulário em inglês, fortalecendo repertório de termos, expressões e comunicação.",
    arquivo: "/certificados/ingles-incrementando-vocabulario.pdf",
    preview: "/certificados/previews/ingles-incrementando-vocabulario.png",
  },
  {
    nome: "Acelere sua Carreira",
    descricao: "Curso voltado ao desenvolvimento profissional, organização de carreira e preparação para novas oportunidades no mercado.",
    arquivo: "/certificados/certificado.pdf",
    preview: "/certificados/previews/certificado.png",
  },
  {
    nome: "Educação Online",
    descricao: "Curso sobre práticas, ferramentas e estratégias para aprendizagem em ambientes digitais e ensino mediado por tecnologia.",
    arquivo: "/certificados/educacao-online.pdf",
    preview: "/certificados/previews/educacao-online.png",
  },
  {
    nome: "Tecnologias da Geografia Física",
    descricao: "Curso sobre tecnologias aplicadas à geografia física, análise territorial e compreensão de fenômenos naturais.",
    arquivo: "/certificados/tecnologias-da-geografia-fisica.pdf",
    preview: "/certificados/previews/tecnologias-da-geografia-fisica.png",
  },
  {
    nome: "Vírus Emergentes: Da Detecção ao Controle",
    descricao: "Curso sobre vírus emergentes, processos de detecção, prevenção e estratégias de controle em saúde e tecnologia.",
    arquivo: "/certificados/virus-emergentes.pdf",
    preview: "/certificados/previews/virus-emergentes.png",
  },
];

const contatos = [
  { rotulo: "WhatsApp", valor: "+55 15 99277-3128", href: "https://wa.me/5515992773128" },
  { rotulo: "E-mail", valor: "lealbruno759@gmail.com", href: "mailto:lealbruno759@gmail.com" },
  { rotulo: "LinkedIn", valor: "linkedin.com/in/brunolealx", href: "https://www.linkedin.com/in/brunolealx" },
  { rotulo: "GitHub", valor: "github.com/brunolealx", href: GITHUB },
  { rotulo: "Instagram", valor: "@lealcreativex", href: "https://www.instagram.com/lealcreativex" },
];

const destaques = projetos.filter((p) => p.destaque);
const outros = projetos.filter((p) => !p.destaque);

const externo = (href: string) =>
  href.startsWith("/") || href.startsWith("mailto:") ? {} : { target: "_blank", rel: "noopener noreferrer" };

const ano = (p: Projeto) => (p.data ? p.data.slice(0, 4) : "—");
const techs = (tech: string) => tech.split("•").map((t) => t.trim());

// botões
const btnTinta =
  "inline-flex items-center gap-2 rounded-full bg-tinta px-6 py-3.5 text-sm font-semibold text-papel transition-colors duration-200 hover:bg-brasa focus-visible:bg-brasa sm:text-base";
const btnContorno =
  "inline-flex items-center gap-2 rounded-full border-[1.5px] border-tinta px-6 py-3.5 text-sm font-semibold transition-colors duration-200 hover:bg-tinta hover:text-papel sm:text-base";

const Seta = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 20 20" className={`h-[0.9em] w-[0.9em] ${className}`} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M5 15L15 5M7 5h8v8" strokeLinecap="square" />
  </svg>
);

function Aparece({ children, className = "", atraso = 0 }: { children: ReactNode; className?: string; atraso?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, delay: atraso, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function Cabecalho({ n, titulo, nota }: { n: string; titulo: ReactNode; nota?: string }) {
  return (
    <Aparece className="mb-12 border-t-[1.5px] border-tinta pt-5 sm:mb-16">
      <div className="grid gap-4 md:grid-cols-12">
        <span className="font-mono text-xs text-cinza md:col-span-2">({n})</span>
        <h2 className="text-[clamp(2.4rem,6.5vw,5.5rem)] font-bold leading-[0.95] tracking-[-0.035em] md:col-span-7">{titulo}</h2>
        {nota && <p className="max-w-xs self-end text-sm leading-relaxed text-tinta-2 md:col-span-3 md:justify-self-end">{nota}</p>}
      </div>
    </Aparece>
  );
}

export default function Home() {
  const [noTopo, setNoTopo] = useState(true);
  const [certAberto, setCertAberto] = useState<number | null>(null);

  // o fantasminha só aparece enquanto o nome está na tela
  useEffect(() => {
    const onScroll = () => setNoTopo(window.scrollY < window.innerHeight * 0.6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // trava a rolagem do fundo com um certificado aberto
  useEffect(() => {
    document.body.style.overflow = certAberto === null ? "" : "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [certAberto]);

  // teclado: Esc fecha, setas navegam entre certificados
  useEffect(() => {
    if (certAberto === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCertAberto(null);
      if (e.key === "ArrowRight") setCertAberto((i) => ((i ?? 0) + 1) % certificados.length);
      if (e.key === "ArrowLeft") setCertAberto((i) => ((i ?? 0) - 1 + certificados.length) % certificados.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [certAberto]);

  const cert = certAberto !== null ? certificados[certAberto] : null;

  return (
    <MotionConfig reducedMotion="user">
      <main className="papel-grao relative overflow-x-clip bg-papel text-tinta">
        {/* ===== Barra de navegação ===== */}
        <nav
          className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${noTopo ? "bg-transparent" : "border-b border-tinta/15 bg-papel/90 backdrop-blur-md"}`}
          aria-label="Navegação principal"
        >
          <div className="mx-auto flex max-w-[1400px] items-center gap-6 px-5 py-4 sm:px-8">
            <a href="#inicio" className="shrink-0 text-base font-bold tracking-tight">
              Bruno Leal<span className="text-brasa">.</span>
            </a>
            <div className="ml-auto hidden gap-7 font-mono text-[13px] md:flex">
              {SECOES.map((s) => (
                <a key={s.id} href={`#${s.id}`} className="link-risco">
                  {s.rotulo}
                </a>
              ))}
            </div>
            <a href="#contato" className="ml-auto inline-flex items-center gap-2 rounded-full border border-tinta/25 px-3.5 py-1.5 font-mono text-xs md:ml-0">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brasa opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-brasa" />
              </span>
              Disponível
            </a>
          </div>
        </nav>

        {/* ===== Início ===== */}
        <section id="inicio" className="relative mx-auto flex min-h-[100svh] max-w-[1400px] flex-col justify-end px-5 pb-10 pt-28 sm:px-8 sm:pb-14">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mb-4 flex flex-wrap gap-x-3 gap-y-1 font-mono text-xs text-tinta-2 sm:text-sm"
          >
            <span>Engenheiro de software</span>
            <span className="text-cinza">/</span>
            <span>IA aplicada</span>
            <span className="text-cinza">/</span>
            <span>Sorocaba, SP</span>
          </motion.p>

          <NomeAnimado
            ativo={noTopo && certAberto === null}
            className="relative -ml-[0.04em] text-[23vw] md:whitespace-nowrap md:text-[clamp(3.2rem,15.2vw,16rem)] font-extrabold uppercase leading-[0.82] tracking-[-0.045em]"
          />

          <div className="mt-10 grid gap-10 sm:mt-14 md:grid-cols-12 md:items-end">
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.35 }}
              className="text-[clamp(1.45rem,2.7vw,2.4rem)] font-medium leading-[1.12] tracking-[-0.02em] md:col-span-8"
            >
              Construo produtos com{" "}
              <em className="font-serif text-[1.12em] font-normal italic text-brasa">inteligência artificial</em> que gente de verdade usa: de uma atendente
              que vende pelo WhatsApp a um jogo para Android.
            </motion.p>

            <motion.figure
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="flex items-end gap-4 md:col-span-4 md:justify-self-end"
            >
              <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-[4px] sm:h-32 sm:w-32">
                <Image src={FOTO} alt="Foto de Bruno Leal" fill sizes="128px" className="object-cover" priority />
              </div>
              <figcaption className="pb-1 font-mono text-[11px] leading-relaxed text-tinta-2">
                Bruno Leal, 2026
                <br />
                Formado em Eng. de Software
                <ClimaAgora className="mt-2 max-w-[14rem] text-cinza" />
              </figcaption>
            </motion.figure>
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.65 }}
            className="mt-10 flex flex-wrap items-center gap-3 border-t border-tinta/15 pt-6"
          >
            <a href="#trabalho" className={btnTinta}>
              Ver trabalhos <span aria-hidden="true">↓</span>
            </a>
            <a href={CV} download="CV-Bruno-Leal.pdf" className={btnContorno}>
              Baixar CV
            </a>
            <a href={`${GITHUB}?tab=repositories`} {...externo(GITHUB)} className="link-risco ml-1 inline-flex items-center gap-1 font-mono text-sm">
              GitHub <Seta />
            </a>
            <a href={LINKEDIN} {...externo(LINKEDIN)} className="link-risco ml-3 inline-flex items-center gap-1 font-mono text-sm">
              LinkedIn <Seta />
            </a>
          </motion.div>
        </section>

        {/* ===== Trabalho ===== */}
        <section id="trabalho" className="mx-auto max-w-[1400px] scroll-mt-16 px-5 py-24 sm:px-8 sm:py-32">
          <Cabecalho
            n="01"
            titulo={
              <>
                Trabalho <span className="font-serif font-normal italic">selecionado</span>
              </>
            }
            nota="Os dois primeiros são onde estou colocando mais energia agora. O resto é a estrada até aqui."
          />

          <div className="space-y-20 sm:space-y-28">
            {destaques.map((p, i) => (
              <Aparece key={p.nome}>
                <article className="grid gap-8 md:grid-cols-12">
                  <div className="md:col-span-3">
                    <p className="font-serif text-7xl italic leading-none text-brasa sm:text-8xl">{String(i + 1).padStart(2, "0")}</p>
                    <dl className="mt-6 space-y-3 font-mono text-xs text-tinta-2">
                      <div className="flex justify-between gap-4 border-b border-tinta/15 pb-2">
                        <dt className="text-cinza">Ano</dt>
                        <dd>{ano(p)}</dd>
                      </div>
                      {p.status && (
                        <div className="flex justify-between gap-4 border-b border-tinta/15 pb-2">
                          <dt className="text-cinza">Status</dt>
                          <dd>{p.status}</dd>
                        </div>
                      )}
                      <div className="flex justify-between gap-4">
                        <dt className="text-cinza">Stack</dt>
                        <dd className="text-right leading-relaxed">
                          {techs(p.tech).map((t, k) => (
                            <span key={t} className="md:block">
                              {k > 0 && <span className="text-cinza md:hidden"> · </span>}
                              {t}
                            </span>
                          ))}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="md:col-span-9 md:pl-6">
                    <h3 className="text-[clamp(2rem,4.6vw,4rem)] font-bold leading-[1] tracking-[-0.03em]">{p.nome.split(" - ")[0]}</h3>
                    {p.nome.includes(" - ") && (
                      <p className="mt-2 font-serif text-2xl italic text-tinta-2 sm:text-3xl">{p.nome.split(" - ")[1]}</p>
                    )}
                    <p className="mt-6 max-w-2xl text-lg leading-relaxed text-tinta-2">{p.descricao}</p>
                    {p.pontos && (
                      <ul className="mt-8 grid gap-x-10 gap-y-4 border-t border-tinta/15 pt-6 sm:grid-cols-2">
                        {p.pontos.map((ponto) => (
                          <li key={ponto} className="flex gap-3 text-[15px] leading-relaxed">
                            <span className="mt-[0.6em] h-[2px] w-4 shrink-0 bg-brasa" aria-hidden="true" />
                            {ponto}
                          </li>
                        ))}
                      </ul>
                    )}
                    <div className="mt-8 flex flex-wrap gap-3">
                      {p.demo && (
                        <a href={p.demo} {...externo(p.demo)} className={btnTinta}>
                          {p.demoLabel ?? "Ver projeto"} <Seta />
                        </a>
                      )}
                      {p.github && (
                        <a href={p.github} {...externo(p.github)} className={btnContorno}>
                          Código
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              </Aparece>
            ))}
          </div>

          {/* outros projetos: índice em lista */}
          <Aparece className="mt-28 sm:mt-36">
            <div className="mb-4 flex items-baseline justify-between">
              <h3 className="text-2xl font-bold tracking-tight sm:text-3xl">Outros projetos</h3>
              <span className="font-mono text-xs text-cinza">{outros.length} itens</span>
            </div>
            <ul className="border-t-[1.5px] border-tinta">
              {outros.map((p) => {
                const link = p.demo ?? p.github;
                const conteudo = (
                  <>
                    <span className="font-mono text-xs text-cinza md:col-span-1">{ano(p)}</span>
                    <span className="md:col-span-4">
                      <span className="block text-xl font-semibold tracking-tight transition-colors group-hover:text-brasa sm:text-2xl">{p.nome}</span>
                      {p.status && <span className="mt-1 inline-block font-mono text-[11px] uppercase text-brasa">{p.status}</span>}
                    </span>
                    <span className="text-[15px] leading-relaxed text-tinta-2 md:col-span-5">{p.descricao}</span>
                    <span className="flex items-start justify-between gap-4 font-mono text-[11px] leading-relaxed text-tinta-2 md:col-span-2 md:flex-col md:items-end md:text-right">
                      <span>{techs(p.tech).slice(0, 3).join(" · ")}</span>
                      {link && (
                        <span className="inline-flex items-center gap-1 text-sm text-tinta transition-transform group-hover:translate-x-1">
                          {p.demoLabel ?? (p.demo ? "Abrir" : "Código")} <Seta />
                        </span>
                      )}
                    </span>
                  </>
                );
                const classe = "group grid gap-3 py-7 md:grid-cols-12 md:gap-6";
                return (
                  <li key={p.nome} className="border-b border-tinta/20">
                    {link ? (
                      <a href={link} {...externo(link)} className={`${classe} transition-colors hover:bg-papel-2/70 md:-mx-4 md:px-4`}>
                        {conteudo}
                      </a>
                    ) : (
                      <div className={classe}>{conteudo}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </Aparece>
        </section>

        {/* ===== Sobre ===== */}
        <section id="sobre" className="scroll-mt-16 bg-papel-2/60 py-24 sm:py-32">
          <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
            <Cabecalho n="02" titulo="Sobre mim" />
            <div className="grid gap-12 md:grid-cols-12">
              <Aparece className="md:col-span-5">
                <p className="font-serif text-[clamp(2rem,3.6vw,3.2rem)] leading-[1.08] tracking-[-0.01em]">
                  “Gosto de transformar ideias em coisas que <span className="italic text-brasa">funcionam</span> e que dá vontade de usar.”
                </p>
              </Aparece>
              <Aparece className="space-y-5 text-lg leading-relaxed text-tinta-2 md:col-span-6 md:col-start-7" atraso={0.1}>
                <p>
                  Sou Bruno Leal, engenheiro de software formado, com foco em inteligência artificial. Trabalho com sites, lojas virtuais, automações e
                  sistemas sob medida, usando Next.js, React, TypeScript, Java, Python e bancos de dados.
                </p>
                <p>
                  Em 2026 mergulhei de vez em IA: criei a <strong className="font-semibold text-tinta">Iris</strong>, uma IA que atende e vende pelo
                  WhatsApp e pelo Mercado Livre, e desenvolvo o <strong className="font-semibold text-tinta">Dokstar</strong>, meu jogo para Android,
                  usando IA como parceira de desenvolvimento.
                </p>
                <p>
                  Procuro uma vaga como desenvolvedor para entregar projetos que unam organização, desempenho e identidade, e para continuar crescendo junto
                  com um time.
                </p>
              </Aparece>
            </div>

            <Aparece className="mt-16 grid grid-cols-2 border-t-[1.5px] border-tinta md:grid-cols-4">
              {[
                { n: `${projetos.length}`, t: "projetos publicados" },
                { n: `${certificados.length}`, t: "cursos concluídos" },
                { n: "24h", t: "a Iris atende sem parar" },
                { n: "SP", t: "Sorocaba e região, ou remoto" },
              ].map((d, i) => (
                <div key={d.t} className={`py-6 pr-4 ${i % 2 ? "pl-4 md:pl-6" : ""} ${i > 0 ? "md:border-l md:border-tinta/20 md:pl-6" : ""} ${i > 1 ? "border-t border-tinta/20 md:border-t-0" : ""}`}>
                  <p className="text-5xl font-bold tracking-[-0.04em] sm:text-6xl">{d.n}</p>
                  <p className="mt-2 font-mono text-xs text-tinta-2">{d.t}</p>
                </div>
              ))}
            </Aparece>
          </div>
        </section>

        {/* ===== Ferramentas ===== */}
        <section id="ferramentas" className="mx-auto max-w-[1400px] scroll-mt-16 px-5 py-24 sm:px-8 sm:py-32">
          <Cabecalho
            n="03"
            titulo={
              <>
                Ferramentas
              </>
            }
            nota="O que uso no dia a dia e o que aprendi colocando IA em produtos de verdade."
          />

          <Aparece className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-5">
            {stack.map((g) => (
              <div key={g.grupo}>
                <h3 className="border-b border-tinta/20 pb-3 font-mono text-xs uppercase tracking-wider text-brasa">{g.grupo}</h3>
                <ul className="mt-4 space-y-1.5 text-[17px]">
                  {g.itens.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </Aparece>

          <div className="mt-24 sm:mt-32">
            <Aparece>
              <h3 className="mb-8 text-2xl font-bold tracking-tight sm:text-3xl">
                O que aprendi sobre IA em <span className="font-serif font-normal italic text-brasa">2026</span>
              </h3>
            </Aparece>
            <ol className="grid border-t-[1.5px] border-tinta md:grid-cols-2">
              {aprendizadosIA.map((t, i) => (
                <li key={t.titulo} className={`border-b border-tinta/20 py-8 ${i % 2 === 0 ? "md:border-r md:pr-10" : "md:pl-10"}`}>
                  <Aparece atraso={0.05 * (i % 2)}>
                    <div className="flex gap-5">
                      <span className="font-mono text-xs text-cinza">{String(i + 1).padStart(2, "0")}</span>
                      <div>
                        <h4 className="text-xl font-semibold tracking-tight sm:text-2xl">{t.titulo}</h4>
                        <p className="mt-3 leading-relaxed text-tinta-2">{t.descricao}</p>
                        <p className="mt-4 font-mono text-[11px] text-cinza">{t.tags.join(" · ")}</p>
                      </div>
                    </div>
                  </Aparece>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ===== Certificados ===== */}
        <section id="certificados" className="mx-auto max-w-[1400px] scroll-mt-16 px-5 pb-24 sm:px-8 sm:pb-32">
          <Cabecalho n="04" titulo="Certificados" nota={`${certificados.length} cursos concluídos. Clique em um para ver em tamanho grande.`} />
          <div className="grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
            {certificados.map((c, i) => (
              <Aparece key={c.arquivo} atraso={0.05 * (i % 4)}>
                <button onClick={() => setCertAberto(i)} className="group block w-full text-left">
                  <span className="relative block aspect-[4/3] overflow-hidden rounded-[3px] border border-tinta/15 bg-white">
                    <Image
                      src={c.preview}
                      alt={`Certificado do curso ${c.nome}`}
                      fill
                      sizes="(min-width: 1024px) 320px, 50vw"
                      className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
                      unoptimized
                    />
                  </span>
                  <span className="mt-3 flex gap-3">
                    <span className="font-mono text-[11px] text-cinza">{String(i + 1).padStart(2, "0")}</span>
                    <span className="text-[15px] font-medium leading-snug group-hover:text-brasa sm:text-base">{c.nome}</span>
                  </span>
                </button>
              </Aparece>
            ))}
          </div>
        </section>

        {/* ===== Contato ===== */}
        <section id="contato" className="scroll-mt-0 bg-tinta text-papel">
          <div className="mx-auto max-w-[1400px] px-5 pb-10 pt-24 sm:px-8 sm:pt-32">
            <Aparece>
              <span className="font-mono text-xs text-papel/50">(05) Contato</span>
              <h2 className="mt-6 text-[clamp(3rem,11vw,10rem)] font-extrabold leading-[0.88] tracking-[-0.045em]">
                Vamos
                <br />
                <span className="font-serif font-normal italic tracking-[-0.02em] text-brasa">conversar?</span>
              </h2>
            </Aparece>

            <div className="mt-14 grid gap-12 md:grid-cols-12">
              <Aparece className="md:col-span-5">
                <p className="text-lg leading-relaxed text-papel/70">
                  Estou aberto a vagas de desenvolvimento e a projetos freelance. Respondo rápido pelo WhatsApp e pelo e-mail.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <a
                    href="https://wa.me/5515992773128"
                    {...externo("https://wa.me")}
                    className="inline-flex items-center gap-2 rounded-full bg-brasa px-6 py-3.5 font-semibold text-papel transition-colors hover:bg-papel hover:text-tinta"
                  >
                    Chamar no WhatsApp <Seta />
                  </a>
                  <a
                    href={CV}
                    download="CV-Bruno-Leal.pdf"
                    className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-papel/60 px-6 py-3.5 font-semibold transition-colors hover:bg-papel hover:text-tinta"
                  >
                    Baixar CV
                  </a>
                </div>
              </Aparece>

              <Aparece className="md:col-span-6 md:col-start-7" atraso={0.1}>
                <ul className="border-t border-papel/25">
                  {contatos.map((c) => (
                    <li key={c.rotulo} className="border-b border-papel/25">
                      <a href={c.href} {...externo(c.href)} className="group flex items-baseline justify-between gap-4 py-4">
                        <span className="font-mono text-xs text-papel/50">{c.rotulo}</span>
                        <span className="flex items-center gap-2 break-all text-right text-lg transition-colors group-hover:text-brasa sm:text-xl">
                          {c.valor}
                          <Seta className="shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </Aparece>
            </div>

            <footer className="mt-24 flex flex-col gap-3 border-t border-papel/20 pt-6 font-mono text-xs text-papel/50 sm:flex-row sm:justify-between">
              <p>© {new Date().getFullYear()} Bruno Leal · Sorocaba, SP</p>
              <p>Desenhado e programado por mim, com Next.js.</p>
              <a href="#inicio" className="link-risco w-fit text-papel/80">
                Voltar ao topo ↑
              </a>
            </footer>
          </div>
        </section>

        {/* ===== Visualizador de certificado ===== */}
        <AnimatePresence>
          {cert && certAberto !== null && (
            <motion.div
              key="visualizador"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[60] flex flex-col bg-tinta/95 p-3 text-papel backdrop-blur-sm sm:p-6"
              onClick={() => setCertAberto(null)}
              role="dialog"
              aria-modal="true"
              aria-label={`Certificado: ${cert.nome}`}
            >
              <div className="mx-auto flex h-full w-full max-w-5xl flex-col gap-3 sm:gap-4" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-xs text-papel/50">
                      {String(certAberto + 1).padStart(2, "0")} / {String(certificados.length).padStart(2, "0")}
                    </p>
                    <h3 className="mt-1 text-lg font-semibold sm:text-2xl">{cert.nome}</h3>
                  </div>
                  <button
                    onClick={() => setCertAberto(null)}
                    aria-label="Fechar certificado"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-papel/40 transition-colors hover:bg-papel hover:text-tinta"
                  >
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                      <path d="M6 6l12 12M18 6L6 18" />
                    </svg>
                  </button>
                </div>

                <motion.div
                  key={cert.preview}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.25 }}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.4}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -60) setCertAberto((certAberto + 1) % certificados.length);
                    if (info.offset.x > 60) setCertAberto((certAberto - 1 + certificados.length) % certificados.length);
                  }}
                  className="relative min-h-0 flex-1 overflow-hidden rounded-[4px] bg-white"
                >
                  <Image
                    src={cert.preview}
                    alt={`Certificado do curso ${cert.nome}`}
                    fill
                    sizes="(min-width: 1024px) 1000px, 100vw"
                    className="pointer-events-none object-contain p-2"
                    unoptimized
                  />
                </motion.div>

                <p className="hidden text-sm text-papel/60 sm:block">{cert.descricao}</p>

                <div className="grid grid-cols-[auto_1fr_auto] gap-3 font-mono text-sm">
                  <button
                    onClick={() => setCertAberto((certAberto - 1 + certificados.length) % certificados.length)}
                    aria-label="Certificado anterior"
                    className="rounded-full border border-papel/40 px-5 py-2 transition-colors hover:bg-papel hover:text-tinta"
                  >
                    ←
                  </button>
                  <a
                    href={cert.arquivo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full bg-papel px-5 py-2 text-center text-tinta transition-colors hover:bg-brasa hover:text-papel"
                  >
                    Abrir PDF
                  </a>
                  <button
                    onClick={() => setCertAberto((certAberto + 1) % certificados.length)}
                    aria-label="Próximo certificado"
                    className="rounded-full border border-papel/40 px-5 py-2 transition-colors hover:bg-papel hover:text-tinta"
                  >
                    →
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </MotionConfig>
  );
}
