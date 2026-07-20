// Utilidades pequeñas compartidas por varios módulos.

export function debounce(fn, delay = 300) {
  let timer = null;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

// Inserta texto en la posición del cursor de un <textarea> y dispara
// un evento 'input' para que el resto de la app (resaltado, autoguardado)
// reaccione como si el usuario lo hubiera escrito a mano.
export function insertAtCursor(textareaEl, text) {
  const start = textareaEl.selectionStart;
  const end = textareaEl.selectionEnd;
  const value = textareaEl.value;

  textareaEl.value = value.slice(0, start) + text + value.slice(end);
  textareaEl.focus();

  const newPos = start + text.length;
  textareaEl.selectionStart = textareaEl.selectionEnd = newPos;

  textareaEl.dispatchEvent(new Event('input', { bubbles: true }));
}
