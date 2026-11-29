/**
 * Brandbook (manual da marca) do OxyStudio: os textos e as regras que entram no PDF.
 * Logos, cores e fontes vêm da Identidade visual da marca (lib/brand-kit); aqui ficam só os textos.
 * Pure (no I/O), tested in Node.
 */
export type Brandbook = {
  version: string;
  intro: string;
  logoAbout: string;
  logoRules: string;
  clearSpace: number;
  minSize: number;
  colorAbout: string;
  typeAbout: string;
  voiceAbout: string;
  closing: string;
};

export const BRANDBOOK_FIELDS: { key: keyof Brandbook; label: string; rows: number; hint: string }[] = [
  { key: 'intro', label: 'A marca', rows: 4, hint: 'Quem é a marca, o que faz e o que ela representa.' },
  { key: 'logoAbout', label: 'O logotipo', rows: 3, hint: 'O que o logo representa e como ele deve aparecer.' },
  { key: 'logoRules', label: 'Regras do logotipo (uma por linha)', rows: 5, hint: 'Ex.: Use só nas cores oficiais.' },
  { key: 'colorAbout', label: 'Cores', rows: 3, hint: 'Como a paleta é usada: cor principal, apoio, fundos.' },
  { key: 'typeAbout', label: 'Tipografia', rows: 3, hint: 'Onde cada fonte entra: títulos, textos, números.' },
  { key: 'voiceAbout', label: 'Tom de voz', rows: 4, hint: 'Como a marca fala e o que ela evita.' },
  { key: 'closing', label: 'Contracapa', rows: 2, hint: 'Contato ou frase de fechamento.' },
];

const clip = (v: unknown, n: number) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
const num = (v: unknown, min: number, max: number, d: number) => {
  const x = Number(v);
  return Number.isFinite(x) ? Math.min(max, Math.max(min, Math.round(x))) : d;
};

/** Valores iniciais a partir do cadastro da marca (nada inventado: só o que já existe). */
export function defaultBrandbook(b: { name: string; description?: string; voice?: string; rules?: string; forbidden?: string; website?: string; instagram?: string }): Brandbook {
  return {
    version: '1.0',
    intro: (b.description || '').trim(),
    logoAbout: '',
    logoRules: [
      'Use só os arquivos oficiais do logotipo.',
      'Não altere cores, proporções nem o desenho.',
      'Não gire, não distorça e não aplique sombras ou efeitos.',
      'Respeite a área de proteção e o tamanho mínimo.',
      'Em fundos escuros ou fotos, use a versão negativa.',
    ].join('\n'),
    clearSpace: 50,
    minSize: 24,
    colorAbout: '',
    typeAbout: '',
    voiceAbout: [(b.voice || '').trim(), b.forbidden?.trim() ? `Evitamos: ${b.forbidden.trim()}` : ''].filter(Boolean).join('\n\n'),
    closing: [b.website, b.instagram].filter((x) => x && x.trim()).join(' · '),
  };
}

export function parseBrandbook(raw: unknown, fallback: Brandbook): Brandbook {
  const d = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const pick = (k: keyof Brandbook, n: number) => (typeof d[k] === 'string' ? clip(d[k], n) : (fallback[k] as string));
  return {
    version: pick('version', 12) || '1.0',
    intro: pick('intro', 1500),
    logoAbout: pick('logoAbout', 1000),
    logoRules: pick('logoRules', 1500),
    clearSpace: num(d.clearSpace, 10, 200, fallback.clearSpace),
    minSize: num(d.minSize, 8, 400, fallback.minSize),
    colorAbout: pick('colorAbout', 1000),
    typeAbout: pick('typeAbout', 1000),
    voiceAbout: pick('voiceAbout', 2000),
    closing: pick('closing', 300),
  };
}

/** HEX → RGB e CMYK (conversão simples, sem perfil de cor: marcada como aproximada no PDF). */
export function colorCodes(hex: string) {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16),
    g = parseInt(h.slice(2, 4), 16),
    b = parseInt(h.slice(4, 6), 16);
  const k = 1 - Math.max(r, g, b) / 255;
  const c = k >= 1 ? 0 : (1 - r / 255 - k) / (1 - k);
  const m = k >= 1 ? 0 : (1 - g / 255 - k) / (1 - k);
  const y = k >= 1 ? 0 : (1 - b / 255 - k) / (1 - k);
  const p = (x: number) => Math.round(x * 100);
  return { hex: '#' + h.toUpperCase(), rgb: `${r} ${g} ${b}`, cmyk: `${p(c)} ${p(m)} ${p(y)} ${p(k)}` };
}
