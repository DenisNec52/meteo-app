import { urlPrevisione, urlGeocoding, normalizzaPrevisione, normalizzaLuoghi, ErroreRisposta } from './meteo.js';
import { descriviMeteo, direzioneVento, cInF } from './formato.js';
import { svgIcona } from './icone.js';
import { creaGraficoSvg } from './grafico.js';
import { oraDi, giornoBreve, etaTesto } from './tempo.js';
import { creaSequenza, prossimoIndice, attesaDebounce } from './ricerca.js';
import { escapa } from './html.js';
import { ESEMPI } from './esempi.js';
import {
  salvaPrevisione, leggiPrevisione, leggiPreferiti, commutaPreferito, salvaPreferiti,
  unitaSalvata, salvaUnita, chiaveLuogo,
} from './stato.js';

const TIMEOUT_MS = 10000;
const ATTESA_RICERCA_MS = 300;
const storage = window.localStorage;
const $ = (id) => document.getElementById(id);

const campo = $('citta');
const suggerimenti = $('suggerimenti');
const stato = {
  luogo: null,
  dati: null,
  salvatoAt: null,
  unita: unitaSalvata(storage),
  preferiti: leggiPreferiti(storage),
  suggerimenti: [],
  indice: -1,
};
const sequenzaRicerca = creaSequenza();
const sequenzaPrevisione = creaSequenza();
let controlloPrevisione = null;

// Errore di rete con un motivo leggibile, usato per il banner.
class ErroreRete extends Error {
  constructor(motivo) {
    super(motivo);
    this.name = 'ErroreRete';
    this.motivo = motivo;
  }
}

async function scarica(url, segnale) {
  const controllo = new AbortController();
  const timer = setTimeout(() => controllo.abort(), TIMEOUT_MS);
  const annullaAnche = () => controllo.abort();
  segnale?.addEventListener('abort', annullaAnche);
  try {
    const risposta = await fetch(url, { signal: controllo.signal, headers: { Accept: 'application/json' } });
    if (!risposta.ok) throw new ErroreRete('api');
    return await risposta.json();
  } catch (err) {
    if (err instanceof ErroreRete) throw err;
    if (err.name === 'AbortError' && !segnale?.aborted) throw new ErroreRete('timeout');
    if (err.name === 'AbortError') throw err;
    if (!navigator.onLine) throw new ErroreRete('offline');
    if (err instanceof SyntaxError) throw new ErroreRete('api');
    throw new ErroreRete('rete');
  } finally {
    clearTimeout(timer);
    segnale?.removeEventListener('abort', annullaAnche);
  }
}

const MOTIVI = {
  offline: 'Sei offline: non riesco a contattare il servizio meteo.',
  timeout: 'Il servizio meteo ha impiegato troppo a rispondere.',
  api: 'Il servizio meteo ha risposto con un errore.',
  rete: 'Non riesco a contattare il servizio meteo.',
};

// ---- Ricerca città ----

function mostraSuggerimenti(voci) {
  stato.suggerimenti = voci;
  stato.indice = -1;
  if (voci.length === 0) {
    chiudiSuggerimenti();
    return;
  }
  suggerimenti.innerHTML = voci
    .map((v, i) => {
      const dettaglio = [v.regione, v.paese].filter(Boolean).join(', ');
      return `<li id="sugg-${i}" role="option" aria-selected="false" class="suggerimento" data-indice="${i}">
        <span class="sugg-nome">${escapa(v.nome)}</span>${dettaglio ? ` <span class="sugg-dettaglio">${escapa(dettaglio)}</span>` : ''}
      </li>`;
    })
    .join('');
  suggerimenti.hidden = false;
  campo.setAttribute('aria-expanded', 'true');
}

function chiudiSuggerimenti() {
  suggerimenti.hidden = true;
  suggerimenti.innerHTML = '';
  stato.suggerimenti = [];
  stato.indice = -1;
  campo.setAttribute('aria-expanded', 'false');
  campo.removeAttribute('aria-activedescendant');
}

