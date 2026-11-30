/**
 * Apresentações do OxyStudio: base de conhecimento da empresa (quem apresenta) e as apresentações
 * geradas pela IA a partir dela, de uma linha de serviço e do cliente. Pure (no I/O), tested in Node.
 */
/**
 * Base de conhecimento inicial das Apresentações (copiada do OxyProposal em 29/11/2026:
 * "Sobre a Oxycom" e o catálogo de serviços por linha). Depois a equipe edita no OxyStudio.
 */
const SEED_ABOUT = {
  company: 'Oxycom',
  tagline: 'Tecnologia • Marketing • IA',
  website: 'oxycom.tech',
  about:
    'NÃO SOMOS APENAS UMA AGÊNCIA. SOMOS UM HUB DE CRESCIMENTO.\n\nA Oxycom une estratégia, criação, tecnologia, UX, mídia, SEO e Inteligência Artificial em uma operação integrada.\n\nMenos fornecedores desconectados. Mais inteligência trabalhando para o mesmo objetivo: gerar oportunidades, leads e crescimento.',
};

const SEED_LINES: { name: string; description: string; services: string[] }[] = [
 {
  "name": "Estratégia e consultoria",
  "description": "Ajudamos empresas a transformar desafios em oportunidades por meio de inteligência de mercado, planejamento estratégico, diagnóstico empresarial e inovação, conectando decisões à execução e ao crescimento.",
  "services": [
   "Consultoria estratégica de marketing",
   "Consultoria de transformação digital",
   "Consultoria em inteligência artificial",
   "Diagnóstico empresarial",
   "Diagnóstico de presença digital",
   "Pesquisa de mercado",
   "Análise de concorrentes",
   "Benchmarking",
   "Planejamento de marketing digital",
   "Planejamento comercial",
   "Planejamento estratégico empresarial",
   "Posicionamento de marca",
   "Definição de público-alvo",
   "Desenvolvimento de personas",
   "Consultoria de processos",
   "Consultoria de inovação",
   "Consultoria de Growth Marketing",
   "Diagnóstico de maturidade digital",
   "Mapeamento de oportunidades",
   "Desenvolvimento de planos de ação"
  ]
 },
 {
  "name": "Branding e identidade visual",
  "description": "Construímos marcas relevantes, reconhecíveis e competitivas, desenvolvendo posicionamento, personalidade, identidade visual e sistemas de comunicação que fortalecem sua percepção de valor.",
  "services": [
   "Criação de logotipo",
   "Redesign de logotipo",
   "Desenvolvimento de identidade visual",
   "Rebranding",
   "Naming",
   "Storytelling",
   "Posicionamento de marca",
   "Definição de voz e tom da marca",
   "Manual de identidade visual",
   "Brandbook",
   "Direção criativa",
   "Arquitetura de marca",
   "Estratégia de marca",
   "Papelaria corporativa",
   "Identidade visual para eventos",
   "Identidade visual para campanhas",
   "Design de embalagens",
   "Mockups publicitários",
   "Desenvolvimento de mascotes",
   "Identidade sonora",
   "Identidade visual para produtos digitais"
  ]
 },
 {
  "name": "Design gráfico e comunicação",
  "description": "Transformamos estratégias e informações em experiências visuais impactantes, desenvolvendo materiais institucionais, publicitários e comerciais com consistência e direção de arte.",
  "services": [
   "Design gráfico institucional",
   "Design publicitário",
   "Criação de banners",
   "Criação de folders",
   "Criação de flyers",
   "Criação de cartões de visita",
   "Criação de catálogos",
   "Design editorial",
   "Diagramação de materiais",
   "Criação de anúncios",
   "Criação de materiais promocionais",
   "Comunicação interna",
   "Comunicação visual",
   "Design de sinalização",
   "Design para eventos",
   "Design de stands",
   "Criação de infográficos",
   "Tratamento de imagens",
   "Manipulação de imagens",
   "Composição fotográfica",
   "Geração de imagens com IA",
   "Criação de mockups",
   "Direção de arte",
   "Criação de materiais para impressão",
   "Design de materiais para ponto de venda"
  ]
 },
 {
  "name": "Social Media e conteúdo",
  "description": "Desenvolvemos estratégias de conteúdo orientadas ao posicionamento, relacionamento, autoridade e crescimento das marcas, integrando planejamento editorial, criatividade e inteligência artificial.",
  "services": [
   "Gestão de redes sociais",
   "Planejamento editorial",
   "Planejamento de conteúdo",
   "Criação de posts",
   "Criação de carrosséis",
   "Criação de Stories",
   "Criação de Reels",
   "Criação de legendas",
   "Copywriting",
   "Calendário editorial",
   "Agendamento de publicações",
   "Gestão de comunidades",
   "Monitoramento de redes sociais",
   "Social Listening",
   "Campanhas sazonais",
   "Conteúdo institucional",
   "Conteúdo comercial",
   "Conteúdo educativo",
   "Conteúdo para LinkedIn",
   "Carrosséis em PDF para LinkedIn",
   "Gestão de perfil empresarial",
   "Estratégia de conteúdo B2B",
   "Relatórios de desempenho",
   "Produção de conteúdo com IA"
  ]
 },
 {
  "name": "Audiovisual, Motion Design e 3D",
  "description": "Criamos experiências audiovisuais que apresentam marcas, produtos e soluções de maneira envolvente, combinando produção profissional, animações, CGI e inteligência artificial.",
  "services": [
   "Captação de vídeo",
   "Captação fotográfica",
   "Filmagem institucional",
   "Filmagem publicitária",
   "Filmagem de eventos",
   "Filmagem de produtos",
   "Captação aérea com drone",
   "Edição de vídeo",
   "Pós-produção audiovisual",
   "Color Grading",
   "Tratamento de áudio",
   "Criação de vídeos institucionais",
   "Criação de vídeos publicitários",
   "Criação de vídeos comerciais",
   "Criação de vídeos para redes sociais",
   "Motion Graphics 2D",
   "Motion Graphics 3D",
   "Animação de logotipo",
   "Animação de produtos",
   "Animação de interfaces",
   "Animação de personagens",
   "Animação tipográfica",
   "Modelagem 3D",
   "Renderização 3D",
   "CGI publicitário",
   "Animação técnica industrial",
   "Vista explodida de equipamentos",
   "Simulação de produtos",
   "Criação de mascotes 3D",
   "Vídeos gerados com IA",
   "Edição automatizada com IA",
   "Narração artificial",
   "Legendagem automatizada",
   "Sound Design",
   "Desenvolvimento de storyboards",
   "Roteirização audiovisual"
  ]
 },
 {
  "name": "UX/UI e Product Design",
  "description": "Projetamos experiências digitais centradas nas pessoas e orientadas aos objetivos do negócio, desenvolvendo produtos intuitivos, consistentes e preparados para evolução.",
  "services": [
   "Consultoria UX/UI",
   "Auditoria UX/UI",
   "UX Research",
   "Pesquisa com usuários",
   "Arquitetura da informação",
   "Mapeamento de jornada",
   "Desenvolvimento de wireframes",
   "Prototipagem",
   "Prototipagem de alta fidelidade",
   "Design de interfaces",
   "Design de aplicativos",
   "Design de sistemas",
   "Design de dashboards",
   "Design de plataformas SaaS",
   "Design System",
   "Criação de componentes",
   "Testes de usabilidade",
   "Consultoria em acessibilidade digital",
   "Redesign de interfaces",
   "Design responsivo",
   "Product Design",
   "Design de onboarding",
   "Microinterações",
   "Otimização de experiência digital"
  ]
 },
 {
  "name": "Desenvolvimento web",
  "description": "Desenvolvemos experiências digitais de alta performance, integrando design, engenharia de software, SEO, segurança e mensuração para transformar a presença digital em um ativo comercial.",
  "services": [
   "Desenvolvimento de site institucional",
   "Desenvolvimento de landing page",
   "Desenvolvimento de hotsite",
   "Desenvolvimento de portal corporativo",
   "Desenvolvimento de blog",
   "Desenvolvimento de website responsivo",
   "Desenvolvimento de website multilíngue",
   "Desenvolvimento WordPress",
   "Desenvolvimento Elementor",
   "Desenvolvimento React",
   "Desenvolvimento Next.js",
   "Desenvolvimento de websites personalizados",
   "Desenvolvimento de website com animações",
   "Desenvolvimento de páginas com Scroll Animation",
   "Desenvolvimento de experiências WebGL",
   "Desenvolvimento de website 3D",
   "Integração com APIs",
   "Integração com CRM",
   "Integração com formulários",
   "Otimização de performance web",
   "Manutenção de websites",
   "Redesign de websites",
   "Migração de websites",
   "Desenvolvimento de CMS",
   "Desenvolvimento de painéis administrativos"
  ]
 },
 {
  "name": "Desenvolvimento de sistemas e aplicativos",
  "description": "Construímos sistemas, aplicativos e plataformas personalizadas para digitalizar operações, integrar processos, centralizar informações e ampliar a eficiência empresarial.",
  "services": [
   "Arquitetura de software",
   "Desenvolvimento de sistemas personalizados",
   "Desenvolvimento de aplicativos mobile",
   "Desenvolvimento de PWA",
   "Desenvolvimento de plataformas SaaS",
   "Desenvolvimento de Super Apps",
   "Desenvolvimento de área do cliente",
   "Desenvolvimento de CRM",
   "Desenvolvimento de ERP personalizado",
   "Desenvolvimento de sistemas administrativos",
   "Desenvolvimento de dashboards",
   "Desenvolvimento de APIs",
   "Desenvolvimento de banco de dados",
   "Desenvolvimento de sistemas com IA",
   "Desenvolvimento de sistemas de monitoramento",
   "Desenvolvimento de sistemas de orçamento",
   "Desenvolvimento de plataformas de atendimento",
   "Desenvolvimento de plataformas comerciais",
   "Integração entre sistemas",
   "Integração com Supabase",
   "Integração com serviços cloud",
   "Desenvolvimento de MVP",
   "Prototipagem funcional",
   "Modernização de sistemas",
   "Manutenção evolutiva de software",
   "Auditoria técnica de software",
   "Testes e Quality Assurance"
  ]
 },
 {
  "name": "E-commerce",
  "description": "Desenvolvemos operações de comércio eletrônico preparadas para vender e evoluir, conectando tecnologia, experiência de compra, automação comercial e performance.",
  "services": [
   "Desenvolvimento de loja virtual",
   "Desenvolvimento WooCommerce",
   "Desenvolvimento Nuvemshop",
   "Desenvolvimento Shopify",
   "Desenvolvimento Headless Commerce",
   "Personalização de temas",
   "Redesign de e-commerce",
   "Configuração de meios de pagamento",
   "Integração logística",
   "Integração com ERP",
   "Integração com marketplaces",
   "Integração com CRM",
   "Configuração de catálogo",
   "Cadastro de produtos",
   "Otimização de páginas de produtos",
   "Otimização de checkout",
   "Recuperação de carrinho abandonado",
   "Automação de atendimento",
   "Configuração de Google Merchant Center",
   "Configuração de catálogo Meta",
   "SEO para e-commerce",
   "Analytics para e-commerce",
   "Estratégia de conversão",
   "Consultoria de comércio eletrônico"
  ]
 },
 {
  "name": "SEO e crescimento orgânico",
  "description": "Ampliamos o potencial de descoberta das empresas nos mecanismos de busca tradicionais e nas plataformas de pesquisa com inteligência artificial, construindo autoridade e presença digital sustentável.",
  "services": [
   "Auditoria SEO",
   "SEO técnico",
   "SEO On-page",
   "SEO Off-page",
   "SEO local",
   "SEO para e-commerce",
   "SEO internacional",
   "SEO multilíngue",
   "Pesquisa de palavras-chave",
   "Análise de concorrentes orgânicos",
   "Estratégia de conteúdo SEO",
   "Link Building",
   "Configuração de Google Search Console",
   "Otimização de Google Business Profile",
   "Otimização de Core Web Vitals",
   "Otimização de metadados",
   "Dados estruturados",
   "Schema Markup",
   "Otimização de indexação",
   "Monitoramento de posicionamento",
   "AEO — Answer Engine Optimization",
   "GEO — Generative Engine Optimization",
   "Otimização para buscas com IA",
   "Estratégia de autoridade digital",
   "Relatórios de crescimento orgânico"
  ]
 },
 {
  "name": "Growth Marketing",
  "description": "Estruturamos estratégias de crescimento baseadas em dados, experimentação e melhoria contínua, identificando oportunidades de aquisição, ativação, retenção e expansão comercial.",
  "services": [
   "Auditoria de Growth",
   "Consultoria de Growth Marketing",
   "Estratégia de crescimento",
   "Estratégia de aquisição de clientes",
   "Mapeamento de funil",
   "Otimização de funil comercial",
   "Otimização de conversão",
   "CRO",
   "Testes A/B",
   "Experimentação de canais",
   "Estratégia de retenção",
   "Estratégia de ativação",
   "Estratégia de indicação",
   "Análise de CAC",
   "Análise de LTV",
   "Análise de churn",
   "Estruturação de métricas",
   "Estratégia de Product-led Growth",
   "Estratégia de expansão comercial",
   "Growth Intelligence",
   "Desenvolvimento de playbooks de crescimento"
  ]
 },
 {
  "name": "Mídia paga e performance",
  "description": "Planejamos, executamos e otimizamos campanhas de mídia paga com foco em objetivos comerciais, utilizando dados, criatividade e mensuração para melhorar a eficiência dos investimentos.",
  "services": [
   "Gestão de Google Ads",
   "Gestão de Meta Ads",
   "Gestão de LinkedIn Ads",
   "Gestão de TikTok Ads",
   "Gestão de YouTube Ads",
   "Gestão de Microsoft Ads",
   "Planejamento de mídia",
   "Criação de campanhas",
   "Criação de criativos publicitários",
   "Campanhas de remarketing",
   "Campanhas de geração de leads",
   "Campanhas de reconhecimento",
   "Campanhas de conversão",
   "Campanhas B2B",
   "Campanhas para e-commerce",
   "Campanhas Performance Max",
   "Segmentação de públicos",
   "Configuração de conversões",
   "Otimização de campanhas",
   "Testes de criativos",
   "Auditoria de contas de anúncios",
   "Relatórios de performance",
   "Consultoria de tráfego pago"
  ]
 },
 {
  "name": "Inteligência artificial e automação",
  "description": "Aplicamos inteligência artificial aos desafios reais das empresas, desenvolvendo agentes inteligentes, assistentes e automações personalizadas para ampliar a capacidade operacional e reduzir tarefas repetitivas.",
  "services": [
   "Consultoria em inteligência artificial",
   "Diagnóstico de oportunidades de automação",
   "Desenvolvimento de agentes de IA",
   "Desenvolvimento de agentes autônomos",
   "Desenvolvimento de sistemas multiagentes",
   "Agentes de atendimento",
   "Agentes de vendas",
   "Agentes SDR",
   "Agentes de suporte",
   "Agentes de voz",
   "Agentes multilíngues",
   "Agentes de análise de dados",
   "Agentes de criação de conteúdo",
   "Chatbots inteligentes",
   "Assistentes virtuais",
   "Copilotos empresariais",
   "Automação de processos",
   "Automação de atendimento",
   "Automação comercial",
   "Automação de marketing",
   "Automação financeira",
   "Automação de documentos",
   "Automação de relatórios",
   "Automação com n8n",
   "Automação com Make",
   "Engenharia de prompts",
   "Desenvolvimento de bases de conhecimento",
   "Implementação de RAG",
   "Integração com modelos de linguagem",
   "Integração com OpenAI",
   "Integração com Claude",
   "Integração com Gemini",
   "Integração com WhatsApp",
   "Integração com ElevenLabs",
   "OCR inteligente",
   "Transcrição automatizada",
   "Processamento inteligente de documentos",
   "Desenvolvimento de playbooks para IA",
   "Monitoramento de agentes",
   "Governança de inteligência artificial",
   "Implantação de soluções OxyHub",
   "Personalização do agente Beelie"
  ]
 },
 {
  "name": "Prospecção e inteligência comercial",
  "description": "Transformamos a prospecção comercial em uma operação estruturada, inteligente e mensurável, utilizando dados, automação e agentes de IA para identificar e qualificar oportunidades.",
  "services": [
   "Captação de leads",
   "Enriquecimento de leads",
   "Prospecção ativa B2B",
   "Prospecção por WhatsApp",
   "Prospecção por e-mail",
   "Prospecção por LinkedIn",
   "Inteligência comercial",
   "Qualificação de leads",
   "Implantação de SDR com IA",
   "Implantação do OxySDR",
   "Implantação do Beelie",
   "Estruturação de cadências comerciais",
   "Desenvolvimento de scripts de prospecção",
   "Desenvolvimento de playbooks comerciais",
   "Segmentação de mercado",
   "Definição de ICP",
   "Mapeamento de empresas",
   "Mapeamento de decisores",
   "Lead Scoring",
   "Automação de follow-up",
   "Integração com CRM",
   "Integração com RD Station",
   "Integração com plataformas comerciais",
   "Estruturação de funil comercial",
   "Distribuição de oportunidades",
   "Relatórios comerciais",
   "Análise de campanhas de prospecção"
  ]
 },
 {
  "name": "Dados, Analytics e Tracking",
  "description": "Transformamos dados em inteligência para tomada de decisão, estruturando ambientes confiáveis de mensuração, integração de informações e acompanhamento de indicadores.",
  "services": [
   "Configuração de Google Analytics 4",
   "Configuração de Google Tag Manager",
   "Configuração de Meta Pixel",
   "Configuração de Meta Conversions API",
   "Configuração de Google Ads Tracking",
   "Configuração de LinkedIn Insight Tag",
   "Configuração de conversões",
   "Configuração de eventos personalizados",
   "Implementação de Data Layer",
   "Implementação de Consent Mode",
   "Implementação de CMP",
   "Configuração de Complianz",
   "Configuração de Server-side Tracking",
   "Auditoria de Analytics",
   "Auditoria de Tag Manager",
   "Diagnóstico de rastreamento",
   "Desenvolvimento de dashboards",
   "Desenvolvimento de indicadores",
   "Desenvolvimento de relatórios automatizados",
   "Integração de fontes de dados",
   "Business Intelligence",
   "Configuração de Looker Studio",
   "Análise de comportamento digital",
   "Análise de jornada do cliente",
   "Análise de atribuição",
   "Monitoramento de performance",
   "Adequação técnica de coleta de dados à LGPD"
  ]
 },
 {
  "name": "Infraestrutura e suporte tecnológico",
  "description": "Estruturamos ambientes tecnológicos preparados para sustentar operações digitais com segurança, estabilidade e escalabilidade, oferecendo suporte à evolução dos sistemas.",
  "services": [
   "Configuração de hospedagem",
   "Configuração de servidores",
   "Configuração de VPS",
   "Configuração de domínios",
   "Configuração de DNS",
   "Configuração de SSL",
   "Configuração de e-mail corporativo",
   "Configuração de SPF",
   "Configuração de DKIM",
   "Configuração de DMARC",
   "Configuração de bancos de dados",
   "Configuração de Supabase",
   "Configuração de Vercel",
   "Configuração de GitHub",
   "Configuração de pipelines CI/CD",
   "Deploy automatizado",
   "Configuração de ambientes cloud",
   "Configuração de containers",
   "Configuração de Docker",
   "Configuração de backups",
   "Monitoramento de infraestrutura",
   "Monitoramento de disponibilidade",
   "Segurança de aplicações",
   "Auditoria de infraestrutura",
   "Otimização de ambientes",
   "Migração de servidores",
   "Migração de sistemas",
   "Suporte técnico",
   "Manutenção preventiva",
   "Manutenção corretiva",
   "Manutenção evolutiva"
  ]
 },
 {
  "name": "Treinamentos e capacitação",
  "description": "Capacitamos empresas e profissionais para utilizar tecnologia, inteligência artificial e metodologias digitais com autonomia, produtividade e segurança.",
  "services": [
   "Treinamento em inteligência artificial",
   "Treinamento em ChatGPT",
   "Treinamento em Claude",
   "Treinamento em engenharia de prompts",
   "Treinamento em automação",
   "Treinamento em agentes de IA",
   "Treinamento em marketing digital",
   "Treinamento em redes sociais",
   "Treinamento em SEO",
   "Treinamento em Google Analytics",
   "Treinamento em Google Tag Manager",
   "Treinamento em Growth Marketing",
   "Treinamento em CRM",
   "Treinamento em prospecção comercial",
   "Treinamento em ferramentas digitais",
   "Treinamento em WordPress",
   "Treinamento em gestão de conteúdo",
   "Treinamento em OxyHub",
   "Treinamento em OxySDR",
   "Treinamento em OxyStudio",
   "Workshops empresariais",
   "Workshops de inovação",
   "Palestras sobre tecnologia",
   "Programas personalizados de capacitação",
   "Mentoria em transformação digital"
  ]
 },
 {
  "name": "Apresentações comerciais e institucionais",
  "description": "Desenvolvemos apresentações estratégicas e personalizadas para empresas que desejam fortalecer seu posicionamento, apresentar soluções e conquistar oportunidades comerciais, combinando storytelling, direção de arte, design editorial e inteligência artificial.",
  "services": [
   "Criação de apresentações institucionais",
   "Criação de apresentações comerciais",
   "Criação de apresentações corporativas",
   "Criação de apresentações de produtos",
   "Criação de apresentações de serviços",
   "Criação de propostas comerciais",
   "Criação de Pitch Decks",
   "Criação de apresentações para investidores",
   "Criação de apresentações para eventos",
   "Criação de apresentações para treinamentos",
   "Criação de apresentações interativas",
   "Criação de apresentações animadas",
   "Criação de apresentações com IA",
   "Criação de apresentações em PowerPoint",
   "Criação de apresentações em PDF",
   "Criação de apresentações digitais",
   "Criação de páginas personalizadas",
   "Redesign de apresentações",
   "Desenvolvimento de templates corporativos",
   "Storytelling empresarial",
   "Design editorial",
   "Diagramação de apresentações",
   "Criação de infográficos",
   "Criação de fluxogramas",
   "Visualização de dados",
   "Desenvolvimento de gráficos",
   "Criação de mockups personalizados",
   "Geração de imagens publicitárias com IA",
   "Motion Design aplicado a apresentações",
   "Criação de mídia kits",
   "Criação de catálogos digitais",
   "Criação de portfólios corporativos",
   "Criação de relatórios executivos",
   "Criação de cases de sucesso",
   "Criação de apresentações de resultados",
   "Desenvolvimento de apresentações comerciais personalizadas por segmento"
  ]
 }
];
export const CATALOG_VERSION = 2;


