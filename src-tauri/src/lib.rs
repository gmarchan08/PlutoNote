#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("error al ejecutar la aplicación Tauri");
}

// A medida que agregues comandos propios (por ejemplo, guardar/leer
// notas como archivos reales), defínelos aquí con #[tauri::command]
// y regístralos con .invoke_handler(tauri::generate_handler![...])
// antes de .run(...).
