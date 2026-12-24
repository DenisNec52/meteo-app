import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  urlPrevisione, urlGeocoding, normalizzaPrevisione, normalizzaLuoghi, ErroreRisposta,
} from '../src/js/meteo.js';

const leggi = async (nome) => JSON.parse(await readFile(new URL(`./fixtures/${nome}`, import.meta.url), 'utf8'));

test('l\'URL della previsione chiede il fuso della città e i campi usati', () => {
  const url = new URL(urlPrevisione(45.46, 9.19));
  assert.equal(url.origin, 'https://api.open-meteo.com');
  assert.equal(url.searchParams.get('timezone'), 'auto');
  assert.equal(url.searchParams.get('latitude'), '45.46');
  assert.match(url.searchParams.get('hourly'), /precipitation/);
  assert.match(url.searchParams.get('daily'), /sunrise/);
});

test('l\'URL di geocoding è in italiano e limitato', () => {
  const url = new URL(urlGeocoding('Reggio Emilia'));
  assert.equal(url.origin, 'https://geocoding-api.open-meteo.com');
  assert.equal(url.searchParams.get('name'), 'Reggio Emilia');
  assert.equal(url.searchParams.get('language'), 'it');
  assert.equal(url.searchParams.get('count'), '6');
});

test('una risposta reale di previsione diventa dati puliti nel fuso della città', async () => {
  const dati = normalizzaPrevisione(await leggi('previsione-milano.json'));
  assert.equal(dati.fuso, 'Europe/Rome');
  assert.equal(dati.giornaliera.length, 7);
  assert.equal(typeof dati.attuale.temperatura, 'number');
  assert.equal(dati.oraria.length, 24);
  // Il primo punto è l'ora corrente della città, non l'ora del browser.
  assert.equal(dati.oraria[0].ora.slice(0, 13), dati.attuale.ora.slice(0, 13));
  assert.match(dati.giornaliera[0].alba, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/);
});

test('le ore partono da quella corrente e sono consecutive', async () => {
  const dati = normalizzaPrevisione(await leggi('previsione-milano.json'));
  for (let i = 1; i < dati.oraria.length; i++) {
    assert.ok(dati.oraria[i].ora > dati.oraria[i - 1].ora);
  }
});

test('una risposta senza campi richiesti dà ErroreRisposta', async () => {
  const json = await leggi('previsione-milano.json');
  const senzaOrario = structuredClone(json);
  delete senzaOrario.hourly;
  assert.throws(() => normalizzaPrevisione(senzaOrario), ErroreRisposta);
  assert.throws(() => normalizzaPrevisione(null), ErroreRisposta);
  assert.throws(() => normalizzaPrevisione('ciao'), ErroreRisposta);
});

test('temperatura attuale non numerica viene rifiutata', async () => {
  const json = structuredClone(await leggi('previsione-milano.json'));
  json.current.temperature_2m = 'molto caldo';
  assert.throws(() => normalizzaPrevisione(json), ErroreRisposta);
});

test('valori mancanti nelle serie diventano null, la precipitazione 0', async () => {
  const json = structuredClone(await leggi('previsione-milano.json'));
  json.hourly.temperature_2m = json.hourly.temperature_2m.map(() => null);
  json.hourly.precipitation = json.hourly.precipitation.map(() => null);
  const dati = normalizzaPrevisione(json);
  assert.equal(dati.oraria[0].temperatura, null);
  assert.equal(dati.oraria[0].precipitazione, 0);
});

test('risposta di geocoding reale: luoghi puliti', async () => {
  const luoghi = normalizzaLuoghi(await leggi('geocoding-milano.json'));
  assert.ok(luoghi.length > 0);
  assert.equal(luoghi[0].nome, 'Milano');
  assert.equal(luoghi[0].paese, 'Italia');
  assert.equal(typeof luoghi[0].lat, 'number');
  assert.equal(luoghi[0].fuso, 'Europe/Rome');
});

test('ricerca senza risultati: lista vuota, non errore', () => {
  assert.deepEqual(normalizzaLuoghi({ generationtime_ms: 0.4 }), []);
  assert.deepEqual(normalizzaLuoghi({ results: [{ name: 'Senza coordinate' }] }), []);
  assert.throws(() => normalizzaLuoghi(undefined), ErroreRisposta);
});