function evidenzia(indice) {
  stato.indice = indice;
  suggerimenti.querySelectorAll('[role="option"]').forEach((li, i) => {
    li.setAttribute('aria-selected', String(i === indice));
  });
  if (indice >= 0) {
    campo.setAttribute('aria-activedescendant', `sugg-${indice}`);
    document.getElementById(`sugg-${indice}`)?.scrollIntoView({ block: 'nearest' });
  } else {
    campo.removeAttribute('aria-activedescendant');
  }
}

async function cercaCitta(testo) {
  const id = sequenzaRicerca.nuova();
  try {
    const json = await scarica(urlGeocoding(testo));
    if (!sequenzaRicerca.attuale(id)) return; // risposta vecchia: la scarto
    const voci = normalizzaLuoghi(json);
    $('messaggio-ricerca').textContent = voci.length === 0 ? `Nessuna città trovata per "${testo}".` : '';
    mostraSuggerimenti(voci);
  } catch (err) {
    if (!sequenzaRicerca.attuale(id)) return;
    chiudiSuggerimenti();
    const motivo = err instanceof ErroreRete ? MOTIVI[err.motivo] : 'Risposta di ricerca non valida.';
    $('messaggio-ricerca').textContent = `Ricerca non riuscita. ${motivo}`;
  }
}

const cercaDopoPausa = attesaDebounce((testo) => cercaCitta(testo), ATTESA_RICERCA_MS);

campo.addEventListener('input', () => {
  const testo = campo.value.trim();
  cercaDopoPausa.annulla();
  sequenzaRicerca.annulla();
  if (testo.length < 2) {
    chiudiSuggerimenti();
    $('messaggio-ricerca').textContent = testo.length === 0 ? '' : 'Scrivi almeno due lettere.';
    return;
  }
  $('messaggio-ricerca').textContent = 'Cerco…';
  cercaDopoPausa(testo);
});

campo.addEventListener('keydown', (e) => {
  const aperta = !suggerimenti.hidden && stato.suggerimenti.length > 0;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    if (!aperta) return;
    e.preventDefault();
    evidenzia(prossimoIndice(stato.indice, e.key === 'ArrowDown' ? 'giu' : 'su', stato.suggerimenti.length));
  } else if (e.key === 'Enter') {
    if (aperta && stato.indice >= 0) {
      e.preventDefault();
      sceglidi(stato.indice);
    }
  } else if (e.key === 'Escape') {
    if (aperta) {
      e.preventDefault();
      chiudiSuggerimenti();
    }
  }
});

// mousedown evita che il campo perda il focus prima del clic sulla voce.
suggerimenti.addEventListener('mousedown', (e) => e.preventDefault());
suggerimenti.addEventListener('click', (e) => {
  const li = e.target.closest('[role="option"]');
  if (li) sceglidi(Number(li.dataset.indice));
});
campo.addEventListener('blur', () => chiudiSuggerimenti());

function sceglidi(indice) {
  const luogo = stato.suggerimenti[indice];
  if (!luogo) return;
  campo.value = luogo.nome;
  chiudiSuggerimenti();
  $('messaggio-ricerca').textContent = '';
  apriLuogo(luogo);
}

// Posizione solo su richiesta esplicita del pulsante.
$('usa-posizione').addEventListener('click', () => {
  if (!('geolocation' in navigator)) {
    $('messaggio-ricerca').textContent = 'Il browser non supporta la posizione.';
    return;
  }
  $('messaggio-ricerca').textContent = 'Cerco la tua posizione…';
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      $('messaggio-ricerca').textContent = '';
      apriLuogo({
        nome: 'La mia posizione',
        paese: '',
        regione: '',
        lat: Number(pos.coords.latitude.toFixed(4)),
        lon: Number(pos.coords.longitude.toFixed(4)),
        fuso: '',
      });
    },
    () => {
      $('messaggio-ricerca').textContent = 'Posizione non disponibile o permesso negato.';
    },
    { timeout: TIMEOUT_MS, maximumAge: 10 * 60 * 1000 },
  );
});

