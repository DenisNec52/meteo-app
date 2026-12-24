// Orari e date come stanno nella stringa della città: niente fuso del browser.

const GIORNI = ['dom', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab'];
const MESI = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];

// "2026-12-24T14:00" -> "14:00"
export function oraDi(stringa) {
  return stringa.slice(11, 16);
}

// "2026-12-24" o "2026-12-24T14:00" -> "gio 24 dic"
export function giornoBreve(stringa) {
  const [anno, mese, giorno] = stringa.slice(0, 10).split('-').map(Number);
  const settimana = new Date(Date.UTC(anno, mese - 1, giorno)).getUTCDay();
  return `${GIORNI[settimana]} ${giorno} ${MESI[mese - 1]}`;
}

// Età di un dato salvato: "adesso", "5 minuti fa", "3 ore fa", "2 giorni fa".
export function etaTesto(salvatoAt, adesso) {
  const minuti = Math.max(0, Math.floor((adesso - salvatoAt) / 60000));
  if (minuti < 1) return 'adesso';
  if (minuti < 60) return `${minuti} ${minuti === 1 ? 'minuto' : 'minuti'} fa`;
  const ore = Math.floor(minuti / 60);
  if (ore < 24) return `${ore} ${ore === 1 ? 'ora' : 'ore'} fa`;
  const giorni = Math.floor(ore / 24);
  return `${giorni} ${giorni === 1 ? 'giorno' : 'giorni'} fa`;
}
