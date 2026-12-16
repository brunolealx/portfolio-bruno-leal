'use client';

import { useState, useEffect, useRef, type ReactNode } from "react";
import Image from "next/image";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import { projetos, aprendizadosIA, stack, type Projeto } from "./data/projects";
import NomeAnimado from "./components/NomeAnimado";
import ClimaAgora from "./components/ClimaAgora";
import Entrada from "./components/Entrada";
import PorDentro from "./components/PorDentro";

const FOTO = "/bruno-perfil.jpeg";
const GITHUB = "https://github.com/brunolealx";
const LINKEDIN = "https://www.linkedin.com/in/brunolealx";
const CV = "/cv-bruno-leal.pdf";

const SECOES = [
  { id: "sistemas", rotulo: "Sistemas" },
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

const ano = (p: Projeto) => (p.data ? p.data.slice(0, 4) : "----");
const techs = (tech: string) => tech.split("•").map((t) => t.trim());
const dois = (n: number) => String(n).padStart(2, "0");

// botões
const btnNeon =
  "corte inline-flex items-center gap-2 bg-neon px-6 py-3.5 font-mono text-sm font-medium uppercase tracking-wider text-fundo transition-colors duration-200 hover:bg-texto focus-visible:bg-texto";
const btnContorno =
  "corte inline-flex items-center gap-2 bg-texto/10 px-6 py-3.5 font-mono text-sm font-medium uppercase tracking-wider text-texto ring-1 ring-inset ring-texto/30 transition-colors duration-200 hover:bg-texto hover:text-fundo";

const Seta = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 20 20" className={`h-[0.9em] w-[0.9em] ${className}`} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M5 15L15 5M7 5h8v8" strokeLinecap="square" />
  </svg>
);

