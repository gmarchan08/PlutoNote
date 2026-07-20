# PlutoNote — v1

## Qué cambió respecto a tu `index.html`

Tu archivo original funcionaba, pero tenía todo mezclado: HTML, CSS y JS
en un solo documento, cargado con Tailwind vía CDN. Para un prototipo
está bien, pero para una app que vas a empaquetar y distribuir trae
tres problemas concretos:

1. **Tailwind por CDN (`cdn.tailwindcss.com`) requiere internet.** Tu
   app es "un diario privado" pensado para funcionar offline — si el
   usuario no tiene conexión al abrirla, el estilo se rompe. Lo quité
   y pasé los mismos estilos a `css/style.css` en CSS plano, sin
   dependencias externas.
2. **Un solo archivo no escala.** En cuanto agregues Markdown, paleta
   de comandos o guardado en disco, ese `<script>` de 100+ líneas se
   vuelve difícil de tocar sin romper algo. Separar por responsabilidad
   (editor, notas, atajos, ventana) es lo que te va a permitir crecer
   sin miedo.
3. **`< >` no se resaltaban de verdad.** El `highlight()` original solo
   coloreaba `{ } ( ) [ ]`. Lo reescribí para cubrir también `< >`, `$`
   y operadores (`+ - * / = ! & | ^ ~ %`), con un enfoque distinto: en
   vez de "todo lo que está entre comillas es un string" (que rompe
   frases normales como *"no lo sé"*), solo coloreo el carácter especial
   en sí. Ver el comentario al inicio de `js/highlighter.js`.

## Estructura del proyecto

```
plutonote/
├── src/                     ← frontend (estático, sin paso de build)
│   ├── index.html
│   ├── css/style.css
│   └── js/
│       ├── main.js          orquesta todo, autoguardado, atajos
│       ├── notes-store.js   CRUD de notas (hoy en localStorage)
│       ├── sidebar.js       categorías colapsables (notas/tareas/código/diario)
│       ├── pickers.js       selector de emojis y de símbolos
│       ├── highlighter.js   resaltado de caracteres especiales
│       ├── themes.js        catálogo de temas y su selector
│       ├── diary-lock.js    candado simple de la categoría Diario
│       ├── onboarding.js    modal de bienvenida (configurar candado)
│       ├── modal.js         helper de modal genérico
│       ├── export.js        exportar la nota activa a TXT / PDF
│       ├── window-controls.js  drag / minimizar / maximizar / cerrar
│       └── utils.js         helpers (debounce, insertar en el cursor)
└── src-tauri/                ← backend Rust / configuración nativa
    ├── Cargo.toml
    ├── build.rs
    ├── tauri.conf.json
    ├── capabilities/default.json   (permisos de la ventana)
    └── src/
        ├── main.rs
        └── lib.rs
```

No hay `package.json` ni `node_modules` a propósito: el frontend no usa
ningún paquete de npm, así que `tauri.conf.json` apunta directo a
`../src` como carpeta estática (`frontendDist`). Menos piezas, menos
cosas que puedan romperse.

## Funciones nuevas de esta vuelta

**Temas.** Botón 🎨 en la barra superior. Hoy hay 4 (Dracula, Nord,
Solarized Dark, Claro) definidos como variables CSS en `style.css` — la
elección se guarda en `localStorage` y se aplica de una. Para sumar uno
propio: duplica un bloque `[data-theme="..."]` en `style.css` y agrégalo
a la lista `THEMES` en `themes.js`.

**Categorías colapsables.** La sidebar ahora agrupa las notas por tipo
(📝 Nota, ✅ Tarea, 💻 Código, 📔 Diario) en secciones que se abren y
cierran. Cada nota sigue teniendo su ícono de tipo clickeable para
moverla de categoría.

**Exportar a TXT / PDF.** Dos botones en la barra inferior, exportan la
nota que tienes abierta. TXT es una descarga directa. PDF usa el diálogo
de impresión nativo del sistema (sin librerías nuevas): en Windows y
macOS "Guardar como PDF" viene integrado; en Linux depende de que la
distro tenga un backend de impresión a PDF instalado (por ejemplo
`cups-pdf`) — si no lo tiene, ese botón no va a poder generar el archivo
hasta que lo instales.

