// backend/check-db.js
const Database = require('better-sqlite3');
const path = require('path');

// Buscamos la base de datos
const dbPath = path.join(__dirname, 'data', 'auth.db');
console.log(`\n🔍 Verificando base de datos en: ${dbPath}\n`);

try {
  const db = new Database(dbPath, { fileMustExist: true });

  // 1. VER USUARIOS
  console.log("👤 --- TABLA: user_profiles ---");
  const users = db.prepare('SELECT id, auth0_sub, display_name, role, created_at FROM user_profiles').all();
  if (users.length === 0) {
    console.log("   (Tabla vacía)");
  } else {
    console.table(users);
  }

  // 2. VER TAREAS (Si existe la tabla)
  console.log("\n --- TABLA: to_dos ---");
  try {
    const todos = db.prepare('SELECT id, title, completed, owner_id FROM to_dos').all();
    if (todos.length === 0) {
      console.log("   (Tabla vacía)");
    } else {
      // Convertimos el 0/1 a false/true visualmente para que se entienda mejor
      const formattedTodos = todos.map(t => ({...t, completed: !!t.completed}));
      console.table(formattedTodos);
    }
  } catch (err) {
    console.log("   (La tabla 'to_dos' aún no ha sido creada)");
  }

  console.log("\n✨ Verificación completada.");

} catch (error) {
  console.error("❌ ERROR: No se encontró la base de datos. Asegúrate de haber ejecutado el servidor al menos una vez.");
}