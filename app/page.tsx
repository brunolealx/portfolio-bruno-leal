'use client';

import { useState, useEffect, useCallback, type ReactNode } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Orbitron, Inter } from "next/font/google";
import { projetos, aprendizadosIA } from "./data/projects";
import ClimaFundo from "./components/ClimaFundo";
import Bichinho from "./components/Bichinho";

const orbitron = Orbitron({ subsets: ["latin"], weight: ["700"] });
const inter = Inter({ subsets: ["latin"], weight: ["400", "600"] });

const FOTO = "/bruno-perfil.jpeg";

type View = "home" | "projetos" | "habilidades" | "certificados" | "contato" | "sobre";
const VIEWS: View[] = ["projetos", "habilidades", "certificados", "contato", "sobre"];

const certificados = [
  {
    nome: "Acelere sua Carreira",
    descricao: "Curso voltado ao desenvolvimento profissional, organização de carreira e preparação para novas oportunidades no mercado.",
    arquivo: "/certificados/certificado.pdf",
    preview: "/certificados/previews/certificado.png",
  },
  {
    nome: "Tecnologia, Direito Digital e Propriedade Intelectual",
    descricao: "Curso sobre fundamentos de direito digital, propriedade intelectual, proteção de conteúdo e uso responsável da tecnologia.",
    arquivo: "/certificados/direito-digital.pdf",
    preview: "/certificados/previews/direito-digital.png",
  },
  {
    nome: "Educação Online",
    descricao: "Curso sobre práticas, ferramentas e estratégias para aprendizagem em ambientes digitais e ensino mediado por tecnologia.",
    arquivo: "/certificados/educacao-online.pdf",
    preview: "/certificados/previews/educacao-online.png",
  },
  {
    nome: "Inglês: Incrementando o Vocabulário",
    descricao: "Curso focado na ampliação de vocabulário em inglês, fortalecendo repertório de termos, expressões e comunicação.",
    arquivo: "/certificados/ingles-incrementando-vocabulario.pdf",
    preview: "/certificados/previews/ingles-incrementando-vocabulario.png",
  },
  {
    nome: "IOT e Programação de Sensores",
    descricao: "Curso sobre Internet das Coisas e programação de sensores, com foco em lógica, coleta de dados e dispositivos conectados.",
    arquivo: "/certificados/programacao-de-sensores.pdf",
    preview: "/certificados/previews/programacao-de-sensores.png",
  },
  {
    nome: "Análise de Dados com Python",
    descricao: "Curso de análise de dados com Python, abordando manipulação, interpretação e uso de dados para apoiar decisões.",
    arquivo: "/certificados/analise-de-dados-com-python.pdf",
    preview: "/certificados/previews/analise-de-dados-com-python.png",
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
  { rotulo: "Instagram", valor: "@lealcreativex", href: "https://www.instagram.com/lealcreativex" },
];

const btnPrincipal =
  "bg-black/60 backdrop-blur-sm px-6 py-3 md:px-10 md:py-4 border border-blue-400 text-blue-400 rounded-md hover:bg-blue-400 hover:text-black active:bg-blue-400 active:text-black transition-all duration-300 shadow-lg hover:shadow-[0_0_40px_#3b82f6] font-semibold";

const btnPequeno =
  "text-sm text-blue-400 border border-blue-400 px-4 py-2 rounded-md hover:bg-blue-400 hover:text-black active:bg-blue-400 active:text-black transition-all duration-300 hover:shadow-[0_0_40px_#3b82f6]";

function Painel({
  titulo,
  onClose,
  largura = "max-w-6xl",
  children,
}: {
  titulo: string;
  onClose: () => void;
  largura?: string;
  children: ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-50 flex items-stretch justify-center bg-black/95 backdrop-blur-sm p-2 sm:items-center sm:p-6"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.3 }}
        onClick={(e) => e.stopPropagation()}
        className={`flex w-full ${largura} max-h-full sm:max-h-[90vh] flex-col overflow-hidden rounded-xl border border-blue-400 bg-black shadow-lg shadow-blue-500/20`}
      >
        <div className="flex shrink-0 items-center gap-2 border-b border-blue-400/30 px-4 py-3 sm:px-5 sm:py-4">
          <span className="h-3 w-3 rounded-full bg-blue-400/80" />
          <span className="h-3 w-3 rounded-full bg-blue-400/45" />
          <span className="h-3 w-3 rounded-full bg-blue-400/25" />
          <span className={`${orbitron.className} ml-2 truncate text-xs sm:text-sm uppercase tracking-[0.25em] text-blue-300`}>
            {titulo}
          </span>
          <button
            onClick={onClose}
            aria-label="Fechar"
            className="ml-auto flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-blue-400/50 text-blue-300 transition-all hover:bg-blue-400 hover:text-black"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-8 md:p-10">
          {children}
        </div>
      </motion.div>
    </motion.div>
  );
}

function Titulo({ children, sub }: { children: ReactNode; sub?: string }) {
  return (
    <div className="mb-6 sm:mb-10 text-center">
      <h2 className={`${orbitron.className} text-2xl sm:text-4xl md:text-5xl text-blue-400 drop-shadow-md`}>
        {children}
      </h2>
      {sub && <p className={`${inter.className} mt-3 text-sm sm:text-base text-white/60 max-w-2xl mx-auto`}>{sub}</p>}
    </div>
  );
}

export default function Home() {
  const [view, setView] = useState<View>("home");
  const [certAberto, setCertAberto] = useState<number | null>(null);

  // navegação por hash: o botão voltar do navegador fecha os painéis sem recarregar
  useEffect(() => {
    const sync = () => {
      const hash = window.location.hash.replace("#", "") as View;
      setView(VIEWS.includes(hash) ? hash : "home");
      setCertAberto(null);
    };
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  const abrir = useCallback((v: View) => {
    window.history.pushState({ page: v }, "", `#${v}`);
    setCertAberto(null);
    setView(v);
  }, []);

  const fechar = useCallback(() => {
    window.history.pushState({}, "", window.location.pathname);
    setCertAberto(null);
    setView("home");
  }, []);

  // trava a rolagem do fundo com um painel aberto
  useEffect(() => {
    document.body.style.overflow = view === "home" ? "" : "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [view]);

  // teclado: Esc fecha, setas navegam entre certificados
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (certAberto !== null) {
        if (e.key === "Escape") setCertAberto(null);
        if (e.key === "ArrowRight") setCertAberto((i) => ((i ?? 0) + 1) % certificados.length);
        if (e.key === "ArrowLeft") setCertAberto((i) => ((i ?? 0) - 1 + certificados.length) % certificados.length);
        return;
      }
      if (e.key === "Escape" && view !== "home") fechar();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [certAberto, view, fechar]);

  const cert = certAberto !== null ? certificados[certAberto] : null;

  return (
    <main className="flex flex-col items-center justify-center bg-black text-white cursor-none relative overflow-hidden px-5 min-h-[100dvh] py-24 md:py-0">

      <ClimaFundo />
      <Bichinho pausado={view !== "home"} />

      {/* ===== Início ===== */}
      <motion.h1
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
        className={`${orbitron.className} relative z-10 text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-[0.2em] sm:tracking-[0.35em] mb-5 md:mb-6 text-center text-white drop-shadow-md`}
      >
        BRUNO LEAL
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 0.85, y: 0 }}
        transition={{ duration: 0.8, delay: 0.3 }}
        className={`${inter.className} relative z-10 text-base md:text-lg text-white/80 mb-10 md:mb-12 text-center max-w-md md:max-w-2xl leading-relaxed`}
      >
        Engenheiro de Software focado em Inteligência Artificial
      </motion.p>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="relative z-10 grid w-full max-w-sm grid-cols-2 gap-3 md:flex md:w-auto md:max-w-none md:gap-12"
      >
        <button onClick={() => abrir("projetos")} className={btnPrincipal}>Projetos</button>
        <button onClick={() => abrir("habilidades")} className={btnPrincipal}>Habilidades</button>
        <button onClick={() => abrir("certificados")} className={`${btnPrincipal} md:hidden`}>Certificados</button>
        <button onClick={() => abrir("contato")} className={btnPrincipal}>Contato</button>
      </motion.div>

      {/* GitHub: canto superior esquerdo no celular, lateral no computador */}
      <motion.a
        href="https://github.com/brunolealx?tab=repositories"
        target="_blank"
        rel="noopener noreferrer"
        initial={{ opacity: 0, x: -18 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.9 }}
        className="fixed left-4 top-4 h-14 w-14 md:top-auto md:left-11 md:bottom-32 z-40 flex items-center justify-center rounded-full border border-blue-400 bg-black/80 text-blue-300 shadow-[0_0_22px_rgba(59,130,246,0.55)] backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:scale-110 hover:bg-blue-400 hover:text-black hover:shadow-[0_0_42px_#3b82f6] group"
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
      <motion.button
        onClick={() => abrir("certificados")}
        initial={{ opacity: 0, x: -24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.8 }}
        className="hidden md:block fixed left-8 bottom-8 z-40 h-20 w-20 rounded-full border border-blue-400 bg-black/80 text-blue-300 shadow-[0_0_28px_rgba(59,130,246,0.65)] backdrop-blur-sm hover:bg-blue-400 hover:text-black hover:shadow-[0_0_50px_#3b82f6] transition-all duration-300 font-semibold group"
        aria-label="Abrir certificados"
        title="Certificados"
      >
        <span className="absolute inset-[-6px] rounded-full border border-blue-400/25 group-hover:border-blue-300/70" />
        <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-blue-400/30 group-hover:bg-black/30" />
        <span className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-blue-400/30 group-hover:bg-black/30" />
        <svg className="relative z-10 mx-auto h-12 w-12" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M8 25L32 13L56 25L32 37L8 25Z" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
          <path d="M20 32V41C20 46 44 46 44 41V32" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M49 28V43" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          <path d="M49 43C46.5 46 46.5 50 46.5 52H51.5C51.5 50 51.5 46 49 43Z" fill="currentColor" />
          <circle cx="32" cy="25" r="2.5" fill="currentColor" />
        </svg>
      </motion.button>

      {/* Sobre mim */}
      <motion.button
        onClick={() => abrir("sobre")}
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.8 }}
        className="fixed right-4 top-4 h-14 w-14 md:right-8 md:top-8 md:h-20 md:w-20 z-40 rounded-full border border-blue-400 bg-black/80 text-blue-300 shadow-[0_0_28px_rgba(59,130,246,0.65)] backdrop-blur-sm hover:bg-blue-400 hover:text-black hover:shadow-[0_0_50px_#3b82f6] transition-all duration-300 font-semibold group"
        aria-label="Abrir sobre mim"
        title="Sobre mim"
      >
        <span className="absolute inset-[-6px] rounded-full border border-blue-400/25 group-hover:border-blue-300/70" />
        <span className="relative z-10 mx-auto block h-11 w-11 md:h-16 md:w-16 overflow-hidden rounded-full border border-blue-300/70 shadow-[0_0_18px_rgba(59,130,246,0.75)] transition-transform duration-300 group-hover:scale-110">
          <Image
            src={FOTO}
            alt="Foto de Bruno Leal"
            fill
            sizes="64px"
            className="object-cover transition-transform duration-300 group-hover:scale-125"
            priority
          />
        </span>
      </motion.button>

      <AnimatePresence>
        {/* ===== Sobre mim ===== */}
        {view === "sobre" && (
          <Painel key="sobre" titulo="Sobre mim" onClose={fechar} largura="max-w-3xl">
            <h2 className={`${orbitron.className} text-2xl sm:text-4xl text-blue-400 mb-6 text-center drop-shadow-md`}>
              Bruno Leal
            </h2>

            <div className="mx-auto mb-8 h-40 w-40 overflow-hidden rounded-full border-2 border-blue-400 shadow-[0_0_35px_rgba(59,130,246,0.65)] sm:h-52 sm:w-52 md:h-64 md:w-64">
              <Image
                src={FOTO}
                alt="Foto de Bruno Leal"
                width={256}
                height={256}
                sizes="(min-width: 768px) 256px, 208px"
                className="h-full w-full object-cover"
                unoptimized
              />
            </div>

            <div className={`${inter.className} space-y-5 text-white/75 text-base md:text-lg leading-relaxed`}>
              <p>
                Sou Bruno Leal, engenheiro de software formado, com foco em inteligência artificial. Gosto de transformar ideias em soluções digitais bem construídas, com visual marcante e uso simples.
              </p>
              <p>
                Trabalho com sites, lojas virtuais, automações e sistemas sob medida. No meu dia a dia estudo e aplico tecnologias como Next.js, React, Java, Python e bancos de dados, sempre buscando evoluir na parte técnica e na experiência de quem usa.
              </p>
              <p>
                Em 2026 mergulhei de vez em IA: criei a Iris, uma IA que atende e vende pelo WhatsApp e pelo Mercado Livre, e desenvolvo o Dokstar, meu jogo para Android, usando IA como parceira de desenvolvimento.
              </p>
              <p>
                Meu foco é entregar projetos que unam organização, desempenho e identidade. Acredito que um bom sistema precisa funcionar bem, ser fácil de entender e passar confiança desde o primeiro contato.
              </p>
            </div>
          </Painel>
        )}

        {/* ===== Projetos ===== */}
        {view === "projetos" && (
          <Painel key="projetos" titulo="Projetos" onClose={fechar}>
            <Titulo sub="Do atendimento com IA a jogos para Android.">Projetos</Titulo>

            <div className={`${inter.className} grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8 w-full`}>
              {projetos.map((projeto) => (
                <div
                  key={projeto.nome}
                  className={`rounded-xl p-5 sm:p-6 flex flex-col hover:shadow-[0_0_20px_rgba(29,78,216,0.3)] md:hover:scale-105 transition-all duration-300 ${projeto.destaque
                    ? "border border-blue-400/70 bg-blue-400/5 shadow-[0_0_18px_rgba(59,130,246,0.25)]"
                    : "border border-white/10"
                    }`}
                >
                  {(projeto.destaque || projeto.status) && (
                    <div className="flex flex-wrap gap-2 mb-3">
                      {projeto.destaque && (
                        <span className="rounded-full bg-blue-400 px-3 py-1 text-xs font-semibold uppercase tracking-[0.15em] text-black">
                          Destaque
                        </span>
                      )}
                      {projeto.status && (
                        <span className="rounded-full border border-blue-400/40 px-3 py-1 text-xs text-blue-300">
                          {projeto.status}
                        </span>
                      )}
                    </div>
                  )}

                  <h3 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4">{projeto.nome}</h3>

                  <div className="flex flex-wrap gap-2 mb-4">
                    {projeto.tech.split("•").map((t) => (
                      <span key={t} className="text-xs bg-white/10 px-2 py-1 rounded-md">
                        {t.trim()}
                      </span>
                    ))}
                  </div>

                  <p className="text-sm sm:text-base text-white/70 mb-6 flex-1 leading-relaxed">{projeto.descricao}</p>

                  {(projeto.github || projeto.demo) && (
                    <div className="flex flex-wrap gap-3 mt-auto">
                      {projeto.github && (
                        <a href={projeto.github} className={btnPequeno} target="_blank" rel="noopener noreferrer">
                          GitHub
                        </a>
                      )}
                      {projeto.demo && (
                        <a href={projeto.demo} className={btnPequeno} target="_blank" rel="noopener noreferrer">
                          {projeto.demoLabel ?? "Ver Projeto"}
                        </a>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Painel>
        )}

        {/* ===== Habilidades ===== */}
        {view === "habilidades" && (
          <Painel key="habilidades" titulo="Habilidades" onClose={fechar}>
            <Titulo sub="Conhecimentos que aprendi e coloco em prática, com destaque para inteligência artificial.">
              Habilidades
            </Titulo>

            <div className={`${inter.className} grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6`}>
              {aprendizadosIA.map((topico, index) => (
                <motion.div
                  key={topico.titulo}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.08 * index }}
                  className="border border-white/10 rounded-xl p-5 sm:p-6 flex flex-col hover:border-blue-400/60 hover:shadow-[0_0_20px_rgba(29,78,216,0.3)] md:hover:scale-[1.03] transition-all duration-300"
                >
                  <span className="mb-4 w-fit rounded-full border border-blue-400/40 px-3 py-1 text-xs uppercase tracking-[0.2em] text-blue-300">
                    #{index + 1}
                  </span>
                  <h3 className="text-lg font-semibold mb-3 text-white">{topico.titulo}</h3>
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
          </Painel>
        )}

        {/* ===== Certificados ===== */}
        {view === "certificados" && (
          <Painel key="certificados" titulo="Certificados" onClose={fechar}>
            <Titulo sub={`${certificados.length} cursos concluídos. Toque em um certificado para ver em tamanho grande.`}>
              Certificados
            </Titulo>

            <div className={`${inter.className} grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6`}>
              {certificados.map((c, index) => (
                <motion.button
                  key={c.arquivo}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 * index }}
                  onClick={() => setCertAberto(index)}
                  className="group flex flex-col overflow-hidden rounded-xl border border-white/10 bg-white/[0.03] text-left transition-all duration-300 hover:border-blue-400/70 hover:shadow-[0_0_26px_rgba(59,130,246,0.35)] md:hover:-translate-y-1"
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
                    <span className="absolute left-3 top-3 rounded-full bg-black/80 px-3 py-1 text-xs font-semibold tracking-[0.15em] text-blue-300 backdrop-blur-sm">
                      #{index + 1}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="mb-2 text-base font-semibold leading-snug text-white">{c.nome}</h3>
                    <p className="line-clamp-2 text-sm leading-relaxed text-white/55">{c.descricao}</p>
                    <span className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">
                      Ver certificado →
                    </span>
                  </div>
                </motion.button>
              ))}
            </div>
          </Painel>
        )}

        {/* ===== Contato ===== */}
        {view === "contato" && (
          <Painel key="contato" titulo="Contato" onClose={fechar} largura="max-w-3xl">
            <Titulo sub="Vamos conversar sobre seu projeto.">Meus Contatos</Titulo>

            <div className={`${inter.className} grid gap-3 sm:grid-cols-2 sm:gap-4`}>
              {contatos.map((c) => (
                <a
                  key={c.rotulo}
                  href={c.href}
                  target={c.href.startsWith("mailto:") ? undefined : "_blank"}
                  rel="noopener noreferrer"
                  className="group rounded-xl border border-white/10 p-5 transition-all duration-300 hover:border-blue-400 hover:bg-blue-400/10 hover:shadow-[0_0_24px_rgba(59,130,246,0.35)]"
                >
                  <p className="text-xs uppercase tracking-[0.25em] text-blue-300">{c.rotulo}</p>
                  <p className="mt-2 break-all text-base sm:text-lg text-white/85 group-hover:text-white">{c.valor}</p>
                </a>
              ))}
            </div>

            <p className={`${inter.className} mt-8 text-center text-sm md:text-base text-white/50 italic`}>
              Obrigado por visitar! 👾
            </p>
          </Painel>
        )}
      </AnimatePresence>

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
          >
            <div className={`${inter.className} mx-auto flex h-full w-full max-w-5xl flex-col gap-3 sm:gap-4`} onClick={(e) => e.stopPropagation()}>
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
