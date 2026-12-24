import test from 'node:test';
import assert from 'node:assert/strict';
import { creaGraficoSvg } from '../src/js/grafico.js';

const punti = Array.from({ length: 24 }, (_, i) => ({
  etichetta: `${String(i).padStart(2, '0')}:00`,
  temperatura: 5 + Math.sin(i / 4) * 4,
  precipitazione: i >= 10 && i <= 13 ? 1.5 : 0,
}));

test('con meno di due punti non disegna nulla', () => {
  assert.equal(creaGraficoSvg([]), '');
  assert.equal(creaGraficoSvg([punti[0]]), '');
  assert.equal(creaGraficoSvg(null), '');
});

test('disegna linea, punti, barre della pioggia e riepilogo accessibile', () => {
  const svg = creaGraficoSvg(punti, '°C');
  assert.match(svg, /^<svg class="grafico"/);
  assert.equal((svg.match(/class="grafico-punto"/g) || []).length, 24);
  assert.equal((svg.match(/class="grafico-pioggia"/g) || []).length, 4);
  assert.match(svg, /aria-label="Temperature da -?\d+ a -?\d+°C/);
});

test('punti senza temperatura vengono saltati senza rompere il grafico', () => {
  const misti = punti.map((p, i) => (i % 2 ? { ...p, temperatura: null } : p));
  const svg = creaGraficoSvg(misti);
  assert.equal((svg.match(/class="grafico-punto"/g) || []).length, 12);
  assert.doesNotMatch(svg, /NaN/);
});

test('tutte le temperature uguali non producono NaN', () => {
  const piatto = punti.map((p) => ({ ...p, temperatura: 7 }));
  assert.doesNotMatch(creaGraficoSvg(piatto), /NaN|Infinity/);
});

test('nessuna pioggia: nessuna barra', () => {
  const asciutto = punti.map((p) => ({ ...p, precipitazione: 0 }));
  assert.doesNotMatch(creaGraficoSvg(asciutto), /grafico-pioggia/);
});
