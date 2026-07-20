// Motor de resaltado ligero.
//
// A diferencia de un tokenizador de sintaxis completo, este resaltador
// colorea únicamente los caracteres especiales (llaves, paréntesis,
// corchetes, < >, $ y operadores) sin envolver todo el texto entre
// comillas en un "string". Eso es a propósito: PlutoNote mezcla prosa
// (notas, diario) con código, y resaltar todo lo que hay entre dos
// comillas rompería frases normales como "no lo sé" o "don't".
//
// Para agregar un nuevo grupo de caracteres: añade un grupo de captura
// al regex y un caso en classify() + una clase .tok-xxx en style.css.

const SPECIAL_CHAR_REGEX = /([{}()[\]])|([<>])|(\$)|([+\-*/=!&|^~%])/g;

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function classify(bracket, angle, dollar, operator) {
  if (bracket) return 'bracket';
  if (angle) return 'angle';
  if (dollar) return 'dollar';
  if (operator) return 'operator';
  return null;
}

export function renderHighlightedHTML(rawText) {
  let html = '';
  let lastIndex = 0;
  SPECIAL_CHAR_REGEX.lastIndex = 0;

  let match;
  while ((match = SPECIAL_CHAR_REGEX.exec(rawText)) !== null) {
    html += escapeHtml(rawText.slice(lastIndex, match.index));
    const type = classify(match[1], match[2], match[3], match[4]);
    html += `<span class="tok-${type}">${escapeHtml(match[0])}</span>`;
    lastIndex = match.index + match[0].length;
  }
  html += escapeHtml(rawText.slice(lastIndex));

  return html + '\n';
}
