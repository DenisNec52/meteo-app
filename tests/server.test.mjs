import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { creaGestoreStatico, CSP } from '../server/statici.js';

const radice = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src');
let server;
let base;

before(async () => {
  server = http.createServer(creaGestoreStatico(radice));
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => new Promise((r) => server.close(r)));

// Richiesta con il percorso esatto (fetch normalizzerebbe i "..").
function richiesta(percorso, metodo = 'GET') {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port: server.address().port, path: percorso, method: metodo }, (res) => {
      let corpo = '';
      res.setEncoding('utf8');
      res.on('data', (d) => { corpo += d; });
      res.on('end', () => resolve({ stato: res.statusCode, intestazioni: res.headers, corpo }));
    });
    req.on('error', reject);
    req.end();
  });
}

test('la home serve index.html con la CSP e le intestazioni di sicurezza', async () => {
  const r = await richiesta('/');
  assert.equal(r.stato, 200);
  assert.match(r.intestazioni['content-type'], /text\/html/);
  assert.equal(r.intestazioni['content-security-policy'], CSP);
  assert.equal(r.intestazioni['x-content-type-options'], 'nosniff');
  assert.match(r.corpo, /<title>Meteo<\/title>/);
});

test('la CSP ammette solo se stessa e gli host Open-Meteo', () => {
  assert.match(CSP, /connect-src 'self' https:\/\/api\.open-meteo\.com https:\/\/geocoding-api\.open-meteo\.com/);
  assert.doesNotMatch(CSP, /unsafe-inline|unsafe-eval|\*/);
});

test('i file statici hanno il tipo giusto', async () => {
  assert.match((await richiesta('/css/app.css')).intestazioni['content-type'], /text\/css/);
  assert.match((await richiesta('/js/app.js')).intestazioni['content-type'], /text\/javascript/);
});

test('file inesistenti e cartelle danno 404', async () => {
  assert.equal((await richiesta('/non-esiste.js')).stato, 404);
  assert.equal((await richiesta('/js')).stato, 404);
});

test('non si esce dalla cartella src, nemmeno con percorsi codificati', async () => {
  assert.equal((await richiesta('/%2e%2e/server.js')).stato, 404);
  assert.equal((await richiesta('/%2e%2e/%2e%2e/package.json')).stato, 404);
  assert.equal((await richiesta('/..%5c..%5cpackage.json')).stato, 404);
  assert.equal((await richiesta('/%E0%A4%A')).stato, 404);
});

test('solo GET e HEAD: altri metodi danno 405', async () => {
  const r = await richiesta('/', 'POST');
  assert.equal(r.stato, 405);
  assert.equal(r.intestazioni.allow, 'GET, HEAD');
});
