import { showModal } from './modal.js';
import { isOnboarded, markOnboarded, setPassword } from './diary-lock.js';

export async function maybeRunOnboarding() {
  if (isOnboarded()) return;
  markOnboarded();

  const body = document.createElement('div');
  body.innerHTML = `
    <p class="modal-text">Puedes proteger tu sección de Diario con una contraseña. Es un bloqueo simple pensado para evitar miradas casuales, no cifrado real — puedes configurarla ahora o más tarde desde el candado junto a "Diario" en la barra lateral.</p>
    <label class="form-label">Contraseña (opcional)</label>
    <input type="password" id="onboardPass" class="form-input" autocomplete="new-password" />
  `;

  const choice = await showModal({
    title: 'Bienvenido a PlutoNote 👋',
    bodyNode: body,
    actions: [
      { label: 'Ahora no', value: 'skip' },
      { label: 'Proteger mi diario', value: 'set', primary: true },
    ],
  });

  if (choice === 'set') {
    const input = document.getElementById('onboardPass');
    const pass = input ? input.value.trim() : '';
    if (pass) await setPassword(pass);
  }
}
