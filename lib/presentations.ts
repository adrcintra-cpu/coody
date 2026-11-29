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

const SEED_LINES: { name: string; services: string[] }[] = [
  { name: 'Estratégia e consultoria', services: ['Análise de concorrentes', 'Consultoria de inovação', 'Consultoria de processos', 'Consultoria de transformação digital', 'Consultoria em inteligência artificial', 'Consultoria estratégica de marketing', 'Definição de público-alvo e personas', 'Diagnóstico de presença digital', 'Diagnóstico empresarial', 'Pesquisa de mercado', 'Planejamento comercial', 'Planejamento de marketing digital', 'Posicionamento de marca'] },
  { name: 'Branding e identidade visual', services: ['Branding e identidade visual', 'Criação de logotipo', 'Definição de voz e tom da marca', 'Desenvolvimento de identidade visual', 'Design de embalagens', 'Direção criativa', 'Identidade visual para campanhas', 'Identidade visual para eventos', 'Manual de identidade visual', 'Mockups publicitários', 'Naming', 'Papelaria corporativa', 'Rebranding', 'Redesign de logotipo', 'Storytelling'] },
  { name: 'Design gráfico e comunicação', services: ['Banners publicitários', 'Cartões de visita', 'Catálogos de produtos', 'Comunicação interna e endomarketing', 'Comunicação visual para eventos', 'Criação de apresentações', 'Diagramação editorial', 'E-books e materiais ricos', 'Flyers', 'Folders', 'Infográficos', 'Materiais impressos', 'Materiais para PDV'] },
  { name: 'Social Media e conteúdo', services: ['Agendamento de publicações', 'Campanhas sazonais', 'Carrosséis em PDF para LinkedIn', 'Copywriting', 'Criação de conteúdo para LinkedIn', 'Criação de conteúdos (post, carrossel, reels, story)', 'Criação e configuração de perfis', 'Gestão de redes sociais', 'Monitoramento de redes sociais', 'Planejamento editorial', 'Produção de artigos', 'Relatório mensal de desempenho'] },
  { name: 'Audiovisual, Motion Design e 3D', services: ['Animação de logotipo', 'Animação de produtos', 'Captação de vídeo', 'CGI publicitário', 'Edição de vídeo', 'Legendagem de vídeos', 'Modelagem 3D', 'Motion Design 2D', 'Motion Design 3D', 'Narração e locução com IA', 'Produção audiovisual com IA', 'Vídeo comercial', 'Vídeo de apresentação de produto', 'Vídeo institucional'] },
  { name: 'UX/UI e Product Design', services: ['Arquitetura da informação', 'Auditoria UX/UI', 'Consultoria em acessibilidade digital', 'Design de aplicativos', 'Design de dashboards', 'Design de interfaces', 'Design de plataformas SaaS', 'Design System', 'Design Thinking', 'Jornada do usuário', 'Protótipos navegáveis', 'Redesign de produtos digitais', 'Testes de usabilidade', 'UX Research', 'Wireframes'] },
  { name: 'Desenvolvimento web', services: ['Desenvolvimento de site institucional', 'Desenvolvimento de landing page', 'Desenvolvimento de hotsite', 'Desenvolvimento de portal corporativo', 'Desenvolvimento de blog', 'Desenvolvimento de sites multilíngues', 'Animações e experiências web', 'Desenvolvimento WordPress e Elementor', 'Desenvolvimento front-end, back-end e full stack', 'Integração com CRM e formulários', 'Manutenção e migração de sites', 'Otimização de performance web'] },
  { name: 'Desenvolvimento de sistemas e aplicativos', services: ['Arquitetura de software', 'Desenvolvimento de aplicativos mobile e PWA', 'Desenvolvimento de área do cliente', 'Desenvolvimento de CRM', 'Desenvolvimento de dashboards inteligentes', 'Desenvolvimento de MVP', 'Desenvolvimento de plataformas SaaS', 'Desenvolvimento de portais administrativos', 'Desenvolvimento de sistemas personalizados', 'Integração de APIs e entre sistemas', 'Modelagem de banco de dados', 'Sustentação tecnológica', 'Testes e garantia de qualidade (QA)'] },
  { name: 'E-commerce', services: ['Desenvolvimento de loja virtual', 'Desenvolvimento WooCommerce, Nuvemshop e Headless', 'Automação de carrinho abandonado', 'Configuração de logística e meios de pagamento', 'Configuração do Google Merchant Center', 'Gestão e manutenção de loja virtual', 'Integração com ERP e marketplaces', 'Otimização de conversão', 'SEO para e-commerce'] },
  { name: 'SEO e crescimento orgânico', services: ['Auditoria SEO', 'SEO técnico, on-page e off-page', 'SEO local e Google Business Profile', 'AEO — Answer Engine Optimization', 'GEO — Generative Engine Optimization', 'Pesquisa de palavras-chave', 'Estratégia de conteúdo para SEO', 'Otimização de Core Web Vitals', 'Monitoramento de posicionamento', 'Relatórios de desempenho orgânico'] },
  { name: 'Growth Marketing', services: ['Auditoria de Growth', 'Consultoria de Growth Marketing', 'Estratégia de crescimento', 'Estratégia de aquisição de clientes', 'Estratégia de geração de leads', 'Estratégia de retenção', 'Estruturação de funil de vendas', 'Growth Advisor', 'Inteligência competitiva', 'Marketing de ciclo de vida', 'Otimização de taxa de conversão (CRO)', 'Testes A/B', 'Revenue Operations (RevOps)'] },
  { name: 'Mídia paga e performance', services: ['Gestão de Google Ads', 'Gestão de Meta Ads', 'Gestão de LinkedIn Ads', 'Gestão de TikTok Ads', 'Campanhas de conversão, leads, vendas e remarketing', 'Campanhas de reconhecimento de marca', 'Criação de criativos para anúncios', 'Planejamento e gestão de orçamento de mídia', 'Otimização de campanhas', 'Relatórios de performance'] },
  { name: 'Inteligência artificial e automação', services: ['Agentes de IA para atendimento, vendas e suporte', 'Agentes SDR', 'Agentes de voz e multilíngues', 'Chatbots inteligentes', 'Desenvolvimento de assistentes virtuais', 'Desenvolvimento de soluções RAG', 'Automação comercial, de marketing e de WhatsApp', 'Automação de documentos, relatórios e processos internos', 'Diagnóstico de oportunidades de automação', 'Estruturação de bases de conhecimento', 'Integração de agentes com CRM', 'Monitoramento e otimização de IA'] },
  { name: 'Prospecção e inteligência comercial', services: ['Captação e enriquecimento de leads', 'Prospecção ativa B2B', 'Prospecção por e-mail, LinkedIn e WhatsApp', 'Qualificação de leads com IA', 'Criação de cadências e playbooks comerciais', 'Estruturação de operação SDR', 'Configuração de CRM comercial', 'Gestão de pipeline', 'Automação de follow-up', 'Relatórios de prospecção'] },
  { name: 'Dados, Analytics e Tracking', services: ['Configuração de Google Analytics 4 e Tag Manager', 'Configuração de Meta Pixel e API de conversões', 'Configuração de conversões e eventos', 'Consent Mode e LGPD', 'Auditoria de rastreamento', 'Business Intelligence', 'Desenvolvimento de dashboards analíticos', 'Integração de fontes de dados', 'Relatórios executivos'] },
  { name: 'Infraestrutura e suporte tecnológico', services: ['Configuração de hospedagem, DNS e SSL', 'Deploy automatizado', 'Configuração de backups', 'Supabase e Vercel', 'Manutenção preventiva e corretiva', 'Monitoramento de aplicações', 'Migração de infraestrutura', 'Suporte técnico', 'Banco de horas'] },
  { name: 'Treinamentos e capacitação', services: ['Treinamento em inteligência artificial', 'Treinamento em automação', 'Treinamento em marketing digital', 'Treinamento em SEO', 'Treinamento em CRM', 'Capacitação de equipes comerciais', 'Workshops estratégicos', 'Manuais operacionais e documentação técnica'] },
];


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

