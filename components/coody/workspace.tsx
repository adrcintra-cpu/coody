'use client';
import { Login } from './login';
import { AcceptInvite } from './invite';
import { ClientBoard } from './client-board';
import { Production } from './production';
import { can, roleLabels } from '@/lib/permissions';
import { WorkspaceMenu } from './workspace-menu';
import { ClientPicker } from './client-picker';
import { Notifications } from './notifications';
import { OxyhubSwitcher } from './oxyhub-switcher';
import { clearHubLoginAttempt, HUB_SIGN_OUT, HUB_URL } from '@/lib/oxyhub';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard,
  CalendarDays,
  Inbox,
  Layers,
  Shapes,
  CheckCheck,
  Library,
  Plug,
  Settings as SettingsIcon,
  X,
  LoaderCircle,
  LogOut,
  Menu as MenuIcon,
  PanelLeftClose,
  PanelLeftOpen,
  Wand2,
  ArrowUpRight,
  Clapperboard,
  BookOpen,
  Presentation,
} from 'lucide-react';
import Image from 'next/image';
import { Input } from '@/components/ui/input';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from '@/components/ui/alert-dialog';
import { Dashboard } from './dashboard';
import { Brands } from './brands';
import { LibraryView } from './library';
import { OxyPlanningInbox, PlanningCalendar } from './oxyplanning';
import { Contents } from './contents';
import { Studio } from './studio';
import { Integrations, Settings } from './settings';
import { ContentForm } from './forms';
import { Create } from './create';
import { VideoMotion } from './video-motion';
import { Brandbook } from './brandbook';
import { Presentations } from './presentations';
import { today } from '@/lib/types';
import { activeState } from '@/lib/brand-lifecycle';
import type { View, State, Content, Action } from '@/lib/types';
type NavName = 'Criar' | 'Video & Motion' | 'Apresentações' | 'Brandbook' | 'Dashboard' | 'Pautas' | 'Calendário' | 'Conteúdos' | 'Marcas' | 'Produção' | 'Biblioteca' | 'Integrações' | 'Configurações';
const ICON_OF: Record<NavName, typeof LayoutDashboard> = {
  Criar: Wand2,
  'Video & Motion': Clapperboard,
  Apresentações: Presentation,
  Brandbook: BookOpen,
  Dashboard: LayoutDashboard,
  Pautas: Inbox,
  Calendário: CalendarDays,
  Conteúdos: Layers,
  Marcas: Shapes,
  Produção: CheckCheck,
  Biblioteca: Library,
  Integrações: Plug,
  Configurações: SettingsIcon,
};
/** Menu lateral no padrão Oxyhub: seções em maiúsculas. */
// OxyStudio simplificado (24/11/2026): criar, ver no calendário (OxyCalendar) e cuidar das marcas.
// As outras telas continuam no endereço (#Produção, #Biblioteca…) para links antigos e notificações.
const GROUPS: { label: string; items: NavName[] }[] = [
  { label: 'Estúdio', items: ['Criar', 'Video & Motion', 'Apresentações', 'Brandbook', 'Calendário', 'Marcas'] },
];
export default function Workspace() {
  const [view, setView] = useState<View>('Criar');
  const [menuOpen, setMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem('oc.sidebar') === '1');
    } catch {
      /* sem armazenamento */
    }
  }, []);
  const toggleCollapsed = () =>
    setCollapsed((c) => {
      try {
        localStorage.setItem('oc.sidebar', c ? '0' : '1');
      } catch {
        /* ignora */
      }
      return !c;
    });
  const [month, setMonth] = useState(() => today().slice(0, 7));
  const [state, setState] = useState<State | null>(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [selected, setSelected] = useState('');
  const [libraryBrand, setLibraryBrand] = useState('');
  const [form, setForm] = useState<{
    initial?: Content;
    date?: string;
    brandId?: string;
  } | null>(null);
  const [loginRequired, setLoginRequired] = useState(false);
  useEffect(() => { if (state?.user) clearHubLoginAttempt(); }, [state?.user]);
  // #convite?token=… opens the invite page instead of the workspace.
  const [inviteToken] = useState(() =>
    typeof window !== 'undefined' && window.location.hash.startsWith('#convite')
      ? new URLSearchParams(window.location.hash.split('?')[1] || '').get('token') || ''
      : '',
  );
  // #cliente?token=… is the client's board (no login).
  const [clientToken] = useState(() =>
    typeof window !== 'undefined' && window.location.hash.startsWith('#cliente')
      ? new URLSearchParams(window.location.hash.split('?')[1] || '').get('token') || ''
      : '',
  );
  const [loading, setLoading] = useState(true);
  // Unsaved Studio text: navigation away asks before discarding it.
  const [studioDirty, setStudioDirty] = useState(false);
  const [pendingNav, setPendingNav] = useState<{
    view: View;
    details: Record<string, string>;
  } | null>(null);
  // Every screen except Marcas works without inactive brands and their data.
  const visible = useMemo(() => (state ? activeState(state) : null), [state]);
  const reload = useCallback(async () => {
    const response = await fetch('/api/workspace', { cache: 'no-store' });
    const result = (await response.json()) as State & { error?: string };
    if (!response.ok) throw new Error(result.error);
    setState(result);
    setError('');
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/workspace', { cache: 'no-store', signal: controller.signal })
      .then(async (response) => {
        const result = (await response.json()) as State & { error?: string };
        if (response.status === 401 && (result as State & {loginRequired?: boolean}).loginRequired) setLoginRequired(true);
        if (!response.ok) throw new Error(result.error);
        return result;
      })
      .then(setState)
      .catch((e) => {
        if (e.name !== 'AbortError') setError(e.message);
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);
  const go = useCallback(
    (v: View, details: Record<string, string> = {}) => {
      setView(v);
      if (v === 'Biblioteca') setLibraryBrand(details.brand || '');
      if (v === 'Studio' && details.id) setSelected(details.id);
      const params = new URLSearchParams({ month, ...details });
      window.history.pushState(
        null,
        '',
        '#' + encodeURIComponent(v) + '?' + params.toString(),
      );
    },
    [month],
  );
  // Nome da aba no padrão Oxyhub: "Página · OxyStudio · Oxyhub"
  useEffect(() => {
    document.title = `${view === 'Studio' ? 'Peça' : view} · OxyStudio · Oxyhub`;
  }, [view]);
  const navigate = useCallback(
    (v: View, details: Record<string, string> = {}) => {
      if (view === 'Studio' && studioDirty) {
        setPendingNav({ view: v, details });
        return;
      }
      go(v, details);
    },
    [go, view, studioDirty],
  );
  useEffect(() => {
    const restore = () => {
      try {
        const [raw, query] = window.location.hash.slice(1).split('?');
        const name = decodeURIComponent(raw),
          params = new URLSearchParams(query || '');
        if (name in ICON_OF || name === 'Studio')
          setView(name as View);
        else if (name === 'Aprovações') setView('Produção');
        else if (name === 'Planejamento') setView('Pautas');
        else if (name) {
          setView('Criar');
          setMessage('Página não encontrada. Você voltou para Criar.');
        }
        setSelected(params.get('id') || '');
        setLibraryBrand(params.get('brand') || '');
        const restoredMonth = params.get('month');
        if (restoredMonth && /^\d{4}-(0[1-9]|1[0-2])$/.test(restoredMonth))
          setMonth(restoredMonth);
      } catch {
        setView('Criar');
      }
    };
    restore();
    window.addEventListener('popstate', restore);
    window.addEventListener('hashchange', restore);
    return () => {
      window.removeEventListener('popstate', restore);
      window.removeEventListener('hashchange', restore);
    };
  }, []);
  useEffect(() => {
    if (!message) return;
    const timeout = setTimeout(() => setMessage(''), 4500);
    return () => clearTimeout(timeout);
  }, [message]);
  const act: Action = async (action, data) => {
    const response = await fetch('/api/workspace', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action,
        data: {
          ...data,
          ...([
            'editContent',
            'saveVersion',
            'status',
            'deleteContent',
            'setAttachments',
          ].includes(action)
            ? {
                expectedRevision:
                  state?.contents.find((c) => c.id === data.id)?.revision ?? 0,
              }
            : {}),
        },
      }),
    });
    const result = (await response.json()) as { error?: string };
    if (!response.ok) {
      if (response.status === 409) await reload();
      throw new Error(result.error);
    }
    await reload();
    setMessage(
      action === 'setBrandStatus'
        ? data.status === 'inactive'
          ? 'Marca inativada. Ela saiu das telas e da criação; os dados foram mantidos.'
          : 'Marca reativada.'
        : action === 'deleteBrand'
          ? 'Marca movida para a lixeira. Você pode restaurá-la por 30 dias.'
          : action === 'restoreBrand'
            ? 'Marca restaurada.'
            : action === 'setAttachments'
              ? 'Anexos da peça atualizados.'
              : action === 'saveVersion'
        ? 'Nova versão salva. O histórico foi preservado.'
        : action === 'status'
          ? 'Status atualizado.'
          : 'Alterações salvas.',
    );
  };
  useEffect(() => {
    const context = (
      document as unknown as {
        modelContext?: {
          registerTool: (
            tool: unknown,
            options: { signal: AbortSignal },
          ) => void | Promise<void>;
        };
      }
    ).modelContext;
    if (!context) return;
    const lifecycle = new AbortController();
    Promise.resolve(
      context.registerTool(
        {
          name: 'start_content_creation',
          title: 'Abrir criação de conteúdo',
          description:
            'Abre o formulário de nova pauta no OxyStudio. Não salva nem gera conteúdo.',
          inputSchema: {
            type: 'object',
            properties: {},
            additionalProperties: false,
          },
          annotations: { readOnlyHint: false, untrustedContentHint: false },
          execute: (input: unknown) => {
            if (
              !input ||
              typeof input !== 'object' ||
              Array.isArray(input) ||
              Object.keys(input).length
            )
              throw new Error('Envie um objeto vazio.');
            if (!visible?.brands.length) {
              navigate('Marcas');
              return { opened: true, saved: false };
            }
            setForm({});
            return { opened: true, saved: false };
          },
        },
        { signal: lifecycle.signal },
      ),
    ).catch(() => {});
    return () => lifecycle.abort();
  }, [visible?.brands.length, navigate]);
  const open = (c: Content) => {
    navigate('Studio', { id: c.id });
  };
  const create = (date?: string, brandId?: string) => {
    if (!visible?.brands.length) {
      navigate('Marcas');
      return;
    }
    setForm({ date, brandId });
  };
  const library = (id: string) => {
    setLibraryBrand(id);
    navigate('Biblioteca', { brand: id });
  };
  const item = visible?.contents.find((c) => c.id === selected);
  if (clientToken) return <ClientBoard token={clientToken} />;
  if (inviteToken) return <AcceptInvite token={inviteToken} />;
  if (loginRequired) return <Login />;
  const role = state?.user?.role;
  const badge = visible?.contents.filter((c) => c.status === 'APROVAÇÃO').length || 0;
  const sideNav = (mini: boolean, onPick?: () => void) => (
    <>
      {!mini && (
        <div className="oxy-side-top">
          <WorkspaceMenu state={state} reload={reload} />
        </div>
      )}
      {GROUPS.map((g) => {
        const items = g.items.filter((name) => name !== 'Integrações' || !state || can(role, 'manage'));
        if (!items.length) return null;
        return (
          <div key={g.label} className="oxy-nav-group" data-oxyhub-section={g.label}>
            {!mini && <span className="oxy-nav-label">{g.label}</span>}
            {items.map((name) => {
              const Icon = ICON_OF[name];
              const active = view === name || (view === 'Studio' && name === 'Criar');
              if (name === 'Calendário')
                return (
                  <a key={name} className="oxy-nav-link" data-oxyhub-item="Calendário" href={`${HUB_URL}/calendario`} title={mini ? 'Calendário (OxyCalendar)' : 'Abre o OxyCalendar'}>
                    <Icon size={18} />
                    {!mini && <span>{name}</span>}
                    {!mini && <ArrowUpRight size={14} className="text-[#737985]" aria-hidden />}
                  </a>
                );
              return (
                <button
                  key={name}
                  className="oxy-nav-link"
                  data-oxyhub-item={name}
                  aria-current={active ? 'page' : undefined}
                  title={mini ? name : undefined}
                  onClick={() => { navigate(name); onPick?.(); }}
                >
                  <Icon size={18} />
                  {!mini && <span>{name}</span>}
                  {!mini && name === 'Produção' && badge > 0 && <span className="nav-badge" data-oxyhub-badge>{badge}</span>}
                </button>
              );
            })}
          </div>
        );
      })}
    </>
  );
  return (
    <div className="oxy-app">
      <header className="glass-bar oxy-topbar">
        <button className="glass-btn oxy-menu-btn" aria-label="Abrir menu" onClick={() => setMenuOpen(true)}>
          <MenuIcon size={20} />
        </button>
        <a className="oxy-brand embed-hide" href={HUB_URL} aria-label="Oxyhub · tela inicial" title="Tela inicial do Oxyhub">
          <Image unoptimized width={107} height={33} src="/oxyhub-logo.svg" alt="Oxyhub" className="oxy-logo" priority />
        </a>
        <button className="oxy-brand embed-hide" onClick={() => navigate('Criar')} aria-label="Ir para Criar, no OxyStudio">
          <span className="oxy-product">OxyStudio</span>
        </button>
        {state && <div className="embed-only"><ClientPicker state={state} /></div>}
        <div className="oxy-spacer" />
        <Input
          type="month"
          aria-label="Mês do workspace"
          className="month-input"
          value={month}
          onChange={(e) => {
            if (/^\d{4}-(0[1-9]|1[0-2])$/.test(e.target.value)) setMonth(e.target.value);
            const [path, query] = window.location.hash.split('?');
            const params = new URLSearchParams(query || '');
            params.set('month', e.target.value);
            window.history.replaceState(null, '', (path || '#Dashboard') + '?' + params.toString());
          }}
        />
        {state && role !== 'APROVADOR' && <span className="embed-hide"><OxyhubSwitcher /></span>}
        {state && <Notifications />}
        {state?.user && (
          <>
            <button className="oxy-user embed-hide" onClick={() => navigate('Configurações')} title={role ? roleLabels[role] : undefined}>
              {state.user.name?.split(' ')[0] || 'Minha conta'}
            </button>
            <button
              className="glass-btn oxy-out embed-hide"
              aria-label="Sair"
              title="Sair"
              onClick={async () => {
                const response = await fetch('/api/session', { method: 'DELETE' });
                if (response.ok) (window.top ?? window).location.href = HUB_SIGN_OUT;
                else setError('Não foi possível sair. Tente novamente.');
              }}
            >
              <LogOut size={18} />
            </button>
          </>
        )}
      </header>
      <div className="oxy-body">
        <nav data-oxyhub-nav aria-label="Menu principal" className={'glass oxy-side' + (collapsed ? ' collapsed' : '')}>
          {sideNav(collapsed)}
          <button className="oxy-nav-link oxy-toggle" onClick={toggleCollapsed} aria-label={collapsed ? 'Expandir menu' : 'Recolher menu'}>
            {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
            {!collapsed && <span>Recolher</span>}
          </button>
        </nav>
        {menuOpen && (
          <div className="oxy-sheet-backdrop" onClick={() => setMenuOpen(false)}>
            <div className="glass-strong oxy-sheet" role="dialog" aria-modal="true" aria-label="Menu" onClick={(e) => e.stopPropagation()}>
              <button className="oxy-nav-link oxy-sheet-close" onClick={() => setMenuOpen(false)} aria-label="Fechar menu">
                <X size={18} />
              </button>
              {sideNav(false, () => setMenuOpen(false))}
            </div>
          </div>
        )}
        <div className="oxy-main-col">
        <main className="workspace-main">
          {role === 'APROVADOR' && (
            <p className="notice role-notice">
              Seu acesso é de <strong>aprovador</strong>: você pode ver as peças,
              comentar, aprovar ou pedir alteração. Abra uma peça em
              Aprovações para decidir.
            </p>
          )}
          {error ? (
            <div className="notice error" role="alert">
              {error}
              <button
                className="outline-btn"
                onClick={() => reload().catch((e) => setError(e.message))}
              >
                Tentar novamente
              </button>
            </div>
          ) : loading || !state || !visible ? (
            <output className="loading-state">
              <LoaderCircle className="animate-spin" /> Abrindo seu workspace…
            </output>
          ) : !visible.brands.length &&
            !['Marcas', 'Configurações', 'Integrações'].includes(view) ? (
            state.brands.length ? (
              <section className="panel">
                <p className="eyebrow">MARCAS INATIVAS</p>
                <h1>Todas as marcas estão inativas</h1>
                <p className="muted">
                  Reative uma marca ou cadastre uma nova para voltar a planejar
                  e criar.
                </p>
                <button
                  type="button"
                  className="create-btn"
                  onClick={() => navigate('Marcas')}
                >
                  Ir para Marcas
                </button>
              </section>
            ) : (
            <section className="panel">
              <p className="eyebrow">COMECE AQUI</p>
              <h1>Seu workspace está pronto para a primeira marca</h1>
              <p className="muted">
                Cadastre a identidade, os pilares e os arquivos da marca para
                começar o planejamento e a criação.
              </p>
              <button
                type="button"
                className="create-btn"
                aria-label="Cadastrar primeira marca"
                onClick={() => navigate('Marcas')}
              >
                Cadastrar primeira marca
              </button>
            </section>
            )
          ) : view === 'Criar' ? (
            <Create state={visible} act={act} reload={reload} />
          ) : view === 'Video & Motion' ? (
            <VideoMotion state={visible} act={act} reload={reload} />
          ) : view === 'Brandbook' ? (
            <Brandbook state={visible} act={act} reload={reload} />
          ) : view === 'Apresentações' ? (
            <Presentations state={visible} reload={reload} />
          ) : view === 'Dashboard' ? (
            <Dashboard
              state={visible}
              month={month}
              open={open}
              navigate={navigate}
            />
          ) : view === 'Marcas' ? (
            <Brands
              state={state}
              act={act}
              open={open}
              reload={reload}
              month={month}
              create={create}
            />
          ) : view === 'Biblioteca' ? (
            <LibraryView
              state={visible}
              act={act}
              reload={reload}
              initialBrand={libraryBrand}
            />
          ) : view === 'Pautas' ? (
            <OxyPlanningInbox
              state={visible}
              role={role}
              reload={reload}
              openId={(id) => navigate('Studio', { id })}
            />
          ) : view === 'Calendário' ? (
            <PlanningCalendar
              key={month}
              state={visible}
              month={month}
              openId={(id) => navigate('Studio', { id })}
              goPautas={() => navigate('Pautas')}
            />
          ) : view === 'Produção' || view === 'Aprovações' ? (
            <Production
              state={visible}
              month={month}
              act={act}
              open={(id) => navigate('Studio', { id })}
            />
          ) : view === 'Conteúdos' ? (
            <Contents
              act={act}
              reload={reload}
              key={view}
              state={visible}
              month={month}
              open={open}
              create={create}
              approvals={view === 'Aprovações'}
            />
          ) : view === 'Studio' && !item && selected ? (
            <section className="panel" role="alert">
              <h1>Conteúdo não encontrado</h1>
              <p className="muted">
                Este conteúdo não existe, foi movido para a lixeira ou pertence
                a outro workspace.
              </p>
              <button className="outline-btn" onClick={() => navigate('Conteúdos')}>
                Ir para Conteúdos
              </button>
            </section>
          ) : view === 'Studio' && item ? (
            <Studio
              reload={reload}
              key={
                item.id +
                '-' +
                visible.versions.filter((v) => v.contentId === item.id).length
              }
              state={visible}
              item={item}
              act={act}
              back={() =>
                navigate('Marcas', { brand: item.brandId, tab: 'contents' })
              }
              edit={(c) => setForm({ initial: c })}
              library={library}
              onDirtyChange={setStudioDirty}
            />
          ) : view === 'Integrações' ? (
            <Integrations state={visible} />
          ) : view === 'Configurações' ? (
            <Settings state={state} reload={reload} />
          ) : (
            <Contents state={visible} month={month} open={open} create={create} act={act} reload={reload} />
          )}
        </main>
        </div>
      </div>
      {form && visible && (
        <ContentForm
          state={visible}
          {...form}
          act={act}
          onClose={() => setForm(null)}
          onSaved={(date) => {
            // Follow the piece to its month so it never "disappears".
            const target = date.slice(0, 7);
            if (/^\d{4}-(0[1-9]|1[0-2])$/.test(target) && target !== month) {
              setMonth(target);
              const [path, query] = window.location.hash.split('?');
              const params = new URLSearchParams(query || '');
              params.set('month', target);
              window.history.replaceState(
                null,
                '',
                (path || '#Dashboard') + '?' + params.toString(),
              );
              setMessage(
                'Pauta salva em ' +
                  new Date(date + 'T12:00:00').toLocaleDateString('pt-BR', {
                    month: 'long',
                    year: 'numeric',
                  }) +
                  '. Mostrando esse mês.',
              );
            }
          }}
        />
      )}{' '}
      <AlertDialog
        open={!!pendingNav}
        onOpenChange={(open) => !open && setPendingNav(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Sair sem salvar?</AlertDialogTitle>
            <AlertDialogDescription>
              Há textos ou arte alterados no Studio que ainda não viraram uma
              nova versão. Se sair agora, essas alterações serão perdidas.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Continuar editando</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                const next = pendingNav;
                setPendingNav(null);
                setStudioDirty(false);
                if (next) go(next.view, next.details);
              }}
            >
              Descartar e sair
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {message && (
        <output className="save-notice">
          {message}
          <button aria-label="Fechar aviso" onClick={() => setMessage('')}>
            <X size={14} />
          </button>
        </output>
      )}
    </div>
  );
}
