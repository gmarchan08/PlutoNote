// Persistencia de notas.
//
// Para v1 usamos localStorage: es instantáneo y no requiere permisos
// de Tauri. Cuando quieras migrar a archivos reales del sistema
// (fs API de Tauri) o SQLite, este es el único archivo que hay que
// tocar — el resto de la app solo conoce estas funciones, no cómo
// se guardan los datos.

const STORAGE_KEY = 'plutonote:notes:v1';

export const NOTE_TYPES = [
  { id: 'nota', label: 'Nota', icon: '📝' },
  { id: 'tarea', label: 'Tarea', icon: '✅' },
  { id: 'codigo', label: 'Código', icon: '💻' },
  { id: 'diario', label: 'Diario', icon: '📔' },
];

function readRaw() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    console.error('PlutoNote: no se pudieron leer las notas guardadas', err);
    return [];
  }
}

function writeRaw(notes) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    return true;
  } catch (err) {
    console.error('PlutoNote: no se pudo guardar la nota (¿localStorage lleno?)', err);
    return false;
  }
}

export function deriveTitle(content) {
  const firstLine = (content || '').split('\n').find((l) => l.trim().length > 0) || '';
  const clean = firstLine.trim().slice(0, 40);
  return clean || 'Nota sin título';
}

export function getAllNotes() {
  return readRaw().sort((a, b) => b.updatedAt - a.updatedAt);
}

export function getNote(id) {
  return readRaw().find((n) => n.id === id) || null;
}

export function createNote({ type = 'nota', content = '' } = {}) {
  const notes = readRaw();
  const note = {
    id: `note_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    type,
    title: deriveTitle(content),
    content,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  notes.push(note);
  writeRaw(notes);
  return note;
}

export function updateNote(id, changes) {
  const notes = readRaw();
  const idx = notes.findIndex((n) => n.id === id);
  if (idx === -1) return null;

  const updated = { ...notes[idx], ...changes, updatedAt: Date.now() };
  if (changes.content !== undefined) {
    updated.title = deriveTitle(changes.content);
  }
  notes[idx] = updated;
  writeRaw(notes);
  return updated;
}

export function deleteNote(id) {
  writeRaw(readRaw().filter((n) => n.id !== id));
}
