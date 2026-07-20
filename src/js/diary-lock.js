// Candado del Diario — bloqueo simple, NO cifrado.
//
// Elegiste "recuperable" sobre "seguridad real", así que esto guarda solo
// un hash SHA-256 de la contraseña (para que no quede en texto plano en
// localStorage), pero el CONTENIDO de las notas de tipo "diario" se sigue
// guardando sin cifrar, igual que el resto de tus notas. Este candado evita
// que alguien que abre la app de pasada vea tu diario — no protege el
// contenido si alguien accede directo a los archivos de la app o a
// localStorage. Si en algún momento quieres cifrado real (con la
// contraseña como clave de cifrado, y sin forma de recuperar el contenido
// si la olvidas), es otro modo de implementarlo — avísame.

import { showModal } from './modal.js';

const LOCK_KEY = 'plutonote:diary-lock:v1';
const ONBOARD_KEY = 'plutonote:onboarded:v1';

let unlockedThisSession = false;

async function sha256(text) {
  const data = new TextEncoder().encode(text);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function hasLock() {
  return !!localStorage.getItem(LOCK_KEY);
}

export function isOnboarded() {
  return !!localStorage.getItem(ONBOARD_KEY);
}

export function markOnboarded() {
  localStorage.setItem(ONBOARD_KEY, '1');
}

export async function setPassword(password) {
  localStorage.setItem(LOCK_KEY, await sha256(password));
}

export async function checkPassword(password) {
  const stored = localStorage.getItem(LOCK_KEY);
  if (!stored) return true;
  return (await sha256(password)) === stored;
}

export function removeLock() {
  localStorage.removeItem(LOCK_KEY);
}

export function isUnlockedThisSession() {
  return unlockedThisSession || !hasLock();
}

export function unlockSession() {
  unlockedThisSession = true;
}

// Pide la contraseña con un modal. Si el usuario elige "olvidé mi
// contraseña", confirma y resetea el candado (sin poder recuperar la
// contraseña anterior, pero sin perder ninguna nota).
export async function ensureDiaryUnlocked() {
  if (isUnlockedThisSession()) return true;

  while (true) {
    const body = document.createElement('div');
    body.innerHTML = `
      <label class="form-label">Contraseña del diario</label>
      <input type="password" id="unlockPass" class="form-input" autocomplete="current-password" />
    `;

    const choice = await showModal({
      title: '🔒 Diario protegido',
      bodyNode: body,
      actions: [
        { label: 'Cancelar', value: 'cancel' },
        { label: 'Olvidé mi contraseña', value: 'forgot' },
        { label: 'Desbloquear', value: 'unlock', primary: true },
      ],
    });

    if (choice === 'cancel') return false;

    if (choice === 'forgot') {
      const confirmBody = document.createElement('div');
      confirmBody.innerHTML =
        '<p class="modal-text">Esto borra la contraseña actual del diario (tus notas no se tocan) para que pongas una nueva. Al ser un bloqueo simple y no cifrado, no hay otra forma de recuperarla.</p>';

      const confirmChoice = await showModal({
        title: 'Restablecer contraseña',
        bodyNode: confirmBody,
        actions: [
          { label: 'Cancelar', value: 'cancel' },
          { label: 'Restablecer', value: 'reset', primary: true },
        ],
      });

      if (confirmChoice === 'reset') {
        removeLock();
        unlockSession();
        return true;
      }
      continue;
    }

    if (choice === 'unlock') {
      const input = document.getElementById('unlockPass');
      const pass = input ? input.value : '';
      if (await checkPassword(pass)) {
        unlockSession();
        return true;
      }
      await showModal({
        title: 'Contraseña incorrecta',
        bodyNode: document.createElement('div'),
        actions: [{ label: 'Intentar de nuevo', value: 'ok', primary: true }],
      });
      continue;
    }
  }
}

// Panel para configurar el candado desde el ícono de la categoría Diario:
// poner contraseña por primera vez, o quitarla si ya existe.
export async function openDiarySettings() {
  if (hasLock()) {
    const body = document.createElement('div');
    body.innerHTML = '<p class="modal-text">Tu diario ya tiene contraseña. Puedes quitarla si quieres dejarlo sin candado.</p>';

    const choice = await showModal({
      title: 'Candado del diario',
      bodyNode: body,
      actions: [
        { label: 'Cerrar', value: 'close' },
        { label: 'Quitar contraseña', value: 'remove' },
      ],
    });

    if (choice === 'remove') {
      removeLock();
      unlockSession();
    }
    return;
  }

  const body = document.createElement('div');
  body.innerHTML = `
    <label class="form-label">Nueva contraseña</label>
    <input type="password" id="newDiaryPass" class="form-input" autocomplete="new-password" />
  `;

  const choice = await showModal({
    title: 'Proteger el diario',
    bodyNode: body,
    actions: [
      { label: 'Cancelar', value: 'cancel' },
      { label: 'Guardar', value: 'save', primary: true },
    ],
  });

  if (choice === 'save') {
    const input = document.getElementById('newDiaryPass');
    const pass = input ? input.value.trim() : '';
    if (pass) await setPassword(pass);
  }
}
