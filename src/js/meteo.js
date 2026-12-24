// Richieste e lettura delle risposte Open-Meteo. Funzioni pure: nessun accesso al DOM o alla rete.

const URL_PREVISIONI = 'https://api.open-meteo.com/v1/forecast';
const URL_GEOCODING = 'https://geocoding-api.open-meteo.com/v1/search';

export class ErroreRisposta extends Error {
  constructor(messaggio) {
    super(messaggio);
    this.name = 'ErroreRisposta';
  }
}

// Si chiede sempre in Celsius: il cambio C/F si fa in pagina con cInF.
export function urlPrevisione(lat, lon) {
  const p = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    timezone: 'auto',
    forecast_days: '7',
    wind_speed_unit: 'kmh',
    current: 'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,wind_direction_10m,is_day',
    hourly: 'temperature_2m,precipitation,weather_code',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset',
  });
  return `${URL_PREVISIONI}?${p}`;
}

export function urlGeocoding(testo) {
  const p = new URLSearchParams({ name: testo, count: '6', language: 'it', format: 'json' });
  return `${URL_GEOCODING}?${p}`;
}

function numero(valore) {
  return typeof valore === 'number' && Number.isFinite(valore) ? valore : null;
}

function testo(valore) {
  return typeof valore === 'string' && valore.length > 0 ? valore : null;
}

function serveOggetto(valore, campi) {
  if (!valore || typeof valore !== 'object') throw new ErroreRisposta('Risposta meteo non valida');
  for (const campo of campi) {
    if (!(campo in valore)) throw new ErroreRisposta(`Campo mancante: ${campo}`);
  }
  return valore;
}

// Porta la risposta grezza in una forma piccola e sicura da salvare e mostrare.
// Gli orari restano nel fuso della città (timezone=auto), stringhe "AAAA-MM-GGTHH:MM".
export function normalizzaPrevisione(json, { oreMassime = 24 } = {}) {
  const raw = serveOggetto(json, ['timezone', 'current', 'hourly', 'daily']);
  const c = serveOggetto(raw.current, ['time', 'temperature_2m', 'relative_humidity_2m', 'weather_code', 'wind_speed_10m', 'wind_direction_10m']);
  const h = serveOggetto(raw.hourly, ['time', 'temperature_2m', 'precipitation', 'weather_code']);
  const d = serveOggetto(raw.daily, ['time', 'weather_code', 'temperature_2m_max', 'temperature_2m_min', 'sunrise', 'sunset']);

  const attuale = {
    ora: testo(c.time),
    temperatura: numero(c.temperature_2m),
    percepita: numero(c.apparent_temperature),
    umidita: numero(c.relative_humidity_2m),
    codice: numero(c.weather_code),
    ventoKmh: numero(c.wind_speed_10m),
    ventoGradi: numero(c.wind_direction_10m),
    giorno: c.is_day !== 0,
  };
  if (attuale.ora === null || attuale.temperatura === null) {
    throw new ErroreRisposta('Dati attuali incompleti');
  }

  // Parte dall'ora corrente della città: i confronti sono sulle stringhe locali.
  const inizio = attuale.ora.slice(0, 13) + ':00';
  let primo = h.time.findIndex((t) => t >= inizio);
  if (primo < 0) primo = h.time.length;
  const oraria = [];
  for (let i = primo; i < h.time.length && oraria.length < oreMassime; i++) {
    oraria.push({
      ora: h.time[i],
      temperatura: numero(h.temperature_2m[i]),
      precipitazione: numero(h.precipitation[i]) ?? 0,
      codice: numero(h.weather_code[i]),
    });
  }

  const giornaliera = d.time.map((data, i) => ({
    data,
    codice: numero(d.weather_code[i]),
    massima: numero(d.temperature_2m_max[i]),
    minima: numero(d.temperature_2m_min[i]),
    alba: testo(d.sunrise[i]),
    tramonto: testo(d.sunset[i]),
  }));

  return { fuso: raw.timezone, attuale, oraria, giornaliera };
}

export function normalizzaLuoghi(json) {
  if (!json || typeof json !== 'object') throw new ErroreRisposta('Risposta di ricerca non valida');
  // Senza risultati l'API omette la chiave "results".
  const risultati = Array.isArray(json.results) ? json.results : [];
  return risultati
    .filter((r) => r && typeof r.name === 'string' && typeof r.latitude === 'number' && typeof r.longitude === 'number')
    .map((r) => ({
      nome: r.name,
      paese: typeof r.country === 'string' ? r.country : '',
      regione: typeof r.admin1 === 'string' ? r.admin1 : '',
      lat: r.latitude,
      lon: r.longitude,
      fuso: typeof r.timezone === 'string' ? r.timezone : '',
    }));
}
