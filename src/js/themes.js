// Catálogo de temas. Cada uno corresponde a un bloque de variables CSS
// [data-theme="id"] en css/style.css — agrega ahí las variables y acá la
// entrada del selector para sumar un tema nuevo.
export const THEMES = [
  { id: 'dracula', label: 'Dracula', swatch: '#bd93f9' },
  { id: 'nord', label: 'Nord', swatch: '#88c0d0' },
  { id: 'solarized', label: 'Solarized Dark', swatch: '#268bd2' },
  { id: 'light', label: 'Claro', swatch: '#7c3aed' },
];

const THEME_KEY = 'plutonote:theme:v1';

export function getStoredTheme() {
  return localStorage.getItem(THEME_KEY) || 'dracula';
}

export function applyTheme(themeId) {
  document.documentElement.setAttribute('data-theme', themeId);
  localStorage.setItem(THEME_KEY, themeId);
}

export function initThemePanel() {
  applyTheme(getStoredTheme());

  const btn = document.getElementById('themeBtn');
  const panel = document.getElementById('themePanel');
  panel.innerHTML = '';

  for (const theme of THEMES) {
    const row = document.createElement('div');
    row.className = 'theme-option';

    const swatch = document.createElement('span');
    swatch.className = 'theme-swatch';
    swatch.style.background = theme.swatch;

    const label = document.createElement('span');
    label.textContent = theme.label;

    row.appendChild(swatch);
    row.appendChild(label);
    row.addEventListener('click', () => {
      applyTheme(theme.id);
      panel.classList.remove('open');
    });

    panel.appendChild(row);
  }

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    panel.classList.toggle('open');
  });

  document.addEventListener('click', (e) => {
    if (!btn.contains(e.target) && !panel.contains(e.target)) {
      panel.classList.remove('open');
    }
  });
}
