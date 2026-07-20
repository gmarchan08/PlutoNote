import { insertAtCursor } from './utils.js';

// Set curado de emojis por categoría. No usamos un paquete externo de
// emojis a propósito: PlutoNote debe funcionar sin conexión, y esta
// lista cubre los casos más comunes de notas y tareas. Se puede ampliar
// agregando más entradas a cada categoría.
const EMOJI_DATA = {
  Caritas: ['😀', '😄', '😁', '😂', '🙂', '😉', '😍', '🤔', '😅', '😴', '😎', '🥳'],
  Gestos: ['👍', '👎', '👏', '🙌', '🤝', '✌️', '🤞', '👀', '🙏', '💪', '✋', '👌'],
  Objetos: ['💡', '📌', '📎', '🔖', '📅', '⏰', '🔒', '🔑', '📁', '🖥️', '📱', '🎧'],
  Símbolos: ['✅', '❌', '⭐', '❤️', '🔥', '⚡', '✨', '❗', '❓', '💯', '🔔', '🚀'],
  Naturaleza: ['🌱', '🌙', '☀️', '🌧️', '🌈', '🍀', '🌊', '⛰️', '🌸', '❄️', '🌵', '🍁'],
};

const SYMBOL_DATA = {
  Programación: ['{', '}', '(', ')', '[', ']', '<', '>', '=>', '!=', '==', '&&', '||'],
  Flechas: ['→', '←', '↑', '↓', '⇒', '⇐', '↔', '⤴', '⤵'],
  Matemáticos: ['≠', '≤', '≥', '±', '×', '÷', '≈', '∞', '√', '∑'],
  Otros: ['λ', 'ƒ', '§', '•', '…', '©', '®', '™', '¶', '~'],
};

function buildPanel(panelEl, data, { withSearch = true } = {}) {
  panelEl.innerHTML = '';

  let search = null;
  if (withSearch) {
    search = document.createElement('input');
    search.type = 'text';
    search.className = 'picker-search';
    search.placeholder = 'Buscar categoría…';
    panelEl.appendChild(search);
  }

  const body = document.createElement('div');
  panelEl.appendChild(body);

  function renderGroups(filter = '') {
    body.innerHTML = '';
    const term = filter.trim().toLowerCase();

    for (const [category, items] of Object.entries(data)) {
      if (term && !category.toLowerCase().includes(term)) continue;

      const label = document.createElement('div');
      label.className = 'picker-category';
      label.textContent = category;
      body.appendChild(label);

      const grid = document.createElement('div');
      grid.className = 'picker-grid';
      for (const item of items) {
        const cell = document.createElement('span');
        cell.className = 'picker-item';
        cell.textContent = item;
        cell.addEventListener('click', () => {
          const editor = document.getElementById('editor');
          insertAtCursor(editor, item);
          panelEl.classList.remove('open');
        });
        grid.appendChild(cell);
      }
      body.appendChild(grid);
    }
  }

  renderGroups();
  if (search) {
    search.addEventListener('input', () => renderGroups(search.value));
  }
}

export function initPickers() {
  const emojiBtn = document.getElementById('emojiBtn');
  const emojiPanel = document.getElementById('emojiPanel');
  const symbolBtn = document.getElementById('symbolBtn');
  const symbolPanel = document.getElementById('symbolPanel');

  buildPanel(emojiPanel, EMOJI_DATA);
  buildPanel(symbolPanel, SYMBOL_DATA, { withSearch: false });

  function togglePanel(panel, other) {
    const willOpen = !panel.classList.contains('open');
    other.classList.remove('open');
    panel.classList.toggle('open', willOpen);
  }

  emojiBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    togglePanel(emojiPanel, symbolPanel);
  });
  symbolBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    togglePanel(symbolPanel, emojiPanel);
  });

  document.addEventListener('click', (e) => {
    if (!emojiBtn.contains(e.target) && !emojiPanel.contains(e.target)) {
      emojiPanel.classList.remove('open');
    }
    if (!symbolBtn.contains(e.target) && !symbolPanel.contains(e.target)) {
      symbolPanel.classList.remove('open');
    }
  });
}
