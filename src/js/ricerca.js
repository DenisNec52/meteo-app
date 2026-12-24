// Logica pura della ricerca città: risposte vecchie scartate e navigazione da tastiera.

// Ogni richiesta ha un numero; una risposta vale solo se è ancora l'ultima richiesta.
export function creaSequenza() {
  let ultima = 0;
  return {
    nuova() {
      ultima += 1;
      return ultima;
    },
    attuale(id) {
      return id === ultima;
    },
    annulla() {
      ultima += 1;
    },
  };
}

// Indice della voce evidenziata dopo una freccia; -1 significa nessuna voce evidenziata.
export function prossimoIndice(indice, direzione, lunghezza) {
  if (lunghezza <= 0) return -1;
  if (direzione === 'giu') return indice < lunghezza - 1 ? indice + 1 : 0;
  if (direzione === 'su') return indice <= 0 ? lunghezza - 1 : indice - 1;
  return indice;
}

export function attesaDebounce(funzione, ms) {
  let timer = null;
  const wrapped = (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => funzione(...args), ms);
  };
  wrapped.annulla = () => clearTimeout(timer);
  return wrapped;
}
