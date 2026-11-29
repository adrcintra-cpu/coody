'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Plus, Trash2, Type, Upload, AlertTriangle } from 'lucide-react';
import type { Action, Asset, Brand } from '@/lib/types';
import {
  COLOR_ROLES,
  contrast,
  FONT_ROLES,
  FONT_WEIGHTS,
  fontMeta,
  formatFontDescription,
  formatPalette,
  guessFont,
  LOGO_VARIANTS,
  logoVariant,
  normalizeHex,
  parsePalette,
  withLogoVariant,
  type ColorRole,
  type FontRole,
  type LogoVariant,
  type PaletteColor,
} from '@/lib/brand-kit';

/**
 * Identidade visual da marca: logotipos (arquivos originais, com a versão de cada um),
 * paleta com papéis e fontes enviadas (TTF/OTF/WOFF/WOFF2) — as mesmas que o Criar usa
 * na prévia e na exportação. Nada aqui altera os arquivos: só organiza e descreve.
 */
export function BrandKit({ brand, assets, act, reload, canEdit }: { brand: Brand; assets: Asset[]; act: Action; reload: () => Promise<void>; canEdit: boolean }) {
  const own = assets.filter((a) => a.brandId === brand.id);
  const logos = own.filter((a) => a.category === 'logo' && /^image\//.test(a.mime));
  const fonts = own.filter((a) => a.category === 'font');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');

  const upload = async (file: File, category: 'logo' | 'font', extra: Record<string, string>) => {
    const form = new FormData();
    form.append('brandId', brand.id);
    form.append('file', file);
    form.append('category', category);
    for (const [k, v] of Object.entries(extra)) form.append(k, v);
    const r = await fetch('/api/assets', { method: 'POST', body: form });
    const j = (await r.json().catch(() => ({}))) as { error?: string };
    if (!r.ok) throw new Error(j.error || 'Falha no envio.');
  };
  const run = async (key: string, fn: () => Promise<unknown>) => {
    setBusy(key);
    setError('');
    try {
      await fn();
      await reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy('');
    }
  };
  const remove = (id: string) =>
    run('rm-' + id, async () => {
      const r = await fetch('/api/assets', { method: 'DELETE', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ids: [id] }) });
      const j = (await r.json().catch(() => ({}))) as { error?: string; kept?: { reason: string }[] };
      if (!r.ok) throw new Error(j.error || 'Não consegui remover.');
      if (j.kept?.length) throw new Error('Não removido: ' + j.kept.map((k) => k.reason).join('; '));
    });
  const saveAsset = (a: Asset, patch: Partial<Asset>) =>
    run('save-' + a.id, () => act('saveAsset', { id: a.id, brandId: a.brandId, name: patch.name ?? a.name, category: a.category, description: patch.description ?? a.description, aiNotes: patch.aiNotes ?? a.aiNotes, priority: a.priority, meta: a.meta }));

  return (
    <div className="brand-kit">
      {error && (
        <div className="notice error" role="alert">
          <span>{error}</span>
        </div>
      )}
      <LogosSection logos={logos} canEdit={canEdit} busy={busy} onUpload={(f, v) => run('logo', () => upload(f, 'logo', { name: `${brand.name} · ${v}`, description: withLogoVariant('', v) }))} onVariant={(a, v) => saveAsset(a, { description: withLogoVariant(a.description, v) })} onRemove={remove} />
      <PaletteSection brand={brand} canEdit={canEdit} busy={busy === 'palette'} onSave={(colors) => run('palette', () => act('saveBrand', { ...brand, colors: formatPalette(colors) }))} />
      <FontsSection brand={brand} fonts={fonts} canEdit={canEdit} busy={busy} onUpload={(f, meta) => run('font', () => upload(f, 'font', meta))} onSave={saveAsset} onRemove={remove} />
    </div>
  );
}

/* ---------------- logotipos ---------------- */

