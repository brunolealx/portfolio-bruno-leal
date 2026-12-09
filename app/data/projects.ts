export type Projeto = {
    nome: string;
    descricao: string;
    tech: string;
    github?: string;
    demo?: string;
    demoLabel?: string;
    data?: string;
    destaque?: boolean;
    status?: string;
    /** pontos principais, mostrados nos projetos em destaque */
    pontos?: string[];
};

export const projetos: Projeto[] = [
    {
        nome: "Iris - IA de Atendimento e Vendas",
        descricao: "SaaS de inteligência artificial que responde clientes de lojistas no WhatsApp (API oficial da Meta) e as perguntas dos anúncios no Mercado Livre, 24h por dia. Painel com cobrança por assinatura e integrações com Google Drive, nota fiscal e CRM em andamento.",
        tech: "Next.js • React • Tailwind • Supabase • Claude AI • WhatsApp Cloud API • Mercado Pago",
        github: "https://github.com/brunolealx/iris-ia",
        demo: "https://iris-nu-pearl.vercel.app/",
        destaque: true,
        status: "Em desenvolvimento",
        data: "2026-12-05",
        pontos: [
            "Atendimento 24h no WhatsApp pela API oficial da Meta e nas perguntas dos anúncios do Mercado Livre",
            "Base de conhecimento, coleta de leads e passagem para atendente humano",
            "Painel SaaS com cobrança por assinatura via Mercado Pago",
            "LLM Claude integrado com controle de custo por token",
        ],
    },
    {
        nome: "Dokstar - Jogo Android",
        descricao: "Roguelite de ação 2D para Android. A nave Andorinha cai no planeta Veyra-9 e o jogador explora fases geradas por salas, enfrenta chefes e evolui no Laboratório. Toda a arte, sons e músicas são gerados por scripts próprios, com APK publicado a cada versão.",
        tech: "Godot 4 • GDScript • Android • Python • GitHub Actions",
        github: "https://github.com/brunolealx/dokstar-release",
        demo: "https://github.com/brunolealx/dokstar-release/releases",
        demoLabel: "Baixar APK",
        destaque: true,
        status: "Em desenvolvimento",
        data: "2026-12-05",
        pontos: [
            "Roguelite de ação 2D em Godot 4 com fases geradas por salas e chefes",
            "Arte, sons e músicas gerados por scripts próprios em Python",
            "APK compilado e publicado automaticamente a cada versão com GitHub Actions",
        ],
    },
    {
        nome: "Escape from a Fábrica",
        descricao: "Jogo de tiro em primeira pessoa no estilo dos clássicos dos anos 90 que roda direto no navegador. Escape de uma fábrica dominada por robôs em dois setores: espada térmica, rebitadora e escopeta, portas com cartão, barris explosivos e controles para celular e computador. Motor de raycasting com iluminação por lâmpadas, luzes dinâmicas e partículas; arte e sons feitos 100% em código.",
        tech: "TypeScript • Canvas • Raycasting • Web Audio",
        demo: "/escape-from-a-fabrica",
        demoLabel: "Jogar",
        status: "Novo",
        data: "2026-12-09",
    },
    {
        nome: "Simulador de Investimentos e API do Banco",
        descricao: "Acessa a API do banco para calcular CDBs com base na taxa Selic e nos aportes mensais.",
        tech: "Next.js • React • Tailwind CSS",
        github: "https://github.com/brunolealx/simulador-investimento-cdb",
        demo: "https://calculatoracdb.lealcreativex.com"
    },
    {
        nome: "Top Conexões - Loja Virtual",
        descricao: "E-commerce desenvolvido para venda de produtos e acessórios, com navegação rápida e design focado em conversão. Produtos também vendidos no Mercado Livre.",
        tech: "Next.js • JavaScript • E-commerce",
        demo: "https://www.topconexoes.com",
    },
    {
        nome: "Badge Manager",
        descricao: "Sistema desktop em C# para gerenciar crachás com autenticação Google, integração com Google Drive e organização de PDFs acessados por QR Code.",
        tech: "C# • Google Drive API • Google Auth",
        github: "https://github.com/brunolealx/badge-manager",
        data: "2026-06-03"
    },
    {
        nome: "Outframe",
        descricao: "Engine clean-room para Windows focada em upscaling e apresentação de jogos, com captura de janelas, renderização em tela sem bordas e presets de baixa latência.",
        tech: "C++ • CMake • Win32 • Windows API",
        github: "https://github.com/brunolealx/Outframe",
        data: "2026-05-29"
    },
    {
        nome: "PDV Mercado (Java)",
        descricao: "Sistema de ponto de venda (PDV) para mercado desenvolvido em Java. Permite controle de produtos, registro de vendas e geração de relatórios.",
        tech: "Java • Swing • PostgreSQL",
        github: "https://github.com/brunolealx/MERCADO-VS1",
        demo: "https://github.com/brunolealx/MERCADO-VS1/archive/refs/heads/main.zip",
        demoLabel: "Baixar",
    },
    {
        nome: "Memória Extreme",
        descricao: "Jogo da memória viciante que roda direto no site: níveis cada vez mais difíceis, combos que multiplicam pontos, poderes de revelar e congelar o tempo, cartas que embaralham quando você erra e recorde salvo no aparelho.",
        tech: "React • Next.js • Framer Motion • Web Audio",
        demo: "/jogo-da-memoria",
        demoLabel: "Jogar",
        data: "2026-12-05",
    },
    {
        nome: "Calculadora de Linhas (Android)",
        descricao: "Aplicativo Android que calcula a quantidade de linhas e metragens necessárias para empresa de tecelagem.",
        tech: "Java • Android Studio • XML",
        data: "2026-03-16",
    },
    {
        nome: "Site do Fabinho Frejat",
        descricao: "Site oficial do cantor Fabinho Frejat, com informações, músicas e agenda de shows.",
        tech: "HTML • CSS • JavaScript • CMS",
        demo: "https://fabinhofrejat.com",
    },
    {
        nome: "Portfólio Pessoal",
        descricao: "Este portfólio: apresenta meus projetos, certificados e contatos, com animações e interface com temática espacial.",
        tech: "Next.js • React • Tailwind • Framer Motion",
        github: "https://github.com/brunolealx/portfolio-bruno-leal",
        demo: "https://lealcreativex.com",
    },
];