**Candado del Diario.** Elegiste la opción "recuperable" por sobre
cifrado real, así que hay que ser claros con lo que esto protege y lo
que no: es un **bloqueo de interfaz**, no cifrado. Guarda solo un hash
de la contraseña; el contenido de las notas de tipo Diario sigue
guardándose sin cifrar en `localStorage`, igual que el resto. Sirve para
que alguien que toma tu dispositivo de pasada no vea el diario sin
querer — no protege el contenido si alguien accede directo a los
archivos de la app. Si en algún momento quieres que sea cifrado real
(la contraseña deriva la clave que cifra el contenido, sin posibilidad
de recuperarlo si la olvidas), es un cambio puntual en `diary-lock.js` —
avísame cuando quieras encararlo.

El candado se ofrece la primera vez que abres la app (modal de
bienvenida, se puede saltar) y siempre se puede activar/quitar después
con el ícono junto a "Diario" en la sidebar.

## Cómo correrlo

Ya tienes Rust instalado, así que solo te falta el CLI de Tauri:

```bash
cargo install tauri-cli --version "^2.0.0" --locked
```

Y desde la carpeta raíz del proyecto (la que contiene `src-tauri/`):

```bash
cargo tauri dev
```

Esto abre la ventana con hot-reload: guarda un archivo del frontend y
se refresca solo.

## Antes de generar el instalador final

`bundle.icon` en `tauri.conf.json` apunta a `src-tauri/icons/*`, que
todavía no existe. No hace falta para `cargo tauri dev`, pero si corres
`cargo tauri build` fallará hasta que generes los íconos. Desde una
imagen cuadrada tuya (ideal 1024×1024):

```bash
cargo tauri icon ruta/a/tu/logo.png
```

Eso genera automáticamente todo `src-tauri/icons/` con los formatos
que pide cada plataforma (.ico para Windows, .icns para macOS, PNGs
para Linux).

## Nota sobre la ventana transparente

Dejé `"transparent": true` y `"decorations": false` porque tu diseño ya
asume una barra de título propia. Dos cosas a saber:

- **macOS** necesita `"macOSPrivateApi": true` para que la
  transparencia real funcione (ya está en el config).
- **Linux** depende del compositor de la distro; en algunos entornos
  simplemente se verá con fondo sólido. No es un bug de tu app.

## Mobile (Android / iOS)

Tauri v2 soporta compilar esta misma app para mobile, pero necesita
herramientas adicionales que no vienen con `cargo`:

- Android: Android Studio + NDK, luego `cargo tauri android init`
- iOS: Xcode (solo en macOS), luego `cargo tauri ios init`

Como tu UI ya usa `@media (max-width: 768px)` para ocultar la sidebar
y los controles de ventana (que no existen en mobile), el frontend
actual ya está preparado para esa transición — el trabajo pendiente es
de tooling nativo, no de rediseño.

## Próximos pasos (siguiendo tu propia hoja de ruta)

En orden de impacto para pasar de v1 a lo que describiste en tu visión:

1. **Guardado como archivos reales.** Hoy `notes-store.js` usa
   `localStorage` — funciona pero vive dentro del navegador embebido,
   no como archivos que puedas abrir en otro editor. El único archivo
   que tendrías que tocar es `notes-store.js` (mantiene la misma
   interfaz: `getAllNotes`, `createNote`, `updateNote`, `deleteNote`),
   usando `tauri-plugin-fs` + `tauri-plugin-dialog` del lado de Rust.
   Te lo dejé como comentario en `Cargo.toml` para cuando quieras
   encararlo — es su propio paso porque toca permisos nuevos en
   `capabilities/` y vale la pena probarlo aislado.
2. **Preview de Markdown en tiempo real.**
3. **Paleta de comandos** (Ctrl/Cmd+K) para crear notas, cambiar tipo o
   insertar símbolos sin el mouse — ya tienes la base con los atajos
   Ctrl/Cmd+S y Ctrl/Cmd+N en `main.js`.
4. **Sincronización entre desktop y mobile.** Ahora mismo cada
   instalación tiene su propio `localStorage` — las notas no viajan
   solas entre tu PC y tu celular. Es la pieza de arquitectura más
   grande que falta si quieres usar PlutoNote como app del día a día en
   ambos dispositivos.
5. **Control de gastos.** Se puede resolver como un tipo de nota más
   (`gasto`) con campos de monto/categoría/fecha en vez de texto libre,
   más una vista resumen mensual.
6. **Recordatorios.** Necesitan notificaciones del sistema — hay un
   plugin oficial de Tauri para desktop; en mobile es más delicado,
   sobre todo en iOS por los límites de ejecución en segundo plano.
