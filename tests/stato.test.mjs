import test from 'node:test';
import assert from 'node:assert/strict';
import {
  chiaveLuogo, salvaPrevisione, leggiPrevisione, leggiPreferiti, commutaPreferito,
  salvaPreferiti, unitaSalvata, salvaUnita,
} from '../src/js/stato.js';

// Storage finto con la stessa interfaccia di localStorage.
function creaStorage() {
  const mappa = new Map();
  return {
    getItem: (k) => (mappa.has(k) ? mappa.get(k) : null),
    setItem: (k, v) => mappa.set(k, String(v)),
    removeItem: (k) => mappa.delete(k),
    _mappa: mappa,
  };
}

const milano = { nome: 'Milano', paese: 'Italia', regione: 'Lombardia', lat: 45.46427, lon: 9.18951, fuso: 'Europe/Rome' };
const roma = { nome: 'Roma', paese: 'Italia', regione: 'Lazio', lat: 41.8919, lon: 12.5113, fuso: 'Europe/Rome' };

test('la chiave del luogo arrotonda le coordinate a tre decimali', () => {
  assert.equal(chiaveLuogo(milano), '45.464,9.190');
});

test('la previsione salvata torna con la sua età', () => {
  const storage = creaStorage();
  assert.equal(leggiPrevisione(storage, milano), null);
  assert.equal(salvaPrevisione(storage, milano, { x: 1 }, 1000), true);
  assert.deepEqual(leggiPrevisione(storage, milano), { salvatoAt: 1000, dati: { x: 1 } });
  assert.equal(leggiPrevisione(storage, roma), null);
});

test('dati salvati corrotti o di forma sbagliata vengono ignorati', () => {
  const storage = creaStorage();
  storage.setItem('meteo:previsione:' + chiaveLuogo(milano), '{non json');
  assert.equal(leggiPrevisione(storage, milano), null);
  storage.setItem('meteo:previsione:' + chiaveLuogo(milano), JSON.stringify({ salvatoAt: 'ieri' }));
  assert.equal(leggiPrevisione(storage, milano), null);
});

test('uno storage che rifiuta la scrittura non fa cadere l\'app', () => {
  const pieno = { getItem: () => null, setItem: () => { throw new Error('QuotaExceeded'); } };
  assert.equal(salvaPrevisione(pieno, milano, {}, 1), false);
  assert.equal(salvaPreferiti(pieno, []), false);
});

test('commutare un preferito aggiunge e poi toglie, senza duplicati', () => {
  let lista = commutaPreferito([], milano);
  assert.equal(lista.length, 1);
  lista = commutaPreferito(lista, { ...milano, lat: 45.4641 });
  assert.equal(lista.length, 0);
  lista = commutaPreferito(lista, roma);
  assert.deepEqual(lista.map((p) => p.nome), ['Roma']);
});

test('i preferiti sono al massimo 20', () => {
  let lista = [];
  for (let i = 0; i < 25; i++) lista = commutaPreferito(lista, { ...roma, lat: i, lon: i });
  assert.equal(lista.length, 20);
});

test('leggendo i preferiti si scartano voci malformate e coordinate fuori range', () => {
  const storage = creaStorage();
  storage.setItem('meteo:preferiti', JSON.stringify([
    roma,
    { nome: 'Strana', lat: 200, lon: 0 },
    { nome: 42, lat: 1, lon: 1 },
    null,
  ]));
  assert.deepEqual(leggiPreferiti(storage).map((p) => p.nome), ['Roma']);
  storage.setItem('meteo:preferiti', '"ciao"');
  assert.deepEqual(leggiPreferiti(storage), []);
});

test('preferiti salvati e riletti sono uguali', () => {
  const storage = creaStorage();
  const lista = commutaPreferito([], roma);
  salvaPreferiti(storage, lista);
  assert.deepEqual(leggiPreferiti(storage), lista);
});

test('l\'unità di temperatura è C per default e si ricorda', () => {
  const storage = creaStorage();
  assert.equal(unitaSalvata(storage), 'C');
  salvaUnita(storage, 'F');
  assert.equal(unitaSalvata(storage), 'F');
  storage.setItem('meteo:unita', '"K"');
  assert.equal(unitaSalvata(storage), 'C');
});