export type KbLine = { name: string; description: string; services: string[] };
export type Knowledge = {
  company: string;
  tagline: string;
  website: string;
  contact: string;
  about: string;
  differentials: string;
  methodology: string;
  cases: string;
  numbers: string;
  /** Marca cuja identidade visual (logo, cores, fontes) veste as apresentações. */
  presenterBrandId: string;
  lines: KbLine[];
};

export const SLIDE_KINDS = ['capa', 'secao', 'texto', 'topicos', 'numeros', 'etapas', 'comparacao', 'citacao', 'imagem', 'cta', 'linha_tempo', 'grafico'] as const;
export type SlideKind = (typeof SLIDE_KINDS)[number];
/** Ícones que a IA pode escolher para cada tópico (nomes do conjunto Lucide desenhados no editor). */
export const SLIDE_ICONS = ['target', 'trending-up', 'rocket', 'zap', 'bot', 'brain', 'cpu', 'workflow', 'settings', 'repeat', 'clock', 'calendar', 'users', 'user-check', 'handshake', 'message-circle', 'mail', 'phone', 'megaphone', 'search', 'globe', 'smartphone', 'monitor', 'shopping-cart', 'credit-card', 'dollar-sign', 'shield-check', 'lock', 'database', 'cloud', 'layers', 'layout', 'pen-tool', 'palette', 'camera', 'video', 'sparkles', 'lightbulb', 'compass', 'map', 'flag', 'award', 'check-circle', 'file-text', 'link', 'gauge', 'heart'] as const;
export type SlideIcon = (typeof SLIDE_ICONS)[number];
export type DeckSlide = { kind: SlideKind; title: string; subtitle: string; bullets: string[]; icons: string[]; notes: string; image: string; imagePrompt: string };
export const DECK_LOOKS = ['classico', 'editorial', 'vidro', 'impacto'] as const;
export type DeckLook = (typeof DECK_LOOKS)[number];
export type Deck = {
  id: string;
  look: DeckLook;
  /** Referências de estilo (ids de imagens da biblioteca da marca que apresenta) para as imagens da IA. */
  references: string[];
  title: string;
  line: string;
  clientBrandId: string;
  clientName: string;
  clientSegment: string;
  objective: string;
  audience: string;
  notes: string;
  slides: DeckSlide[];
  createdAt: string;
  updatedAt: string;
  createdBy: string;
};

