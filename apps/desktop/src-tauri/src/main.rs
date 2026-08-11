#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    tauri::Builder::default()
        // Durable domain state remains owned by the standalone control plane.
        .run(tauri::generate_context!())
        .expect("failed to run Foundry desktop shell");
}
