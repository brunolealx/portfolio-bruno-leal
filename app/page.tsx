'use client';

import { useState, useEffect, type ReactNode } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Orbitron, Inter } from "next/font/google";
import { projetos, aprendizadosIA, stack, type Projeto } from "./data/projects";
import ClimaFundo from "./components/ClimaFundo";
import NomeAnimado from "./components/NomeAnimado";

const orbitron = Orbitron({ subsets: ["latin"], weight: ["700"] });
const inter = Inter({ subsets: ["latin"], weight: ["400", "600"] });

const FOTO = "/bruno-perfil.jpeg";
const GITHUB = "https://github.com/brunolealx";
const CV = "/cv-bruno-leal.pdf";

const SECOES = [
  { id: "sobre", rotulo: "Sobre" },
  { id: "projetos", rotulo: "Projetos" },
  { id: "habilidades", rotulo: "Habilidades" },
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

const btnPrincipal =
  "bg-black/60 backdrop-blur-sm px-6 py-3 md:px-10 md:py-4 border border-blue-400 text-blue-400 rounded-md hover:bg-blue-400 hover:text-black active:bg-blue-400 active:text-black transition-all duration-300 shadow-lg hover:shadow-[0_0_40px_#3b82f6] font-semibold text-center";

const btnCheio =
  "bg-blue-400 text-black px-6 py-3 rounded-md font-semibold border border-blue-400 hover:bg-blue-300 hover:shadow-[0_0_40px_#3b82f6] transition-all duration-300 text-center";

const btnPequeno =
  "text-sm text-blue-400 border border-blue-400 px-4 py-2 rounded-md hover:bg-blue-400 hover:text-black active:bg-blue-400 active:text-black transition-all duration-300 hover:shadow-[0_0_40px_#3b82f6]";

const externo = (href: string) =>
  href.startsWith("/") || href.startsWith("mailto:") ? {} : { target: "_blank", rel: "noopener noreferrer" };

function Secao({ id, titulo, sub, children }: { id: string; titulo: string; sub?: string; children: ReactNode }) {
  return (
    <section id={id} className="relative z-10 scroll-mt-20 px-5 py-20 sm:py-28">
      <div className="mx-auto w-full max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="mb-10 sm:mb-14 text-center"
        >
          <h2 className={`${orbitron.className} text-3xl sm:text-4xl md:text-5xl text-blue-400 drop-shadow-md`}>{titulo}</h2>
          {sub && <p className={`${inter.className} mt-4 text-sm sm:text-base text-white/60 max-w-2xl mx-auto`}>{sub}</p>}
        </motion.div>
        {children}
      </div>
    </section>
  );
}

function Tags({ tech }: { tech: string }) {
  return (
    <div className="flex flex-wrap gap-2">
      {tech.split("•").map((t) => (
        <span key={t} className="text-xs bg-white/10 px-2 py-1 rounded-md">
          {t.trim()}
        </span>
      ))}
    </div>
  );
}

function Links({ projeto }: { projeto: Projeto }) {
  if (!projeto.github && !projeto.demo) return null;
  return (
    <div className="flex flex-wrap gap-3 mt-auto pt-2">
      {projeto.demo && (
        <a href={projeto.demo} className={btnPequeno} {...externo(projeto.demo)}>
          {projeto.demoLabel ?? "Ver projeto"}
        </a>
      )}
      {projeto.github && (
        <a href={projeto.github} className={btnPequeno} {...externo(projeto.github)}>
          Código no GitHub
        </a>
      )}
    </div>
  );
}

export default function Home() {
  const [rolou, setRolou] = useState(false);
  const [certAberto, setCertAberto] = useState<number | null>(null);

  // mostra a barra de navegação depois que o visitante sai da tela inicial
  useEffect(() => {
    const onScroll = () => setRolou(window.scrollY > window.innerHeight * 0.6);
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
    <main className={`${inter.className} relative bg-black text-white cursor-none overflow-x-hidden`}>
      <ClimaFundo />

      {/* ===== Barra de navegação ===== */}
      <AnimatePresence>
        {rolou && (
          <motion.nav
            initial={{ y: -70, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -70, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-x-0 top-0 z-50 border-b border-blue-400/20 bg-black/80 backdrop-blur-md"
            aria-label="Navegação principal"
          >
            <div className="mx-auto flex max-w-6xl items-center gap-4 px-5 py-3">
              <a href="#inicio" className={`${orbitron.className} shrink-0 text-sm tracking-[0.25em] text-white hover:text-blue-300`}>
                BRUNO LEAL
              </a>
              <div className="ml-auto flex gap-4 overflow-x-auto text-sm text-white/70 sm:gap-6 [scrollbar-width:none]">
                {SECOES.map((s) => (
                  <a key={s.id} href={`#${s.id}`} className="shrink-0 hover:text-blue-300 transition-colors">
                    {s.rotulo}
                  </a>
                ))}
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>

      {/* ===== Início ===== */}
      <section id="inicio" className="relative z-10 flex min-h-[100dvh] flex-col items-center justify-center px-5 py-24 md:py-0">
        <motion.span
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-6 flex items-center gap-2 rounded-full border border-emerald-400/40 bg-black/60 px-4 py-1.5 text-xs sm:text-sm text-emerald-300 backdrop-blur-sm"
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          Disponível para novas oportunidades
        </motion.span>

        <NomeAnimado
          ativo={!rolou && certAberto === null}
          className={`${orbitron.className} relative text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-[0.2em] sm:tracking-[0.35em] mb-5 md:mb-6 text-center text-white drop-shadow-md`}
        />

        <motion.p
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 0.85, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="text-base md:text-lg text-white/80 mb-3 text-center max-w-md md:max-w-2xl leading-relaxed"
        >
          Engenheiro de Software focado em Inteligência Artificial
        </motion.p>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
          transition={{ duration: 0.8, delay: 0.45 }}
          className="text-sm md:text-base text-white/60 mb-10 md:mb-12 text-center max-w-md md:max-w-2xl"
        >
          Full stack com Next.js, React e TypeScript · IA aplicada a produtos reais · Sorocaba, SP
        </motion.p>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="grid w-full max-w-sm grid-cols-2 gap-3 md:flex md:w-auto md:max-w-none md:gap-12"
        >
          <a href="#projetos" className={btnPrincipal}>Projetos</a>
          <a href="#habilidades" className={btnPrincipal}>Habilidades</a>
          <a href="#certificados" className={`${btnPrincipal} md:hidden`}>Certificados</a>
          <a href="#contato" className={btnPrincipal}>Contato</a>
          <a href={CV} download="CV-Bruno-Leal.pdf" className={`${btnCheio} col-span-2 md:col-span-1 md:px-10 md:py-4`}>Baixar CV</a>
        </motion.div>

        <motion.a
          href="#sobre"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, y: [0, 8, 0] }}
          transition={{ opacity: { delay: 1.2 }, y: { repeat: Infinity, duration: 2, ease: "easeInOut" } }}
          className="absolute bottom-20 md:bottom-10 left-1/2 -translate-x-1/2 text-blue-300/80 hover:text-blue-300"
          aria-label="Rolar para conhecer mais"
        >
          <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </motion.a>

        {/* GitHub: canto superior esquerdo no celular, lateral no computador */}
        <motion.a
          href={`${GITHUB}?tab=repositories`}
          target="_blank"
          rel="noopener noreferrer"
          initial={{ opacity: 0, x: -18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.9 }}
          className="absolute left-4 top-4 h-14 w-14 md:top-auto md:left-11 md:bottom-32 z-40 flex items-center justify-center rounded-full border border-blue-400 bg-black/80 text-blue-300 shadow-[0_0_22px_rgba(59,130,246,0.55)] backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:scale-110 hover:bg-blue-400 hover:text-black hover:shadow-[0_0_42px_#3b82f6] group"
          aria-label="Abrir meus repositórios no GitHub"
          title="GitHub"
        >
          <span className="absolute inset-[-5px] rounded-full border border-blue-400/25 transition-all duration-300 group-hover:border-blue-300/80 group-hover:shadow-[0_0_24px_rgba(59,130,246,0.85)]" />
          <span className="absolute inset-0 rounded-full bg-blue-400/20 opacity-0 group-hover:animate-ping group-hover:opacity-70" />
          <svg className="relative z-10 h-7 w-7 md:h-8 md:w-8 transition-transform duration-300 group-hover:rotate-12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M12 2C6.48 2 2 6.58 2 12.22c0 4.51 2.87 8.34 6.84 9.69.5.09.68-.22.68-.49v-1.9c-2.78.62-3.37-1.22-3.37-1.22-.45-1.18-1.11-1.5-1.11-1.5-.91-.63.07-.62.07-.62 1 .07 1.53 1.06 1.53 1.06.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.36-2.22-.26-4.55-1.13-4.55-5.04 0-1.11.39-2.03 1.03-2.74-.1-.26-.45-1.3.1-2.7 0 0 .84-.28 2.75 1.04A9.3 9.3 0 0 1 12 6.95c.85 0 1.7.12 2.5.34 1.9-1.32 2.74-1.04 2.74-1.04.55 1.4.2 2.44.1 2.7.64.71 1.03 1.63 1.03 2.74 0 3.92-2.34 4.78-4.57 5.03.36.32.68.94.68 1.9v2.8c0 .27.18.59.69.49A10.22 10.22 0 0 0 22 12.22C22 6.58 17.52 2 12 2Z"
            />
          </svg>
        </motion.a>

        {/* Certificados: botão redondo no computador (no celular fica na grade de botões) */}
        <motion.a
          href="#certificados"
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.8 }}
          className="hidden md:flex items-center justify-center absolute left-8 bottom-8 z-40 h-20 w-20 rounded-full border border-blue-400 bg-black/80 text-blue-300 shadow-[0_0_28px_rgba(59,130,246,0.65)] backdrop-blur-sm hover:bg-blue-400 hover:text-black hover:shadow-[0_0_50px_#3b82f6] transition-all duration-300 font-semibold group"
          aria-label="Ver certificados"
          title="Certificados"
        >
          <span className="absolute inset-[-6px] rounded-full border border-blue-400/25 group-hover:border-blue-300/70" />
          <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-blue-400/30 group-hover:bg-black/30" />
          <span className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-blue-400/30 group-hover:bg-black/30" />
          <svg className="relative z-10 h-12 w-12" viewBox="0 0 64 64" fill="none" aria-hidden="true">
            <path d="M8 25L32 13L56 25L32 37L8 25Z" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
            <path d="M20 32V41C20 46 44 46 44 41V32" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M49 28V43" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            <path d="M49 43C46.5 46 46.5 50 46.5 52H51.5C51.5 50 51.5 46 49 43Z" fill="currentColor" />
            <circle cx="32" cy="25" r="2.5" fill="currentColor" />
          </svg>
        </motion.a>

        {/* Sobre mim */}
        <motion.a
          href="#sobre"
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.8 }}
          className="absolute right-4 top-4 h-14 w-14 md:right-8 md:top-8 md:h-20 md:w-20 z-40 flex items-center justify-center rounded-full border border-blue-400 bg-black/80 text-blue-300 shadow-[0_0_28px_rgba(59,130,246,0.65)] backdrop-blur-sm hover:bg-blue-400 hover:text-black hover:shadow-[0_0_50px_#3b82f6] transition-all duration-300 font-semibold group"
          aria-label="Sobre mim"
          title="Sobre mim"
        >
          <span className="absolute inset-[-6px] rounded-full border border-blue-400/25 group-hover:border-blue-300/70" />
          <span className="relative z-10 block h-11 w-11 md:h-16 md:w-16 overflow-hidden rounded-full border border-blue-300/70 shadow-[0_0_18px_rgba(59,130,246,0.75)] transition-transform duration-300 group-hover:scale-110">
            <Image
              src={FOTO}
              alt="Foto de Bruno Leal"
              fill
              sizes="64px"
              className="object-cover transition-transform duration-300 group-hover:scale-125"
              priority
            />
          </span>
        </motion.a>
      </section>

      {/* ===== Sobre mim ===== */}
      <div className="relative z-10 bg-gradient-to-b from-transparent via-black/85 to-black/85">
        <Secao id="sobre" titulo="Sobre mim">
          <div className="grid items-center gap-10 md:grid-cols-[auto_1fr] md:gap-14">
            <div className="mx-auto h-44 w-44 overflow-hidden rounded-full border-2 border-blue-400 shadow-[0_0_35px_rgba(59,130,246,0.65)] sm:h-56 sm:w-56 md:h-64 md:w-64">
              <Image
                src={FOTO}
                alt="Foto de Bruno Leal"
                width={256}
                height={256}
                sizes="(min-width: 768px) 256px, 224px"
                className="h-full w-full object-cover"
                unoptimized
              />
            </div>

            <div>
              <div className="space-y-5 text-white/75 text-base md:text-lg leading-relaxed">
                <p>
                  Sou Bruno Leal, engenheiro de software formado, com foco em inteligência artificial. Gosto de transformar ideias em soluções digitais bem construídas, com visual marcante e uso simples.
                </p>
                <p>
                  Trabalho com sites, lojas virtuais, automações e sistemas sob medida. No dia a dia aplico tecnologias como Next.js, React, TypeScript, Java, Python e bancos de dados, sempre buscando evoluir na parte técnica e na experiência de quem usa.
                </p>
                <p>
                  Em 2026 mergulhei de vez em IA: criei a <strong className="text-white">Iris</strong>, uma IA que atende e vende pelo WhatsApp e pelo Mercado Livre, e desenvolvo o <strong className="text-white">Dokstar</strong>, meu jogo para Android, usando IA como parceira de desenvolvimento.
                </p>
                <p>
                  Procuro uma oportunidade como desenvolvedor para entregar projetos que unam organização, desempenho e identidade, e para continuar crescendo junto com um time.
                </p>
              </div>

              <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { n: `${projetos.length}`, t: "projetos no portfólio" },
                  { n: `${certificados.length}`, t: "cursos concluídos" },
                  { n: "IA", t: "aplicada a produtos reais" },
                  { n: "SP", t: "Sorocaba e região" },
                ].map((d) => (
                  <div key={d.t} className="rounded-xl border border-white/10 bg-white/[0.03] p-4 text-center">
                    <dt className={`${orbitron.className} text-2xl text-blue-400`}>{d.n}</dt>
                    <dd className="mt-1 text-xs text-white/60">{d.t}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#contato" className={btnCheio}>Fale comigo</a>
                <a href={CV} download="CV-Bruno-Leal.pdf" className={btnPrincipal.replace("md:px-10 md:py-4", "")}>
                  Baixar CV
                </a>
                <a href="https://www.linkedin.com/in/brunolealx" target="_blank" rel="noopener noreferrer" className={btnPrincipal.replace("md:px-10 md:py-4", "")}>
                  LinkedIn
                </a>
              </div>
            </div>
          </div>
        </Secao>

        {/* ===== Projetos ===== */}
        <Secao id="projetos" titulo="Projetos" sub="Do atendimento com IA a jogos para Android. Os dois primeiros são os projetos em que mais estou investindo agora.">
          <div className="grid gap-6 lg:grid-cols-2">
            {destaques.map((projeto, i) => (
              <motion.article
                key={projeto.nome}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ delay: 0.1 * i }}
                className="flex flex-col gap-4 rounded-2xl border border-blue-400/70 bg-blue-400/5 p-6 sm:p-8 shadow-[0_0_18px_rgba(59,130,246,0.25)] hover:shadow-[0_0_30px_rgba(59,130,246,0.4)] transition-shadow duration-300"
              >
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full bg-blue-400 px-3 py-1 text-xs font-semibold uppercase tracking-[0.15em] text-black">Destaque</span>
                  {projeto.status && (
                    <span className="rounded-full border border-blue-400/40 px-3 py-1 text-xs text-blue-300">{projeto.status}</span>
                  )}
                </div>
                <h3 className="text-xl sm:text-2xl font-semibold">{projeto.nome}</h3>
                <p className="text-white/70 leading-relaxed">{projeto.descricao}</p>
                {projeto.pontos && (
                  <ul className="space-y-2 text-sm sm:text-base text-white/80">
                    {projeto.pontos.map((ponto) => (
                      <li key={ponto} className="flex gap-3">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-400" aria-hidden="true" />
                        <span>{ponto}</span>
                      </li>
                    ))}
                  </ul>
                )}
                <Tags tech={projeto.tech} />
                <Links projeto={projeto} />
              </motion.article>
            ))}
          </div>

          <h3 className={`${orbitron.className} mt-16 mb-6 text-center text-lg sm:text-xl tracking-[0.2em] text-blue-300`}>
            OUTROS PROJETOS
          </h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {outros.map((projeto) => (
              <article
                key={projeto.nome}
                className="flex flex-col gap-4 rounded-xl border border-white/10 bg-black/40 p-5 sm:p-6 hover:border-blue-400/60 hover:shadow-[0_0_20px_rgba(29,78,216,0.3)] md:hover:-translate-y-1 transition-all duration-300"
              >
                {projeto.status && (
                  <span className="w-fit rounded-full border border-blue-400/40 px-3 py-1 text-xs text-blue-300">{projeto.status}</span>
                )}
                <h4 className="text-lg font-semibold">{projeto.nome}</h4>
                <p className="text-sm text-white/70 leading-relaxed flex-1">{projeto.descricao}</p>
                <Tags tech={projeto.tech} />
                <Links projeto={projeto} />
              </article>
            ))}
          </div>
        </Secao>

        {/* ===== Habilidades ===== */}
        <Secao id="habilidades" titulo="Habilidades" sub="Tecnologias que uso nos meus projetos e o que aprendi colocando IA em produtos de verdade.">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {stack.map((g) => (
              <div key={g.grupo} className="rounded-xl border border-white/10 bg-black/40 p-5">
                <h3 className="mb-4 text-xs uppercase tracking-[0.2em] text-blue-300">{g.grupo}</h3>
                <ul className="flex flex-wrap gap-2">
                  {g.itens.map((item) => (
                    <li key={item} className="rounded-md bg-white/10 px-2 py-1 text-sm text-white/85">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <h3 className={`${orbitron.className} mt-16 mb-6 text-center text-lg sm:text-xl tracking-[0.2em] text-blue-300`}>
            O QUE APRENDI SOBRE IA EM 2026
          </h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {aprendizadosIA.map((topico, index) => (
              <motion.div
                key={topico.titulo}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ delay: 0.06 * index }}
                className="border border-white/10 bg-black/40 rounded-xl p-5 sm:p-6 flex flex-col hover:border-blue-400/60 hover:shadow-[0_0_20px_rgba(29,78,216,0.3)] transition-all duration-300"
              >
                <span className="mb-4 w-fit rounded-full border border-blue-400/40 px-3 py-1 text-xs uppercase tracking-[0.2em] text-blue-300">
                  #{index + 1}
                </span>
                <h4 className="text-lg font-semibold mb-3 text-white">{topico.titulo}</h4>
                <p className="text-white/65 text-sm leading-relaxed mb-5 flex-1">{topico.descricao}</p>
                <div className="flex flex-wrap gap-2">
                  {topico.tags.map((tag) => (
                    <span key={tag} className="text-xs bg-blue-400/10 text-blue-200 px-2 py-1 rounded-md">
                      {tag}
                    </span>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </Secao>

        {/* ===== Certificados ===== */}
        <Secao id="certificados" titulo="Certificados" sub={`${certificados.length} cursos concluídos. Clique em um certificado para ver em tamanho grande.`}>
          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {certificados.map((c, index) => (
              <button
                key={c.arquivo}
                onClick={() => setCertAberto(index)}
                className="group flex flex-col overflow-hidden rounded-xl border border-white/10 bg-black/40 text-left transition-all duration-300 hover:border-blue-400/70 hover:shadow-[0_0_26px_rgba(59,130,246,0.35)] md:hover:-translate-y-1"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-white/10 bg-white">
                  <Image
                    src={c.preview}
                    alt={`Certificado do curso ${c.nome}`}
                    fill
                    sizes="(min-width: 1024px) 280px, (min-width: 420px) 50vw, 100vw"
                    className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    unoptimized
                  />
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <h3 className="mb-2 text-base font-semibold leading-snug text-white">{c.nome}</h3>
                  <p className="line-clamp-2 text-sm leading-relaxed text-white/55">{c.descricao}</p>
                  <span className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">Ver certificado →</span>
                </div>
              </button>
            ))}
          </div>
        </Secao>

        {/* ===== Contato ===== */}
        <Secao id="contato" titulo="Vamos conversar?" sub="Estou aberto a vagas de desenvolvimento e a projetos freelance. Respondo rápido pelo WhatsApp e pelo e-mail.">
          <div className="mx-auto max-w-3xl">
            <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <a href="https://wa.me/5515992773128" target="_blank" rel="noopener noreferrer" className={btnCheio}>
                Chamar no WhatsApp
              </a>
              <a href="mailto:lealbruno759@gmail.com" className={btnPrincipal.replace("md:px-10 md:py-4", "")}>
                Enviar e-mail
              </a>
              <a href={CV} download="CV-Bruno-Leal.pdf" className={btnPrincipal.replace("md:px-10 md:py-4", "")}>
                Baixar CV
              </a>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
              {contatos.map((c) => (
                <a
                  key={c.rotulo}
                  href={c.href}
                  {...externo(c.href)}
                  className="group rounded-xl border border-white/10 bg-black/40 p-5 transition-all duration-300 hover:border-blue-400 hover:bg-blue-400/10 hover:shadow-[0_0_24px_rgba(59,130,246,0.35)]"
                >
                  <p className="text-xs uppercase tracking-[0.25em] text-blue-300">{c.rotulo}</p>
                  <p className="mt-2 break-all text-base sm:text-lg text-white/85 group-hover:text-white">{c.valor}</p>
                </a>
              ))}
            </div>
          </div>
        </Secao>

        <footer className="relative z-10 border-t border-white/10 px-5 py-10 pb-24 md:pb-10 text-center text-sm text-white/45">
          <p>© {new Date().getFullYear()} Bruno Leal · Sorocaba, SP</p>
          <p className="mt-1">Feito com Next.js, React e Tailwind CSS · <a href="#inicio" className="text-blue-300/80 hover:text-blue-300">Voltar ao topo ↑</a></p>
        </footer>
      </div>

      {/* ===== Visualizador de certificado ===== */}
      <AnimatePresence>
        {cert && certAberto !== null && (
          <motion.div
            key="visualizador"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex flex-col bg-black/95 backdrop-blur-md p-3 sm:p-6"
            onClick={() => setCertAberto(null)}
            role="dialog"
            aria-modal="true"
            aria-label={`Certificado: ${cert.nome}`}
          >
            <div className="mx-auto flex h-full w-full max-w-5xl flex-col gap-3 sm:gap-4" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-xs uppercase tracking-[0.25em] text-blue-300">
                    Certificado {certAberto + 1} de {certificados.length}
                  </p>
                  <h3 className="mt-1 text-lg sm:text-2xl font-semibold text-white">{cert.nome}</h3>
                </div>
                <button
                  onClick={() => setCertAberto(null)}
                  aria-label="Fechar certificado"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-blue-400/60 text-blue-300 transition-all hover:bg-blue-400 hover:text-black"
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
                className="relative min-h-0 flex-1 overflow-hidden rounded-xl border border-blue-400/40 bg-white shadow-[0_0_40px_rgba(59,130,246,0.25)]"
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

              <p className="hidden sm:block text-sm text-white/60">{cert.descricao}</p>

              <div className="grid grid-cols-[auto_1fr_auto] gap-3">
                <button
                  onClick={() => setCertAberto((certAberto - 1 + certificados.length) % certificados.length)}
                  aria-label="Certificado anterior"
                  className={btnPequeno}
                >
                  ←
                </button>
                <a href={cert.arquivo} target="_blank" rel="noopener noreferrer" className={`${btnPequeno} text-center`}>
                  Abrir PDF
                </a>
                <button
                  onClick={() => setCertAberto((certAberto + 1) % certificados.length)}
                  aria-label="Próximo certificado"
                  className={btnPequeno}
                >
                  →
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
