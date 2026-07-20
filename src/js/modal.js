// Modal genérico reutilizable. Devuelve una Promise que resuelve con el
// "value" del botón que el usuario haya presionado.
//
// Uso:
//   const body = document.createElement('div');
//   body.innerHTML = '<p>...</p>';
//   const choice = await showModal({
//     title: 'Título',
//     bodyNode: body,
//     actions: [{ label: 'Cancelar', value: 'cancel' }, { label: 'Ok', value: 'ok', primary: true }],
//   });

export function showModal({ title, bodyNode, actions = [] }) {
  return new Promise((resolve) => {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';

    const box = document.createElement('div');
    box.className = 'modal-box';

    const heading = document.createElement('h2');
    heading.className = 'modal-title';
    heading.textContent = title;
    box.appendChild(heading);

    box.appendChild(bodyNode);

    const actionsRow = document.createElement('div');
    actionsRow.className = 'modal-actions';
    for (const action of actions) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = action.label;
      btn.className = action.primary ? 'btn btn-primary' : 'btn';
      btn.addEventListener('click', () => {
        overlay.remove();
        resolve(action.value);
      });
      actionsRow.appendChild(btn);
    }
    box.appendChild(actionsRow);

    overlay.appendChild(box);
    document.body.appendChild(overlay);

    const firstInput = box.querySelector('input');
    if (firstInput) firstInput.focus();
  });
}
