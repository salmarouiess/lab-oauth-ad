const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { auth, requiredScopes } = require('express-oauth2-jwt-bearer');

// Importamos TODO lo nuevo de la base de datos
const {
  saveProfile,
  listProfiles,
  createTodo,    
  getTodos,      
  deleteTodo,
  updateTodo,
  getTodoById,
  DB_PATH
} = require('./db');

console.log('📂 DB conectada en:', DB_PATH);

const app = express();
const port = process.env.PORT || 8080;

app.use(cors());
app.use(express.json());

const checkJwt = auth({
  audience: process.env.AUTH0_AUDIENCE,
  issuerBaseURL: process.env.AUTH0_ISSUER_BASE_URL,
  tokenSigningAlg: 'RS256'
});

const checkScopes = requiredScopes('read:messages');
const manageTokensScope = requiredScopes('manage:tokens');

// --- RUTAS DE USUARIOS ---

app.get('/api/public', (req, res) => {
  res.json({ message: "Hola desde el endpoint público." });
});


app.get('/api/private', checkJwt, checkScopes, (req, res) => {
  const payload = req.auth.payload;
  const auth0Sub = payload.sub;
  
  // Definimos el namespace (igual que en Auth0)
  const namespace = 'https://mistareas.com';
  
  // --- CHIVATO DE DEPURACIÓN ---
  console.log("------------------------------------------------");
  console.log("🔍 DATOS RECIBIDOS DEL TOKEN:");
  console.log(`   - ID (sub): ${auth0Sub}`);
  console.log(`   - Nombre en namespace: ${payload[`${namespace}/name`]}`);
  console.log(`   - Nickname: ${payload.nickname}`);
  // -----------------------------

  // Buscamos el mejor nombre
  const name = payload[`${namespace}/name`] || payload.nickname || 'Usuario';

  try {
    saveProfile({ auth0Sub, displayName: name, role: 'basic' });
    console.log(`✅ Usuario guardado en BD como: ${name}`);
  } catch (e) {
    console.error(`❌ Error guardando usuario: ${e.message}`);
  }
  
  res.json({ message: "Verificado", user: payload });
});

app.post('/api/admin', checkJwt, manageTokensScope, (req, res) => {
  res.json({
    message: "¡Acceso concedido a la Zona Admin! Tienes el permiso manage:tokens.",
    timestamp: new Date().toLocaleString()
  });
});

// --- RUTAS DE TAREAS (ESTO ES LO QUE TE FALTABA) ---

// 1. LEER TAREAS
app.get('/api/todos', checkJwt, (req, res) => {
  const userSub = req.auth.payload.sub;
  try {
    const todos = getTodos(userSub);
    res.json(todos);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 2. CREAR TAREA (Botón +)
app.post('/api/todos', checkJwt, (req, res) => {
  const userSub = req.auth.payload.sub;
  const { title } = req.body;

  if (!title) return res.status(400).json({ error: "Falta título" });

  try {
    const newTodo = createTodo(title, userSub);
    console.log("✅ Tarea creada:", title);
    res.status(201).json(newTodo);
  } catch (e) {
    console.error("❌ Error creando tarea:", e);
    res.status(500).json({ error: e.message });
  }
});

// 3. BORRAR TAREA
app.delete('/api/todos/:id', checkJwt, (req, res) => {
  const { id } = req.params;
  const userSub = req.auth.payload.sub;

  // Verificamos dueño
  const todo = getTodoById(id);
  if (!todo || todo.owner_id !== userSub) {
    return res.status(403).json({ error: "No autorizado" });
  }

  deleteTodo(id);
  res.json({ success: true });
});

// 4. ACTUALIZAR (Checkbox o título)
app.put('/api/todos/:id', checkJwt, (req, res) => {
  const { id } = req.params;
  const userSub = req.auth.payload.sub;
  const { title, completed } = req.body;

  const todo = getTodoById(id);
  if (!todo || todo.owner_id !== userSub) {
    return res.status(403).json({ error: "No autorizado" });
  }

  const updated = updateTodo(id, title !== undefined ? title : todo.title, completed !== undefined ? completed : !!todo.completed);
  res.json(updated);
});

// Arrancar
app.listen(port, () => {
  console.log(`🚀 Servidor listo en http://localhost:${port}`);
});