function LogosSection({ logos, canEdit, busy, onUpload, onVariant, onRemove }: { logos: Asset[]; canEdit: boolean; busy: string; onUpload: (f: File, v: LogoVariant) => void; onVariant: (a: Asset, v: LogoVariant | null) => void; onRemove: (id: string) => void }) {
  const [variant, setVariant] = useState<LogoVariant>('Principal');
  const input = useRef<HTMLInputElement>(null);
  const missing = LOGO_VARIANTS.filter((v) => !logos.some((l) => logoVariant(l) === v));
  return (
    <section className="panel kit-section">
      <header className="kit-head">
        <div>
          <h2>Logotipos</h2>
          <p className="muted">Arquivos originais, nunca redesenhados. A arte escolhe a versão que contrasta com o fundo.</p>
        </div>
        {canEdit && (
          <div className="kit-actions">
            <select aria-label="Versão do logotipo" value={variant} onChange={(e) => setVariant(e.target.value as LogoVariant)}>
              {LOGO_VARIANTS.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
            <button className="create-btn" disabled={busy === 'logo'} onClick={() => input.current?.click()}>
              <Upload size={16} /> {busy === 'logo' ? 'Enviando…' : 'Enviar logotipo'}
            </button>
            <input
              ref={input}
              type="file"
              hidden
              accept="image/png,image/svg+xml,image/webp,image/jpeg"
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = '';
                if (f) onUpload(f, variant);
              }}
            />
          </div>
        )}
      </header>
      {logos.length ? (
        <ul className="kit-logos">
          {logos.map((l) => {
            const v = logoVariant(l);
            return (
              <li key={l.id} className={v === 'Negativa' ? 'on-dark' : ''}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={l.url} alt={l.name} loading="lazy" />
                <div className="kit-logo-meta">
                  {canEdit ? (
                    <select aria-label={`Versão de ${l.name}`} value={v ?? ''} onChange={(e) => onVariant(l, (e.target.value || null) as LogoVariant | null)}>
                      <option value="">Sem versão definida</option>
                      {LOGO_VARIANTS.map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                  ) : (
                    <span>{v ?? 'Sem versão definida'}</span>
                  )}
                  {canEdit && (
                    <button className="text-btn" aria-label={`Remover ${l.name}`} disabled={busy === 'rm-' + l.id} onClick={() => onRemove(l.id)}>
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="kit-empty">Nenhum logotipo ainda. Envie o principal e, se tiver, as versões negativa e símbolo.</p>
      )}
      {logos.length > 0 && missing.length > 0 && <p className="muted kit-foot">Versões que faltam: {missing.join(', ')}.</p>}
    </section>
  );
}

/* ---------------- paleta ---------------- */

function PaletteSection({ brand, canEdit, busy, onSave }: { brand: Brand; canEdit: boolean; busy: boolean; onSave: (c: PaletteColor[]) => void }) {
  const saved = useMemo(() => parsePalette(brand.colors), [brand.colors]);
  const [rows, setRows] = useState<PaletteColor[]>(saved);
  useEffect(() => setRows(saved), [saved]);
  const dirty = formatPalette(rows) !== formatPalette(saved);
  const valid = rows.every((r) => normalizeHex(r.hex));
  const bg = rows.find((r) => r.role === 'Fundo')?.hex || '#ffffff';
  const text = rows.find((r) => r.role === 'Texto')?.hex;
  const ratio = text && normalizeHex(text) && normalizeHex(bg) ? contrast(text, bg) : null;
  const set = (i: number, p: Partial<PaletteColor>) => setRows((all) => all.map((r, j) => (j === i ? { ...r, ...p } : r)));
  return (
    <section className="panel kit-section">
      <header className="kit-head">
        <div>
          <h2>Paleta de cores</h2>
          <p className="muted">A primária vem primeiro e é a cor principal das artes. Fundo e texto definem a leitura.</p>
        </div>
        {canEdit && (
          <div className="kit-actions">
            <button className="text-btn" disabled={rows.length >= 12} onClick={() => setRows((r) => [...r, { role: r.length ? 'Apoio' : 'Primária', hex: '#4700ff' }])}>
              <Plus size={16} /> Adicionar cor
            </button>
            <button className="create-btn" disabled={!dirty || !valid || busy} onClick={() => onSave(rows)}>
              <Check size={16} /> {busy ? 'Salvando…' : 'Salvar paleta'}
            </button>
          </div>
        )}
      </header>
      {rows.length ? (
        <ul className="kit-colors">
          {rows.map((r, i) => {
            const ok = normalizeHex(r.hex);
            return (
              <li key={i}>
                <span className="kit-swatch" style={{ background: ok || 'transparent' }} aria-hidden />
                {canEdit ? (
                  <>
                    <select aria-label="Papel da cor" value={r.role} onChange={(e) => set(i, { role: e.target.value as ColorRole })}>
                      {COLOR_ROLES.map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                    <input aria-label="Código da cor" className={ok ? '' : 'invalid'} value={r.hex} onChange={(e) => set(i, { hex: e.target.value })} maxLength={7} />
                    <input aria-label="Escolher cor" type="color" value={ok || '#000000'} onChange={(e) => set(i, { hex: e.target.value })} />
                    <button className="text-btn" aria-label="Remover cor" onClick={() => setRows((all) => all.filter((_, j) => j !== i))}>
                      <Trash2 size={15} />
                    </button>
                  </>
                ) : (
                  <span>
                    {r.role} · {r.hex}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="kit-empty">Sem cores cadastradas. Sem paleta, o Criar usa as cores da Oxycom.</p>
      )}
      {ratio !== null && (
        <p className={ratio >= 4.5 ? 'muted kit-foot' : 'kit-foot kit-warn'}>
          {ratio >= 4.5 ? <Check size={14} /> : <AlertTriangle size={14} />} Texto sobre fundo: contraste {ratio.toFixed(1)}:1 {ratio >= 4.5 ? '(legível)' : '(abaixo de 4.5:1, difícil de ler)'}
        </p>
      )}
    </section>
  );
}

/* ---------------- fontes ---------------- */

function FontsSection({ brand, fonts, canEdit, busy, onUpload, onSave, onRemove }: { brand: Brand; fonts: Asset[]; canEdit: boolean; busy: string; onUpload: (f: File, meta: Record<string, string>) => void; onSave: (a: Asset, p: Partial<Asset>) => void; onRemove: (id: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<{ file: File; family: string; role: FontRole; weight: number; style: 'normal' | 'italic'; license: string } | null>(null);
  const [loaded, setLoaded] = useState<Record<string, boolean>>({});

  // Prévia com o arquivo real de cada fonte
  useEffect(() => {
    let alive = true;
    for (const a of fonts) {
      if (loaded[a.id] !== undefined) continue;
      const m = fontMeta(a);
      const face = new FontFace('kit-' + a.id, `url(${a.url})`, { weight: String(m.weight), style: m.style });
      face
        .load()
        .then((f) => {
          document.fonts.add(f);
          if (alive) setLoaded((x) => ({ ...x, [a.id]: true }));
        })
        .catch(() => alive && setLoaded((x) => ({ ...x, [a.id]: false })));
    }
    return () => {
      alive = false;
    };
  }, [fonts, loaded]);

  const declared = (brand.fonts || '').split(/[,;\n]/)[0].replace(/["']/g, '').trim();
  const covers = fonts.some((f) => fontMeta(f).family.toLowerCase() === declared.toLowerCase());
  return (
    <section className="panel kit-section">
      <header className="kit-head">
        <div>
          <h2>Tipografia</h2>
          <p className="muted">Arquivos da fonte (TTF, OTF, WOFF, WOFF2). O Criar desenha e exporta com eles: títulos com a fonte de títulos, textos com a de textos.</p>
        </div>
        {canEdit && (
          <div className="kit-actions">
            <button className="create-btn" disabled={busy === 'font'} onClick={() => input.current?.click()}>
              <Type size={16} /> {busy === 'font' ? 'Enviando…' : 'Enviar fonte'}
            </button>
            <input
              ref={input}
              type="file"
              hidden
              accept=".ttf,.otf,.woff,.woff2"
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = '';
                if (f) setPending({ file: f, ...guessFont(f.name), role: fonts.length ? 'Textos' : 'Todos os textos', license: '' });
              }}
            />
          </div>
        )}
      </header>

      {pending && (
        <div className="kit-pending">
          <strong>{pending.file.name}</strong>
          <div className="kit-font-fields">
            <label>
              Família
              <input value={pending.family} maxLength={60} onChange={(e) => setPending({ ...pending, family: e.target.value })} />
            </label>
            <label>
              Uso
              <select value={pending.role} onChange={(e) => setPending({ ...pending, role: e.target.value as FontRole })}>
                {FONT_ROLES.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </label>
            <label>
              Peso
              <select value={pending.weight} onChange={(e) => setPending({ ...pending, weight: Number(e.target.value) })}>
                {FONT_WEIGHTS.map((w) => (
                  <option key={w}>{w}</option>
                ))}
              </select>
            </label>
            <label>
              Estilo
              <select value={pending.style} onChange={(e) => setPending({ ...pending, style: e.target.value as 'normal' | 'italic' })}>
                <option value="normal">Normal</option>
                <option value="italic">Itálico</option>
              </select>
            </label>
            <label className="wide">
              Licença de uso
              <input placeholder="Ex.: OFL, licença comercial comprada, Adobe Fonts" value={pending.license} maxLength={200} onChange={(e) => setPending({ ...pending, license: e.target.value })} />
            </label>
          </div>
          <div className="kit-actions">
            <button className="text-btn" onClick={() => setPending(null)}>
              Cancelar
            </button>
            <button
              className="create-btn"
              disabled={!pending.family.trim() || busy === 'font'}
              onClick={() => {
                const p = pending;
                setPending(null);
                onUpload(p.file, { name: p.family.trim(), description: formatFontDescription(p), aiNotes: p.license.trim() });
              }}
            >
              <Upload size={16} /> Salvar fonte
            </button>
          </div>
        </div>
      )}

      {fonts.length ? (
        <ul className="kit-fonts">
          {fonts.map((a) => {
            const m = fontMeta(a);
            const ok = loaded[a.id];
            return (
              <li key={a.id}>
                <div className="kit-font-sample" style={ok ? { fontFamily: `"kit-${a.id}"`, fontWeight: m.weight, fontStyle: m.style } : undefined}>
                  Aa Bb Cc 123 — {m.family}
                </div>
                <div className="kit-font-meta">
                  <span>
                    {m.family} · {m.role} · {m.weight}
                    {m.style === 'italic' ? ' itálico' : ''}
                  </span>
                  <span className="muted">{m.license ? `Licença: ${m.license}` : 'Licença não informada'}</span>
                  {ok === false && <span className="kit-warn">Não consegui carregar este arquivo.</span>}
                  {canEdit && (
                    <>
                      <select aria-label={`Uso de ${m.family}`} value={m.role} onChange={(e) => onSave(a, { description: formatFontDescription({ ...m, role: e.target.value as FontRole }) })}>
                        {FONT_ROLES.map((r) => (
                          <option key={r}>{r}</option>
                        ))}
                      </select>
                      <button className="text-btn" aria-label={`Remover ${m.family}`} disabled={busy === 'rm-' + a.id} onClick={() => onRemove(a.id)}>
                        <Trash2 size={15} />
                      </button>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="kit-empty">
          Nenhum arquivo de fonte. {declared ? `O cadastro cita “${declared}”: o Criar tenta buscá-la no Google Fonts e avisa se não encontrar.` : 'Sem fonte, o Criar usa a Saira.'}
        </p>
      )}
      {fonts.length > 0 && declared && !covers && <p className="muted kit-foot">O cadastro cita “{declared}”, mas os arquivos enviados são de outra família. O Criar usa os arquivos enviados.</p>}
    </section>
  );
}
