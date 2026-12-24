import test from 'node:test';
import assert from 'node:assert/strict';
import { descriviMeteo, direzioneVento, cInF } from '../src/js/formato.js';

const ICONE = { sole: [0, 1], 'poco-nuvoloso': [2], nuvoloso: [3], nebbia: [45, 48],
  pioggia: [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82], neve: [71, 73, 75, 77, 85, 86], temporale: [95, 96, 99] };

test('ogni codice WMO ha testo e icona', () => {
  for (const [icona, codici] of Object.entries(ICONE)) for (const c of codici) {
    const r = descriviMeteo(c);
    assert.equal(r.icona, icona, `codice ${c}`);
    assert.ok(r.testo.length > 2);
  }
});
test('codici sconosciuti', () => {
  for (const c of [4, -1, 100, null, undefined, 'x']) assert.equal(descriviMeteo(c).icona, 'sconosciuto');
});
test('direzione del vento', () => {
  for (const [g, a] of [[0, 'N'], [45, 'NE'], [90, 'E'], [135, 'SE'], [180, 'S'], [225, 'SO'], [270, 'O'], [315, 'NO'], [360, 'N'], [22, 'N'], [23, 'NE'], [338, 'N'], [-90, 'O']])
    assert.equal(direzioneVento(g), a, `${g} gradi`);
});
test('gradi Fahrenheit', () => {
  assert.equal(cInF(0), 32); assert.equal(cInF(100), 212); assert.equal(cInF(-40), -40);
});
