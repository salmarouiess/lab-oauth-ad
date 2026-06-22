const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');

const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'auth.db');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');

// 1. Crear Tablas
db.prepare(`
  CREATE TABLE IF NOT EXISTS user_profiles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    auth0_sub TEXT NOT NULL,
    display_name TEXT,
    role TEXT NOT NULL DEFAULT 'basic',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`).run();

// Tabla de Tareas
db.prepare(`
  CREATE TABLE IF NOT EXISTS to_dos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    completed INTEGER DEFAULT 0,
    owner_id TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`).run();

// 2. Funciones de Usuarios
const insertProfileStmt = db.prepare(`
  INSERT INTO user_profiles (auth0_sub, display_name, role)
  SELECT @auth0Sub, @displayName, @role
  WHERE NOT EXISTS (SELECT 1 FROM user_profiles WHERE auth0_sub = @auth0Sub)
`);

const listProfilesStmt = db.prepare('SELECT * FROM user_profiles ORDER BY created_at DESC');

function saveProfile({ auth0Sub, displayName, role }) {
  insertProfileStmt.run({ auth0Sub, displayName, role });
}

function listProfiles() {
  return listProfilesStmt.all();
}

// 3. Funciones de Tareas (NUEVAS)
const createTodoStmt = db.prepare('INSERT INTO to_dos (title, owner_id) VALUES (@title, @owner_id)');
const getTodosStmt = db.prepare('SELECT * FROM to_dos WHERE owner_id = ? ORDER BY created_at DESC');
const deleteTodoStmt = db.prepare('DELETE FROM to_dos WHERE id = ?');
const updateTodoStmt = db.prepare('UPDATE to_dos SET completed = @completed, title = @title WHERE id = @id');
const getTodoByIdStmt = db.prepare('SELECT * FROM to_dos WHERE id = ?');

function createTodo(title, ownerId) {
  const info = createTodoStmt.run({ title, owner_id: ownerId });
  return { id: info.lastInsertRowid, title, completed: 0, owner_id: ownerId };
}

function getTodos(ownerId) {
  // Convertimos 1/0 a true/false para React
  return getTodosStmt.all(ownerId).map(t => ({ ...t, completed: !!t.completed }));
}

function deleteTodo(id) {
  deleteTodoStmt.run(id);
}

function updateTodo(id, title, completed) {
  updateTodoStmt.run({ id, title, completed: completed ? 1 : 0 });
  return getTodoByIdStmt.get(id); // Devolvemos la tarea actualizada
}

function getTodoById(id) {
  return getTodoByIdStmt.get(id);
}

module.exports = {
  saveProfile,
  listProfiles,
  createTodo,     
  getTodos,       
  deleteTodo,
  updateTodo,
  getTodoById,
  DB_PATH
};