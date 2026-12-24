// Escape del testo che arriva dalle API prima di inserirlo nell'HTML.
export function escapa(valore) {
  return String(valore)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
