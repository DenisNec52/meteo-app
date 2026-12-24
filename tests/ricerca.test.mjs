import test from 'node:test';
import assert from 'node:assert/strict';
import { creaSequenza, prossimoIndice, attesaDebounce } from '../src/js/ricerca.js';

test('una risposta vecchia non vale più dopo una richiesta nuova', () => {
  const seq = creaSequenza();
  const prima = seq.nuova();
  const dopo = seq.nuova();
  assert.equal(seq.attuale(prima), false);
  assert.equal(seq.attuale(dopo), true);
});

test('annullare invalida la richiesta in corso', () => {
  const seq = creaSequenza();
  const id = seq.nuova();
  seq.annulla();
  assert.equal(seq.attuale(id), false);
});

test('frecce su e giù con avvolgimento, nessuna voce quando la lista è vuota', () => {
  assert.equal(prossimoIndice(-1, 'giu', 3), 0);
  assert.equal(prossimoIndice(0, 'giu', 3), 1);
  assert.equal(prossimoIndice(2, 'giu', 3), 0);
  assert.equal(prossimoIndice(-1, 'su', 3), 2);
  assert.equal(prossimoIndice(0, 'su', 3), 2);
  assert.equal(prossimoIndice(0, 'giu', 0), -1);
});

test('il debounce chiama la funzione una sola volta con l\'ultimo valore', async () => {
  const chiamate = [];
  const d = attesaDebounce((v) => chiamate.push(v), 20);
  d('a'); d('ab'); d('abc');
  await new Promise((r) => setTimeout(r, 60));
  assert.deepEqual(chiamate, ['abc']);
});

test('il debounce annullato non chiama più nulla', async () => {
  const chiamate = [];
  const d = attesaDebounce((v) => chiamate.push(v), 20);
  d('x');
  d.annulla();
  await new Promise((r) => setTimeout(r, 40));
  assert.deepEqual(chiamate, []);
});
