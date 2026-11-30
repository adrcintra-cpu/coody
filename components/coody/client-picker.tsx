'use client';
import { useEffect, useRef, useState } from 'react';
import { Check, ChevronsUpDown } from 'lucide-react';
import type { State } from '@/lib/types';

/** Cliente ativo do OxyStudio: escolhido no topo e usado por Criar e Brandbook. */
export const CLIENT_KEY = 'oc.create.brand';
export const CLIENT_EVENT = 'oc:client';

export function setActiveClient(id: string) {
  try {
    localStorage.setItem(CLIENT_KEY, id);
    localStorage.setItem('oc.brandbook.brand', id);
  } catch {
    /* ignora */
  }
  window.dispatchEvent(new CustomEvent(CLIENT_EVENT, { detail: id }));
}

/** Acompanha o cliente escolhido no topo. */
export function useActiveClient(onChange: (id: string) => void) {
  useEffect(() => {
    const h = (e: Event) => onChange((e as CustomEvent<string>).detail);
    window.addEventListener(CLIENT_EVENT, h);
    return () => window.removeEventListener(CLIENT_EVENT, h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

export function ClientPicker({ state }: { state: State }) {
  const brands = state.brands;
  const [id, setId] = useState(() => {
    try {
      const saved = localStorage.getItem(CLIENT_KEY) || '';
      return brands.some((b) => b.id === saved) ? saved : brands[0]?.id || '';
    } catch {
      return brands[0]?.id || '';
    }
  });
  useActiveClient(setId);
  if (!brands.length) return null;
  return (
    <label className="client-picker">
      <span>Escolha o cliente</span>
      <select
        value={id}
        onChange={(e) => {
          setId(e.target.value);
          setActiveClient(e.target.value);
        }}
      >
        {brands.map((b) => (
          <option key={b.id} value={b.id}>
            {b.name}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Seletor de cliente com o logo de cada marca (lista suspensa própria, já que <select> não mostra imagens). */
export function BrandPicker({ state, value, onChange, label = 'Escolha o cliente' }: { state: State; value: string; onChange: (id: string) => void; label?: string }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => wrap.current && !wrap.current.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('pointerdown', close);
    window.addEventListener('keydown', esc);
    return () => {
      window.removeEventListener('pointerdown', close);
      window.removeEventListener('keydown', esc);
    };
  }, [open]);
  const logoOf = (id: string) => {
    const logos = state.assets.filter((a) => a.brandId === id && a.category === 'logo' && /^image\//.test(a.mime));
    return (logos.find((l) => /^Versão: (Principal|Positiva|Horizontal)/.test(l.description || '')) || logos.find((l) => !/^Versão: Negativa/.test(l.description || '')) || logos[0])?.url;
  };
  const Mark = ({ id, name }: { id: string; name: string }) => {
    const url = logoOf(id);
    return <span className="brand-mark">{url ? <img src={url} alt="" /> : name.slice(0, 1).toUpperCase()}</span>;
  };
  const cur = state.brands.find((b) => b.id === value);
  return (
    <div className="brand-picker" ref={wrap}>
      <span className="brand-picker-label">{label}</span>
      <button type="button" className="brand-picker-btn" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((x) => !x)}>
        {cur ? <Mark id={cur.id} name={cur.name} /> : null}
        <strong>{cur?.name || 'Selecione'}</strong>
        <ChevronsUpDown size={16} aria-hidden />
      </button>
      {open ? (
        <ul className="brand-picker-list" role="listbox" aria-label={label}>
          {state.brands.map((b) => (
            <li key={b.id}>
              <button
                type="button"
                role="option"
                aria-selected={b.id === value}
                className={b.id === value ? 'is-on' : ''}
                onClick={() => {
                  onChange(b.id);
                  setOpen(false);
                }}
              >
                <Mark id={b.id} name={b.name} />
                <span>{b.name}</span>
                {b.id === value ? <Check size={16} aria-hidden /> : null}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/** Cartão de marca (logo grande + nome) para a tela de escolha. */
export function BrandCard({ state, id, name, segment, onPick }: { state: State; id: string; name: string; segment?: string; onPick: () => void }) {
  const logos = state.assets.filter((a) => a.brandId === id && a.category === 'logo' && /^image\//.test(a.mime));
  const url = (logos.find((l) => /^Versão: (Principal|Positiva|Horizontal)/.test(l.description || '')) || logos.find((l) => !/^Versão: Negativa/.test(l.description || '')) || logos[0])?.url;
  return (
    <button type="button" className="brand-card" onClick={onPick}>
      <span className="brand-card-logo">{url ? <img src={url} alt="" /> : <b>{name.slice(0, 1).toUpperCase()}</b>}</span>
      <strong>{name}</strong>
      {segment ? <small>{segment}</small> : null}
    </button>
  );
}