export const SLIDE_KINDS = ['capa', 'secao', 'texto', 'topicos', 'numeros', 'etapas', 'comparacao', 'citacao', 'imagem', 'cta'] as const;
export type SlideKind = (typeof SLIDE_KINDS)[number];
/** Ícones que a IA pode escolher para cada tópico (nomes do conjunto Lucide desenhados no editor). */
export const SLIDE_ICONS = ['target', 'trending-up', 'rocket', 'zap', 'bot', 'brain', 'cpu', 'workflow', 'settings', 'repeat', 'clock', 'calendar', 'users', 'user-check', 'handshake', 'message-circle', 'mail', 'phone', 'megaphone', 'search', 'globe', 'smartphone', 'monitor', 'shopping-cart', 'credit-card', 'dollar-sign', 'shield-check', 'lock', 'database', 'cloud', 'layers', 'layout', 'pen-tool', 'palette', 'camera', 'video', 'sparkles', 'lightbulb', 'compass', 'map', 'flag', 'award', 'check-circle', 'file-text', 'link', 'gauge', 'heart'] as const;
export type SlideIcon = (typeof SLIDE_ICONS)[number];
export type DeckSlide = { kind: SlideKind; title: string; subtitle: string; bullets: string[]; icons: string[]; notes: string; image: string; imagePrompt: string };
export type Deck = {
  id: string;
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
    lines: SEED_LINES.map((l) => ({ name: l.name, description: '', services: l.services })),
  };
}

export function parseKnowledge(raw: unknown): Knowledge {
  const d = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const base = defaultKnowledge();
  const lines = Array.isArray(d.lines)
    ? (d.lines as Record<string, unknown>[])
        .map((l) => ({ name: clip(l?.name, 80), description: clip(l?.description, 1200), services: list(l?.services, 60, 120) }))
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
export function knowledgeForAI(kb: Knowledge, line: string) {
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
