import React, { useState } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import axios from 'axios';
import './App.css';
import Test from './Test';

function App() {
  const { loginWithRedirect, logout, user, isAuthenticated, getAccessTokenSilently } = useAuth0();
  const [apiMessage, setApiMessage] = useState("");
  const [view, setView] = useState("home");

  const [todos, setTodos] = useState([]);
  const [newTodo, setNewTodo] = useState("");

  // URL del Backend
  const API_URL = import.meta.env.VITE_API_URL;

  // 1. LLAMADA PÚBLICA
  const callPublicEndpoint = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/public`);
      setApiMessage(response.data.message);
    } catch (error) {
      setApiMessage("Error: " + error.message);
    }
  };

  // 2. LLAMADA PRIVADA (Registra usuario)
  const callPrivateEndpoint = async () => {
    try {
      const token = await getAccessTokenSilently();
      const response = await axios.get(`${API_URL}/api/private`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setApiMessage(response.data.message);
      console.log("✅ Usuario registrado/verificado en BD");
    } catch (error) {
      setApiMessage("⛔ Error: No tienes permiso o tu token ha expirado.");
    }
  };

  // 3. LLAMADA ADMIN
  const callAdminEndpoint = async () => {
    try {
      const token = await getAccessTokenSilently();
      const response = await axios.post(
        `${API_URL}/api/admin`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setApiMessage(response.data.message + " " + response.data.timestamp);
    } catch (error) {
      if (error.response && error.response.status === 403) {
        setApiMessage("⛔ ACCESO DENEGADO: Tu usuario no tiene el Rol de Administrador.");
      } else {
        setApiMessage("Error: " + error.message);
      }
    }
  };

  // 4. OBTENER TAREAS
  const loadTodos = async () => {
    try {
      const token = await getAccessTokenSilently();
      const response = await axios.get(`${API_URL}/api/todos`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTodos(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  // --- EFECTO: AL INICIAR SESIÓN ---
  React.useEffect(() => {
    if (isAuthenticated) {
      // 1. Auto-registro silencioso (Guarda usuario en BD)
      callPrivateEndpoint();
      // 2. Carga las tareas
      loadTodos();
    } else {
      setTodos([]);
    }
  }, [isAuthenticated]);

  // 5. CRUD TAREAS
  const createTodo = async () => {
    if (!newTodo.trim()) return;
    try {
      const token = await getAccessTokenSilently();
      const response = await axios.post(
        `${API_URL}/api/todos`,
        { title: newTodo },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setTodos([...todos, response.data]);
      setNewTodo("");
    } catch (error) {
      console.error("Error creando tarea:", error);
    }
  };

  const toggleTodo = async (todo) => {
    try {
      const token = await getAccessTokenSilently();
      await axios.put(
        `${API_URL}/api/todos/${todo.id}`,
        { completed: !todo.completed },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      loadTodos();
    } catch (error) {
      console.error("Error actualizando tarea:", error);
    }
  };

  const updateTitle = async (id, title) => {
    try {
      const token = await getAccessTokenSilently();
      await axios.put(
        `${API_URL}/api/todos/${id}`,
        { title },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      loadTodos();
    } catch (error) {
      console.error("Error editando título:", error);
    }
  };

  const deleteTodo = async (id) => {
    try {
      const token = await getAccessTokenSilently();
      await axios.delete(
        `${API_URL}/api/todos/${id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      loadTodos(); // Recargamos para asegurar sincronización
    } catch (error) {
      console.error("Error borrando tarea:", error);
    }
  };

  // =====================
  // VISTA TEST
  // =====================
  if (view === "test") {
    return (
      <Test
        onBack={() => setView("home")}
        callPublicEndpoint={callPublicEndpoint}
        callPrivateEndpoint={callPrivateEndpoint}
        callAdminEndpoint={callAdminEndpoint}
        apiMessage={apiMessage}
      />
    );
  }

  // =====================
  // VISTA PRINCIPAL
  // =====================
  return (
    <div className="App" style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}>
      <h1>Lab OAuth 2.0 - Lista de Tareas</h1>

      {/* HEADER LOGIN/LOGOUT */}
      <div style={{ marginBottom: "20px" }}>
        {!isAuthenticated ? (
          <button onClick={() => loginWithRedirect()}>
            Iniciar Sesión (Login)
          </button>
        ) : (
          <div>
            <h3>Hola, {user.name}</h3>
            <p style={{ color: "#888" }}>Email: {user.email}</p>
            <button onClick={() => logout({ logoutParams: { returnTo: window.location.origin } })}>
              Cerrar Sesión
            </button>
          </div>
        )}
      </div>

      <hr />

      {/* ====== SECCIÓN PRINCIPAL: TAREAS ====== */}
      {isAuthenticated && (
        <div className="todos-section" style={{ marginTop: "30px" }}>
          <h2>Mis tareas</h2>

          {/* INPUT NUEVA TAREA */}
          <div className="add-todo" style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
            <input
              type="text"
              placeholder="Escribe una nueva tarea..."
              value={newTodo}
              onChange={(e) => setNewTodo(e.target.value)}
              style={{ flex: 1, padding: "10px", fontSize: "1rem" }}
            />
            <button onClick={createTodo} style={{ backgroundColor: "#28a745" }}>+</button>
          </div>

          {/* LISTA DE TAREAS (ESTILO NUEVO BLANCO) */}
          <ul className="todo-list" style={{ listStyle: "none", padding: 0 }}>
            {todos.map((todo) => (
              <li
                key={todo.id}
                style={{
                  // ESTILO CAJA BLANCA LIMPIA
                  backgroundColor: "#ffffff",
                  border: "1px solid #e0e0e0",
                  borderRadius: "8px",
                  padding: "12px",
                  marginBottom: "10px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  boxShadow: "0 2px 5px rgba(0,0,0,0.05)",
                  opacity: todo.completed ? 0.6 : 1,
                  transition: "all 0.2s ease"
                }}
              >
                {/* INPUT DE TEXTO (Adaptado para fondo blanco) */}
                <input
                  type="text"
                  defaultValue={todo.title}
                  disabled={todo.completed}
                  onBlur={(e) => updateTitle(todo.id, e.target.value)}
                  style={{
                    flex: 1,
                    border: "none",
                    background: "transparent",
                    fontSize: "1rem",
                    color: "#333", // Texto oscuro
                    textDecoration: todo.completed ? "line-through" : "none",
                    outline: "none",
                    marginRight: "10px"
                  }}
                />

                {/* BOTONES DE ACCIÓN */}
                <div style={{ display: "flex", gap: "8px" }}>
                  {/* Botón Completar (Verde) */}
                  <button
                    onClick={() => toggleTodo(todo)}
                    style={{
                      backgroundColor: todo.completed ? "#28a745" : "transparent",
                      border: "1px solid #28a745",
                      color: todo.completed ? "white" : "#28a745",
                      borderRadius: "4px",
                      cursor: "pointer",
                      padding: "5px 10px",
                      fontWeight: "bold"
                    }}
                  >
                    ✓
                  </button>

                  {/* Botón Borrar (Rojo) */}
                  <button
                    onClick={() => deleteTodo(todo.id)}
                    style={{
                      backgroundColor: "#dc3545",
                      border: "none",
                      color: "white",
                      borderRadius: "4px",
                      cursor: "pointer",
                      padding: "5px 10px"
                    }}
                  >
                    🗑
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* ====== BOTÓN TEST (AL FINAL, SECUNDARIO) ====== */}
      {isAuthenticated && (
        <div style={{ marginTop: "50px", textAlign: "center" }}>
          <hr />
          <p style={{ fontSize: "0.8rem", color: "#aaa" }}>Zona de desarrollo</p>
          <button 
            onClick={() => setView("test")}
            style={{ backgroundColor: "#6c757d", fontSize: "0.9rem" }}
          >
            🛠 Ir al Panel de TEST
          </button>
        </div>
      )}
    </div>
  );
}

export default App;