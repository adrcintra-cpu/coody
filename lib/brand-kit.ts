/**
 * Kit de identidade da marca: fontes enviadas, paleta com papéis e versões do logotipo.
 * Tudo guardado nos campos que já existem (sem tabela nova):
 *  - fonte  = brand_assets categoria "font": name = família, description = "Papel · Peso · Estilo", aiNotes = licença;
 *  - paleta = brands.colors em linhas "Papel: #hex" (quem só lê os #hex continua funcionando, na mesma ordem);
 *  - logo   = brand_assets categoria "logo": description começa com "Versão: …".
 * Pure (no I/O), tested in Node.
 */

/* ---------------- fontes ---------------- */

export const FONT_ROLES = ['Todos os textos', 'Títulos', 'Textos', 'Números'] as const;
export type FontRole = (typeof FONT_ROLES)[number];
export const FONT_WEIGHTS = [100, 200, 300, 400, 500, 600, 700, 800, 900] as const;

export type FontMeta = { family: string; role: FontRole; weight: number; style: 'normal' | 'italic'; license: string };

const FONT_EXT: Record<string, string> = { ttf: 'font/ttf', otf: 'font/otf', woff: 'font/woff', woff2: 'font/woff2' };

/** Tipo real do arquivo de fonte pelo conteúdo (não confia no nome nem no navegador). */
export function sniffFont(bytes: Uint8Array): string | null {
  if (bytes.length < 12) return null;
  const tag = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
  if (tag === 'wOFF') return 'font/woff';
  if (tag === 'wOF2') return 'font/woff2';
  if (tag === 'OTTO') return 'font/otf';
  if ((bytes[0] === 0 && bytes[1] === 1 && bytes[2] === 0 && bytes[3] === 0) || tag === 'true') return 'font/ttf';
  return null;
}
export function isFontName(name: string) {
  return (name.split('.').pop()?.toLowerCase() || '') in FONT_EXT;
}

const WEIGHT_WORDS: [RegExp, number][] = [
  [/thin|hairline/i, 100],
  [/extra[- ]?light|ultra[- ]?light/i, 200],
  [/light/i, 300],
  [/medium/i, 500],
  [/semi[- ]?bold|demi[- ]?bold/i, 600],
  [/extra[- ]?bold|ultra[- ]?bold/i, 800],
  [/black|heavy/i, 900],
  [/bold/i, 700],
];

/** Sugestão de família, peso e estilo a partir do nome do arquivo (ex.: "Montserrat-SemiBoldItalic.ttf"). */
export function guessFont(fileName: string): { family: string; weight: number; style: 'normal' | 'italic' } {
  const base = fileName.replace(/\.(ttf|otf|woff2?)$/i, '');
  const [famRaw, styleRaw = ''] = base.split(/[-_]/);
  const rest = styleRaw || base.slice(famRaw.length);
  const weight = WEIGHT_WORDS.find(([re]) => re.test(rest))?.[1] ?? 400;
  const family = famRaw.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/\s+/g, ' ').trim().slice(0, 60) || 'Fonte da marca';
  return { family, weight, style: /italic|oblique/i.test(rest) ? 'italic' : 'normal' };
}

export function formatFontDescription(m: Pick<FontMeta, 'role' | 'weight' | 'style'>) {
  return `${m.role} · ${m.weight} · ${m.style === 'italic' ? 'itálico' : 'normal'}`;
}

export function fontMeta(asset: { name: string; description?: string; aiNotes?: string }): FontMeta {
  const [role, weight, style] = (asset.description || '').split(' · ');
  return {
    family: asset.name.trim().slice(0, 60),
    role: (FONT_ROLES as readonly string[]).includes(role) ? (role as FontRole) : 'Todos os textos',
    weight: FONT_WEIGHTS.includes(Number(weight) as (typeof FONT_WEIGHTS)[number]) ? Number(weight) : 400,
    style: /itál|ital/i.test(style || '') ? 'italic' : 'normal',
    license: (asset.aiNotes || '').trim(),
  };
}

/** Nome interno que o Criar usa no canvas: títulos e textos podem ser arquivos diferentes. */
export const BRAND_FONT_FAMILY = 'OxyBrand';

/**
 * Como registrar cada arquivo enviado num nome só ("OxyBrand"), para o canvas escolher pelo peso:
 * títulos (pesos 600–900) e textos (100–500) de famílias diferentes convivem sem mudar o desenho das artes.
 * "Todos os textos" usa o peso real do arquivo (Regular 400, Bold 700… da mesma família).
 */
export function fontFaceWeight(m: FontMeta): string {
  if (m.role === 'Títulos') return '600 900';
  if (m.role === 'Textos') return '100 500';
  return String(m.weight);
}

/* ---------------- paleta ---------------- */

export const COLOR_ROLES = ['Primária', 'Secundária', 'Apoio', 'Fundo', 'Texto', 'Destaque'] as const;
export type ColorRole = (typeof COLOR_ROLES)[number];
export type PaletteColor = { role: ColorRole; hex: string };