const clip = (v: unknown, n: number) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
const list = (v: unknown, n: number, each: number) => (Array.isArray(v) ? v.map((x) => clip(x, each)).filter(Boolean).slice(0, n) : []);

export function defaultKnowledge(): Knowledge {
  return {
    company: SEED_ABOUT.company,
    tagline: SEED_ABOUT.tagline,
    website: SEED_ABOUT.website,
    contact: '',
    about: SEED_ABOUT.about,
    differentials: '',
    methodology: '',
    cases: '',
    numbers: '',
    presenterBrandId: '',
    lines: SEED_LINES.map((l) => ({ name: l.name, description: l.description, services: l.services })),
  };
}

export function parseKnowledge(raw: unknown): Knowledge {
  const d = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const base = defaultKnowledge();
  const lines = Array.isArray(d.lines)
    ? (d.lines as Record<string, unknown>[])
        .map((l) => ({ name: clip(l?.name, 80), description: clip(l?.description, 1200), services: list(l?.services, 80, 120) }))
        .filter((l) => l.name)
        .slice(0, 40)
    : base.lines;
  return {
    company: clip(d.company ?? base.company, 120),
    tagline: clip(d.tagline ?? base.tagline, 160),
    website: clip(d.website ?? base.website, 160),
    contact: clip(d.contact, 400),
    about: clip(d.about ?? base.about, 4000),
    differentials: clip(d.differentials, 4000),
    methodology: clip(d.methodology, 4000),
    cases: clip(d.cases, 8000),
    numbers: clip(d.numbers, 3000),
    presenterBrandId: clip(d.presenterBrandId, 80),
    lines,
  };
}

