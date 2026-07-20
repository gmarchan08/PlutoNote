import { initWindowControls } from './window-controls.js';
import { initPickers } from './pickers.js';
import { initThemePanel } from './themes.js';
import { renderHighlightedHTML } from './highlighter.js';
import { renderSidebar, cycleNoteType } from './sidebar.js';
import { NOTE_TYPES, getAllNotes, getNote, createNote, updateNote } from './notes-store.js';
import { hasLock, isUnlockedThisSession, ensureDiaryUnlocked } from './diary-lock.js';
import { maybeRunOnboarding } from './onboarding.js';
import { exportAsTxt, exportAsPdf } from './export.js';
import { debounce } from './utils.js';

let activeNoteId = null;

const editor = document.getElementById('editor');
const editorBg = document.getElementById('editorBg');
const noteTypeTag = document.getElementById('noteTypeTag');
const charCount = document.getElementById('charCount');
const saveStatus = document.getElementById('saveStatus');
const sidebar = document.getElementById('sidebar');

function typeInfo(typeId) {
  return NOTE_TYPES.find((t) => t.id === typeId) || NOTE_TYPES[0];
}

function paintEditor() {
  editorBg.innerHTML = renderHighlightedHTML(editor.value);
  charCount.textContent = `${editor.value.length} caracteres`;
}

function refreshSidebar() {
  renderSidebar({
    activeId: activeNoteId,
    onSelect: (note) => selectNote(note.id),
    onDelete: (deletedId) => {
      if (deletedId !== activeNoteId) {
        refreshSidebar();
        return;
      }
      const remaining = getAllNotes();
      if (remaining.length > 0) selectNote(remaining[0].id);
      else bootstrapFirstNote();
    },
    onCycleType: (note) => {
      const updated = cycleNoteType(note);
      if (updated.id === activeNoteId) {
        noteTypeTag.textContent = `${typeInfo(updated.type).icon} ${typeInfo(updated.type).label}`;
      }
      refreshSidebar();
    },
  });
}

async function selectNote(id) {
  const note = getNote(id);
  if (!note) return;

  if (note.type === 'diario' && hasLock() && !isUnlockedThisSession()) {
    const unlocked = await ensureDiaryUnlocked();
    if (!unlocked) return;
  }

  activeNoteId = id;
  editor.value = note.content;
  noteTypeTag.textContent = `${typeInfo(note.type).icon} ${typeInfo(note.type).label}`;
  paintEditor();
  refreshSidebar();
  editor.focus();
}

const persistNote = debounce(() => {
  if (!activeNoteId) return;
  saveStatus.textContent = 'Guardando…';
  updateNote(activeNoteId, { content: editor.value });
  refreshSidebar();
  saveStatus.textContent = 'Guardado ✓';
}, 400);

function bootstrapFirstNote() {
  const note = createNote({
    type: 'nota',
    content:
      'Bienvenido a PlutoNote 👋\n\n' +
      'Esta es tu primera nota. Escribe libremente: código, tareas o entradas de diario.\n\n' +
      'Prueba a escribir símbolos como { } < > $ para ver el resaltado en acción.',
  });
  selectNote(note.id);
}

function init() {
  initWindowControls();
  initPickers();
  initThemePanel();
  maybeRunOnboarding();

  document.getElementById('toggleSidebar').addEventListener('click', () => {
    sidebar.classList.toggle('sidebar--collapsed');
  });
  if (window.innerWidth <= 768) {
    sidebar.classList.add('sidebar--collapsed');
  }

  document.getElementById('newNoteBtn').addEventListener('click', () => {
    const note = createNote({ type: 'nota', content: '' });
    selectNote(note.id);
  });

  document.getElementById('exportTxtBtn').addEventListener('click', () => {
    const note = getNote(activeNoteId);
    if (note) exportAsTxt(note);
  });
  document.getElementById('exportPdfBtn').addEventListener('click', () => {
    const note = getNote(activeNoteId);
    if (note) exportAsPdf(note);
  });

  editor.addEventListener('input', () => {
    paintEditor();
    persistNote();
  });
  editor.addEventListener('scroll', () => {
    editorBg.scrollTop = editor.scrollTop;
  });

  document.addEventListener('keydown', (e) => {
    const ctrlOrCmd = e.ctrlKey || e.metaKey;

    if (ctrlOrCmd && e.key.toLowerCase() === 's') {
      e.preventDefault();
      if (activeNoteId) {
        updateNote(activeNoteId, { content: editor.value });
        saveStatus.textContent = 'Guardado ✓';
        refreshSidebar();
      }
    }

    if (ctrlOrCmd && e.key.toLowerCase() === 'n') {
      e.preventDefault();
      document.getElementById('newNoteBtn').click();
    }
  });

  const notes = getAllNotes();
  if (notes.length > 0) selectNote(notes[0].id);
  else bootstrapFirstNote();
}

document.addEventListener('DOMContentLoaded', init);