export function normalizeHex(v: string): string | null {
  const m = v.trim().match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!m) return null;
  const h = m[1].length === 3 ? m[1].split('').map((c) => c + c).join('') : m[1];
  return '#' + h.toLowerCase();
}

/** Lê a paleta do texto livre do cadastro: "Primária: #4700ff", "#fff, #111" ou "azul #2563eb". */
export function parsePalette(text: string): PaletteColor[] {
  const out: PaletteColor[] = [];
  const seen = new Set<string>();
  for (const line of (text || '').split(/\n|;|,(?=\s*(?:[A-Za-zÀ-ú ]+:)?\s*#)/)) {
    const hexes = line.match(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi) || [];
    const label = line.split(':')[0].trim();
    const role = (COLOR_ROLES as readonly string[]).find((r) => r.toLowerCase() === label.toLowerCase()) as ColorRole | undefined;
    for (const raw of hexes) {
      const hex = normalizeHex(raw);
      if (!hex || seen.has(hex)) continue;
      seen.add(hex);
      out.push({ role: role ?? (out.length === 0 ? 'Primária' : out.length === 1 ? 'Secundária' : 'Apoio'), hex });
    }
  }
  return out.slice(0, 12);
}

/** Grava de volta em linhas, com a primária primeiro (a ordem é a que as artes usam). */
export function formatPalette(colors: PaletteColor[]): string {
  const order = (r: ColorRole) => COLOR_ROLES.indexOf(r);
  return [...colors]
    .filter((c) => normalizeHex(c.hex))
    .sort((a, b) => order(a.role) - order(b.role))
    .map((c) => `${c.role}: ${normalizeHex(c.hex)}`)
    .join('\n');
}

/** Contraste WCAG entre duas cores (1 a 21). */
export function contrast(a: string, b: string): number {
  const lum = (hex: string) => {
    const h = normalizeHex(hex)!.slice(1);
    const [r, g, bl] = [0, 2, 4].map((i) => {
      const c = parseInt(h.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

/* ---------------- logotipos ---------------- */

export const LOGO_VARIANTS = ['Principal', 'Horizontal', 'Vertical', 'Símbolo', 'Positiva', 'Negativa', 'Monocromática'] as const;
export type LogoVariant = (typeof LOGO_VARIANTS)[number];

export function logoVariant(asset: { description?: string }): LogoVariant | null {
  const m = (asset.description || '').match(/^Versão:\s*([^\n·]+)/);
  const v = m?.[1].trim();
  return (LOGO_VARIANTS as readonly string[]).includes(v || '') ? (v as LogoVariant) : null;
}
export function withLogoVariant(description: string, v: LogoVariant | null) {
  const rest = (description || '').replace(/^Versão:\s*[^\n·]+(?:\s*·\s*)?\n?/, '').trim();
  return v ? `Versão: ${v}${rest ? ' · ' + rest : ''}` : rest;
}

/** Fontes conhecidas (Google Fonts e comuns em manuais) para reconhecer no texto livre. */
const KNOWN_FONTS = ['Montserrat', 'Poppins', 'Inter', 'Roboto', 'Open Sans', 'Lato', 'Raleway', 'Nunito', 'Nunito Sans', 'Work Sans', 'DM Sans', 'Manrope', 'Rubik', 'Saira', 'Barlow', 'Oswald', 'Playfair Display', 'Merriweather', 'Source Sans 3', 'Source Sans Pro', 'Ubuntu', 'Quicksand', 'Mulish', 'Outfit', 'Plus Jakarta Sans', 'Sora', 'Space Grotesk', 'Archivo', 'Bebas Neue', 'Josefin Sans', 'Kanit', 'Exo 2', 'Titillium Web', 'Lexend', 'Urbanist', 'Figtree', 'Libre Baskerville', 'Lora', 'PT Sans', 'Noto Sans', 'Fira Sans', 'Heebo', 'Cabin', 'Karla', 'Hind', 'Asap', 'Comfortaa', 'Red Hat Display', 'Epilogue', 'Bricolage Grotesque', 'Cormorant Garamond', 'EB Garamond', 'Libre Franklin', 'IBM Plex Sans', 'Overpass', 'Catamaran', 'Signika', 'Dosis', 'Varela Round', 'Gotham', 'Helvetica', 'Arial', 'Futura', 'Avenir', 'Proxima Nova', 'Gilroy', 'Circular'];

/**
 * Fonte da marca: o campo "Fontes" do cadastro; vazio, a fonte citada nos textos da marca e da
 * biblioteca (ex.: descrições com "usar fonte Montserrat, conforme manual").
 */
export function inferBrandFonts(fields: string[], assetTexts: string[]): string {
  const text = [...fields, ...assetTexts].join('\n');
  const counts = new Map<string, number>();
  for (const f of KNOWN_FONTS) {
    const n = (text.match(new RegExp('\\b' + f.replace(/ /g, '\\s+') + '\\b', 'gi')) || []).length;
    if (n) counts.set(f, n);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([f]) => f).slice(0, 2).join(', ');
}