export function parseSlide(raw: unknown): DeckSlide {
  const s = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const kind = (SLIDE_KINDS as readonly string[]).includes(String(s.kind)) ? (s.kind as SlideKind) : 'topicos';
  const image = clip(s.image, 200);
  const icons = Array.isArray(s.icons) ? (s.icons as unknown[]).slice(0, 8).map((x) => ((SLIDE_ICONS as readonly string[]).includes(String(x)) ? String(x) : 'sparkles')) : [];
  return {
    kind,
    title: clip(s.title, 160),
    subtitle: clip(s.subtitle, 400),
    bullets: list(s.bullets, 8, 300),
    icons,
    notes: clip(s.notes, 2000),
    image: /^\/api\/assets\/[0-9a-f-]{36}$/.test(image) ? image : '',
    imagePrompt: clip(s.imagePrompt, 600),
  };
}

export function parseDeck(raw: unknown, base: Pick<Deck, 'id' | 'createdAt' | 'createdBy'>): Deck {
  const d = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  return {
    id: base.id,
    look: (DECK_LOOKS as readonly string[]).includes(String(d.look)) ? (d.look as DeckLook) : 'classico',
    references: list(d.references, 6, 40),
    title: clip(d.title, 160) || 'Apresentação',
    line: clip(d.line, 80),
    clientBrandId: clip(d.clientBrandId, 80),
    clientName: clip(d.clientName, 120),
    clientSegment: clip(d.clientSegment, 120),
    objective: clip(d.objective, 600),
    audience: clip(d.audience, 300),
    notes: clip(d.notes, 2000),
    slides: (Array.isArray(d.slides) ? d.slides : []).slice(0, 30).map(parseSlide),
    createdAt: base.createdAt,
    updatedAt: new Date().toISOString(),
    createdBy: base.createdBy,
  };
}

