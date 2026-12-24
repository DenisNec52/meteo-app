// Dati salvati in localStorage (previsioni e preferiti). Lo storage si passa dall'esterno: nei test è una Map.

const PREFISSO = 'meteo:';

function leggiJson(storage, chiave) {
  try {
    const grezzo = storage.getItem(chiave);
    return grezzo === null ? null : JSON.parse(grezzo);
  } catch {
    return null;
  }
}

function scriviJson(storage, chiave, valore) {
  try {
    storage.setItem(chiave, JSON.stringify(valore));
    return true;
  } catch {
    // Storage pieno o disattivato: l'app funziona lo stesso, senza salvataggio.
    return false;
  }
}

export function chiaveLuogo(luogo) {
  return `${luogo.lat.toFixed(3)},${luogo.lon.toFixed(3)}`;
}

export function salvaPrevisione(storage, luogo, dati, adesso) {
  return scriviJson(storage, `${PREFISSO}previsione:${chiaveLuogo(luogo)}`, { salvatoAt: adesso, dati });
}

export function leggiPrevisione(storage, luogo) {
  const v = leggiJson(storage, `${PREFISSO}previsione:${chiaveLuogo(luogo)}`);
  if (!v || typeof v.salvatoAt !== 'number' || !v.dati) return null;
  return { salvatoAt: v.salvatoAt, dati: v.dati };
}

function luogoValido(v) {
  return v && typeof v.nome === 'string' && typeof v.lat === 'number' && typeof v.lon === 'number'
    && Math.abs(v.lat) <= 90 && Math.abs(v.lon) <= 180;
}

export function leggiPreferiti(storage) {
  const v = leggiJson(storage, `${PREFISSO}preferiti`);
  return Array.isArray(v) ? v.filter(luogoValido).slice(0, 20) : [];
}

// Aggiunge o toglie un luogo dai preferiti, senza duplicati. Restituisce la nuova lista.
export function commutaPreferito(lista, luogo) {
  const chiave = chiaveLuogo(luogo);
  if (lista.some((p) => chiaveLuogo(p) === chiave)) {
    return lista.filter((p) => chiaveLuogo(p) !== chiave);
  }
  if (lista.length >= 20) return lista;
  return [...lista, { nome: luogo.nome, paese: luogo.paese ?? '', regione: luogo.regione ?? '', lat: luogo.lat, lon: luogo.lon, fuso: luogo.fuso ?? '' }];
}

export function salvaPreferiti(storage, lista) {
  return scriviJson(storage, `${PREFISSO}preferiti`, lista);
}

export function unitaSalvata(storage) {
  return leggiJson(storage, `${PREFISSO}unita`) === 'F' ? 'F' : 'C';
}

export function salvaUnita(storage, unita) {
  return scriviJson(storage, `${PREFISSO}unita`, unita === 'F' ? 'F' : 'C');
}
