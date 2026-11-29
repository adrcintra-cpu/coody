import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultKnowledge, knowledgeForAI, parseDeck, parseKnowledge } from '../lib/presentations.ts';

test('base de conhecimento: semente do OxyProposal e limites', () => {
  const kb = defaultKnowledge();
  assert.equal(kb.company, 'Oxycom');
  assert.ok(kb.lines.length >= 15);
  const p = parseKnowledge({ about: 'x'.repeat(9000), lines: [{ name: 'Marketing', services: ['A', '', 'B'] }] });
  assert.equal(p.about.length, 4000);
  assert.deepEqual(p.lines, [{ name: 'Marketing', description: '', services: ['A', 'B'] }]);
  assert.equal(knowledgeForAI(p, 'Marketing').linhaEscolhida.nome, 'Marketing');
});
test('apresentação: tipos de lâmina e imagem só da biblioteca', () => {
  const d = parseDeck({ slides: [{ kind: 'x', title: 'T', image: 'https://evil' }, { kind: 'capa', image: '/api/assets/00000000-0000-0000-0000-000000000000' }] }, { id: '1', createdAt: 'a', createdBy: 'b' });
  assert.equal(d.slides[0].kind, 'topicos');
  assert.equal(d.slides[0].image, '');
  assert.equal(d.slides[1].image, '/api/assets/00000000-0000-0000-0000-000000000000');
});

test('catalog: 18 lines with descriptions, merge keeps edits', async () => {
  const m = await import('../lib/presentations.ts');
  const kb = m.defaultKnowledge();
  assert.equal(kb.lines.length, 18);
  assert.ok(kb.lines.every((l) => l.description && l.services.length));
  const saved = { ...kb, lines: [{ name: 'Minha linha', description: 'x', services: ['a'] }, { ...kb.lines[0], description: 'editada', services: ['Custom'] }] };
  const merged = m.mergeCatalog(m.parseKnowledge(saved));
  assert.equal(merged.lines.length, 19);
  assert.equal(merged.lines[1].description, 'editada');
  assert.ok(merged.lines[1].services.includes('Custom') && merged.lines[1].services.length === kb.lines[0].services.length + 1);
});
