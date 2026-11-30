'use client';
import { memo, useDeferredValue, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import {
  ArrowDown, ArrowLeft, ArrowUp, Award, BookOpenText, Bot, Brain, Calendar, Camera, Check, CircleCheck, Clock, Cloud, Compass, Copy, Cpu, CreditCard, Database, DollarSign, Download, FileText, Flag, Gauge, Globe, Handshake, Heart, ImagePlus, Layers, LayoutDashboard, Lightbulb, Link, LoaderCircle, Lock, Mail, Map as MapIcon, Megaphone, MessageCircle, Monitor, Palette, PenTool, Phone, Plus, Presentation, Repeat, Rocket, Search, Settings, ShieldCheck, ShoppingCart, Smartphone, Sparkles, Target, Trash2, TrendingUp, UserCheck, Users, Video, Workflow, Zap, type LucideIcon,
} from 'lucide-react';
import type { Asset, Brand, State } from '@/lib/types';
import { contrast, parsePalette } from '@/lib/brand-kit';
import { ALL_LINES, SLIDE_KINDS, type Deck, type DeckLook, type DeckSlide, type Knowledge, type SlideKind } from '@/lib/presentations';
import { PH, PW, useBrandFonts, useLogoPicker } from './brandbook';
import { can } from '@/lib/permissions';

/**
 * Apresentações: a IA monta a apresentação com a base de conhecimento da empresa (quem apresenta),
 * a linha de serviço escolhida e o cliente. A identidade visual é a da marca que apresenta (logo,
 * cores e fontes reais). Prévia em páginas 16:9 e exportação em PDF (mesmo HTML).
 */
const ICONS: Record<string, LucideIcon> = {
  target: Target, 'trending-up': TrendingUp, rocket: Rocket, zap: Zap, bot: Bot, brain: Brain, cpu: Cpu, workflow: Workflow, settings: Settings, repeat: Repeat, clock: Clock, calendar: Calendar, users: Users, 'user-check': UserCheck, handshake: Handshake, 'message-circle': MessageCircle, mail: Mail, phone: Phone, megaphone: Megaphone, search: Search, globe: Globe, smartphone: Smartphone, monitor: Monitor, 'shopping-cart': ShoppingCart, 'credit-card': CreditCard, 'dollar-sign': DollarSign, 'shield-check': ShieldCheck, lock: Lock, database: Database, cloud: Cloud, layers: Layers, layout: LayoutDashboard, 'pen-tool': PenTool, palette: Palette, camera: Camera, video: Video, sparkles: Sparkles, lightbulb: Lightbulb, compass: Compass, map: MapIcon, flag: Flag, award: Award, 'check-circle': CircleCheck, 'file-text': FileText, link: Link, gauge: Gauge, heart: Heart,
};
const Ico = ({ name, size, color }: { name?: string; size: number; color: string }) => {
  const I = ICONS[name || ''] || Sparkles;
  return <I size={size} color={color} strokeWidth={1.8} />;
};
const KIND_LABEL: Record<SlideKind, string> = {
  capa: 'Capa',
  secao: 'Seção',
  texto: 'Texto',
  topicos: 'Tópicos',
  numeros: 'Números',
  etapas: 'Etapas',
  comparacao: 'Comparação',
  citacao: 'Frase',
  imagem: 'Imagem',
  cta: 'Próximo passo',
  linha_tempo: 'Linha do tempo',
  grafico: 'Gráfico',
};
type Summary = { id: string; title: string; line: string; clientName: string; clientBrandId: string; slides: number; updatedAt: string };

async function api<T>(init?: RequestInit & { query?: string }): Promise<T> {
  const r = await fetch('/api/presentations' + (init?.query || ''), { ...init, headers: { 'content-type': 'application/json', ...(init?.headers || {}) } });
  const j = (await r.json().catch(() => ({}))) as T & { error?: string };
  if (!r.ok) throw new Error(j.error || 'Falha na comunicação.');
  return j;
}

export function Presentations({ state, reload }: { state: State; reload: () => Promise<void> }) {
  const canEdit = can(state.user?.role, 'edit');
  const [kb, setKb] = useState<Knowledge | null>(null);
  const [decks, setDecks] = useState<Summary[] | null>(null);
  const [view, setView] = useState<'lista' | 'nova' | 'base' | 'deck'>('lista');
  const [deck, setDeck] = useState<Deck | null>(null);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const [k, d] = await Promise.all([api<{ kb: Knowledge }>({ query: '?kb=1' }), api<{ decks: Summary[] }>()]);
      setKb(k.kb);
      setDecks(d.decks);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };
  useEffect(() => {
    void load();
  }, []);

  const open = async (id: string) => {
    setError('');
    try {
      const { deck } = await api<{ deck: Deck }>({ query: '?id=' + encodeURIComponent(id) });
      setDeck(deck);
      setView('deck');
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  const presenter = useMemo(() => {
    const byId = state.brands.find((b) => b.id === kb?.presenterBrandId);
    return byId || state.brands.find((b) => b.name.trim().toLowerCase() === (kb?.company || 'oxycom').trim().toLowerCase()) || state.brands[0];
  }, [state.brands, kb]);

  return (
    <div className="presentations-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">{kb?.company || 'OxyStudio'}</p>
          <h1>Apresentações</h1>
          <p>Escolha a linha e o cliente: a IA monta a apresentação com o perfil da empresa e a identidade visual da marca.</p>
        </div>
        <div className="kit-actions">
          {view !== 'lista' ? (
            <button className="outline-btn" onClick={() => { setView('lista'); void load(); }}>
              <ArrowLeft size={16} /> Apresentações
            </button>
          ) : null}
          {view === 'lista' ? (
            <>
              <button className="outline-btn" onClick={() => setView('base')}>
                <BookOpenText size={16} /> Base de conhecimento
              </button>
              {canEdit && (
                <button className="create-btn" disabled={!kb} onClick={() => setView('nova')}>
                  <Plus size={16} /> Nova apresentação
                </button>
              )}
            </>
          ) : null}
        </div>
      </div>
      {error && (
        <div className="notice error" role="alert">
          <span>{error}</span>
        </div>
      )}

      {view === 'lista' ? (
        decks === null ? (
          <div className="panel">Abrindo…</div>
        ) : decks.length ? (
          <ul className="pres-list">
            {decks.map((d) => (
              <li key={d.id} className="pres-item">
                {canEdit && (
                  <button
                    className="pres-del"
                    aria-label={`Excluir ${d.title}`}
                    title="Excluir apresentação"
                    onClick={async () => {
                      if (!window.confirm(`Excluir “${d.title}”? Não dá para desfazer.`)) return;
                      try {
                        await api({ method: 'DELETE', body: JSON.stringify({ id: d.id }) });
                        setDecks((list) => (list || []).filter((x) => x.id !== d.id));
                      } catch (e) {
                        setError(e instanceof Error ? e.message : String(e));
                      }
                    }}
                  >
                    <Trash2 size={16} />
                  </button>
                )}
                <button className="panel pres-card" onClick={() => void open(d.id)}>
                  <Presentation size={20} />
                  <strong>{d.title}</strong>
                  <span className="muted">
                    {d.clientName || 'Sem cliente'} · {d.line} · {d.slides} lâminas
                  </span>
                  <span className="muted">Atualizada em {new Date(d.updatedAt).toLocaleDateString('pt-BR')}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="panel pres-empty">
            <Presentation size={22} />
            <div>
              <strong>Nenhuma apresentação ainda.</strong>
              <p className="muted">Confira a base de conhecimento (sobre a empresa, diferenciais, cases e linhas) e crie a primeira.</p>
            </div>
          </div>
        )
      ) : null}

      {view === 'base' && kb ? <KnowledgeEditor kb={kb} brands={state.brands} canEdit={canEdit} onSaved={(k) => setKb(k)} /> : null}
      {view === 'nova' && kb ? (
        <NewDeck
          kb={kb}
          brands={state.brands}
          onCreated={(d) => {
            setDeck(d);
            setView('deck');
          }}
        />
      ) : null}
      {view === 'deck' && deck && kb && presenter ? (
        <DeckEditor
          key={deck.id}
          deck={deck}
          kb={kb}
          presenter={presenter}
          state={state}
          canEdit={canEdit}
          reload={reload}
          onDeleted={() => {
            setView('lista');
            void load();
          }}
        />
      ) : null}
      {view === 'deck' && !presenter ? <div className="panel">Cadastre a marca da empresa (ex.: Oxycom) em Marcas para vestir as apresentações.</div> : null}
    </div>
  );
}

/* ---------------- base de conhecimento ---------------- */

function KnowledgeEditor({ kb, brands, canEdit, onSaved }: { kb: Knowledge; brands: Brand[]; canEdit: boolean; onSaved: (k: Knowledge) => void }) {
  const [d, setD] = useState<Knowledge>(kb);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const dirty = JSON.stringify(d) !== JSON.stringify(kb);
  const set = (p: Partial<Knowledge>) => setD((x) => ({ ...x, ...p }));
  const save = async () => {
    setBusy(true);
    setMsg('');
    try {
      const { kb: saved } = await api<{ kb: Knowledge }>({ method: 'PUT', body: JSON.stringify({ kb: d }) });
      setD(saved);
      onSaved(saved);
      setMsg('Base de conhecimento salva.');
    } catch (e) {
      setMsg(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };
  const field = (k: keyof Knowledge, label: string, rows: number, hint: string) => (
    <label className="pres-field">
      <span>{label}</span>
      {rows > 1 ? (
        <textarea rows={rows} value={String(d[k] ?? '')} disabled={!canEdit} placeholder={hint} onChange={(e) => set({ [k]: e.target.value } as Partial<Knowledge>)} />
      ) : (
        <input value={String(d[k] ?? '')} disabled={!canEdit} placeholder={hint} onChange={(e) => set({ [k]: e.target.value } as Partial<Knowledge>)} />
      )}
    </label>
  );
  return (
    <div className="pres-kb">
      <section className="panel pres-section">
        <header className="kit-head">
          <div>
            <h2>A empresa</h2>
            <p className="muted">É daqui que a IA tira o perfil da empresa. Números e cases só entram nas apresentações se estiverem escritos aqui.</p>
          </div>
          {canEdit && (
            <button className="create-btn" disabled={!dirty || busy} onClick={() => void save()}>
              {busy ? <LoaderCircle size={16} className="animate-spin" /> : <Check size={16} />} {dirty ? 'Salvar' : 'Salvo'}
            </button>
          )}
        </header>
        {msg ? <p className="muted">{msg}</p> : null}
        <div className="pres-grid">
          {field('company', 'Empresa', 1, 'Oxycom')}
          {field('tagline', 'Slogan', 1, 'Tecnologia • Marketing • IA')}
          {field('website', 'Site', 1, 'oxycom.tech')}
          {field('contact', 'Contato para o fim da apresentação', 1, 'Nome · e-mail · WhatsApp')}
          <label className="pres-field">
            <span>Identidade visual das apresentações</span>
            <select value={d.presenterBrandId} disabled={!canEdit} onChange={(e) => set({ presenterBrandId: e.target.value })}>
              <option value="">Automático (marca com o nome da empresa)</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        {field('about', 'Sobre a empresa', 5, 'Quem somos, o que fazemos, para quem.')}
        {field('differentials', 'Diferenciais', 4, 'Um por linha.')}
        {field('methodology', 'Metodologia / como trabalhamos', 4, 'Etapas do trabalho, uma por linha.')}
        {field('cases', 'Cases e clientes (só reais)', 5, 'Cliente · desafio · o que foi feito · resultado (com número verificado).')}
        {field('numbers', 'Números verificados', 3, 'Ex.: 120 projetos entregues; 8 anos de mercado.')}
      </section>

      <section className="panel pres-section">
        <header className="kit-head">
          <div>
            <h2>Linhas de serviço</h2>
            <p className="muted">A linha escolhida define o tema da apresentação. Vieram do catálogo do OxyProposal; edite, crie ou remova.</p>
          </div>
          {canEdit && (
            <button
              className="outline-btn"
              onClick={() => {
                // A nova linha entra no topo da lista (eram 17 linhas: no fim ela ficava fora da tela)
                set({ lines: [{ name: '', description: '', services: [] }, ...d.lines] });
                setTimeout(() => document.getElementById('kb-line-0')?.focus(), 0);
              }}
            >
              <Plus size={16} /> Adicionar linha
            </button>
          )}
        </header>
        <ul className="pres-lines">
          {d.lines.map((l, i) => (
            <li key={i}>
              <div className="pres-line-head">
                <input id={`kb-line-${i}`} value={l.name} placeholder="Nome da linha (ex.: Marketing para clínicas)" disabled={!canEdit} aria-label="Nome da linha" onChange={(e) => set({ lines: d.lines.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)) })} />
                {canEdit && (
                  <button className="text-btn" aria-label={`Remover ${l.name}`} onClick={() => set({ lines: d.lines.filter((_, j) => j !== i) })}>
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
              <textarea rows={2} value={l.description} disabled={!canEdit} placeholder="O que a linha resolve, para quem e como (opcional)" onChange={(e) => set({ lines: d.lines.map((x, j) => (j === i ? { ...x, description: e.target.value } : x)) })} />
              <textarea
                rows={3}
                value={l.services.join('\n')}
                disabled={!canEdit}
                placeholder="Serviços, um por linha"
                onChange={(e) => set({ lines: d.lines.map((x, j) => (j === i ? { ...x, services: e.target.value.split('\n') } : x)) })}
              />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/* ---------------- nova apresentação ---------------- */

function NewDeck({ kb, brands, onCreated }: { kb: Knowledge; brands: Brand[]; onCreated: (d: Deck) => void }) {
  const [line, setLine] = useState(ALL_LINES);
  const [clientBrandId, setClientBrandId] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientSegment, setClientSegment] = useState('');
  const [objective, setObjective] = useState('');
  const [audience, setAudience] = useState('');
  const [slides, setSlides] = useState(10);
  const [look, setLook] = useState<DeckLook>('impacto');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const go = async () => {
    setBusy(true);
    setError('');
    try {
      const { deck } = await api<{ deck: Deck }>({ method: 'POST', body: JSON.stringify({ action: 'generate', look, line, clientBrandId, clientName, clientSegment, objective, audience, slides, notes }) });
      onCreated(deck);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };
  const chosen = kb.lines.find((l) => l.name === line);
  return (
    <section className="panel pres-section pres-new">
      <h2>Nova apresentação</h2>
      <label className="pres-field">
        <span>Linha</span>
        <select value={line} onChange={(e) => setLine(e.target.value)}>
          <option value={ALL_LINES}>{ALL_LINES}</option>
          {kb.lines.map((l) => (
            <option key={l.name}>{l.name}</option>
          ))}
        </select>
        {line === ALL_LINES ? <small className="muted">Apresenta o hub inteiro: {kb.lines.length} linhas integradas.</small> : chosen?.services.length ? <small className="muted">{chosen.services.slice(0, 8).join(' · ')}{chosen.services.length > 8 ? '…' : ''}</small> : null}
      </label>
      <LookPicker value={look} onChange={setLook} />
      <div className="pres-grid">
        <label className="pres-field">
          <span>Cliente</span>
          <select value={clientBrandId} onChange={(e) => setClientBrandId(e.target.value)}>
            <option value="">Outro cliente (digitar)</option>
            {brands.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </label>
        {!clientBrandId ? (
          <>
            <label className="pres-field">
              <span>Nome do cliente</span>
              <input value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="Ex.: Clínica Vida" maxLength={120} />
            </label>
            <label className="pres-field">
              <span>Segmento</span>
              <input value={clientSegment} onChange={(e) => setClientSegment(e.target.value)} placeholder="Ex.: saúde, indústria, varejo" maxLength={120} />
            </label>
          </>
        ) : null}
        <label className="pres-field">
          <span>Lâminas</span>
          <input type="number" min={5} max={20} value={slides} onChange={(e) => setSlides(Number(e.target.value))} />
        </label>
      </div>
      <label className="pres-field">
        <span>Objetivo</span>
        <textarea rows={2} value={objective} onChange={(e) => setObjective(e.target.value)} placeholder="Ex.: mostrar como o marketing digital pode trazer mais pacientes e fechar o projeto" maxLength={600} />
      </label>
      <label className="pres-field">
        <span>Para quem (opcional)</span>
        <input value={audience} onChange={(e) => setAudience(e.target.value)} placeholder="Ex.: diretoria, sócios, time de marketing" maxLength={300} />
      </label>
      <label className="pres-field">
        <span>Observações (opcional)</span>
        <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="O que foi conversado com o cliente, dores, prazos, o que não pode faltar" maxLength={2000} />
      </label>
      {error ? <p className="kit-warn">{error}</p> : null}
      <div className="kit-actions">
        <button className="create-btn" disabled={busy || !objective.trim() || (!clientBrandId && !clientName.trim())} onClick={() => void go()}>
          {busy ? <LoaderCircle size={16} className="animate-spin" /> : <Sparkles size={16} />} {busy ? 'Montando a apresentação…' : 'Criar com IA'}
        </button>
        {busy ? <span className="muted">Leva cerca de 30 segundos.</span> : null}
      </div>
    </section>
  );
}

/* ---------------- editor ---------------- */

function DeckEditor({ deck: initial, kb, presenter, state, canEdit, reload, onDeleted }: { deck: Deck; kb: Knowledge; presenter: Brand; state: State; canEdit: boolean; reload: () => Promise<void>; onDeleted: () => void }) {
  const [deck, setDeck] = useState(initial);
  const [saved, setSaved] = useState(JSON.stringify(initial));
  const [current, setCurrent] = useState(0);
  const latestDeck = useRef(initial);
  latestDeck.current = deck;
  const [busy, setBusy] = useState<'' | 'save' | 'ai' | 'img' | 'pdf' | 'del'>('');
  const [instruction, setInstruction] = useState('');
  const [scope, setScope] = useState<'slide' | 'deck'>('slide');
  const [aiMsg, setAiMsg] = useState('');
  const [imgPrompt, setImgPrompt] = useState('');
  const [error, setError] = useState('');
  const [autoMsg, setAutoMsg] = useState('');
  const fetchImage = async (prompt: string) => {
    const r = await fetch('/api/openai/studio', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ action: 'image', brandId: presenter.id, prompt: prompt + (latestDeck.current.references?.length ? '' : LOOK_IMAGE[latestDeck.current.look] || ''), orientation: 'landscape', referenceIds: latestDeck.current.references || [] }),
    });
    const j = (await r.json()) as { url?: string; error?: string };
    if (!r.ok || !j.url) throw new Error(j.error || 'Não consegui gerar a imagem.');
    return j.url;
  };
  /** Cria as fotos que a IA sugeriu (capa, seções, imagem e texto), uma por vez, até 10 por apresentação. */
  const autoImages = async (base: Deck) => {
    const visual = (x: DeckSlide) => !!x.imagePrompt || ['capa', 'secao', 'imagem'].includes(x.kind);
    const todo = base.slides.map((x, i) => (visual(x) && !x.image ? i : -1)).filter((i) => i >= 0).slice(0, 10);
    if (!todo.length) return;
    let next = base;
    for (const [k, i] of todo.entries()) {
      setAutoMsg(`Criando as imagens: ${k + 1} de ${todo.length}… (cerca de 30 s cada)`);
      try {
        const x = next.slides[i];
        const url = await fetchImage(x.imagePrompt || `Fotografia do universo de ${base.clientName || 'o cliente'}${base.clientSegment ? ' (' + base.clientSegment + ')' : ''} ligada a: ${x.title}. ${x.subtitle}`);
        next = { ...next, slides: next.slides.map((x, j) => (j === i ? { ...x, image: url } : x)) };
        // Só põe a foto na lâmina: o que a pessoa digitou enquanto isso continua.
        setDeck((d) => ({ ...d, slides: d.slides.map((x, j) => (j === i && !x.image ? { ...x, image: url } : x)) }));
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
        break;
      }
    }
    setAutoMsg('');
    try {
      const latest = latestDeck.current;
      const { deck: d } = await api<{ deck: Deck }>({ method: 'PUT', body: JSON.stringify({ deck: latest }) });
      if (latestDeck.current === latest) setDeck(d);
      setSaved(JSON.stringify(d));
    } catch {
      /* fica para o Salvar */
    }
    await reload().catch(() => undefined);
  };
  const started = useRef(false);
  useEffect(() => {
    if (started.current || !canEdit) return;
    started.current = true;
    if (initial.slides.some((x) => x.imagePrompt && !x.image) && Date.now() - new Date(initial.createdAt).getTime() < 120_000) void autoImages(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const dirty = JSON.stringify(deck) !== saved;
  const s = deck.slides[Math.min(current, deck.slides.length - 1)];
  const patch = (p: Partial<DeckSlide>) => setDeck((d) => ({ ...d, slides: d.slides.map((x, i) => (i === current ? { ...x, ...p } : x)) }));

  const save = async () => {
    setBusy('save');
    setError('');
    try {
      const { deck: d } = await api<{ deck: Deck }>({ method: 'PUT', body: JSON.stringify({ deck }) });
      setDeck(d);
      setSaved(JSON.stringify(d));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy('');
    }
  };
  const adjust = async () => {
    setBusy('ai');
    setError('');
    setAiMsg('');
    try {
      if (scope === 'deck') {
        const r = await api<{ title: string; slides: DeckSlide[] }>({ method: 'POST', body: JSON.stringify({ action: 'deck', deck, instruction }) });
        setDeck((d) => ({ ...d, title: r.title || d.title, slides: r.slides }));
        setCurrent((c) => Math.min(c, r.slides.length - 1));
        setAiMsg(`Pronto: ${r.slides.length} lâminas ajustadas. Confira e clique em Salvar.`);
      } else {
        const { slide } = await api<{ slide: DeckSlide }>({ method: 'POST', body: JSON.stringify({ action: 'slide', deck, index: current, instruction }) });
        patch(slide);
        showSlide(current);
        setAiMsg(`Lâmina ${current + 1} ajustada. Confira e clique em Salvar.`);
      }
      setInstruction('');
    } catch (e) {
      setAiMsg('Não deu certo: ' + (e instanceof Error ? e.message : String(e)));
    } finally {
      setBusy('');
    }
  };
  const genImage = async () => {
    setBusy('img');
    setError('');
    try {
      const url = await fetchImage(imgPrompt || s.imagePrompt || `${s.title}. ${s.subtitle}`);
      patch({ image: url });
      await reload().catch(() => undefined);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy('');
    }
  };
  const move = (dir: -1 | 1) => {
    const j = current + dir;
    if (j < 0 || j >= deck.slides.length) return;
    setDeck((d) => {
      const list = [...d.slides];
      [list[current], list[j]] = [list[j], list[current]];
      return { ...d, slides: list };
    });
    setCurrent(j);
  };
  const exportPdf = async () => {
    setBusy('pdf');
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
  };
  const remove = async () => {
    if (!window.confirm('Excluir esta apresentação? Não dá para desfazer.')) return;
    setBusy('del');
    try {
      await api({ method: 'DELETE', body: JSON.stringify({ id: deck.id }) });
      onDeleted();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setBusy('');
    }
  };

  const libImages = useMemo(
    () => state.assets.filter((a) => (a.brandId === presenter.id || a.brandId === deck.clientBrandId) && /^image\/(png|jpe?g|webp)/.test(a.mime) && a.category !== 'logo').slice(0, 40),
    [state.assets, presenter.id, deck.clientBrandId],
  );
  // Referências de estilo: imagens da marca que apresenta (a IA de imagem só lê a biblioteca dessa marca).
  const refPool = useMemo(() => state.assets.filter((a) => a.brandId === presenter.id && /^image\/(png|jpe?g|webp)/.test(a.mime) && a.category !== 'logo' && a.category !== 'font').slice(0, 60), [state.assets, presenter.id]);
  const refs = deck.references || [];
  const [refsOpen, setRefsOpen] = useState(false);
  const refInput = useRef<HTMLInputElement>(null);
  const toggleRef = (id: string) => setDeck((d) => ({ ...d, references: (d.references || []).includes(id) ? d.references.filter((x) => x !== id) : [...(d.references || []), id].slice(0, 6) }));
  const uploadRef = async (f: File) => {
    setBusy('img');
    setError('');
    try {
      const form = new FormData();
      form.append('brandId', presenter.id);
      form.append('file', f);
      form.append('category', 'visual_reference');
      form.append('name', ('Referência de apresentação · ' + f.name).slice(0, 200));
      const r = await fetch('/api/assets', { method: 'POST', body: form });
      const j = (await r.json()) as { id?: string; error?: string };
      if (!r.ok || !j.id) throw new Error(j.error || 'Falha no envio da referência.');
      setDeck((d) => ({ ...d, references: [j.id!, ...(d.references || [])].slice(0, 6) }));
      await reload().catch(() => undefined);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy('');
    }
  };
  // Inserir lâmina depois da atual: em branco ou já escrita pela IA a partir de uma descrição.
  const [newKind, setNewKind] = useState<SlideKind>('texto');
  const [newAbout, setNewAbout] = useState('');
  const [insertMsg, setInsertMsg] = useState('');
  const insertSlide = async () => {
    const at = current + 1;
    const blankSlide: DeckSlide = { kind: newKind, title: 'Nova lâmina', subtitle: '', bullets: [], icons: [], notes: '', image: '', imagePrompt: '' };
    const withBlank = { ...deck, slides: [...deck.slides.slice(0, at), blankSlide, ...deck.slides.slice(at)] };
    setDeck(withBlank);
    setCurrent(at);
    showSlide(at);
    if (!newAbout.trim()) {
      setInsertMsg(`Lâmina ${at + 1} inserida. Preencha os campos abaixo.`);
      return;
    }
    setBusy('ai');
    setInsertMsg('Escrevendo a lâmina com IA…');
    try {
      const { slide } = await api<{ slide: DeckSlide }>({ method: 'POST', body: JSON.stringify({ action: 'slide', deck: withBlank, index: at, instruction: `Crie esta lâmina do tipo "${newKind}" (mantenha esse tipo) sobre: ${newAbout.trim()}` }) });
      setDeck((d) => ({ ...d, slides: d.slides.map((x, j) => (j === at ? { ...slide, kind: slide.kind || newKind } : x)) }));
      setNewAbout('');
      setInsertMsg(`Lâmina ${at + 1} criada. Confira e clique em Salvar.`);
    } catch (e) {
      setInsertMsg('Não deu certo: ' + (e instanceof Error ? e.message : String(e)));
    } finally {
      setBusy('');
    }
  };

  // A lâmina editada no painel acompanha a que está no meio da tela (senão o ajuste ia para a lâmina 1, fora de vista).
  const stage = useRef<HTMLDivElement>(null);
  const following = useRef(true);
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (!following.current) return;
        const mid = window.innerHeight / 2;
        let best = -1;
        let dist = Infinity;
        stage.current?.querySelectorAll<HTMLElement>('[data-slide]').forEach((el) => {
          const r = el.getBoundingClientRect();
          const d = Math.abs(r.top + r.height / 2 - mid);
          if (d < dist) {
            dist = d;
            best = Number(el.dataset.slide);
          }
        });
        if (best >= 0) setCurrent(best);
      });
    };
    window.addEventListener('scroll', onScroll, { capture: true, passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll, { capture: true });
      cancelAnimationFrame(raf);
    };
  }, []);
  const showSlide = (i: number) => {
    following.current = false;
    requestAnimationFrame(() => {
      stage.current?.querySelector(`[data-slide="${i}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => (following.current = true), 900);
    });
  };
  // A prévia renderiza em segundo plano: digitar nos campos não espera as 15 lâminas redesenharem.
  const preview = useDeferredValue(deck);
  return (
    <div className="pres-editor">
      <div className="pres-toolbar">
        <input className="pres-title" value={deck.title} disabled={!canEdit} onChange={(e) => setDeck({ ...deck, title: e.target.value })} aria-label="Título da apresentação" />
        <span className="muted">
          {deck.clientName} · {deck.line}
        </span>
        <LookPicker value={deck.look} disabled={!canEdit} onChange={(look) => setDeck({ ...deck, look })} />
        <div className="kit-actions">
          {canEdit && (
            <button className="outline-btn" disabled={!dirty || busy === 'save'} onClick={() => void save()}>
              {busy === 'save' ? <LoaderCircle size={16} className="animate-spin" /> : <Check size={16} />} {dirty ? 'Salvar' : 'Salvo'}
            </button>
          )}
          {canEdit && (
            <button className="outline-btn" disabled={!!busy || !!autoMsg} onClick={() => void autoImages(deck)}>
              <ImagePlus size={16} /> Criar imagens com IA
            </button>
          )}
          <button className="create-btn" disabled={!!busy} onClick={() => void exportPdf()}>
            {busy === 'pdf' ? <LoaderCircle size={16} className="animate-spin" /> : <Download size={16} />} Exportar PDF
          </button>
          {canEdit && (
            <button className="text-btn" aria-label="Excluir apresentação" disabled={!!busy} onClick={() => void remove()}>
              <Trash2 size={16} />
            </button>
          )}
        </div>
      </div>
      {error ? (
        <div className="notice error" role="alert">
          <span>{error}</span>
        </div>
      ) : null}
      {autoMsg ? (
        <p role="status" className="notice">
          <LoaderCircle size={14} className="animate-spin" /> {autoMsg}
        </p>
      ) : null}
      <section className="pres-refs">
        <div className="pres-refs-head">
          <strong>Referências de estilo</strong>
          <span className="muted">{refs.length ? `${refs.length} de 6 · as imagens da IA seguem essa linguagem` : 'Opcional: escolha ou envie imagens para a IA seguir o estilo'}</span>
          {canEdit && (
            <>
              <button className="outline-btn" onClick={() => setRefsOpen((x) => !x)}>
                <ImagePlus size={16} /> {refsOpen ? 'Fechar' : 'Escolher'}
              </button>
              <button className="outline-btn" disabled={busy === 'img'} onClick={() => refInput.current?.click()}>
                <Plus size={16} /> Enviar
              </button>
              <input ref={refInput} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void uploadRef(f); }} />
            </>
          )}
        </div>
        {refs.length ? (
          <div className="pres-thumbs pres-refs-on">
            {refs.map((id) => {
              const a = state.assets.find((x) => x.id === id);
              return a ? <img key={id} src={a.url} alt={a.name} title="Remover" className="on" onClick={() => canEdit && toggleRef(id)} /> : null;
            })}
          </div>
        ) : null}
        {refsOpen ? (
          refPool.length ? (
            <div className="pres-thumbs">
              {refPool.map((a) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={a.id} src={a.url} alt={a.name} title={a.name} loading="lazy" className={refs.includes(a.id) ? 'on' : ''} onClick={() => toggleRef(a.id)} />
              ))}
            </div>
          ) : (
            <p className="muted">A marca {presenter.name} ainda não tem imagens. Use Enviar.</p>
          )
        ) : null}
      </section>
      <div className="pres-work">
        <div className="pres-stage" ref={stage}>
          <Preview deck={preview} kb={kb} presenter={presenter} state={state} current={current} onPick={setCurrent} />
        </div>
        {s ? (
          <aside className="panel pres-side">
            <h2>
              Lâmina {current + 1} de {deck.slides.length}
            </h2>
            {canEdit && (
              <>
                <div className="pres-row">
                  <button className="text-btn" aria-label="Subir" disabled={current === 0} onClick={() => move(-1)}>
                    <ArrowUp size={15} />
                  </button>
                  <button className="text-btn" aria-label="Descer" disabled={current === deck.slides.length - 1} onClick={() => move(1)}>
                    <ArrowDown size={15} />
                  </button>
                  <button className="text-btn" aria-label="Duplicar" onClick={() => setDeck((d) => ({ ...d, slides: [...d.slides.slice(0, current + 1), { ...s }, ...d.slides.slice(current + 1)] }))}>
                    <Copy size={15} />
                  </button>
                  <button className="text-btn" aria-label="Nova lâmina" onClick={() => { setDeck((d) => ({ ...d, slides: [...d.slides.slice(0, current + 1), { kind: 'topicos', title: 'Nova lâmina', subtitle: '', bullets: [], icons: [], notes: '', image: '', imagePrompt: '' }, ...d.slides.slice(current + 1)] })); setCurrent(current + 1); }}>
                    <Plus size={15} />
                  </button>
                  <button className="text-btn" aria-label="Excluir lâmina" disabled={deck.slides.length <= 1} onClick={() => { setDeck((d) => ({ ...d, slides: d.slides.filter((_, i) => i !== current) })); setCurrent(Math.max(0, current - 1)); }}>
                    <Trash2 size={15} />
                  </button>
                </div>
                <div className="pres-ai">
                  <span>Ajustar com IA</span>
                  <div className="pres-looks" role="radiogroup" aria-label="O que ajustar">
                    <button type="button" role="radio" aria-checked={scope === 'slide'} className={'pres-look' + (scope === 'slide' ? ' is-active' : '')} onClick={() => setScope('slide')}>
                      Esta lâmina
                    </button>
                    <button type="button" role="radio" aria-checked={scope === 'deck'} className={'pres-look' + (scope === 'deck' ? ' is-active' : '')} onClick={() => setScope('deck')}>
                      Apresentação inteira
                    </button>
                  </div>
                  <textarea rows={scope === 'deck' ? 4 : 2} value={instruction} onChange={(e) => setInstruction(e.target.value)} placeholder={scope === 'deck' ? 'Ex.: junte as lâminas 3 e 4; tire a 7; crie uma lâmina de números depois da 2; deixe tudo mais curto' : 'Ex.: mais curto; foque em geração de leads; transforme em etapas'} maxLength={scope === 'deck' ? 1200 : 600} />
                  <button className="create-btn" disabled={!instruction.trim() || !!busy} onClick={() => void adjust()}>
                    {busy === 'ai' ? <LoaderCircle size={16} className="animate-spin" /> : <Sparkles size={16} />} {busy === 'ai' ? (scope === 'deck' ? 'Ajustando a apresentação… (até 1 min)' : 'Ajustando…') : 'Aplicar'}
                  </button>
                  {aiMsg ? <p role="status" className={aiMsg.startsWith('Não') ? 'kit-warn' : 'muted'}>{aiMsg}</p> : null}
                </div>
              </>
            )}
            {canEdit && (
              <div className="pres-ai pres-insert">
                <span>Inserir lâmina depois desta</span>
                <select value={newKind} onChange={(e) => setNewKind(e.target.value as SlideKind)}>
                  {SLIDE_KINDS.map((k) => (
                    <option key={k} value={k}>
                      {KIND_LABEL[k]}
                    </option>
                  ))}
                </select>
                <textarea rows={2} value={newAbout} onChange={(e) => setNewAbout(e.target.value)} placeholder="Sobre o quê (opcional). Ex.: cases de clínicas; cronograma de 3 meses. Em branco, entra vazia." maxLength={500} />
                <button className="outline-btn" disabled={!!busy} onClick={() => void insertSlide()}>
                  {busy === 'ai' && insertMsg.startsWith('Escrevendo') ? <LoaderCircle size={16} className="animate-spin" /> : <Plus size={16} />} {newAbout.trim() ? 'Inserir com IA' : 'Inserir em branco'}
                </button>
                {insertMsg ? <p role="status" className={insertMsg.startsWith('Não') ? 'kit-warn' : 'muted'}>{insertMsg}</p> : null}
              </div>
            )}
            <label className="pres-field">
              <span>Tipo</span>
              <select value={s.kind} disabled={!canEdit} onChange={(e) => patch({ kind: e.target.value as SlideKind })}>
                {SLIDE_KINDS.map((k) => (
                  <option key={k} value={k}>
                    {KIND_LABEL[k]}
                  </option>
                ))}
              </select>
            </label>
            <label className="pres-field">
              <span>Título</span>
              <textarea rows={2} value={s.title} disabled={!canEdit} onChange={(e) => patch({ title: e.target.value })} maxLength={160} />
            </label>
            <label className="pres-field">
              <span>Subtítulo / texto</span>
              <textarea rows={3} value={s.subtitle} disabled={!canEdit} onChange={(e) => patch({ subtitle: e.target.value })} maxLength={400} />
            </label>
            <label className="pres-field">
              <span>{s.kind === 'etapas' || s.kind === 'numeros' || s.kind === 'comparacao' ? 'Itens (um por linha, “parte | parte”)' : 'Tópicos (um por linha)'}</span>
              <textarea rows={5} value={s.bullets.join('\n')} disabled={!canEdit} onChange={(e) => patch({ bullets: e.target.value.split('\n').slice(0, 8) })} />
            </label>
            <label className="pres-field">
              <span>Roteiro de fala</span>
              <textarea rows={3} value={s.notes} disabled={!canEdit} onChange={(e) => patch({ notes: e.target.value })} maxLength={2000} />
            </label>
            <div className="pres-field">
              <span>Imagem</span>
              {libImages.length ? (
                <div className="pres-thumbs">
                  {libImages.map((a) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={a.id} src={a.url} alt={a.name} title={a.name} loading="lazy" className={s.image === a.url ? 'on' : ''} onClick={() => canEdit && patch({ image: s.image === a.url ? '' : a.url })} />
                  ))}
                </div>
              ) : null}
              {canEdit && (
                <>
                  <input value={imgPrompt} onChange={(e) => setImgPrompt(e.target.value)} placeholder="Descreva a imagem (opcional)" maxLength={600} />
                  <button className="outline-btn" disabled={!!busy} onClick={() => void genImage()}>
                    {busy === 'img' ? <LoaderCircle size={16} className="animate-spin" /> : <ImagePlus size={16} />} Gerar imagem com IA
                  </button>
                </>
              )}
            </div>
          </aside>
        ) : null}
      </div>
    </div>
  );
}

/* ---------------- lâminas ---------------- */

function Slides({ deck, kb, presenter, state, current, onPick }: { deck: Deck; kb: Knowledge; presenter: Brand; state: State; current: number; onPick: (i: number) => void }) {
  const own = (id: string) => state.assets.filter((a) => a.brandId === id);
  const presAssets = own(presenter.id);
  const fonts = useBrandFonts(presenter, presAssets.filter((a) => a.category === 'font'));
  const pickLogo = useLogoPicker(presAssets.filter((a) => a.category === 'logo' && /^image\//.test(a.mime)));
  const client = state.brands.find((b) => b.id === deck.clientBrandId);
  const pickClient = useLogoPicker(client ? own(client.id).filter((a) => a.category === 'logo' && /^image\//.test(a.mime)) : []);
  const palette = parsePalette(presenter.colors);
  const primary = palette[0]?.hex || '#4700ff';
  const darkBg = palette.find((c) => c.role === 'Texto' || c.role === 'Fundo')?.hex;
  const dark = darkBg && contrast('#ffffff', darkBg) >= 7 ? darkBg : '#0f1540';
  const onPrimary = contrast('#ffffff', primary) >= 3 ? '#ffffff' : '#0f1540';
  const accentText = contrast(primary, '#ffffff') >= 3 ? primary : '#0f1540';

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
  const B: CSSProperties = { fontFamily: fonts.text };
  const split = (x: string) => {
    const [a, ...b] = x.split('|');
    return [a.trim(), b.join('|').trim()];
  };

  const Frame = ({ i, bg, ink, children }: { i: number; bg: string; ink: string; children: ReactNode }) => {
    const logo = pickLogo(bg);
    return (
      <div data-slide={i} className={'bb-frame pres-frame' + (i === current ? ' is-current' : '')} style={{ width: PW * scale, height: PH * scale }} onClick={() => onPick(i)}>
        <div className="bb-page pres-page" style={{ background: bg, color: ink, transform: `scale(${scale})`, ...B }}>
          {children}
          <div className="bb-foot" style={{ color: ink === '#ffffff' ? 'rgba(255,255,255,.7)' : '#737985' }}>
            <span className="bb-foot-brand">{i > 0 && logo ? <img src={logo.url} alt="" style={{ height: 30, width: 'auto' }} /> : i > 0 ? kb.company : null}</span>
            <span>{i > 0 ? `${String(i + 1).padStart(2, '0')} / ${String(deck.slides.length).padStart(2, '0')}` : ''}</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div ref={box} className="bb-pages">
      {deck.slides.map((raw, i) => {
        const s = raw.kind === 'linha_tempo' ? { ...raw, kind: 'etapas' as SlideKind } : raw.kind === 'grafico' ? { ...raw, kind: 'numeros' as SlideKind } : raw;
        if (s.kind === 'capa') {
          const logo = pickLogo(primary);
          const cl = pickClient(primary);
          return (
            <Frame key={i} i={i} bg={primary} ink={onPrimary}>
              {s.image ? (
                <div className="pres-cover-img">
                  <img src={s.image} alt="" />
                  <div style={{ background: `linear-gradient(90deg, ${primary} 0%, ${primary}cc 30%, ${primary}00 70%)` }} />
                </div>
              ) : (
                <div className="pres-cover-shape" style={{ background: `radial-gradient(circle at 70% 40%, ${onPrimary === '#ffffff' ? 'rgba(255,255,255,.14)' : 'rgba(15,21,64,.08)'} 0, transparent 60%)` }} />
              )}
              <div className="pres-cover" style={{ right: s.image ? 760 : 260 }}>
                <h1 style={T}>{s.title}</h1>
                {s.subtitle ? <p>{s.subtitle}</p> : null}
              </div>
              <div className="pres-cover-foot">
                {logo ? <img src={logo.url} alt={kb.company} style={{ height: 70 }} /> : <strong style={T}>{kb.company}</strong>}
                <span className="pres-for">
                  {cl ? <img src={cl.url} alt={deck.clientName} style={{ height: 60 }} /> : deck.clientName ? <>Para {deck.clientName}</> : null}
                </span>
              </div>
            </Frame>
          );
        }
        if (s.kind === 'secao')
          return (
            <Frame key={i} i={i} bg={dark} ink="#ffffff">
              {s.image ? (
                <div className="pres-bgimg">
                  <img src={s.image} alt="" />
                  <div style={{ background: `linear-gradient(90deg, ${dark}f2 0%, ${dark}b3 45%, ${dark}40 100%)` }} />
                </div>
              ) : null}
              <div className="pres-section-slide">
                <span style={{ color: primary === dark ? '#ffffff' : primary }}>{String(deck.slides.slice(0, i + 1).filter((x) => x.kind === 'secao').length).padStart(2, '0')}</span>
                <h2 style={T}>{s.title}</h2>
                {s.subtitle ? <p>{s.subtitle}</p> : null}
              </div>
            </Frame>
          );
        if (s.kind === 'cta' || s.kind === 'citacao')
          return (
            <Frame key={i} i={i} bg={s.kind === 'cta' ? primary : '#f4f3ef'} ink={s.kind === 'cta' ? onPrimary : '#14171f'}>
              <div className={s.kind === 'cta' ? 'pres-cta' : 'pres-quote'}>
                {s.kind === 'citacao' ? <span className="pres-quote-mark" style={{ color: accentText }}>“</span> : null}
                <h2 style={T}>{s.title}</h2>
                {s.subtitle ? <p>{s.subtitle}</p> : null}
                {s.bullets.length ? (
                  <ul>
                    {s.bullets.filter(Boolean).map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                ) : null}
                {s.kind === 'cta' && (kb.contact || kb.website) ? <p className="pres-contact">{[kb.contact, kb.website].filter(Boolean).join(' · ')}</p> : null}
              </div>
            </Frame>
          );
        if (s.kind === 'imagem')
          return (
            <Frame key={i} i={i} bg="#ffffff" ink="#14171f">
              <div className="pres-image">
                <div>
                  <h2 style={T}>{s.title}</h2>
                  {s.subtitle ? <p className="pres-lead">{s.subtitle}</p> : null}
                </div>
                <div className="pres-image-box">{s.image ? <img src={s.image} alt="" /> : <span>Escolha ou gere a imagem</span>}</div>
              </div>
            </Frame>
          );
        const items = s.bullets.filter(Boolean);
        return (
          <Frame key={i} i={i} bg="#ffffff" ink="#14171f">
            <div className="bb-accent" style={{ background: primary }} />
            <div className="pres-head">
              <h2 style={T}>{s.title}</h2>
              {s.subtitle && s.kind !== 'texto' ? <p className="pres-sub">{s.subtitle}</p> : null}
            </div>
            {s.kind === 'texto' ? (
              s.image ? (
                <div className="pres-split">
                  <p className="pres-lead">{s.subtitle}</p>
                  <div className="pres-image-box">
                    <img src={s.image} alt="" />
                  </div>
                </div>
              ) : (
                <p className="pres-lead pres-text">{s.subtitle}</p>
              )
            ) : null}
            {s.kind === 'topicos' ? (
              <ol className={'pres-cards' + (items.length > 4 ? ' many' : '')}>
                {items.map((b, k) => (
                  <li key={k}>
                    <span className="pres-icon" style={{ background: `${primary}1a` }}>
                      <Ico name={s.icons[k]} size={34} color={accentText} />
                    </span>
                    <p>{b}</p>
                  </li>
                ))}
              </ol>
            ) : null}
            {s.kind === 'numeros' ? (
              <div className="pres-numbers">
                {items.slice(0, 4).map((b, k) => {
                  const [n, t] = split(b);
                  return (
                    <div key={k}>
                      {s.icons[k] ? <Ico name={s.icons[k]} size={30} color={accentText} /> : null}
                      <strong style={{ color: accentText, ...T }}>{n}</strong>
                      <span>{t}</span>
                    </div>
                  );
                })}
              </div>
            ) : null}
            {s.kind === 'etapas' ? (
              <ol className="pres-steps" style={{ gridTemplateColumns: `repeat(${Math.max(1, Math.min(6, items.length))}, 1fr)` }}>
                {items.slice(0, 6).map((b, k) => {
                  const [n, t] = split(b);
                  return (
                    <li key={k}>
                      <span className="pres-dot" style={{ background: primary, color: onPrimary, ...T }}>
                        {s.icons[k] ? <Ico name={s.icons[k]} size={28} color={onPrimary} /> : k + 1}
                      </span>
                      <small style={{ color: accentText }}>Etapa {k + 1}</small>
                      <strong style={T}>{n}</strong>
                      {t ? <p>{t}</p> : null}
                    </li>
                  );
                })}
              </ol>
            ) : null}
            {s.kind === 'comparacao' ? (
              <div className="pres-compare">
                <div>
                  {items.map((b, k) => (
                    <p key={k}>{split(b)[0]}</p>
                  ))}
                </div>
                <div style={{ background: primary, color: onPrimary }}>
                  {items.map((b, k) => (
                    <p key={k}>{split(b)[1] || '—'}</p>
                  ))}
                </div>
              </div>
            ) : null}
          </Frame>
        );
      })}
    </div>
  );
}

/* ---------- Linha visual "Editorial": barra escura, painéis arredondados, imagens grandes e títulos em Saira Thin caixa alta ---------- */

const LOOK_IMAGE: Partial<Record<DeckLook, string>> = {
  vidro: ' Estilo: render 3D minimalista e elegante (objetos abstratos ligados ao tema em vidro fosco, cerâmica e metal acetinado), luz suave de estúdio, fundo claro lavanda e azul, muito espaço livre, sem texto.',
  impacto: ' Estilo: fotografia cinematográfica com luz dramática e contraste alto, tons azul profundo e violeta com um ponto de luz quente, sem texto.',
};

const LOOKS: { id: DeckLook; label: string; hint: string }[] = [
  { id: 'classico', label: 'Clássica', hint: 'Fundo branco, ícones e cores da marca' },
  { id: 'editorial', label: 'Editorial', hint: 'Painéis arredondados, fotos grandes, títulos finos em caixa alta' },
  { id: 'vidro', label: 'Vidro', hint: 'Claro, painéis de vidro fosco, objetos 3D e gráficos suaves' },
  { id: 'impacto', label: 'Impacto', hint: 'Fundo profundo com grade, títulos gigantes com contorno, fotos flutuantes' },
];

function LookPicker({ value, onChange, disabled }: { value: DeckLook; onChange: (v: DeckLook) => void; disabled?: boolean }) {
  return (
    <div className="pres-looks" role="radiogroup" aria-label="Linha visual">
      {LOOKS.map((l) => (
        <button key={l.id} type="button" role="radio" aria-checked={value === l.id} title={l.hint} disabled={disabled} className={'pres-look' + (value === l.id ? ' is-active' : '')} onClick={() => onChange(l.id)}>
          {l.label}
        </button>
      ))}
    </div>
  );
}

function useSairaThin() {
  useEffect(() => {
    if (document.getElementById('font-saira-thin')) return;
    const link = document.createElement('link');
    link.id = 'font-saira-thin';
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Saira:wght@100;200;300;400;600;700&display=swap';
    document.head.appendChild(link);
  }, []);
}

function EditorialSlides({ deck, kb, presenter, state, current, onPick }: { deck: Deck; kb: Knowledge; presenter: Brand; state: State; current: number; onPick: (i: number) => void }) {
  useSairaThin();
  const own = (id: string) => state.assets.filter((a) => a.brandId === id);
  const presAssets = own(presenter.id);
  const fonts = useBrandFonts(presenter, presAssets.filter((a) => a.category === 'font'));
  const pickLogo = useLogoPicker(presAssets.filter((a) => a.category === 'logo' && /^image\//.test(a.mime)));
  const client = state.brands.find((b) => b.id === deck.clientBrandId);
  const pickClient = useLogoPicker(client ? own(client.id).filter((a) => a.category === 'logo' && /^image\//.test(a.mime)) : []);

  // Paleta da marca que apresenta (sem preto). Faltando cores, completa com a paleta Oxy.
  const pal = parsePalette(presenter.colors);
  const byRole = (r: string) => pal.find((c) => c.role === r)?.hex;
  const notBlack = (h?: string) => (h && contrast('#000000', h) > 1.6 ? h : undefined);
  const primary = byRole('Primária') || pal[0]?.hex || '#4700ff';
  const second = byRole('Secundária') || pal[1]?.hex || '#2563eb';
  const accent = byRole('Destaque') || byRole('Apoio') || pal[2]?.hex || '#22d3ee';
  const deep = notBlack(byRole('Texto')) || notBlack(byRole('Fundo')) || '#140a4f';
  // Só cores que aparecem sobre branco (um 'Destaque' claro sumia nos círculos das etapas).
  const series = [primary, second, accent, '#7c3aed', '#10b981', '#2563eb'].filter((c, k, a) => contrast(c, '#ffffff') >= 2.2 && a.indexOf(c) === k);
  const onP = contrast('#ffffff', primary) >= 3 ? '#ffffff' : deep;

  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(Math.min(1, el.clientWidth / PW)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const H: CSSProperties = { fontFamily: "'Saira', sans-serif", fontWeight: 100, textTransform: 'uppercase', letterSpacing: '.01em', lineHeight: 1.04 };
  const B: CSSProperties = { fontFamily: fonts.text };
  const fit = (t: string, big: number, small: number) => (t.length > 60 ? small * 0.85 : t.length > 34 ? small : big);
  const split = (x: string) => {
    const [a, ...b] = x.split('|');
    return [a.trim(), b.join('|').trim()];
  };
  const overlay = `linear-gradient(105deg, ${deep}f2 0%, ${deep}cc 32%, ${primary}66 70%, ${second}33 100%)`;
  const stripes = `repeating-linear-gradient(90deg, rgba(255,255,255,.08) 0 2px, transparent 2px 16px), linear-gradient(110deg, ${deep} 0%, ${primary} 55%, ${second} 100%)`;
  const Img = ({ src, className, tint = true, children }: { src: string; className?: string; tint?: boolean; children?: ReactNode }) => (
    <div className={'ed-img ' + (className || '')} style={{ backgroundImage: src ? `url(${src})` : stripes }}>
      {src && tint ? <div className="ed-tint" style={{ background: `linear-gradient(160deg, ${primary}40, ${deep}8c)` }} /> : null}
      {children}
    </div>
  );
  // Elementos gráficos: anéis concêntricos, grade de pontos e brilho nas cores da marca.
  const Rings = ({ size, style }: { size: number; style?: CSSProperties }) => (
    <svg className="ed-rings" width={size} height={size} viewBox="0 0 100 100" style={style} aria-hidden>
      {[48, 38, 28, 18].map((r, k) => (
        <circle key={r} cx="50" cy="50" r={r} fill="none" stroke={k === 1 ? accent : '#ffffff'} strokeOpacity={k === 1 ? 0.9 : 0.25} strokeWidth={k === 1 ? 0.5 : 0.3} strokeDasharray={k === 2 ? '1 2' : undefined} />
      ))}
      <circle cx="88" cy="50" r="1.6" fill={accent} />
    </svg>
  );
  const Dots = ({ color, style }: { color: string; style?: CSSProperties }) => <div className="ed-dots" style={{ backgroundImage: `radial-gradient(${color} 1.4px, transparent 1.6px)`, ...style }} aria-hidden />;
  const Glow = ({ color, style }: { color: string; style?: CSSProperties }) => <div className="ed-glow" style={{ background: `radial-gradient(circle, ${color}88 0%, ${color}00 70%)`, ...style }} aria-hidden />;
  const Chip = ({ children, solid }: { children: ReactNode; solid?: boolean }) => (
    <span className={'ed-chip' + (solid ? ' solid' : '')} style={solid ? { background: primary, color: onP } : undefined}>
      {children}
    </span>
  );
  const num = (v: string) => {
    const m = v.replace(/\./g, '').replace(',', '.').match(/-?\d+(\.\d+)?/);
    return m ? Number(m[0]) : NaN;
  };

  const Frame = ({ i, children }: { i: number; children: ReactNode }) => {
    const logo = pickLogo(deep);
    return (
      <div data-slide={i} className={'bb-frame pres-frame' + (i === current ? ' is-current' : '')} style={{ width: PW * scale, height: PH * scale }} onClick={() => onPick(i)}>
        <div className={'bb-page pres-page ed-page t-' + deck.look} style={{ transform: `scale(${scale})`, ...B, ['--deep' as string]: deep, ['--pri' as string]: primary, ['--sec' as string]: second, ['--acc' as string]: accent }}>
          <div className="ed-bar" style={{ background: `linear-gradient(90deg, ${deep} 0%, ${deep} 55%, ${primary} 100%)` }}>
            {logo ? <img src={logo.url} alt={kb.company} /> : <strong>{kb.company}</strong>}
            <span>{kb.tagline || deck.line}</span>
          </div>
          <div className="ed-body">{children}</div>
          <span className="ed-num">{String(i + 1).padStart(2, '0')}</span>
        </div>
      </div>
    );
  };
  const Dark = ({ children, className }: { children: ReactNode; className?: string }) => (
    <div className={'ed-panel ed-dark ' + (className || '')} style={{ background: `linear-gradient(160deg, ${deep} 0%, ${deep} 55%, ${primary} 140%)` }}>
      <Dots color="rgba(255,255,255,.18)" style={{ right: 24, top: 24 }} />
      {children}
    </div>
  );

  return (
    <div ref={box} className="bb-pages">
      {deck.slides.map((s, i) => {
        const items = s.bullets.filter(Boolean);
        const tag = <Chip solid>{deck.line === ALL_LINES ? 'Hub completo' : deck.line}</Chip>;
        if (s.kind === 'capa') {
          const cl = pickClient(deep);
          return (
            <Frame key={i} i={i}>
              <div className="ed-cover-grid">
                <div className="ed-panel ed-dark ed-cover-text" style={{ background: `linear-gradient(150deg, ${deep} 0%, ${deep} 60%, ${primary} 130%)` }}>
                  <Glow color={primary} style={{ left: -160, bottom: -200, width: 520, height: 520 }} />
                  <Dots color="rgba(255,255,255,.16)" style={{ right: 30, top: 30 }} />
                  <div className="ed-kicker">
                    <span style={{ background: accent }} />
                    {new Date().getFullYear()} · Proposta{deck.clientName ? ` para ${deck.clientName}` : ''}
                  </div>
                  <span className="ed-echo" aria-hidden style={{ ...H, fontSize: fit(s.title, 92, 64) }}>{s.title}</span>
                  <h1 style={{ ...H, fontSize: fit(s.title, 92, 64) }}>{s.title}</h1>
                  {s.subtitle ? <p>{s.subtitle}</p> : null}
                  <div className="ed-cover-foot">
                    {cl ? <img src={cl.url} alt={deck.clientName} /> : deck.clientName ? <strong>{deck.clientName}</strong> : null}
                    <Chip>{deck.line === ALL_LINES ? 'Hub completo' : deck.line}</Chip>
                  </div>
                </div>
                <Img src={s.image} className="ed-panel">
                  <div className="ed-tint" style={{ background: `linear-gradient(200deg, ${primary}00 30%, ${deep}cc 100%)` }} />
                  <Rings size={420} style={{ right: -90, top: -90 }} />
                  <div className="ed-stamp" style={{ background: `${primary}e6`, color: onP }}>
                    <Sparkles size={20} /> {kb.company}
                  </div>
                </Img>
              </div>
            </Frame>
          );
        }
        if (s.kind === 'secao' || s.kind === 'cta' || s.kind === 'citacao') {
          const n = deck.slides.slice(0, i + 1).filter((x) => x.kind === 'secao').length;
          return (
            <Frame key={i} i={i}>
              <Img src={s.image} className="ed-full" tint={false}>
                <div className="ed-shade" style={{ background: overlay }} />
                <Rings size={560} style={{ right: 60, top: '50%', marginTop: -280 }} />
                <Glow color={accent} style={{ right: 180, bottom: -260, width: 520, height: 520 }} />
                <div className="ed-section">
                  {s.kind === 'secao' ? <span className="ed-big-num" style={{ ...H, color: accent }}>{String(n).padStart(2, '0')}</span> : null}
                  <span className="ed-echo" aria-hidden style={{ ...H, fontSize: fit(s.title, s.kind === 'secao' ? 84 : 88, 60) }}>{s.title}</span>
                  <h2 style={{ ...H, fontSize: fit(s.title, s.kind === 'secao' ? 84 : 88, 60) }}>{s.kind === 'citacao' ? `“${s.title}”` : s.title}</h2>
                  {s.subtitle ? <p>{s.subtitle}</p> : null}
                  {s.kind === 'cta' ? (
                    <>
                      {items.length ? <div className="ed-chips">{items.map((b, k) => <Chip key={k}>{b}</Chip>)}</div> : null}
                      {kb.contact || kb.website ? <p className="ed-contact" style={{ color: accent }}>{[kb.contact, kb.website].filter(Boolean).join(' · ')}</p> : null}
                    </>
                  ) : null}
                </div>
              </Img>
            </Frame>
          );
        }
        if (s.kind === 'topicos' || s.kind === 'etapas') {
          const many = items.slice(0, 6);
          const steps = s.kind === 'etapas';
          return (
            <Frame key={i} i={i}>
              <div className="ed-portfolio">
                <Dark>
                  {tag}
                  <h2 style={{ ...H, fontSize: fit(s.title, 54, 42) }}>{s.title}</h2>
                  {s.subtitle ? <p>{s.subtitle}</p> : null}
                </Dark>
                <div className={'ed-grid' + (steps ? ' ed-steps' : '')} style={{ gridTemplateColumns: `repeat(${many.length > 4 ? 3 : many.length > 2 && !steps ? 2 : Math.max(1, many.length)}, 1fr)` }}>
                  {steps && many.length <= 4 ? <div className="ed-steps-line" style={{ background: `linear-gradient(90deg, ${primary}, ${second}, ${accent})` }} /> : null}
                  {many.map((b, k) => {
                    const [n, t] = split(b);
                    const c = series[k % series.length];
                    return (
                      <div key={k} className="ed-panel ed-card">
                        <span className="ed-ico" style={{ background: steps ? c : `${c}1f`, color: steps ? '#fff' : c }}>
                          {steps ? String(k + 1).padStart(2, '0') : <Ico name={s.icons[k]} size={24} color={c} />}
                        </span>
                        <strong style={{ ...H, fontWeight: 200, fontSize: many.length > 4 ? 26 : 30 }}>{t ? n : b}</strong>
                        {t ? <p>{t}</p> : null}
                        <i className="ed-card-bar" style={{ background: c }} />
                      </div>
                    );
                  })}
                </div>
              </div>
            </Frame>
          );
        }
        if (s.kind === 'linha_tempo') {
          const marks = items.slice(0, 6).map((b) => {
            const [p, ...rest] = b.split('|').map((x) => x.trim());
            return { p, m: rest[0] || '', d: rest.slice(1).join(' | ') };
          });
          return (
            <Frame key={i} i={i}>
              <div className="ed-portfolio ed-tl-wrap">
                <Dark>
                  {tag}
                  <h2 style={{ ...H, fontSize: fit(s.title, 54, 42) }}>{s.title}</h2>
                  {s.subtitle ? <p>{s.subtitle}</p> : null}
                </Dark>
                <div className="ed-panel ed-tl" style={s.image ? { backgroundImage: `linear-gradient(0deg, rgba(255,255,255,.94), rgba(255,255,255,.94)), url(${s.image})`, backgroundSize: 'cover' } : undefined}>
                  <div className="ed-tl-axis" style={{ background: `linear-gradient(90deg, ${series.join(', ')})` }} />
                  <ol style={{ gridTemplateColumns: `repeat(${Math.max(1, marks.length)}, 1fr)` }}>
                    {marks.map((x, k) => {
                      const c = series[k % series.length];
                      return (
                        <li key={k} className={k % 2 ? 'down' : 'up'}>
                          <span className="ed-tl-dot" style={{ background: c, boxShadow: `0 0 0 8px ${c}26` }} />
                          <div className="ed-tl-card">
                            <small style={{ color: c }}>{x.p}</small>
                            <strong style={{ ...H, fontWeight: 200, fontSize: 26 }}>{x.m || x.p}</strong>
                            {x.d ? <p>{x.d}</p> : null}
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </div>
            </Frame>
          );
        }
        if (s.kind === 'grafico') {
          const data = items.slice(0, 6).map((b) => {
            const [l, v] = split(b);
            return { l, raw: v, v: num(v) };
          }).filter((x) => isFinite(x.v));
          const max = Math.max(1, ...data.map((x) => x.v));
          const total = data.reduce((a, x) => a + Math.max(0, x.v), 0) || 1;
          let acc = 0;
          return (
            <Frame key={i} i={i}>
              <div className="ed-split ed-chart-slide">
                <div className="ed-panel">
                  <Dots color={`${primary}40`} style={{ right: 24, top: 24 }} />
                  {tag}
                  <h2 style={{ ...H, fontSize: fit(s.title, 50, 40), color: deep }}>{s.title}</h2>
                  {s.subtitle ? <p>{s.subtitle}</p> : null}
                  <div className="ed-donut">
                    <svg width="230" height="230" viewBox="0 0 42 42" aria-hidden>
                      <circle cx="21" cy="21" r="15.9" fill="none" stroke="#ecebf5" strokeWidth="6" />
                      {data.map((x, k) => {
                        const part = (Math.max(0, x.v) / total) * 100;
                        const el = <circle key={k} cx="21" cy="21" r="15.9" fill="none" stroke={series[k % series.length]} strokeWidth="6" strokeDasharray={`${part} ${100 - part}`} strokeDashoffset={25 - acc} />;
                        acc += part;
                        return el;
                      })}
                    </svg>
                    <ul>
                      {data.map((x, k) => (
                        <li key={k}>
                          <i style={{ background: series[k % series.length] }} /> {x.l}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <Dark className="ed-bars-panel">
                  {s.image ? <div className="ed-tint" style={{ backgroundImage: `url(${s.image})`, backgroundSize: 'cover', backgroundPosition: 'center', opacity: 0.18 }} /> : null}
                  <div className="ed-bars">
                    {data.map((x, k) => (
                      <div key={k} className="ed-bar-col">
                        <strong style={{ ...H, fontSize: 40 }}>{x.raw}</strong>
                        <div className="ed-bar-fill" style={{ height: `${Math.max(6, (x.v / max) * 100)}%`, background: `linear-gradient(180deg, ${series[k % series.length]}, ${series[k % series.length]}66)` }} />
                        <span>{x.l}</span>
                      </div>
                    ))}
                  </div>
                </Dark>
              </div>
            </Frame>
          );
        }
        if (s.kind === 'numeros') {
          const stats = items.slice(0, 4).map((b) => {
            const [n, t] = split(b);
            return { n, t, v: num(n), pct: /%/.test(n) };
          });
          const max = Math.max(1, ...stats.filter((x) => !x.pct && isFinite(x.v)).map((x) => x.v));
          return (
            <Frame key={i} i={i}>
              <div className="ed-split">
                <div className="ed-panel">
                  {tag}
                  <h2 style={{ ...H, fontSize: fit(s.title, 54, 42), color: deep }}>{s.title}</h2>
                  {s.subtitle ? <p>{s.subtitle}</p> : null}
                </div>
                <Dark className="ed-chart">
                  {stats.map((x, k) => {
                    const c = series[k % series.length];
                    const frac = x.pct ? Math.min(100, Math.max(0, x.v)) / 100 : isFinite(x.v) ? x.v / max : 0.6;
                    return (
                      <div key={k} className="ed-stat">
                        <svg width="110" height="110" viewBox="0 0 36 36" aria-hidden>
                          <circle cx="18" cy="18" r="15.9" fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="3" />
                          <circle cx="18" cy="18" r="15.9" fill="none" stroke={c} strokeWidth="3" strokeLinecap="round" strokeDasharray={`${frac * 100} 100`} transform="rotate(-90 18 18)" />
                        </svg>
                        <div>
                          <strong style={{ ...H, fontSize: 64 }}>{x.n}</strong>
                          <span>{x.t}</span>
                          <i className="ed-bar-track">
                            <b style={{ width: `${Math.max(6, frac * 100)}%`, background: c }} />
                          </i>
                        </div>
                      </div>
                    );
                  })}
                </Dark>
              </div>
            </Frame>
          );
        }
        if (s.kind === 'comparacao')
          return (
            <Frame key={i} i={i}>
              <div className="ed-portfolio">
                <Dark>
                  {tag}
                  <h2 style={{ ...H, fontSize: fit(s.title, 54, 42) }}>{s.title}</h2>
                  {s.subtitle ? <p>{s.subtitle}</p> : null}
                </Dark>
                <div className="ed-compare">
                  <div className="ed-panel ed-card">
                    <small style={{ color: deep }}>Hoje</small>
                    {items.map((b, k) => <p key={k}>{split(b)[0]}</p>)}
                  </div>
                  <div className="ed-panel ed-card" style={{ background: `linear-gradient(160deg, ${primary}, ${second})`, color: onP }}>
                    <Rings size={300} style={{ right: -100, bottom: -100 }} />
                    <small>Com a {kb.company}</small>
                    {items.map((b, k) => <p key={k}>{split(b)[1] || '—'}</p>)}
                  </div>
                </div>
              </div>
            </Frame>
          );
        // texto / imagem
        return (
          <Frame key={i} i={i}>
            <div className={'ed-split' + (i % 2 ? ' rev' : '')}>
              <div className="ed-panel">
                <Dots color={`${primary}40`} style={{ right: 24, top: 24 }} />
                {tag}
                <h2 style={{ ...H, fontSize: fit(s.title, 58, 44), color: deep }}>{s.title}</h2>
                {s.subtitle ? <p className="ed-lead">{s.subtitle}</p> : null}
                <i className="ed-rule" style={{ background: `linear-gradient(90deg, ${primary}, ${accent})` }} />
              </div>
              <Img src={s.image} className="ed-panel">
                {items.length ? (
                  <div className="ed-float" style={{ background: `${deep}8c` }}>
                    <small style={{ color: accent }}>Destaques</small>
                    <div className="ed-chips">{items.slice(0, 6).map((b, k) => <Chip key={k}>{split(b)[0]}</Chip>)}</div>
                  </div>
                ) : null}
              </Img>
            </div>
          </Frame>
        );
      })}
    </div>
  );
}

type PreviewProps = { deck: Deck; kb: Knowledge; presenter: Brand; state: State; current: number; onPick: (i: number) => void };
const Preview = memo(function Preview(p: PreviewProps) {
  return p.deck.look === 'classico' ? <Slides {...p} /> : p.deck.look === 'impacto' ? <ImpactoSlides {...p} /> : <EditorialSlides {...p} />;
});

/* ---------- Linha "Impacto": fundo em degradê com grade, títulos gigantes com eco em contorno, fotos arredondadas flutuantes e cápsulas ---------- */
function ImpactoSlides({ deck, kb, presenter, state, current, onPick }: PreviewProps) {
  useSairaThin();
  const own = (id: string) => state.assets.filter((a) => a.brandId === id);
  const presAssets = own(presenter.id);
  const fonts = useBrandFonts(presenter, presAssets.filter((a) => a.category === 'font'));
  const pickLogo = useLogoPicker(presAssets.filter((a) => a.category === 'logo' && /^image\//.test(a.mime)));
  const client = state.brands.find((b) => b.id === deck.clientBrandId);
  const pickClient = useLogoPicker(client ? own(client.id).filter((a) => a.category === 'logo' && /^image\//.test(a.mime)) : []);
  const pal = parsePalette(presenter.colors);
  const byRole = (r: string) => pal.find((c) => c.role === r)?.hex;
  const notBlack = (h?: string) => (h && contrast('#000000', h) > 1.6 ? h : undefined);
  const primary = byRole('Primária') || pal[0]?.hex || '#4700ff';
  const second = byRole('Secundária') || pal[1]?.hex || '#2563eb';
  const accent = byRole('Destaque') || byRole('Apoio') || pal[2]?.hex || '#22d3ee';
  const deep = notBlack(byRole('Texto')) || notBlack(byRole('Fundo')) || '#140a4f';
  const series = [accent, primary, second, '#7c3aed', '#10b981'];

  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(Math.min(1, el.clientWidth / PW)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const H: CSSProperties = { fontFamily: "'Saira', sans-serif", fontWeight: 200, textTransform: 'uppercase', letterSpacing: '.01em', lineHeight: 0.98 };
  const B: CSSProperties = { fontFamily: fonts.text };
  const fit = (t: string, big: number, small: number) => (t.length > 70 ? small * 0.62 : t.length > 45 ? small * 0.78 : t.length > 22 ? small : big);
  const split = (x: string) => {
    const [a, ...b] = x.split('|');
    return [a.trim(), b.join('|').trim()];
  };
  const num = (v: string) => {
    const m = v.replace(/\./g, '').replace(',', '.').match(/-?\d+(\.\d+)?/);
    return m ? Number(m[0]) : NaN;
  };
  // Fundos alternados: profundo, profundo→primária, primária→secundária (sem preto).
  const bgs = [
    `linear-gradient(160deg, ${deep} 0%, color-mix(in srgb, ${deep} 70%, ${second}) 100%)`,
    `linear-gradient(200deg, color-mix(in srgb, ${deep} 85%, ${primary}) 0%, ${primary} 120%)`,
    `linear-gradient(170deg, ${deep} 10%, color-mix(in srgb, ${primary} 70%, ${second}) 130%)`,
  ];
  const fallback = `linear-gradient(140deg, ${primary}, ${second} 60%, ${accent})`;
  const Photo = ({ src, className, style }: { src: string; className?: string; style?: CSSProperties }) => (
    <div className={'im-photo ' + (className || '')} style={{ backgroundImage: src ? `url(${src})` : fallback, ...style }} />
  );
  // Eco em contorno: só as primeiras palavras, uma linha acima do título (como na referência).
  const echo = (t: string) => {
    let out = '';
    for (const w of t.replace(/[“”"]/g, '').split(/\s+/)) {
      if ((out + ' ' + w).trim().length > 16) break;
      out = (out + ' ' + w).trim();
    }
    return out || t.split(/\s+/)[0];
  };
  const Big = ({ t, size, as = 'h2' }: { t: string; size: number; as?: 'h1' | 'h2' }) => {
    const Tag = as;
    return (
      <div className="im-big" style={{ paddingTop: size * 0.82 }}>
        <span aria-hidden style={{ ...H, fontSize: size }}>{echo(t)}</span>
        <Tag style={{ ...H, fontSize: size }}>{t}</Tag>
      </div>
    );
  };
  const Pill = ({ children, solid }: { children: ReactNode; solid?: boolean }) => (
    <span className={'im-pill' + (solid ? ' solid' : '')} style={solid ? { background: accent, color: contrast('#ffffff', accent) >= 3 ? '#fff' : deep } : undefined}>
      {children}
    </span>
  );
  const Frame = ({ i, children, bg }: { i: number; children: ReactNode; bg?: string }) => {
    const logo = pickLogo(deep);
    return (
      <div data-slide={i} className={'bb-frame pres-frame' + (i === current ? ' is-current' : '')} style={{ width: PW * scale, height: PH * scale }} onClick={() => onPick(i)}>
        <div className="bb-page pres-page im-page" style={{ transform: `scale(${scale})`, background: bg || bgs[i % bgs.length], ...B }}>
          <div className="im-grid" />
          <div className="im-top">
            {logo ? <img src={logo.url} alt={kb.company} /> : <strong>{kb.company}</strong>}
            <span className="im-capsule" style={{ background: accent }} />
          </div>
          {children}
          <span className="im-num">{String(i + 1).padStart(2, '0')} / {String(deck.slides.length).padStart(2, '0')}</span>
        </div>
      </div>
    );
  };

  return (
    <div ref={box} className="bb-pages">
      {deck.slides.map((s, i) => {
        const items = s.bullets.filter(Boolean);
        const flip = i % 2 === 1;
        const line = deck.line === ALL_LINES ? 'Hub completo' : deck.line;
        if (s.kind === 'capa') {
          const cl = pickClient(deep);
          return (
            <Frame key={i} i={i}>
              <div className="im-cover">
                <div className="im-cover-text">
                  <Pill solid>{line}</Pill>
                  <Big t={s.title} size={fit(s.title, 120, 84)} as="h1" />
                  {s.subtitle ? <p>{s.subtitle}</p> : null}
                  <div className="im-row">
                    {cl ? <img src={cl.url} alt={deck.clientName} className="im-client" /> : deck.clientName ? <Pill>Para {deck.clientName}</Pill> : null}
                    <Pill>{new Date().getFullYear()}</Pill>
                  </div>
                </div>
                <div className="im-stack">
                  <Photo src={s.image} className="im-tall" />
                  <Photo src={s.image} className="im-small" style={{ backgroundPosition: '20% 30%', backgroundSize: '260%' }} />
                </div>
              </div>
            </Frame>
          );
        }
        if (s.kind === 'secao' || s.kind === 'cta' || s.kind === 'citacao') {
          return (
            <Frame key={i} i={i} bg={s.image ? `linear-gradient(90deg, ${deep}f0 0%, ${deep}b3 45%, ${deep}33 100%), url(${s.image}) center/cover` : undefined}>
              <div className="im-break">
                {s.kind === 'secao' ? <Pill solid>{String(deck.slides.slice(0, i + 1).filter((x) => x.kind === 'secao').length).padStart(2, '0')}</Pill> : null}
                <Big t={s.kind === 'citacao' ? `“${s.title}”` : s.title} size={fit(s.title, 130, 86)} />
                {s.subtitle ? <p>{s.subtitle}</p> : null}
                {s.kind === 'cta' ? (
                  <div className="im-row">
                    {items.map((b, k) => <Pill key={k}>{b}</Pill>)}
                    {kb.contact || kb.website ? <Pill solid>{[kb.contact, kb.website].filter(Boolean).join(' · ')}</Pill> : null}
                  </div>
                ) : null}
              </div>
            </Frame>
          );
        }
        // Coluna de texto padrão (título pequeno em caixa alta + parágrafo)
        const Text = (
          <div className="im-col">
            <h3 style={{ ...H, fontWeight: 600, fontSize: 40, lineHeight: 1.05 }}>{s.title}</h3>
            {s.subtitle ? <p>{s.subtitle}</p> : null}
          </div>
        );
        if (s.kind === 'topicos' || s.kind === 'etapas') {
          return (
            <Frame key={i} i={i}>
              <div className={'im-two' + (flip ? ' flip' : '')}>
                <div className="im-col">
                  <Big t={s.title} size={fit(s.title, 76, 56)} />
                  {s.subtitle ? <p>{s.subtitle}</p> : null}
                  <Photo src={s.image} className="im-wide" />
                </div>
                <ol className="im-caps">
                  {items.slice(0, 6).map((b, k) => {
                    const [n, t] = split(b);
                    return (
                      <li key={k}>
                        <span className="im-cap-ico" style={{ background: series[k % series.length] }}>
                          {s.kind === 'etapas' ? String(k + 1).padStart(2, '0') : <Ico name={s.icons[k]} size={22} color="#fff" />}
                        </span>
                        <div>
                          <strong>{t ? n : b}</strong>
                          {t ? <p>{t}</p> : null}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </Frame>
          );
        }
        if (s.kind === 'linha_tempo') {
          const marks = items.slice(0, 6).map((b) => {
            const [p, ...rest] = b.split('|').map((x) => x.trim());
            return { p, m: rest[0] || '', d: rest.slice(1).join(' | ') };
          });
          return (
            <Frame key={i} i={i}>
              <div className="im-tl">
                <div className="im-tl-head">
                  <Big t={s.title} size={fit(s.title, 80, 58)} />
                  {s.subtitle ? <p>{s.subtitle}</p> : null}
                </div>
                <div className="im-track">
                  <div className="im-track-bar" style={{ background: `linear-gradient(90deg, ${series.join(', ')})` }} />
                  {marks.map((x, k) => (
                    <div key={k} className="im-mark">
                      <span className="im-node" style={{ borderColor: series[k % series.length] }} />
                      <Pill solid>{x.p}</Pill>
                      <strong>{x.m || x.p}</strong>
                      {x.d ? <p>{x.d}</p> : null}
                    </div>
                  ))}
                </div>
              </div>
            </Frame>
          );
        }
        if (s.kind === 'numeros' || s.kind === 'grafico') {
          const data = items.slice(0, s.kind === 'grafico' ? 6 : 4).map((b) => {
            const [n, t] = split(b);
            return s.kind === 'grafico' ? { label: n, value: t, v: num(t) } : { label: t, value: n, v: num(n) };
          });
          const max = Math.max(1, ...data.filter((x) => isFinite(x.v)).map((x) => x.v));
          return (
            <Frame key={i} i={i}>
              <div className={'im-two' + (flip ? ' flip' : '')}>
                <div className="im-col">
                  <Big t={s.title} size={fit(s.title, 76, 56)} />
                  {s.subtitle ? <p>{s.subtitle}</p> : null}
                  {s.image ? <Photo src={s.image} className="im-wide" /> : null}
                </div>
                <div className="im-bars">
                  {data.map((x, k) => (
                    <div key={k} className="im-bar">
                      <strong style={{ ...H, fontWeight: 300, fontSize: 54 }}>{x.value}</strong>
                      <div className="im-bar-track">
                        <div style={{ height: `${isFinite(x.v) ? Math.max(8, (x.v / max) * 100) : 60}%`, background: `linear-gradient(180deg, ${series[k % series.length]}, ${series[k % series.length]}55)` }} />
                      </div>
                      <span>{x.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Frame>
          );
        }
        if (s.kind === 'comparacao')
          return (
            <Frame key={i} i={i}>
              <div className="im-compare">
                <div>
                  <Pill>Hoje</Pill>
                  {items.map((b, k) => <p key={k}>{split(b)[0]}</p>)}
                </div>
                <div style={{ background: `linear-gradient(160deg, ${primary}, ${second})` }}>
                  <Pill solid>Com a {kb.company}</Pill>
                  {items.map((b, k) => <p key={k}>{split(b)[1] || '—'}</p>)}
                </div>
                <div className="im-compare-title">
                  <Big t={s.title} size={fit(s.title, 64, 48)} />
                </div>
              </div>
            </Frame>
          );
        // texto / imagem: título gigante + foto arredondada de um lado, texto e cápsulas do outro
        return (
          <Frame key={i} i={i}>
            <div className={'im-two' + (flip ? ' flip' : '')}>
              <div className="im-media">
                <Photo src={s.image} className="im-tall" />
                <div className="im-media-title">
                  <Big t={s.title.split(' ').slice(0, 3).join(' ')} size={84} />
                </div>
              </div>
              <div className="im-col im-side">
                {Text}
                {items.length ? <div className="im-row">{items.slice(0, 5).map((b, k) => <Pill key={k}>{split(b)[0]}</Pill>)}</div> : null}
                <Pill solid>{line}</Pill>
              </div>
            </div>
          </Frame>
        );
      })}
    </div>
  );
}
