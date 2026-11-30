'use client';
import { useEffect, useState } from 'react';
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
