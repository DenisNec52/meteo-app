import test from 'node:test';
import assert from 'node:assert/strict';
import { svgIcona, NOMI_ICONE } from '../src/js/icone.js';

const ATTESE = ['sole', 'poco-nuvoloso', 'nuvoloso', 'nebbia', 'pioggia', 'neve', 'temporale', 'sconosciuto'];

test('le 8 icone previste esistono tutte', () => {
  assert.deepEqual([...NOMI_ICONE].sort(), [...ATTESE].sort());
});

test('ogni icona è un SVG accessibile con la sua classe', () => {
  for (const nome of ATTESE) {
    const svg = svgIcona(nome);
    assert.match(svg, /^<svg /);
    assert.ok(svg.includes(`icona-${nome}`), nome);
    assert.match(svg, /role="img"/);
    assert.doesNotMatch(svg, /<script|on\w+=/i);
  }
});

test('un nome sconosciuto ricade su sconosciuto e non viene inserito nell\'HTML', () => {
  const svg = svgIcona('<img src=x onerror=1>');
  assert.ok(svg.includes('icona-sconosciuto'));
  assert.doesNotMatch(svg, /onerror/);
});
