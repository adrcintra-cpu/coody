'use client';
import { setActiveClient, useActiveClient } from './client-picker';
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { BookOpen, Check, Download, LoaderCircle, Sparkles } from 'lucide-react';
import type { Action, Asset, Brand, State } from '@/lib/types';
import { contrast, fontMeta, logoVariant, parsePalette, type FontMeta } from '@/lib/brand-kit';
import { BRANDBOOK_FIELDS, colorCodes, type Brandbook as Book } from '@/lib/brandbook';
import { BrandKit } from './brand-kit';
import { imageLuma } from './art-layouts';
import { can } from '@/lib/permissions';

/**
 * Brandbook: manual da marca montado com a Identidade visual (logotipos, paleta e fontes reais
 * da marca) e os textos do manual. A prévia na tela é o mesmo HTML que vira PDF (Imprimir →
 * Salvar como PDF), em páginas 16:9. Os logotipos aparecem sempre com os arquivos originais.
 */
export const PW = 1536;
export const PH = 864;

export function Brandbook({ state, act, reload }: { state: State; act: Action; reload: () => Promise<void> }) {
  const brands = state.brands;
  const [brandId, setBrandId] = useState(() => {
    try {
      const saved = localStorage.getItem('oc.brandbook.brand') || '';
      return brands.some((b) => b.id === saved) ? saved : brands[0]?.id || '';
    } catch {
      return brands[0]?.id || '';
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem('oc.brandbook.brand', brandId);
    } catch {
      /* ignora */
    }
  }, [brandId]);
  useActiveClient((id) => brands.some((b) => b.id === id) && setBrandId(id));
  const brand = brands.find((b) => b.id === brandId);
  const canEdit = can(state.user?.role, 'edit');
  const [book, setBook] = useState<Book | null>(null);
  const [saved, setSaved] = useState('');
  const [busy, setBusy] = useState<'' | 'load' | 'save' | 'ai' | 'pdf'>('');
  const [error, setError] = useState('');
  const [tab, setTab] = useState<'textos' | 'identidade'>('textos');

  useEffect(() => {
    if (!brandId) return;
    let alive = true;
    setBusy('load');
    setBook(null);
    fetch('/api/brandbook?brandId=' + encodeURIComponent(brandId))
      .then((r) => r.json() as Promise<{ book?: Book; error?: string }>)
      .then((j) => {
        if (!alive) return;
        if (!j.book) throw new Error(j.error || 'Não consegui abrir o brandbook.');
        setBook(j.book);
        setSaved(JSON.stringify(j.book));
      })
      .catch((e) => alive && setError(e instanceof Error ? e.message : String(e)))
      .finally(() => alive && setBusy(''));
    return () => {
      alive = false;
    };
  }, [brandId]);

  const dirty = !!book && JSON.stringify(book) !== saved;
  const save = async () => {
    if (!book) return;
    setBusy('save');
    setError('');
    try {
      const r = await fetch('/api/brandbook', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ brandId, book }) });
      const j = (await r.json()) as { book?: Book; error?: string };
      if (!r.ok || !j.book) throw new Error(j.error || 'Não consegui salvar.');
      setBook(j.book);
      setSaved(JSON.stringify(j.book));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy('');
    }
  };

  const assets = useMemo(() => state.assets.filter((a) => a.brandId === brandId), [state.assets, brandId]);
  const fonts = useMemo(() => assets.filter((a) => a.category === 'font'), [assets]);
  const suggest = async () => {
    if (!book) return;
    setBusy('ai');
    setError('');
    try {
      const r = await fetch('/api/openai/studio', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ action: 'brandbook', brandId, fonts: fonts.map((f) => { const m = fontMeta(f); return `${m.family} (${m.role}, ${m.weight})`; }) }),
      });
      const j = (await r.json()) as { texts?: Record<string, string>; error?: string };
      if (!r.ok || !j.texts) throw new Error(j.error || 'A IA não conseguiu escrever os textos.');
      // Só preenche o que está vazio; o que a equipe já escreveu fica
      setBook((b) => (b ? { ...b, ...Object.fromEntries(Object.entries(j.texts!).filter(([k, v]) => v && !String(b[k as keyof Book] ?? '').trim())) } : b));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy('');
    }
  };

  const exportPdf = async () => {
    setBusy('pdf');
    try {
      await document.fonts.ready;
      document.body.classList.add('bb-printing');
      const done = () => {
        document.body.classList.remove('bb-printing');
        window.removeEventListener('afterprint', done);
        setBusy('');
      };
      window.addEventListener('afterprint', done);
      window.print();
      setTimeout(done, 1500);
    } catch {
      setBusy('');
    }
  };

  if (!brands.length) return <div className="panel">Cadastre uma marca em Marcas para montar o brandbook.</div>;
  return (
    <div className="brandbook-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">{brand?.name || 'OxyStudio'}</p>
          <h1>Brandbook</h1>
          <p>Monte o manual da marca com o logotipo, as cores e as fontes oficiais e exporte em PDF.</p>
        </div>
        <div className="kit-actions">
          <select aria-label="Marca" value={brandId} onChange={(e) => (setBrandId(e.target.value), setActiveClient(e.target.value))}>
            {brands.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
          {canEdit && (
            <button className="outline-btn" disabled={!dirty || busy === 'save'} onClick={() => void save()}>
              {busy === 'save' ? <LoaderCircle size={16} className="animate-spin" /> : <Check size={16} />} {dirty ? 'Salvar textos' : 'Salvo'}
            </button>
          )}
          <button className="create-btn" disabled={!book || !!busy} onClick={() => void exportPdf()}>
            {busy === 'pdf' ? <LoaderCircle size={16} className="animate-spin" /> : <Download size={16} />} Exportar PDF
          </button>
        </div>
      </div>
      {error && (
        <div className="notice error" role="alert">
          <span>{error}</span>
        </div>
      )}

      <div className="bb-layout">
        <aside className="panel bb-editor">
          <div className="bb-tabs" role="tablist">
            <button role="tab" aria-selected={tab === 'textos'} className={tab === 'textos' ? 'on' : ''} onClick={() => setTab('textos')}>
              Textos do manual
            </button>
            <button role="tab" aria-selected={tab === 'identidade'} className={tab === 'identidade' ? 'on' : ''} onClick={() => setTab('identidade')}>
              Logo, cores e fontes
            </button>
          </div>
          {tab === 'identidade' && brand ? (
            <>
              <p className="muted bb-note">Envie os arquivos do logotipo e das fontes e cadastre as cores. É o mesmo cadastro da aba Identidade visual da marca.</p>
              <BrandKit brand={brand} assets={state.assets} act={act} reload={reload} canEdit={canEdit} />
            </>
          ) : book ? (
            <div className="bb-fields">
              {canEdit && (
                <button className="outline-btn w-full justify-center" disabled={!!busy} onClick={() => void suggest()}>
                  {busy === 'ai' ? <LoaderCircle size={16} className="animate-spin" /> : <Sparkles size={16} />} {busy === 'ai' ? 'Escrevendo…' : 'Escrever os textos vazios com IA'}
                </button>
              )}
              {BRANDBOOK_FIELDS.map((f) => (
                <label key={f.key}>
                  <span>{f.label}</span>
                  <textarea rows={f.rows} value={String(book[f.key] ?? '')} disabled={!canEdit} placeholder={f.hint} onChange={(e) => setBook({ ...book, [f.key]: e.target.value })} />
                </label>
              ))}
              <div className="bb-inline">
                <label>
                  <span>Área de proteção (% da altura do logo)</span>
                  <input type="number" min={10} max={200} value={book.clearSpace} disabled={!canEdit} onChange={(e) => setBook({ ...book, clearSpace: Number(e.target.value) })} />
                </label>
                <label>
                  <span>Tamanho mínimo (px de largura)</span>
                  <input type="number" min={8} max={400} value={book.minSize} disabled={!canEdit} onChange={(e) => setBook({ ...book, minSize: Number(e.target.value) })} />
                </label>
                <label>
                  <span>Versão</span>
                  <input value={book.version} maxLength={12} disabled={!canEdit} onChange={(e) => setBook({ ...book, version: e.target.value })} />
                </label>
              </div>
            </div>
          ) : (
            <p className="muted">{busy === 'load' ? 'Abrindo…' : 'Escolha uma marca.'}</p>
          )}
        </aside>

        <section className="bb-preview" aria-label="Prévia do brandbook">
          {brand && book ? <Pages brand={brand} book={book} assets={assets} /> : <div className="panel bb-empty"><BookOpen size={20} /> Abrindo o brandbook…</div>}
        </section>
      </div>
    </div>
  );
}

