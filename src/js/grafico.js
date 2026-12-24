// Grafico SVG delle prossime ore: linea della temperatura e barre della pioggia.
// Restituisce una stringa SVG; i valori sono numeri e le etichette vengono da tempo.js.

const W = 320;
const H = 180;
const MARGINE = { sx: 34, dx: 10, su: 14, giu: 26 };

function arrotonda(n) {
  return Math.round(n * 10) / 10;
}

// punti: [{ etichetta: "14:00", temperatura: 12.3, precipitazione: 0.4 }], unita: "°C" o "°F"
export function creaGraficoSvg(punti, unita = '°C') {
  if (!Array.isArray(punti) || punti.length < 2) return '';
  const temperature = punti.map((p) => p.temperatura).filter((t) => typeof t === 'number');
  if (temperature.length === 0) return '';

  const tMin = Math.min(...temperature);
  const tMax = Math.max(...temperature);
  const pMax = Math.max(1, ...punti.map((p) => p.precipitazione ?? 0));
  const areaW = W - MARGINE.sx - MARGINE.dx;
  const areaH = H - MARGINE.su - MARGINE.giu;
  const passo = areaW / (punti.length - 1);
  const x = (i) => MARGINE.sx + i * passo;
  const spanT = tMax - tMin || 1;
  const y = (t) => MARGINE.su + areaH - ((t - tMin) / spanT) * areaH;
  const altezzaBarra = (mm) => ((mm ?? 0) / pMax) * areaH;

  const barre = punti
    .map((p, i) => {
      const h = altezzaBarra(p.precipitazione);
      if (h <= 0) return '';
      const larghezza = Math.max(3, passo * 0.5);
      return `<rect class="grafico-pioggia" x="${arrotonda(x(i) - larghezza / 2)}" y="${arrotonda(MARGINE.su + areaH - h)}" width="${arrotonda(larghezza)}" height="${arrotonda(h)}" rx="1.5"/>`;
    })
    .join('');

  const coordinate = punti
    .map((p, i) => (typeof p.temperatura === 'number' ? { x: x(i), y: y(p.temperatura), t: p.temperatura } : null))
    .filter(Boolean);
  const linea = coordinate.map((c, i) => `${i === 0 ? 'M' : 'L'}${arrotonda(c.x)} ${arrotonda(c.y)}`).join(' ');
  const pallini = coordinate
    .map((c) => `<circle class="grafico-punto" cx="${arrotonda(c.x)}" cy="${arrotonda(c.y)}" r="2.6"/>`)
    .join('');

  const etichetteX = punti
    .map((p, i) => (i % 3 === 0 ? `<text class="grafico-asse" x="${arrotonda(x(i))}" y="${H - 8}" text-anchor="middle">${p.etichetta}</text>` : ''))
    .join('');

  const etichetteY = [
    `<text class="grafico-asse" x="${MARGINE.sx - 6}" y="${MARGINE.su + 4}" text-anchor="end">${Math.round(tMax)}${unita}</text>`,
    `<text class="grafico-asse" x="${MARGINE.sx - 6}" y="${MARGINE.su + areaH + 4}" text-anchor="end">${Math.round(tMin)}${unita}</text>`,
  ].join('');

  const riepilogo = `Temperature da ${Math.round(tMin)} a ${Math.round(tMax)}${unita} nelle prossime ore`;

  return `<svg class="grafico" viewBox="0 0 ${W} ${H}" role="img" aria-label="${riepilogo}" preserveAspectRatio="xMidYMid meet"><line class="grafico-griglia" x1="${MARGINE.sx}" x2="${W - MARGINE.dx}" y1="${MARGINE.su}" y2="${MARGINE.su}"/><line class="grafico-griglia" x1="${MARGINE.sx}" x2="${W - MARGINE.dx}" y1="${MARGINE.su + areaH}" y2="${MARGINE.su + areaH}"/>${barre}<path class="grafico-linea" d="${linea}" fill="none"/>${pallini}${etichetteY}${etichetteX}</svg>`;
}
