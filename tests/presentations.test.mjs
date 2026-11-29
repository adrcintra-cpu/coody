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