$('elenco-esempi').innerHTML = ESEMPI
  .map((c, i) => `<li><button type="button" class="bottone-secondario" data-esempio="${i}">${escapa(c.nome)}</button></li>`)
  .join('');
$('elenco-esempi').addEventListener('click', (e) => {
  const bottone = e.target.closest('[data-esempio]');
  if (!bottone) return;
  apriLuogo(ESEMPI[Number(bottone.dataset.esempio)]);
  // I pulsanti spariscono: il focus va riportato su qualcosa che resta visibile.
  campo.focus({ preventScroll: true });
});

// ---- Preferiti ----

function disegnaPreferiti() {
  $('sezione-preferiti').hidden = stato.preferiti.length === 0;
  $('elenco-preferiti').innerHTML = stato.preferiti
    .map((p, i) => `<li class="chip">
      <button type="button" class="chip-apri" data-apri="${i}">${escapa(p.nome)}</button>
      <button type="button" class="chip-togli" data-togli="${i}" aria-label="Togli ${escapa(p.nome)} dai preferiti">×</button>
    </li>`)
    .join('');
  aggiornaStellaPreferito();
}

$('elenco-preferiti').addEventListener('click', (e) => {
  const apri = e.target.closest('[data-apri]');
  const togli = e.target.closest('[data-togli]');
  if (apri) apriLuogo(stato.preferiti[Number(apri.dataset.apri)]);
  if (togli) {
    const luogo = stato.preferiti[Number(togli.dataset.togli)];
    cambiaPreferiti(commutaPreferito(stato.preferiti, luogo));
  }
});

function cambiaPreferiti(nuova) {
  stato.preferiti = nuova;
  salvaPreferiti(storage, nuova);
  disegnaPreferiti();
}

function aggiornaStellaPreferito() {
  const attivo = Boolean(stato.luogo) && stato.preferiti.some((p) => chiaveLuogo(p) === chiaveLuogo(stato.luogo));
  const bottone = $('preferito');
  bottone.setAttribute('aria-pressed', String(attivo));
  bottone.querySelector('span').textContent = attivo ? '★' : '☆';
  $('testo-preferito').textContent = attivo ? 'Tra i preferiti' : 'Salva';
}

$('preferito').addEventListener('click', () => {
  if (!stato.luogo) return;
  cambiaPreferiti(commutaPreferito(stato.preferiti, stato.luogo));
});

// ---- Previsione ----

function temperatura(c) {
  if (typeof c !== 'number') return '–';
  const v = stato.unita === 'F' ? cInF(c) : c;
  return `${Math.round(v)}°`;
}

function gradiTemperatura(c) {
  return stato.unita === 'F' ? cInF(c) : c;
}

function mostraStato(testo) {
  const el = $('stato');
  el.innerHTML = testo ? `<p class="vuoto">${testo}</p>` : '';
  el.hidden = !testo;
}

function mostraBanner(testo) {
  const el = $('banner');
  el.textContent = testo;
  el.hidden = !testo;
}