export type TopicoIA = {
    titulo: string;
    descricao: string;
    tags: string[];
};

export const aprendizadosIA: TopicoIA[] = [
    {
        titulo: "Modelos de linguagem (LLMs) na prática",
        descricao: "Integrei o Claude (Anthropic) em produtos reais, escolhendo o modelo certo para cada tarefa, como o Claude Haiku para atendimento rápido e barato, e controlando custo de tokens.",
        tags: ["Claude", "Claude Haiku", "API da Anthropic", "Custo de tokens"],
    },
    {
        titulo: "Engenharia de prompt",
        descricao: "Escrevi instruções de sistema para assistentes com personalidade, tom de voz e regras claras: quando responder, quando repassar para um humano e como nunca inventar informação.",
        tags: ["System prompt", "Tom de voz", "Guardrails"],
    },
    {
        titulo: "Assistentes de atendimento e vendas",
        descricao: "Criei a Iris, uma IA que atende clientes no WhatsApp e no Mercado Livre, com base de conhecimento (FAQ), coleta de leads e passagem para operador humano.",
        tags: ["Chatbots", "Base de conhecimento", "Leads", "Atendimento 24h"],
    },
    {
        titulo: "Integrações com APIs de mensagens",
        descricao: "Conectei IA à API oficial do WhatsApp (Meta Cloud API) e à API do Mercado Livre, lidando com webhooks, contas Business e verificação de empresa.",
        tags: ["WhatsApp Cloud API", "Meta Business", "Mercado Livre API", "Webhooks"],
    },
    {
        titulo: "Agentes de IA e MCP",
        descricao: "Usei agentes de IA conectados a ferramentas pelo Model Context Protocol (MCP) para programar, publicar na Vercel, gerenciar repositórios no GitHub e configurar assistentes direto da conversa.",
        tags: ["Agentes", "MCP", "Claude Code", "Automação"],
    },
    {
        titulo: "Desenvolvimento acelerado com IA",
        descricao: "Usei IA como par de programação para criar sites, apps e o jogo Dokstar: do código à geração procedural de arte e áudio por scripts, com publicação automática de versões.",
        tags: ["Pair programming", "Geração procedural", "CI/CD", "Godot"],
    },
];

export type GrupoStack = { grupo: string; itens: string[] };

// tecnologias usadas nos projetos acima
export const stack: GrupoStack[] = [
    { grupo: "Front-end", itens: ["Next.js", "React", "TypeScript", "JavaScript", "Tailwind CSS", "HTML e CSS", "Framer Motion"] },
    { grupo: "Back-end e dados", itens: ["Supabase", "PostgreSQL", "APIs REST", "Webhooks", "Python", "Java"] },
    { grupo: "Inteligência artificial", itens: ["API da Anthropic (Claude)", "Engenharia de prompt", "Agentes e MCP", "Chatbots de atendimento"] },
    { grupo: "Mobile, desktop e jogos", itens: ["Android (Java)", "Godot 4 e GDScript", "C#", "C++ e Win32", "Canvas e Web Audio"] },
    { grupo: "Ferramentas", itens: ["Git e GitHub", "GitHub Actions", "Vercel", "WhatsApp Cloud API", "Mercado Pago"] },
];
