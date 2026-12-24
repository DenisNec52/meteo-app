import fs from 'node:fs/promises';
import path from 'node:path';

const TIPI = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

// Solo se stessa origine e i due host Open-Meteo (previsioni e geocoding).
export const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  "connect-src 'self' https://api.open-meteo.com https://geocoding-api.open-meteo.com",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
].join('; ');

const INTESTAZIONI_COMUNI = {
  'Content-Security-Policy': CSP,
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'geolocation=(self), camera=(), microphone=()',
};

function rispondi(res, stato, testo) {
  res.writeHead(stato, { ...INTESTAZIONI_COMUNI, 'Content-Type': 'text/plain; charset=utf-8' });
  res.end(testo);
}

// Restituisce il percorso del file dentro la radice, o null se la richiesta ne esce.
function percorsoSicuro(radice, urlPath) {
  let decodificato;
  try {
    decodificato = decodeURIComponent(urlPath);
  } catch {
    return null;
  }
  const relativo = decodificato === '/' ? '/index.html' : decodificato;
  const percorso = path.join(radice, path.normalize(relativo));
  return percorso.startsWith(radice + path.sep) ? percorso : null;
}

export function creaGestoreStatico(radice) {
  return async function gestisci(req, res) {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.setHeader('Allow', 'GET, HEAD');
      return rispondi(res, 405, 'Metodo non consentito');
    }

    const { pathname } = new URL(req.url, 'http://localhost');
    const file = percorsoSicuro(radice, pathname);
    if (!file) return rispondi(res, 404, 'Non trovato');

    let contenuto;
    try {
      const info = await fs.stat(file);
      if (!info.isFile()) return rispondi(res, 404, 'Non trovato');
      contenuto = await fs.readFile(file);
    } catch {
      return rispondi(res, 404, 'Non trovato');
    }

    const tipo = TIPI[path.extname(file)] ?? 'application/octet-stream';
    res.writeHead(200, {
      ...INTESTAZIONI_COMUNI,
      'Content-Type': tipo,
      'Content-Length': contenuto.length,
      'Cache-Control': 'no-cache',
    });
    res.end(req.method === 'HEAD' ? undefined : contenuto);
  };
}