/** O que a IA recebe da base de conhecimento (só a linha escolhida vai com detalhes). */
/** Linha especial: a apresentação cobre o hub inteiro (todas as linhas da base). */
export const ALL_LINES = 'Todas as linhas (hub completo)';

export function knowledgeForAI(kb: Knowledge, line: string) {
  if (line === ALL_LINES) {
    return {
      empresa: kb.company, slogan: kb.tagline, site: kb.website, contato: kb.contact, sobre: kb.about,
      diferenciais: kb.differentials, metodologia: kb.methodology, cases: kb.cases, numerosVerificados: kb.numbers,
      escopo: 'Apresentação integrada de todas as linhas: mostre o hub como um todo, agrupe as linhas por afinidade e destaque como elas se conectam para o cliente.',
      todasAsLinhas: kb.lines.map((l) => ({ nome: l.name, descricao: l.description, servicos: l.services.slice(0, 12) })),
    };
  }
  const chosen = kb.lines.find((l) => l.name === line);
  return {
    empresa: kb.company,
    slogan: kb.tagline,
    site: kb.website,
    contato: kb.contact,
    sobre: kb.about,
    diferenciais: kb.differentials,
    metodologia: kb.methodology,
    cases: kb.cases,
    numerosVerificados: kb.numbers,
    linhaEscolhida: chosen ? { nome: chosen.name, descricao: chosen.description, servicos: chosen.services } : null,
    outrasLinhas: kb.lines.filter((l) => l.name !== line).map((l) => l.name),
  };
}

/** Adds catalog lines/services missing from a saved KB without touching user edits. */
export function mergeCatalog(kb: Knowledge): Knowledge {
  const norm = (x: string) => x.trim().toLowerCase();
  const lines = kb.lines.map((l) => ({ ...l, services: [...l.services] }));
  for (const seed of SEED_LINES) {
    const cur = lines.find((l) => norm(l.name) === norm(seed.name));
    if (!cur) { lines.push({ name: seed.name, description: seed.description, services: [...seed.services] }); continue; }
    if (!cur.description.trim()) cur.description = seed.description;
    const have = new Set(cur.services.map(norm));
    for (const sv of seed.services) if (!have.has(norm(sv))) cur.services.push(sv);
    cur.services = cur.services.slice(0, 80);
  }
  return { ...kb, lines: lines.slice(0, 40) };
}