/* ---------------- páginas ---------------- */

export type Fonts = { title: string; text: string; list: (FontMeta & { id: string; face: string })[]; source: 'arquivos' | 'google' | 'nenhuma'; web: string[] };

/** Nomes de família citados no texto livre do cadastro (sem pesos, papéis e observações). */
export function fontCandidates(text: string): string[] {
  const out: string[] = [];
  for (let part of text.split(/[,;\n/|+]|\s+e\s+|\s+-\s+/)) {
    part = part.replace(/^[^:]*:/, (m) => (/[a-z]/i.test(m) && part.indexOf(':') < 30 ? '' : m));
    part = part.replace(/\(.*?\)/g, ' ').replace(/["'“”]/g, ' ');
    part = part.replace(/\b(fonte|fontes|principal|secund[aá]ria|t[ií]tulos?|textos?|corpo|n[uú]meros|para|em|de|da|do|usar|use|família|familia|tipografia)\b/gi, ' ');
    part = part.replace(/\b(thin|extra ?light|light|regular|book|medium|semi ?bold|bold|extra ?bold|black|heavy|italic|it[aá]lico|\d{3})\b/gi, ' ');
    const name = part.replace(/\s+/g, ' ').trim();
    if (name && /^[\p{L}\p{N} ]{2,40}$/u.test(name) && name.split(' ').length <= 4 && !out.some((x) => x.toLowerCase() === name.toLowerCase())) out.push(name);
  }
  return out.slice(0, 4);
}

export function useBrandFonts(brand: Brand, fonts: Asset[]): Fonts {
  const [ready, setReady] = useState(0);
  // Chave estável: quem chama costuma passar um array novo a cada render (filter). Sem isso o efeito
  // abaixo recarrega as fontes, atualiza o estado e renderiza de novo, em laço, travando a tela.
  const fontsKey = fonts.map((a) => `${a.id}:${a.url}:${a.name}:${a.description}`).join('|');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const list = useMemo(() => fonts.map((a) => ({ ...fontMeta(a), id: a.id, face: 'bb-' + a.id, url: a.url })), [fontsKey]);
  useEffect(() => {
    let alive = true;
    void Promise.allSettled(
      list.map((f) =>
        new FontFace(f.face, `url(${f.url})`, { weight: String(f.weight), style: f.style }).load().then((ff) => {
          document.fonts.add(ff);
        }),
      ),
    ).then(() => alive && setReady((x) => x + 1));
    return () => {
      alive = false;
    };
  }, [list]);
  // Sem arquivo: as fontes citadas no cadastro da marca (Google Fonts). O texto do cadastro é livre
  // ("Títulos: Montserrat Bold; textos em Open Sans"), então extrai os nomes e confere quais carregam.
  const candidates = useMemo(() => fontCandidates(brand.fonts || ''), [brand.fonts]);
  const [web, setWeb] = useState<string[]>([]);
  useEffect(() => {
    if (list.length || !candidates.length) {
      setWeb([]);
      return;
    }
    let alive = true;
    for (const name of candidates) {
      const id = 'bb-gf-' + name.replace(/\W+/g, '-');
      if (document.getElementById(id)) continue;
      const link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(name)}:ital,wght@0,300;0,400;0,600;0,700;0,800;1,400&display=swap`;
      document.head.appendChild(link);
    }
    // Espera as folhas e tenta carregar cada família; fica só com as que existem de verdade
    const t = setTimeout(() => {
      void Promise.all(candidates.map((n) => document.fonts.load(`700 40px "${n}"`).then((r) => (r.length ? n : '')).catch(() => ''))).then((ok) => alive && setWeb(ok.filter(Boolean)));
    }, 600);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [list.length, candidates]);
  void ready;
  const by = (role: string) => list.find((f) => f.role === role) || list.find((f) => f.role === 'Todos os textos') || list[0];
  const fam = (f?: { face: string }, i = 0) => (f ? `"${f.face}", sans-serif` : web.length ? `"${web[Math.min(i, web.length - 1)]}", sans-serif` : 'sans-serif');
  const source = list.length ? 'arquivos' : web.length ? 'google' : 'nenhuma';
  return { title: fam(by('Títulos'), 0), text: fam(by('Textos'), 1), list, source, web };
}

function Pages({ brand, book, assets }: { brand: Brand; book: Book; assets: Asset[] }) {
  const palette = parsePalette(brand.colors);
  const primary = palette[0]?.hex || '#4700ff';
  const onPrimary = contrast('#ffffff', primary) >= 3 ? '#ffffff' : '#0f1540';
  const logos = assets.filter((a) => a.category === 'logo' && /^image\//.test(a.mime));
  const byVariant = (v: string) => logos.find((l) => logoVariant(l) === v);
  const main = byVariant('Principal') || byVariant('Horizontal') || byVariant('Positiva') || logos.find((l) => logoVariant(l) !== 'Negativa') || logos[0];
  const negative = byVariant('Negativa');
  // Luminância real de cada arquivo de logo: em fundo escuro entra o mais claro, em fundo claro o mais escuro
  const [lumas, setLumas] = useState<Record<string, number>>({});
  useEffect(() => {
    let alive = true;
    for (const l of logos) {
      if (lumas[l.id] !== undefined) continue;
      const img = new Image();
      img.onload = () => alive && setLumas((m) => ({ ...m, [l.id]: imageLuma(img) }));
      img.src = l.url;
    }
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [logos.map((l) => l.id).join()]);
  const logoFor = (bg: string) => {
    const dark = contrast('#ffffff', bg) >= 3;
    const named = dark ? negative : main;
    if (named && (lumas[named.id] === undefined || (dark ? lumas[named.id] > 140 : lumas[named.id] < 170))) return named;
    const known = logos.filter((l) => lumas[l.id] !== undefined);
    if (!known.length) return named;
    const best = [...known].sort((a, b) => (dark ? lumas[b.id] - lumas[a.id] : lumas[a.id] - lumas[b.id]))[0];
    // Só usa se de fato contrasta; senão é melhor mostrar o nome do que um logo invisível
    return dark ? (lumas[best.id] > 140 ? best : undefined) : lumas[best.id] < 170 ? best : undefined;
  };
  const rich = (t: string) =>
    t.split(/(\*\*[^*]+\*\*)/g).map((part, i) => (part.startsWith('**') && part.endsWith('**') ? <strong key={i}>{part.slice(2, -2)}</strong> : part.replace(/\*/g, '')));
  const fonts = useBrandFonts(
    brand,
    assets.filter((a) => a.category === 'font'),
  );
  const rules = book.logoRules.split('\n').map((x) => x.trim()).filter(Boolean);
  const date = new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });

  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(Math.min(1, el.clientWidth / PW)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const T: CSSProperties = { fontFamily: fonts.title };
  const noFont = fonts.source === 'nenhuma';
  const B: CSSProperties = { fontFamily: fonts.text };
  const off = main ? 1 : 0; // a página de usos incorretos só existe com logo
  const Page = ({ no, children, bg = '#ffffff', ink = '#14171f', label }: { no: number; children: ReactNode; bg?: string; ink?: string; label?: string }) => {
    const num = no;
    return (
      <div className="bb-frame" style={{ width: PW * scale, height: PH * scale }}>
        <div className="bb-page" style={{ background: bg, color: ink, transform: `scale(${scale})`, ...B }}>
          {bg === '#ffffff' ? <div className="bb-accent" style={{ background: primary }} /> : null}
          {label ? <div className="bb-label" style={{ color: ink === '#ffffff' ? 'rgba(255,255,255,.7)' : primary }}>{label}</div> : null}
          {children}
          <div className="bb-foot" style={{ color: ink === '#ffffff' ? 'rgba(255,255,255,.7)' : '#737985' }}>
            <span className="bb-foot-brand">
              {no > 1 && logoFor(bg) ? <img src={logoFor(bg)!.url} alt="" style={{ height: 30, width: 'auto' }} /> : null}
              Manual da marca
            </span>
            <span>{num}</span>
          </div>
        </div>
      </div>
    );
  };
  const Logo = ({ a, h, style }: { a?: Asset; h: number; style?: CSSProperties }) =>
    // eslint-disable-next-line @next/next/no-img-element
    a ? <img src={a.url} alt={a.name} style={{ height: h, width: 'auto', maxWidth: '100%', objectFit: 'contain', ...style }} /> : <span className="bb-missing">Envie o logotipo em “Logo, cores e fontes”</span>;

  return (
    <div ref={box} className="bb-pages">
      {noFont ? (
        <div className="notice bb-font-warn" role="status">
          Não encontrei as fontes da marca{brand.fonts ? ` (“${brand.fonts.slice(0, 80)}”)` : ''}. Envie os arquivos das fontes em “Logo, cores e fontes” para o manual sair com a tipografia oficial.
        </div>
      ) : null}
      {/* 1. Capa */}
      <Page no={1} bg={primary} ink={onPrimary}>
        <div className="bb-cover">
          <h1 style={T}>Manual da marca</h1>
          <p style={{ ...T, opacity: 0.85 }}>{brand.name}</p>
        </div>
        <div className="bb-cover-foot">
          {logoFor(primary) ? <Logo a={logoFor(primary)} h={96} /> : <strong style={{ ...T, fontSize: 40 }}>{brand.name}</strong>}
          <span>
            V {book.version} · {date}
          </span>
        </div>
      </Page>

      {/* 2. A marca */}
      <Page no={2} label="A marca">
        <div className="bb-two">
          <h2 style={T}>{brand.name}</h2>
          <p className="bb-lead bb-pre" style={{ fontSize: book.intro.length > 700 ? 20 : book.intro.length > 400 ? 24 : 30 }}>{book.intro ? rich(book.intro) : 'Escreva quem é a marca em “Textos do manual”.'}</p>
        </div>
      </Page>

      {/* 3. Logotipo */}
      <Page no={3} label="Logotipo">
        <div className="bb-two">
          <div>
            <h2 style={T}>O básico</h2>
            {book.logoAbout ? <p className="bb-body">{rich(book.logoAbout)}</p> : null}
            <ul className="bb-rules">
              {rules.map((r) => (
                <li key={r}>{rich(r)}</li>
              ))}
            </ul>
          </div>
          <div className="bb-stage">
            <Logo a={main} h={180} />
          </div>
        </div>
      </Page>

      {/* 4. Área de proteção e tamanho mínimo */}
      <Page no={4} label="Logotipo">
        <div className="bb-two">
          <div>
            <h2 style={T}>Área de proteção e tamanho mínimo</h2>
            <p className="bb-body">
              Ao redor do logotipo fica uma área livre de no mínimo {book.clearSpace}% da altura do logo, sem textos, imagens ou outros elementos. Para manter a leitura, não use o logotipo com menos de {book.minSize} px de largura.
            </p>
          </div>
          <div className="bb-clear">
            {main ? (
              <div className="bb-clear-box" style={{ padding: `${(140 * book.clearSpace) / 100}px` }}>
                <div className="bb-clear-logo">
                  <Logo a={main} h={140} />
                </div>
                <span className="bb-clear-tag">{book.clearSpace}%</span>
              </div>
            ) : (
              <Logo h={140} />
            )}
            {main ? (
              <div className="bb-min">
                <img src={main.url} alt="" style={{ width: book.minSize, height: 'auto' }} />
                <span>{book.minSize} px</span>
              </div>
            ) : null}
          </div>
        </div>
      </Page>

      {/* 5. Versões */}
      <Page no={5} label="Logotipo">
        <h2 style={T}>Versões</h2>
        <div className="bb-variants">
          {logos.length ? (
            logos.slice(0, 6).map((l) => {
              const v = logoVariant(l);
              const dark = v === 'Negativa';
              return (
                <figure key={l.id}>
                  <div className="bb-variant" style={{ background: dark ? primary : '#f3f4f7' }}>
                    <Logo a={l} h={90} />
                  </div>
                  <figcaption>{v || 'Versão sem nome'}</figcaption>
                </figure>
              );
            })
          ) : (
            <Logo h={90} />
          )}
        </div>
        {!negative && logos.length ? <p className="bb-hint">Falta a versão negativa (para fundos escuros e fotos). Envie em “Logo, cores e fontes”.</p> : null}
      </Page>

      {/* 6. Usos incorretos */}
      {main ? (
        <Page no={6} label="Logotipo">
          <h2 style={T}>Usos incorretos</h2>
          <div className="bb-misuse">
            {[
              ['Não distorça', { transform: 'scaleX(1.55)' }],
              ['Não gire', { transform: 'rotate(-18deg)' }],
              ['Não aplique sombra', { filter: 'drop-shadow(8px 10px 4px rgba(0,0,0,.45))' }],
              ['Não troque as cores', { filter: 'hue-rotate(130deg) saturate(1.6)' }],
              ['Não use em baixo contraste', { opacity: 0.25 }],
              ['Não aplique efeitos', { filter: 'blur(2.5px)' }],
            ].map(([t, st]) => (
              <figure key={t as string}>
                <div className="bb-variant" style={{ background: '#f3f4f7' }}>
                  <Logo a={main} h={70} style={st as CSSProperties} />
                  <span className="bb-x" aria-hidden>
                    ×
                  </span>
                </div>
                <figcaption>{t as string}</figcaption>
              </figure>
            ))}
          </div>
        </Page>
      ) : null}

      {/* 7. Cores */}
      <Page no={6 + off} label="Cores">
        <div className="bb-colors-head">
          <h2 style={T}>Paleta de cores</h2>
          {book.colorAbout ? <p className="bb-body">{rich(book.colorAbout)}</p> : null}
        </div>
        {palette.length ? (
          <div className="bb-colors">
            {palette.slice(0, 8).map((c) => {
              const k = colorCodes(c.hex);
              const ink = contrast('#ffffff', c.hex) >= 3 ? '#ffffff' : '#14171f';
              return (
                <div key={c.hex} className="bb-color" style={{ background: c.hex, color: ink }}>
                  <strong style={T}>{c.role}</strong>
                  <span>HEX {k.hex}</span>
                  <span>RGB {k.rgb}</span>
                  <span>CMYK {k.cmyk}*</span>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="bb-hint">Cadastre as cores em “Logo, cores e fontes”.</p>
        )}
        {palette.length ? <p className="bb-small">* CMYK aproximado, convertido do RGB. Para impressão, confirme com a gráfica.</p> : null}
      </Page>

      {/* 8. Tipografia */}
      <Page no={7 + off} label="Tipografia">
        <div className="bb-two">
          <div>
            <h2 style={T}>Tipografia</h2>
            {book.typeAbout ? <p className="bb-body">{rich(book.typeAbout)}</p> : null}
            <ul className="bb-fontlist">
              {fonts.list.length ? (
                fonts.list.map((f) => (
                  <li key={f.id}>
                    <strong>{f.family}</strong> · {f.role} · {f.weight}
                    {f.style === 'italic' ? ' itálico' : ''}
                  </li>
                ))
              ) : (
                <li>{brand.fonts || 'Envie os arquivos das fontes em “Logo, cores e fontes”.'}</li>
              )}
            </ul>
          </div>
          <div className="bb-specimen">
            <div style={{ fontFamily: fonts.title, fontWeight: 700 }} className="bb-aa">
              Aa
            </div>
            <div style={{ fontFamily: fonts.title, fontWeight: 700 }} className="bb-abc">
              ABCDEFGHIJKLMNOPQRSTUVWXYZ
            </div>
            <div style={{ fontFamily: fonts.text, fontWeight: 400 }} className="bb-abc">
              abcdefghijklmnopqrstuvwxyz 0123456789
            </div>
          </div>
        </div>
      </Page>

      {/* 9. Tom de voz */}
      <Page no={8 + off} label="Comunicação">
        <div className="bb-two">
          <h2 style={T}>Tom de voz</h2>
          <p className="bb-lead bb-pre" style={{ fontSize: book.voiceAbout.length > 700 ? 20 : book.voiceAbout.length > 400 ? 24 : 30 }}>{book.voiceAbout ? rich(book.voiceAbout) : 'Escreva como a marca fala em “Textos do manual”.'}</p>
        </div>
      </Page>

      {/* 10. Contracapa */}
      <Page no={9 + off} bg={primary} ink={onPrimary}>
        <div className="bb-back">
          {logoFor(primary) ? <Logo a={logoFor(primary)} h={130} /> : <p style={{ ...T, fontSize: 64, margin: 0 }}>{brand.name}</p>}
          {book.closing ? <p>{book.closing}</p> : null}
        </div>
      </Page>
    </div>
  );
}

/** Escolhe, entre os arquivos de logo da marca, o que contrasta com o fundo (pela luminância real). */
export function useLogoPicker(logos: Asset[]) {
  const [lumas, setLumas] = useState<Record<string, number>>({});
  const key = logos.map((l) => l.id).join();
  useEffect(() => {
    let alive = true;
    for (const l of logos) {
      if (lumas[l.id] !== undefined) continue;
      const img = new Image();
      img.onload = () => alive && setLumas((m) => ({ ...m, [l.id]: imageLuma(img) }));
      img.src = l.url;
    }
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return (bg: string) => {
    const dark = contrast('#ffffff', bg) >= 3;
    const named = logos.find((l) => logoVariant(l) === (dark ? 'Negativa' : 'Principal'));
    if (named && (lumas[named.id] === undefined || (dark ? lumas[named.id] > 140 : lumas[named.id] < 170))) return named;
    const known = logos.filter((l) => lumas[l.id] !== undefined);
    if (!known.length) return named || (dark ? undefined : logos[0]);
    const best = [...known].sort((a, b) => (dark ? lumas[b.id] - lumas[a.id] : lumas[a.id] - lumas[b.id]))[0];
    return dark ? (lumas[best.id] > 140 ? best : undefined) : lumas[best.id] < 170 ? best : undefined;
  };
}
