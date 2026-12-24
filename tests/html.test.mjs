import test from 'node:test';
import assert from 'node:assert/strict';
import { escapa } from '../src/js/html.js';

test('i caratteri pericolosi vengono resi testo', () => {
  assert.equal(escapa('<img src=x onerror="alert(1)">'), '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;');
  assert.equal(escapa("L'Aquila & co"), 'L&#39;Aquila &amp; co');
});

test('valori non stringa diventano testo', () => {
  assert.equal(escapa(42), '42');
});
