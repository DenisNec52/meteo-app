// Traduce codice meteo WMO in testo e icona; gestisce valori non validi
export function descriviMeteo(code) {
  // Mappa codici WMO a descrizioni e icone
  const mappa = new Map([
    [0, { testo: 'Sereno', icona: 'sole' }],
    [1, { testo: 'Quasi sereno', icona: 'sole' }],
    [2, { testo: 'Poco nuvoloso', icona: 'poco-nuvoloso' }],
    [3, { testo: 'Nuvoloso', icona: 'nuvoloso' }],
    [45, { testo: 'Nebbia', icona: 'nebbia' }],
    [48, { testo: 'Nebbia', icona: 'nebbia' }],
    [51, { testo: 'Pioggia leggera', icona: 'pioggia' }],
    [53, { testo: 'Pioggia', icona: 'pioggia' }],
    [55, { testo: 'Pioggia intensa', icona: 'pioggia' }],
    [56, { testo: 'Pioggia leggera', icona: 'pioggia' }],
    [57, { testo: 'Pioggia', icona: 'pioggia' }],
    [61, { testo: 'Pioggia leggera', icona: 'pioggia' }],
    [63, { testo: 'Pioggia', icona: 'pioggia' }],
    [65, { testo: 'Pioggia intensa', icona: 'pioggia' }],
    [66, { testo: 'Pioggia leggera', icona: 'pioggia' }],
    [67, { testo: 'Pioggia', icona: 'pioggia' }],
    [71, { testo: 'Neve leggera', icona: 'neve' }],
    [73, { testo: 'Neve', icona: 'neve' }],
    [75, { testo: 'Neve intensa', icona: 'neve' }],
    [77, { testo: 'Neve', icona: 'neve' }],
    [80, { testo: 'Pioggia leggera', icona: 'pioggia' }],
    [81, { testo: 'Pioggia', icona: 'pioggia' }],
    [82, { testo: 'Pioggia intensa', icona: 'pioggia' }],
    [85, { testo: 'Neve', icona: 'neve' }],
    [86, { testo: 'Neve intensa', icona: 'neve' }],
    [95, { testo: 'Temporale', icona: 'temporale' }],
    [96, { testo: 'Temporale', icona: 'temporale' }],
    [99, { testo: 'Temporale', icona: 'temporale' }]
  ]);

  const risultato = mappa.get(code);
  return risultato || { testo: 'Dato non disponibile', icona: 'sconosciuto' };
}

// Converte gradi in direzione vento (N, NE, E, SE, S, SO, O, NO)
export function direzioneVento(degrees) {
  // Direzioni cardinali in italiano
  const direzioni = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
  // Converti gradi a indice (0-7) usando modulo 360 e arrotondamento
  const index = Math.round((((degrees % 360) + 360) % 360) / 45) % 8;
  return direzioni[index];
}

// Converte Celsius in Fahrenheit (senza arrotondare)
export function cInF(c) {
  return (c * 9/5) + 32;
}
