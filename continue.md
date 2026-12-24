# Stato del progetto meteo-app

## Stato
- Server statico, pagina, CSS e moduli JavaScript: completati.
- Test automatici: 46 test su funzioni pure e server, tutti passati con `npm test`.
- Previsioni e geocoding verificati con le API reali di Open-Meteo (risposte registrate in `tests/fixtures/`).
- `npm run demo` avviato e verificato su porta 4104 (risposte 200 e 404, CSP corretta), poi fermato.

## Cosa manca
- Prove su telefono vero e con lettore di schermo. Fatte il 24/12/2026 in Edge: 390 px chiaro e 1366 px scuro, ricerca da tastiera, uso senza rete.
- Test end-to-end della pagina (DOM, tastiera, localStorage): assenti.
- Interruttore manuale del tema.
- Service worker per l'uso offline senza dati già salvati.

## Prossimi passi
1. Provare su un telefono vero (posizione e preferiti).
2. Aggiungere un test end-to-end leggero (per esempio con Playwright) se si vuole coprire il DOM.
3. Valutare un interruttore del tema nell'intestazione.
