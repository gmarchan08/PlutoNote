import { NOTE_TYPES, getAllNotes, deleteNote, updateNote } from './notes-store.js';
import { hasLock, isUnlockedThisSession, ensureDiaryUnlocked, openDiarySettings } from './diary-lock.js';

// Recuerda qué categorías están colapsadas mientras la app sigue abierta.
const collapsedState = {};

function typeInfo(typeId) {
  return NOTE_TYPES.find((t) => t.id === typeId) || NOTE_TYPES[0];
}

function buildNoteItem(note, activeId, onSelect, onDelete, onCycleType) {
  const item = document.createElement('div');
  item.className = 'note-item' + (note.id === activeId ? ' active' : '');

  const icon = document.createElement('span');
  icon.className = 'note-item-icon';
  icon.textContent = typeInfo(note.type).icon;
  icon.title = 'Cambiar tipo de nota';
  icon.addEventListener('click', (e) => {
    e.stopPropagation();
    onCycleType(note);
  });

  const title = document.createElement('span');
  title.className = 'note-item-title';
  title.textContent = note.title;

  const del = document.createElement('span');
  del.className = 'note-item-delete';
  del.textContent = '✕';
  del.title = 'Eliminar nota';
  del.addEventListener('click', (e) => {
    e.stopPropagation();
    if (confirm(`¿Eliminar "${note.title}"?`)) {
      deleteNote(note.id);
      onDelete(note.id);
    }
  });

  item.appendChild(icon);
  item.appendChild(title);
  item.appendChild(del);
  item.addEventListener('click', () => onSelect(note));
  return item;
}

export function renderSidebar({ activeId, onSelect, onDelete, onCycleType }) {
  const list = document.getElementById('notesList');
  const notes = getAllNotes();
  list.innerHTML = '';

  if (notes.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'notes-empty';
    empty.textContent = 'No tienes notas todavía. Usa el botón "＋" para crear la primera.';
    list.appendChild(empty);
    return;
  }

  const rerender = () => renderSidebar({ activeId, onSelect, onDelete, onCycleType });

  for (const type of NOTE_TYPES) {
    const groupNotes = notes.filter((n) => n.type === type.id);
    if (groupNotes.length === 0) continue;

    const isDiary = type.id === 'diario';
    const collapsed = collapsedState[type.id] ?? false;
    const showLocked = isDiary && hasLock() && !isUnlockedThisSession();

    const group = document.createElement('div');
    group.className = 'note-group';

    const header = document.createElement('div');
    header.className = 'note-group-header';

    const chevron = document.createElement('span');
    chevron.className = 'note-group-chevron';
    chevron.textContent = collapsed ? '▸' : '▾';
    header.appendChild(chevron);

    const label = document.createElement('span');
    label.className = 'note-group-label';
    label.textContent = `${type.icon} ${type.label} (${groupNotes.length})`;
    header.appendChild(label);

    if (isDiary) {
      const lockIcon = document.createElement('span');
      lockIcon.className = 'note-group-lock';
      lockIcon.textContent = hasLock() ? '🔒' : '🔓';
      lockIcon.title = 'Configurar candado del diario';
      lockIcon.addEventListener('click', async (e) => {
        e.stopPropagation();
        await openDiarySettings();
        rerender();
      });
      header.appendChild(lockIcon);
    }

    header.addEventListener('click', async () => {
      if (isDiary && hasLock() && !isUnlockedThisSession()) {
        const unlocked = await ensureDiaryUnlocked();
        if (!unlocked) return;
      }
      collapsedState[type.id] = !collapsed;
      rerender();
    });

    group.appendChild(header);

    if (!collapsed) {
      const body = document.createElement('div');
      body.className = 'note-group-body';

      if (showLocked) {
        const lockedMsg = document.createElement('div');
        lockedMsg.className = 'notes-empty';
        lockedMsg.textContent = 'Contenido protegido — haz clic arriba para desbloquear.';
        body.appendChild(lockedMsg);
      } else {
        for (const note of groupNotes) {
          body.appendChild(buildNoteItem(note, activeId, onSelect, onDelete, onCycleType));
        }
      }
      group.appendChild(body);
    }

    list.appendChild(group);
  }
}

export function cycleNoteType(note) {
  const idx = NOTE_TYPES.findIndex((t) => t.id === note.type);
  const next = NOTE_TYPES[(idx + 1) % NOTE_TYPES.length];
  return updateNote(note.id, { type: next.id });
}
