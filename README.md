# meteo-app

App meteo nel browser: cerchi una città, vedi il tempo adesso, le prossime 24 ore e i 7 giorni successivi. Le città preferite restano salvate nel browser.

**Online:** https://denis-meteo-app.onrender.com (la prima apertura può essere lenta: il server gratuito si addormenta).

<img src="docs/schermata-pc.png" alt="Previsioni per Roma su computer" width="640"> <img src="docs/schermata-telefono.png" alt="Previsioni per Roma su telefono" width="185">

## Funzioni

- Ricerca città con suggerimenti (con attesa di 300 ms tra una lettera e l'altra), navigabile con frecce, Invio ed Esc. Le risposte arrivate in ritardo vengono scartate.
- "Usa la mia posizione" funziona solo quando premi il pulsante.
- Preferiti salvati in `localStorage`, fino a 20 città.
- Condizioni attuali: temperatura, percepita, umidità, vento con direzione, alba e tramonto.
- Grafico SVG delle prossime 24 ore: linea della temperatura e barre della pioggia.
- Previsione a 7 giorni.
- Cambio °C / °F, ricordato nel browser.
- Orari nel fuso orario della città, non in quello del browser.
- In caso di offline, timeout o errore del servizio: banner chiaro con l'ultimo dato salvato e la sua età.
- Tema chiaro e scuro (segue le impostazioni del sistema).

## Stack

- HTML, CSS e moduli JavaScript (ESM) senza dipendenze di runtime.
- Server statico in Node con il modulo `http` integrato.
- Dati: API gratuite di [Open-Meteo](https://open-meteo.com/) (previsioni e geocoding), senza chiave.
- Test con `node --test` e le risposte reali registrate in `tests/fixtures/`.

## Comandi

```
npm start        avvia il server su http://localhost:4104
npm run demo     come npm start
npm test         esegue i test (termina da solo)
```

La porta si cambia con la variabile `PORT` (vedi `.env.example`).

## Struttura

- `server.js`: avvio del server.
- `server/statici.js`: serve `src/` con la Content-Security-Policy e le intestazioni di sicurezza.
- `src/index.html`, `src/css/app.css`: pagina e stili.
- `src/js/app.js`: collega la pagina alla logica (unico modulo che tocca il DOM).
- `src/js/meteo.js`, `tempo.js`, `grafico.js`, `icone.js`, `ricerca.js`, `stato.js`, `html.js`: funzioni pure, testate senza rete.
- `src/js/formato.js`: testi e icone meteo, direzione del vento, conversione °C / °F.
- `tests/`: test delle funzioni pure e del server.

## Decisioni

- Nessun framework e nessun bundler: il codice gira così com'è nel browser.
- Le previsioni si chiedono sempre in Celsius e km/h; la conversione in °F avviene nel browser. Così il cambio di unità non fa nuove richieste.
- `timezone=auto` nelle richieste: Open-Meteo restituisce gli orari già nel fuso della città, e l'app li mostra senza convertirli.
- Il CSP ammette solo la stessa origine e i due host Open-Meteo. Niente script o stili inline.
- I dati salvati non scadono: vengono mostrati con la loro età e l'utente decide se aggiornarli riscrivendo la città.

## Limiti

- Non ci sono test automatici del DOM né del browser: la pagina è stata controllata con il server in esecuzione e con le API reali, non con un browser automatico.
- Il tema scuro segue solo il sistema operativo, senza interruttore manuale.
- Non c'è cache del service worker: l'app offline funziona solo con i dati già salvati nel browser.
- I preferiti sono limitati a 20 città.

## Crediti

Dati meteo: [Open-Meteo.com](https://open-meteo.com/), licenza CC BY 4.0.
