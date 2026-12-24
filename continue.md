# Stato del progetto meteo-app

## Stato
- Server statico, pagina, CSS e moduli JavaScript: completati.
- Test automatici: 46 test su funzioni pure e server, tutti passati con `npm test`.
- Previsioni e geocoding verificati con le API reali di Open-Meteo (risposte registrate in `tests/fixtures/`).
- `npm run demo` avviato e verificato su porta 4104 (risposte 200 e 404, CSP corretta), poi fermato.

## Cosa manca
- Verifica visuale nel browser (mobile 390 px, tema scuro): non ancora fatta.
- Test end-to-end della pagina (DOM, tastiera, localStorage): assenti.
- Interruttore manuale del tema.
- Service worker per l'uso offline senza dati già salvati.

## Prossimi passi
1. Aprire la pagina nel browser a 390 px e in tema scuro, controllare overflow e contrasti.
2. Aggiungere un test end-to-end leggero (per esempio con Playwright) se si vuole coprire il DOM.
3. Valutare un interruttore del tema nell'intestazione.