function Aparece({ children, className = "", atraso = 0 }: { children: ReactNode; className?: string; atraso?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, delay: atraso, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function Cabecalho({ n, titulo, nota }: { n: string; titulo: string; nota?: string }) {
  return (
    <Aparece className="mb-12 sm:mb-16">
      <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-widest text-neon">
        <span>[{n}]</span>
        <span className="h-px flex-1 bg-texto/15" />
        <span className="text-apagado">sec.{n}</span>
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-12">
        <h2 className="text-[clamp(2.6rem,7vw,6rem)] font-bold uppercase leading-[0.9] tracking-[-0.02em] md:col-span-8">{titulo}</h2>
        {nota && (
          <p className="max-w-xs self-end border-l-2 border-neon pl-4 text-sm leading-relaxed text-texto-2 md:col-span-4 md:justify-self-end">{nota}</p>
        )}
      </div>
    </Aparece>
  );
}

export default function Home() {
  const [noTopo, setNoTopo] = useState(true);
  const [heroNaTela, setHeroNaTela] = useState(false);
  const heroRef = useRef<HTMLElement | null>(null);
  const [certAberto, setCertAberto] = useState<number | null>(null);
  // o hero só se monta depois que a intro do computador termina
  const [pronto, setPronto] = useState(false);

  // o fantasminha só aparece enquanto o nome está na tela
  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => setHeroNaTela(e.isIntersecting), { threshold: 0.5 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // barra de navegação transparente só no comecinho
  useEffect(() => {
    const onScroll = () => setNoTopo(window.scrollY < 40);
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
      <main className="varredura relative overflow-x-clip bg-fundo text-texto">
        {/* ===== Barra de navegação ===== */}
        <nav
          className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${noTopo ? "bg-transparent" : "border-b border-texto/10 bg-fundo/85 backdrop-blur-md"}`}
          aria-label="Navegação principal"
        >
          <div className="mx-auto flex max-w-[1400px] items-center gap-6 px-5 py-4 sm:px-8">
            <a href="#inicio" className="shrink-0 font-mono text-sm font-medium uppercase tracking-widest">
              <span className="text-neon">&gt;</span> bruno_leal<span className="pisca text-neon">_</span>
            </a>
            <div className="ml-auto hidden gap-7 font-mono text-[13px] uppercase tracking-wider text-texto-2 md:flex">
              {SECOES.map((s, i) => (
                <a key={s.id} href={`#${s.id}`} className="transition-colors hover:text-neon">
                  <span className="text-apagado">{dois(i + 1)}.</span>
                  {s.rotulo}
                </a>
              ))}
            </div>
            <a
              href="#contato"
              className="corte-sm ml-auto inline-flex items-center gap-2 bg-neon/10 px-3.5 py-1.5 font-mono text-xs uppercase tracking-wider text-neon ring-1 ring-inset ring-neon/40 md:ml-0"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping bg-neon opacity-60" />
                <span className="relative inline-flex h-2 w-2 bg-neon" />
              </span>
              Disponível
            </a>
          </div>
        </nav>

        {/* ===== Início ===== */}
        <Entrada onFim={() => setPronto(true)} />

        <section id="inicio" ref={heroRef} className="grade relative">
          {/* esfumaça a grade nas bordas */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,var(--color-fundo)_85%)]" aria-hidden="true" />
          <div className="relative mx-auto flex min-h-[100svh] max-w-[1400px] flex-col justify-end px-5 pb-10 pt-28 sm:px-8 sm:pb-14">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={pronto ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs uppercase tracking-wider text-texto-2 sm:text-sm"
            >
              <span className="bg-neon px-1.5 text-fundo">SYS.ONLINE</span>
              <span>Engenheiro de software</span>
              <span className="text-apagado">{"//"}</span>
              <span>IA aplicada</span>
              <span className="text-apagado">{"//"}</span>
              <span>Sorocaba_SP</span>
            </motion.div>

            <div className="falha">
              <NomeAnimado
                ativo={pronto && heroNaTela && certAberto === null}
                className="relative -ml-[0.04em] text-[22vw] font-bold uppercase leading-[0.85] tracking-[-0.03em] md:whitespace-nowrap md:text-[clamp(3.2rem,15vw,16rem)]"
              />
            </div>

            <div className="mt-10 grid gap-10 sm:mt-14 md:grid-cols-12 md:items-end">
              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={pronto ? { opacity: 1, y: 0 } : undefined}
                transition={{ duration: 0.8, delay: 0.35 }}
                className="text-[clamp(1.4rem,2.6vw,2.3rem)] font-medium leading-[1.15] md:col-span-8"
              >
                Construo produtos com <span className="bg-neon px-1.5 text-fundo">inteligência artificial</span> que gente de verdade usa: de uma
                atendente que vende pelo WhatsApp a um jogo para Android.
              </motion.p>

              <motion.figure
                initial={{ opacity: 0, y: 16 }}
                animate={pronto ? { opacity: 1, y: 0 } : undefined}
                transition={{ duration: 0.8, delay: 0.5 }}
                className="flex items-end gap-5 md:col-span-4 md:justify-self-end"
              >
                <div className="mira shrink-0">
                  <div className="relative h-28 w-28 overflow-hidden sm:h-32 sm:w-32">
                    <Image src={FOTO} alt="Foto de Bruno Leal" fill sizes="128px" className="object-cover contrast-[1.05] saturate-[0.85]" priority />
                    <div className="absolute inset-0 bg-[repeating-linear-gradient(to_bottom,rgba(8,9,11,0.25)_0_1px,transparent_1px_3px)]" aria-hidden="true" />
                  </div>
                </div>
                <figcaption className="pb-1 font-mono text-[11px] uppercase leading-relaxed tracking-wider text-texto-2">
                  <span className="text-neon">ID:</span> Bruno Leal
                  <br />
                  <span className="text-neon">LOC:</span> 23.50°S 47.45°W
                  <br />
                  <span className="text-neon">CLASSE:</span> Eng. de Software
                  <ClimaAgora className="mt-2 max-w-[15rem] normal-case tracking-normal text-apagado" />
                </figcaption>
              </motion.figure>
            </div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={pronto ? { opacity: 1 } : undefined}
              transition={{ duration: 0.8, delay: 0.65 }}
              className="mt-10 flex flex-wrap items-center gap-3 border-t border-texto/15 pt-6"
            >
              <a href="#trabalho" className={btnNeon}>
                Ver trabalhos <span aria-hidden="true">↓</span>
              </a>
              <a href={CV} download="CV-Bruno-Leal.pdf" className={btnContorno}>
                Baixar CV
              </a>
              <a href={`${GITHUB}?tab=repositories`} {...externo(GITHUB)} className="link-risco ml-1 inline-flex items-center gap-1 font-mono text-sm uppercase hover:text-neon">
                GitHub <Seta />
              </a>
              <a href={LINKEDIN} {...externo(LINKEDIN)} className="link-risco ml-3 inline-flex items-center gap-1 font-mono text-sm uppercase hover:text-neon">
                LinkedIn <Seta />
              </a>
            </motion.div>
          </div>
        </section>

        {/* faixa de alerta */}
        <div className="overflow-hidden border-y border-neon/30 bg-neon py-2 font-mono text-xs font-medium uppercase tracking-[0.3em] text-fundo" aria-hidden="true">
          <motion.div
            className="flex w-max gap-10 whitespace-nowrap"
            animate={{ x: ["0%", "-50%"] }}
            transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
          >
            {[0, 1].map((k) => (
              <span key={k} className="flex gap-10">
                {["Next.js", "React", "TypeScript", "Claude AI", "Supabase", "Godot 4", "Python", "Java", "WhatsApp Cloud API", "Disponível para vagas"].map((t) => (
                  <span key={t} className="flex gap-10">
                    <span>{t}</span>
                    <span>{"///"}</span>
                  </span>
                ))}
              </span>
            ))}
          </motion.div>
        </div>

        {/* ===== Por dentro dos sistemas ===== */}
        <section id="sistemas" className="mx-auto max-w-[1400px] scroll-mt-16 px-5 pt-24 sm:px-8 sm:pt-32">
          <Cabecalho n="01" titulo="Por dentro do sistema" nota="Role devagar: o código acende a parte que faz cada coisa. É uma versão simplificada de como os meus sistemas funcionam." />
          <PorDentro />
        </section>

        {/* ===== Trabalho ===== */}
        <section id="trabalho" className="mx-auto max-w-[1400px] scroll-mt-16 px-5 py-24 sm:px-8 sm:py-32">
          <Cabecalho n="02" titulo="Trabalho selecionado" nota="Os dois primeiros são onde estou colocando mais energia agora. O resto é a estrada até aqui." />

          <div className="space-y-10 sm:space-y-14">
            {destaques.map((p, i) => (
              <Aparece key={p.nome}>
                <article className="corte grid gap-8 bg-fundo-2 p-6 ring-1 ring-inset ring-texto/10 sm:p-10 md:grid-cols-12">
                  <div className="md:col-span-3">
                    <p className="font-mono text-6xl font-medium leading-none text-neon sm:text-7xl">{dois(i + 1)}</p>
                    <dl className="mt-6 space-y-3 font-mono text-xs uppercase text-texto-2">
                      <div className="flex justify-between gap-4 border-b border-texto/10 pb-2">
                        <dt className="text-apagado">Ano</dt>
                        <dd>{ano(p)}</dd>
                      </div>
                      {p.status && (
                        <div className="flex justify-between gap-4 border-b border-texto/10 pb-2">
                          <dt className="text-apagado">Status</dt>
                          <dd className="flex items-center gap-2 text-alerta">
                            <span className="pisca h-1.5 w-1.5 bg-alerta" />
                            {p.status}
                          </dd>
                        </div>
                      )}
                      <div className="flex justify-between gap-4">
                        <dt className="text-apagado">Stack</dt>
                        <dd className="text-right normal-case leading-relaxed">
                          {techs(p.tech).map((t, k) => (
                            <span key={t} className="md:block">
                              {k > 0 && <span className="text-apagado md:hidden"> · </span>}
                              {t}
                            </span>
                          ))}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="md:col-span-9 md:border-l md:border-texto/10 md:pl-10">
                    <h3 className="text-[clamp(2.2rem,5vw,4.4rem)] font-bold uppercase leading-[0.95]">{p.nome.split(" - ")[0]}</h3>
                    {p.nome.includes(" - ") && (
                      <p className="mt-3 font-mono text-sm uppercase tracking-widest text-neon">{"// "}{p.nome.split(" - ")[1]}</p>
                    )}
                    <p className="mt-6 max-w-2xl text-lg leading-relaxed text-texto-2">{p.descricao}</p>
                    {p.pontos && (
                      <ul className="mt-8 grid gap-x-10 gap-y-4 border-t border-texto/10 pt-6 sm:grid-cols-2">
                        {p.pontos.map((ponto) => (
                          <li key={ponto} className="flex gap-3 text-[15px] leading-relaxed">
                            <span className="mt-[0.15em] font-mono text-neon" aria-hidden="true">
                              &gt;
                            </span>
                            {ponto}
                          </li>
                        ))}
                      </ul>
                    )}
                    <div className="mt-8 flex flex-wrap gap-3">
                      {p.demo && (
                        <a href={p.demo} {...externo(p.demo)} className={btnNeon}>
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
          <Aparece className="mt-24 sm:mt-32">
            <div className="mb-4 flex items-baseline justify-between font-mono uppercase">
              <h3 className="text-xl font-medium tracking-wider sm:text-2xl">
                <span className="text-neon">&gt;</span> ls ./outros-projetos
              </h3>
              <span className="text-xs text-apagado">{outros.length} itens</span>
            </div>
            <ul className="border-t border-neon/50">
              {outros.map((p) => {
                const link = p.demo ?? p.github;
                const conteudo = (
                  <>
                    <span className="font-mono text-xs text-apagado md:col-span-1">{ano(p)}</span>
                    <span className="md:col-span-4">
                      <span className="block text-xl font-semibold uppercase transition-colors group-hover:text-neon sm:text-2xl">{p.nome}</span>
                      {p.status && <span className="mt-1 inline-block font-mono text-[11px] uppercase text-alerta">[{p.status}]</span>}
                    </span>
                    <span className="text-[15px] leading-relaxed text-texto-2 md:col-span-5">{p.descricao}</span>
                    <span className="flex items-start justify-between gap-4 font-mono text-[11px] leading-relaxed text-texto-2 md:col-span-2 md:flex-col md:items-end md:text-right">
                      <span>{techs(p.tech).slice(0, 3).join(" · ")}</span>
                      {link && (
                        <span className="inline-flex items-center gap-1 text-sm uppercase text-neon transition-transform group-hover:translate-x-1">
                          {p.demoLabel ?? (p.demo ? "Abrir" : "Código")} <Seta />
                        </span>
                      )}
                    </span>
                  </>
                );
                const classe = "group grid gap-3 py-7 md:grid-cols-12 md:gap-6";
                return (
                  <li key={p.nome} className="border-b border-texto/10">
                    {link ? (
                      <a href={link} {...externo(link)} className={`${classe} transition-colors hover:bg-neon/[0.04] md:-mx-4 md:px-4`}>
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
        <section id="sobre" className="scroll-mt-16 border-y border-texto/10 bg-fundo-2 py-24 sm:py-32">
          <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
            <Cabecalho n="03" titulo="Sobre mim" />
            <div className="grid gap-12 md:grid-cols-12">
              <Aparece className="md:col-span-5">
                <p className="text-[clamp(1.9rem,3.4vw,3rem)] font-semibold uppercase leading-[1.05]">
                  “Gosto de transformar ideias em coisas que <span className="text-neon">funcionam</span> e que dá vontade de usar.”
                </p>
              </Aparece>
              <Aparece className="space-y-5 text-lg leading-relaxed text-texto-2 md:col-span-6 md:col-start-7" atraso={0.1}>
                <p>
                  Sou Bruno Leal, engenheiro de software formado, com foco em inteligência artificial. Trabalho com sites, lojas virtuais, automações e
                  sistemas sob medida, usando Next.js, React, TypeScript, Java, Python e bancos de dados.
                </p>
                <p>
                  Em 2026 mergulhei de vez em IA: criei a <strong className="font-semibold text-texto">Iris</strong>, uma IA que atende e vende pelo
                  WhatsApp e pelo Mercado Livre, e desenvolvo o <strong className="font-semibold text-texto">Dokstar</strong>, meu jogo para Android,
                  usando IA como parceira de desenvolvimento.
                </p>
                <p>
                  Procuro uma vaga como desenvolvedor para entregar projetos que unam organização, desempenho e identidade, e para continuar crescendo junto
                  com um time.
                </p>
              </Aparece>
            </div>

            <Aparece className="mt-16 grid grid-cols-2 gap-3 md:grid-cols-4">
              {[
                { n: `${projetos.length}`, t: "projetos publicados" },
                { n: `${certificados.length}`, t: "cursos concluídos" },
                { n: "24h", t: "a Iris atende sem parar" },
                { n: "SP", t: "Sorocaba e região, ou remoto" },
              ].map((d) => (
                <div key={d.t} className="corte bg-fundo p-5 ring-1 ring-inset ring-texto/10">
                  <p className="font-mono text-4xl font-medium text-neon sm:text-5xl">{d.n}</p>
                  <p className="mt-2 font-mono text-[11px] uppercase tracking-wider text-texto-2">{d.t}</p>
                </div>
              ))}
            </Aparece>
          </div>
        </section>

        {/* ===== Ferramentas ===== */}
        <section id="ferramentas" className="mx-auto max-w-[1400px] scroll-mt-16 px-5 py-24 sm:px-8 sm:py-32">
          <Cabecalho n="04" titulo="Ferramentas" nota="O que uso no dia a dia e o que aprendi colocando IA em produtos de verdade." />

          <Aparece className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-5">
            {stack.map((g) => (
              <div key={g.grupo}>
                <h3 className="border-b border-neon/40 pb-3 font-mono text-xs uppercase tracking-wider text-neon">{g.grupo}</h3>
                <ul className="mt-4 space-y-1.5 text-[17px]">
                  {g.itens.map((item) => (
                    <li key={item} className="flex gap-2">
                      <span className="font-mono text-apagado">-</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </Aparece>

          <div className="mt-24 sm:mt-32">
            <Aparece>
              <h3 className="mb-8 text-2xl font-bold uppercase sm:text-3xl">
                O que aprendi sobre IA em <span className="text-neon">2026</span>
              </h3>
            </Aparece>
            <ol className="grid gap-3 md:grid-cols-2">
              {aprendizadosIA.map((t, i) => (
                <li key={t.titulo}>
                  <Aparece atraso={0.05 * (i % 2)} className="corte h-full bg-fundo-2 p-6 ring-1 ring-inset ring-texto/10 transition-colors hover:ring-neon/50 sm:p-8">
                    <div className="flex gap-5">
                      <span className="font-mono text-xs text-neon">{dois(i + 1)}</span>
                      <div>
                        <h4 className="text-xl font-semibold uppercase sm:text-2xl">{t.titulo}</h4>
                        <p className="mt-3 leading-relaxed text-texto-2">{t.descricao}</p>
                        <p className="mt-4 font-mono text-[11px] uppercase text-apagado">{t.tags.join(" · ")}</p>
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
          <Cabecalho n="05" titulo="Certificados" nota={`${certificados.length} cursos concluídos. Clique em um para ver em tamanho grande.`} />
          <div className="grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
            {certificados.map((c, i) => (
              <Aparece key={c.arquivo} atraso={0.05 * (i % 4)}>
                <button onClick={() => setCertAberto(i)} className="group block w-full text-left">
                  <span className="corte relative block aspect-[4/3] overflow-hidden bg-white">
                    <Image
                      src={c.preview}
                      alt={`Certificado do curso ${c.nome}`}
                      fill
                      sizes="(min-width: 1024px) 320px, 50vw"
                      className="object-cover object-top opacity-80 grayscale-[0.4] transition duration-500 group-hover:scale-[1.04] group-hover:opacity-100 group-hover:grayscale-0"
                      unoptimized
                    />
                  </span>
                  <span className="mt-3 flex gap-3">
                    <span className="font-mono text-[11px] text-neon">{dois(i + 1)}</span>
                    <span className="text-[15px] font-medium leading-snug group-hover:text-neon sm:text-base">{c.nome}</span>
                  </span>
                </button>
              </Aparece>
            ))}
          </div>
        </section>

        {/* ===== Contato ===== */}
        <section id="contato" className="scroll-mt-0 bg-neon text-fundo">
          <div className="mx-auto max-w-[1400px] px-5 pb-10 pt-24 sm:px-8 sm:pt-32">
            <Aparece>
              <span className="font-mono text-xs font-medium uppercase tracking-widest">[06] Contato {"//"} canal aberto</span>
              <h2 className="mt-6 text-[clamp(3rem,11vw,10rem)] font-bold uppercase leading-[0.85] tracking-[-0.03em]">
                Vamos
                <br />
                conversar<span className="pisca">?</span>
              </h2>
            </Aparece>

            <div className="mt-14 grid gap-12 md:grid-cols-12">
              <Aparece className="md:col-span-5">
                <p className="text-lg font-medium leading-relaxed">
                  Estou aberto a vagas de desenvolvimento e a projetos freelance. Respondo rápido pelo WhatsApp e pelo e-mail.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <a
                    href="https://wa.me/5515992773128"
                    {...externo("https://wa.me")}
                    className="corte inline-flex items-center gap-2 bg-fundo px-6 py-3.5 font-mono text-sm font-medium uppercase tracking-wider text-neon transition-colors hover:bg-alerta hover:text-texto"
                  >
                    Chamar no WhatsApp <Seta />
                  </a>
                  <a
                    href={CV}
                    download="CV-Bruno-Leal.pdf"
                    className="corte inline-flex items-center gap-2 px-6 py-3.5 font-mono text-sm font-medium uppercase tracking-wider ring-2 ring-inset ring-fundo transition-colors hover:bg-fundo hover:text-neon"
                  >
                    Baixar CV
                  </a>
                </div>
              </Aparece>

              <Aparece className="md:col-span-6 md:col-start-7" atraso={0.1}>
                <ul className="border-t-2 border-fundo">
                  {contatos.map((c) => (
                    <li key={c.rotulo} className="border-b border-fundo/30">
                      <a href={c.href} {...externo(c.href)} className="group flex items-baseline justify-between gap-4 py-4 transition-colors hover:bg-fundo hover:text-neon sm:px-3">
                        <span className="font-mono text-xs uppercase opacity-60">{c.rotulo}</span>
                        <span className="flex items-center gap-2 break-all text-right text-lg font-medium sm:text-xl">
                          {c.valor}
                          <Seta className="shrink-0" />
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </Aparece>
            </div>

            <footer className="mt-24 flex flex-col gap-3 border-t-2 border-fundo pt-6 font-mono text-xs uppercase sm:flex-row sm:justify-between">
              <p>© {new Date().getFullYear()} Bruno Leal · Sorocaba, SP</p>
              <p className="opacity-70">Desenhado e programado por mim, com Next.js.</p>
              <a href="#inicio" className="link-risco w-fit">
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
              className="fixed inset-0 z-[60] flex flex-col bg-fundo/95 p-3 text-texto backdrop-blur-sm sm:p-6"
              onClick={() => setCertAberto(null)}
              role="dialog"
              aria-modal="true"
              aria-label={`Certificado: ${cert.nome}`}
            >
              <div className="mx-auto flex h-full w-full max-w-5xl flex-col gap-3 sm:gap-4" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-xs text-neon">
                      [{dois(certAberto + 1)}/{dois(certificados.length)}]
                    </p>
                    <h3 className="mt-1 text-lg font-semibold uppercase sm:text-2xl">{cert.nome}</h3>
                  </div>
                  <button
                    onClick={() => setCertAberto(null)}
                    aria-label="Fechar certificado"
                    className="corte-sm flex h-10 w-10 shrink-0 items-center justify-center ring-1 ring-inset ring-texto/40 transition-colors hover:bg-neon hover:text-fundo"
                  >
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square">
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
                  className="corte relative min-h-0 flex-1 overflow-hidden bg-white"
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

                <p className="hidden text-sm text-texto-2 sm:block">{cert.descricao}</p>

                <div className="grid grid-cols-[auto_1fr_auto] gap-3 font-mono text-sm uppercase">
                  <button
                    onClick={() => setCertAberto((certAberto - 1 + certificados.length) % certificados.length)}
                    aria-label="Certificado anterior"
                    className="corte-sm px-5 py-2 ring-1 ring-inset ring-texto/40 transition-colors hover:bg-texto hover:text-fundo"
                  >
                    ←
                  </button>
                  <a
                    href={cert.arquivo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="corte-sm bg-neon px-5 py-2 text-center text-fundo transition-colors hover:bg-texto"
                  >
                    Abrir PDF
                  </a>
                  <button
                    onClick={() => setCertAberto((certAberto + 1) % certificados.length)}
                    aria-label="Próximo certificado"
                    className="corte-sm px-5 py-2 ring-1 ring-inset ring-texto/40 transition-colors hover:bg-texto hover:text-fundo"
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
