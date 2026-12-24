// Le 8 icone meteo come SVG statici. Tratto con currentColor: il colore lo decide il CSS.

const CORPO = {
  sole: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
  'poco-nuvoloso': '<circle cx="8.5" cy="8.5" r="3.5"/><path d="M8.5 2v1.5M2.5 8.5H4M4.4 4.4l1 1M12.6 4.4l-1 1M8 19h9a3.5 3.5 0 0 0 0-7 5 5 0 0 0-9.6 1.3A3 3 0 0 0 8 19z"/>',
  nuvoloso: '<path d="M7 18h10.5a4 4 0 0 0 .4-8 6 6 0 0 0-11.5 1.6A3.4 3.4 0 0 0 7 18z"/>',
  nebbia: '<path d="M7 11h10.5a3.5 3.5 0 0 0 0-7 5 5 0 0 0-9.6 1.2A3 3 0 0 0 7 11zM3 15h18M5 19h14"/>',
  pioggia: '<path d="M7 14h10.5a3.5 3.5 0 0 0 0-7 5 5 0 0 0-9.6 1.2A3 3 0 0 0 7 14z"/><path d="M8 17l-1 3M12 17l-1 3M16 17l-1 3"/>',
  neve: '<path d="M7 14h10.5a3.5 3.5 0 0 0 0-7 5 5 0 0 0-9.6 1.2A3 3 0 0 0 7 14z"/><path d="M8 18.5h.01M12 18.5h.01M16 18.5h.01M9 21h.01M14 21h.01"/>',
  temporale: '<path d="M7 14h10.5a3.5 3.5 0 0 0 0-7 5 5 0 0 0-9.6 1.2A3 3 0 0 0 7 14z"/><path d="M12.5 15.5L10.5 19h3l-2 3.5"/>',
  sconosciuto: '<circle cx="12" cy="12" r="8.5"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.4M12 17.2h.01"/>',
};

export function svgIcona(nome) {
  const risolto = Object.hasOwn(CORPO, nome) ? nome : 'sconosciuto';
  const corpo = CORPO[risolto];
  const etichetta = risolto.replace(/-/g, ' ');
  return `<svg class="icona icona-${risolto}" viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${etichetta}">${corpo}</svg>`;
}

export const NOMI_ICONE = Object.keys(CORPO);
