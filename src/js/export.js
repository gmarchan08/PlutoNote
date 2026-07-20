// Exportar notas.
//
// TXT: descarga directa vía Blob — funciona igual en cualquier webview,
// sin depender de plugins de Tauri.
//
// PDF: usamos el diálogo de impresión nativo del sistema (window.print())
// en vez de sumar una librería de PDF. Es la forma más simple de tener
// "Guardar como PDF" sin dependencias nuevas, y funciona offline. Viene
// integrado en Windows y macOS; en Linux depende de que el sistema tenga
// un "imprimir a PDF" disponible (CUPS-PDF u otro). Si eso te da
// problemas, se puede sumar una librería como jsPDF más adelante para
// generar el PDF directamente sin pasar por el diálogo de impresión.

function sanitizeFilename(name) {
  return (name || 'nota').replace(/[\\/:*?"<>|]/g, '-').slice(0, 60);
}

function escapeHtml(str) {
  return (str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function exportAsTxt(note) {
  const blob = new Blob([note.content], { type: 'text/plain;charset=utf-8' });
  downloadBlob(blob, `${sanitizeFilename(note.title)}.txt`);
}

export function exportAsPdf(note) {
  const printWindow = window.open('', '_blank', 'width=800,height=1000');
  if (!printWindow) {
    alert('El navegador bloqueó la ventana de impresión. Permite ventanas emergentes para exportar a PDF.');
    return;
  }

  printWindow.document.write(`
    <html>
      <head>
        <meta charset="utf-8" />
        <title>${escapeHtml(note.title)}</title>
        <style>
          body { font-family: 'Courier New', monospace; white-space: pre-wrap; padding: 2rem; line-height: 1.6; }
          h1 { font-size: 1.1rem; margin-bottom: 1.5rem; }
        </style>
      </head>
      <body>
        <h1>${escapeHtml(note.title)}</h1>
        <div>${escapeHtml(note.content)}</div>
      </body>
    </html>
  `);
  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
}
