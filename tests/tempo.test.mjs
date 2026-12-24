import test from 'node:test';
import assert from 'node:assert/strict';
import { oraDi, giornoBreve, etaTesto } from '../src/js/tempo.js';

test('l\'ora si legge dalla stringa della città senza convertirla', () => {
  assert.equal(oraDi('2026-12-24T14:00'), '14:00');
  assert.equal(oraDi('2026-03-01T00:30'), '00:30');
});

test('i giorni in italiano, anche al cambio d\'anno', () => {
  assert.equal(giornoBreve('2026-12-24'), 'gio 24 dic');
  assert.equal(giornoBreve('2027-01-01T08:00'), 'ven 1 gen');
  assert.equal(giornoBreve('2026-07-04'), 'sab 4 lug');
});

test('età del dato salvato', () => {
  const t = Date.UTC(2026, 11, 24, 12, 0);
  assert.equal(etaTesto(t, t), 'adesso');
  assert.equal(etaTesto(t - 60000, t), '1 minuto fa');
  assert.equal(etaTesto(t - 5 * 60000, t), '5 minuti fa');
  assert.equal(etaTesto(t - 60 * 60000, t), '1 ora fa');
  assert.equal(etaTesto(t - 3 * 3600000, t), '3 ore fa');
  assert.equal(etaTesto(t - 26 * 3600000, t), '1 giorno fa');
  assert.equal(etaTesto(t - 49 * 3600000, t), '2 giorni fa');
  assert.equal(etaTesto(t + 1000, t), 'adesso');
});
