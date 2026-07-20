// Controla el arrastre de ventana y los botones nativos (min/max/cerrar).
// Todas las llamadas son no-op si el HTML se abre fuera de Tauri
// (por ejemplo, directamente en un navegador durante pruebas rápidas).

function hasTauri() {
  return typeof window.__TAURI__ !== 'undefined' && !!window.__TAURI__.core;
}

async function invokeTauri(cmd) {
  if (!hasTauri()) return;
  try {
    await window.__TAURI__.core.invoke(cmd);
  } catch (err) {
    console.error(`PlutoNote: no se pudo ejecutar el comando de ventana "${cmd}"`, err);
  }
}

export function initWindowControls() {
  const titlebar = document.getElementById('titlebar');
  const minBtn = document.getElementById('minBtn');
  const maxBtn = document.getElementById('maxBtn');
  const closeBtn = document.getElementById('closeBtn');

  titlebar.addEventListener('mousedown', (e) => {
    if (e.target.closest('button') || e.target.closest('.picker-panel')) return;
    invokeTauri('plugin:window|start_dragging');
  });

  minBtn.addEventListener('click', () => invokeTauri('plugin:window|minimize'));
  maxBtn.addEventListener('click', () => invokeTauri('plugin:window|toggle_maximize'));
  closeBtn.addEventListener('click', () => invokeTauri('plugin:window|close'));
}
