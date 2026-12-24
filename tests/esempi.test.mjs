import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ESEMPI } from '../src/js/esempi.js';
import { chiaveLuogo } from '../src/js/stato.js';

test('le città di esempio hanno dati completi e chiavi diverse', () => {
  for (const c of ESEMPI) {
    assert.ok(c.nome && c.regione && c.paese && c.fuso);
    assert.ok(Math.abs(c.lat) <= 90 && Math.abs(c.lon) <= 180);
  }
  assert.equal(new Set(ESEMPI.map(chiaveLuogo)).size, ESEMPI.length);
});
