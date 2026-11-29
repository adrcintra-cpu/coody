import test from 'node:test';
import assert from 'node:assert/strict';
import { colorCodes, defaultBrandbook, parseBrandbook } from '../lib/brandbook.ts';

test('cores: HEX, RGB e CMYK', () => {
  assert.deepEqual(colorCodes('#1da1f2'), { hex: '#1DA1F2', rgb: '29 161 242', cmyk: '88 33 0 5' });
  assert.equal(colorCodes('#000000').cmyk, '0 0 0 100');
});
test('textos: padrão do cadastro e limites ao salvar', () => {
  const base = defaultBrandbook({ name: 'X', description: 'Agência', voice: 'Direto', forbidden: 'gírias', website: 'x.com' });
  assert.equal(base.intro, 'Agência');
  assert.match(base.voiceAbout, /Evitamos: gírias/);
  assert.equal(base.closing, 'x.com');
  const b = parseBrandbook({ intro: 'a'.repeat(5000), clearSpace: 999, minSize: 'x' }, base);
  assert.equal(b.intro.length, 1500);
  assert.equal(b.clearSpace, 200);
  assert.equal(b.minSize, 24);
  assert.equal(b.logoRules, base.logoRules);
});