function disegnaPrevisione() {
  const { dati, luogo } = stato;
  if (!dati || !luogo) return;
  const a = dati.attuale;
  const meteo = descriviMeteo(a.codice);
  const oggi = dati.giornaliera[0];

  $('nome-luogo').textContent = luogo.nome;
  $('dettaglio-luogo').textContent = [luogo.regione, luogo.paese].filter(Boolean).join(', ');
  $('icona-adesso').innerHTML = svgIcona(meteo.icona);
  $('temperatura-adesso').textContent = temperatura(a.temperatura);
  $('descrizione-adesso').textContent = meteo.testo;
  $('percepita').textContent = temperatura(a.percepita);
  $('umidita').textContent = a.umidita === null ? '–' : `${Math.round(a.umidita)}%`;
  $('vento').textContent = a.ventoKmh === null ? '–' : `${Math.round(a.ventoKmh)} km/h${a.ventoGradi === null ? '' : `, da ${direzioneVento(a.ventoGradi)}`}`;
  $('alba').textContent = oggi?.alba ? oraDi(oggi.alba) : '–';
  $('tramonto').textContent = oggi?.tramonto ? oraDi(oggi.tramonto) : '–';
  $('fuso').textContent = dati.fuso;

  const punti = dati.oraria.map((o) => ({
    etichetta: oraDi(o.ora),
    temperatura: typeof o.temperatura === 'number' ? Math.round(gradiTemperatura(o.temperatura) * 10) / 10 : null,
    precipitazione: o.precipitazione,
  }));
  $('grafico').innerHTML = creaGraficoSvg(punti, stato.unita === 'F' ? '°F' : '°C');

  $('giorni').innerHTML = dati.giornaliera
    .map((g) => {
      const m = descriviMeteo(g.codice);
      return `<li class="giorno">
        <span class="giorno-nome">${escapa(giornoBreve(g.data))}</span>
        <span class="giorno-icona">${svgIcona(m.icona)}</span>
        <span class="giorno-testo">${escapa(m.testo)}</span>
        <span class="giorno-temp"><strong>${temperatura(g.massima)}</strong> <span class="min">${temperatura(g.minima)}</span></span>
      </li>`;
    })
    .join('');

  document.querySelectorAll('[data-unita]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.unita === stato.unita));
  });
  aggiornaEtaAggiornamento();
  aggiornaStellaPreferito();
  $('previsione').hidden = false;
}

function aggiornaEtaAggiornamento() {
  if (stato.salvatoAt === null) return;
  $('aggiornamento').textContent = `Aggiornato ${etaTesto(stato.salvatoAt, Date.now())}`;
}

setInterval(aggiornaEtaAggiornamento, 60 * 1000);

async function apriLuogo(luogo) {
  stato.luogo = luogo;
  stato.dati = null;
  stato.salvatoAt = null;
  $('previsione').hidden = true;
  $('sezione-esempi').hidden = true;
  mostraBanner('');
  mostraStato('Carico le previsioni…');
  aggiornaStellaPreferito();

  controlloPrevisione?.abort();
  const controllo = new AbortController();
  controlloPrevisione = controllo;
  const id = sequenzaPrevisione.nuova();
  try {
    const json = await scarica(urlPrevisione(luogo.lat, luogo.lon), controllo.signal);
    if (!sequenzaPrevisione.attuale(id)) return;
    const dati = normalizzaPrevisione(json);
    const adesso = Date.now();
    salvaPrevisione(storage, luogo, dati, adesso);
    if (luogo.fuso === '' && dati.fuso) stato.luogo = { ...luogo, fuso: dati.fuso };
    stato.dati = dati;
    stato.salvatoAt = adesso;
    mostraStato('');
    mostraBanner('');
    disegnaPrevisione();
  } catch (err) {
    if (!sequenzaPrevisione.attuale(id)) return;
    const motivo = err instanceof ErroreRete ? MOTIVI[err.motivo] : (err instanceof ErroreRisposta ? MOTIVI.api : MOTIVI.rete);
    const salvata = leggiPrevisione(storage, luogo);
    if (salvata) {
      stato.dati = salvata.dati;
      stato.salvatoAt = salvata.salvatoAt;
      mostraStato('');
      mostraBanner(`${motivo} Mostro gli ultimi dati salvati, ${etaTesto(salvata.salvatoAt, Date.now())}.`);
      disegnaPrevisione();
    } else {
      $('previsione').hidden = true;
      mostraStato('');
      mostraBanner(`${motivo} Non ci sono dati salvati per questa città.`);
    }
  }
}

document.querySelectorAll('[data-unita]').forEach((b) => {
  b.addEventListener('click', () => {
    stato.unita = b.dataset.unita;
    salvaUnita(storage, stato.unita);
    if (stato.dati) disegnaPrevisione();
  });
});

disegnaPreferiti();
