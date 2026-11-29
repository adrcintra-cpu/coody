import test from 'node:test';
import assert from 'node:assert/strict';
import { contrast, fontFaceWeight, fontMeta, formatFontDescription, formatPalette, guessFont, logoVariant, normalizeHex, parsePalette, sniffFont, withLogoVariant } from '../lib/brand-kit.ts';

test('fonte: reconhece o tipo pelo conteúdo', () => {
  assert.equal(sniffFont(new Uint8Array([0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0])), 'font/ttf');
  assert.equal(sniffFont(new TextEncoder().encode('OTTO00000000')), 'font/otf');
  assert.equal(sniffFont(new TextEncoder().encode('wOF200000000')), 'font/woff2');
  assert.equal(sniffFont(new TextEncoder().encode('%PDF-1.7 xxx')), null);
});
test('fonte: família, peso e estilo pelo nome do arquivo', () => {
  assert.deepEqual(guessFont('Montserrat-SemiBoldItalic.ttf'), { family: 'Montserrat', weight: 600, style: 'italic' });
  assert.deepEqual(guessFont('OpenSans-Regular.woff2'), { family: 'Open Sans', weight: 400, style: 'normal' });
  assert.equal(guessFont('Inter-ExtraBold.otf').weight, 800);
});
test('fonte: descrição ida e volta e faixa de peso por uso', () => {
  const d = formatFontDescription({ role: 'Títulos', weight: 700, style: 'italic' });
  const m = fontMeta({ name: 'Krona One', description: d, aiNotes: 'OFL' });
  assert.equal(m.role, 'Títulos');
  assert.equal(m.weight, 700);
  assert.equal(m.style, 'italic');
  assert.equal(m.license, 'OFL');
  assert.equal(fontFaceWeight(m), '600 900');
  assert.equal(fontFaceWeight({ ...m, role: 'Textos' }), '100 500');
  assert.equal(fontFaceWeight({ ...m, role: 'Todos os textos', weight: 400 }), '400');
});
test('paleta: lê texto livre antigo e grava com a primária primeiro', () => {
  const p = parsePalette('#FFF, #111111\nazul #2563eb');
  assert.deepEqual(p.map((c) => c.hex), ['#ffffff', '#111111', '#2563eb']);
  assert.equal(p[0].role, 'Primária');
  const out = formatPalette([{ role: 'Fundo', hex: '#fff' }, { role: 'Primária', hex: '4700ff' }]);
  assert.equal(out, 'Primária: #4700ff\nFundo: #ffffff');
  assert.deepEqual(parsePalette(out), [{ role: 'Primária', hex: '#4700ff' }, { role: 'Fundo', hex: '#ffffff' }]);
  assert.equal(normalizeHex('xyz'), null);
});
test('contraste WCAG', () => {
  assert.equal(Math.round(contrast('#000000', '#ffffff')), 21);
  assert.ok(contrast('#777777', '#ffffff') < 4.5);
});
test('logo: versão na descrição sem perder o resto', () => {
  const d = withLogoVariant('Usar com respiro', 'Negativa');
  assert.equal(d, 'Versão: Negativa · Usar com respiro');
  assert.equal(logoVariant({ description: d }), 'Negativa');
  assert.equal(withLogoVariant(d, 'Símbolo'), 'Versão: Símbolo · Usar com respiro');
  assert.equal(withLogoVariant(d, null), 'Usar com respiro');
});
