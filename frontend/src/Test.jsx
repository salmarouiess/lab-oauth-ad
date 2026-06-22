import React from "react";

function Test({
  onBack,
  callPublicEndpoint,
  callPrivateEndpoint,
  callAdminEndpoint,
  apiMessage,
}) {
  return (
    <div className="App" style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}>
      
      {/* CABECERA */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <h1 style={{ margin: 0 }}>Zona de Test</h1>
        <button 
          onClick={onBack}
          style={{ 
            backgroundColor: "#6c757d", // Gris neutro
            fontSize: "0.9rem",
            padding: "8px 16px"
          }}
        >
          ← Volver
        </button>
      </div>

      <hr style={{ opacity: 0.2 }} />

      <p style={{ color: "#666", marginBottom: "30px" }}>
        Utiliza estos botones para probar la conexión con Auth0 y los permisos de tu API.
      </p>

      {/* BOTONERA DE PRUEBAS */}
      <div style={{ display: "flex", gap: "15px", flexWrap: "wrap" }}>
        <button 
          onClick={callPublicEndpoint}
          style={{ backgroundColor: "#28a745", flex: 1 }} // Verde
        >
          1. API Pública
        </button>

        <button
          onClick={callPrivateEndpoint}
          style={{ backgroundColor: "#007bff", flex: 1 }} // Azul
        >
          2. API Privada (Read)
        </button>

        <button
          onClick={callAdminEndpoint}
          style={{ backgroundColor: "#dc3545", flex: 1 }} // Rojo
        >
          3. Zona Admin (Write)
        </button>
      </div>

      {/* CAJA DE RESPUESTA (ESTILO BLANCO) */}
      {apiMessage && (
        <div
          style={{
            marginTop: "30px",
            padding: "20px",
            backgroundColor: "#ffffff",   // <--- FONDO BLANCO
            border: "1px solid #e0e0e0",  // Borde gris suave
            borderRadius: "8px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.08)", // Sombra elegante
            textAlign: "left"
          }}
        >
          <strong style={{ display: "block", color: "#888", fontSize: "0.85rem", textTransform: "uppercase", marginBottom: "10px" }}>
            {'>'} Console Output:
          </strong>
          
          <div style={{ 
            fontSize: "1.1em", 
            fontFamily: "monospace", // Fuente tipo código
            // Si el mensaje dice "Error" o "DENEGADO", lo ponemos rojo, si no, verde oscuro
            color: apiMessage.includes("Error") || apiMessage.includes("DENEGADO") ? "#dc3545" : "#198754",
            backgroundColor: "#f8f9fa", // Un gris muy muy clarito de fondo solo para el texto
            padding: "15px",
            borderRadius: "6px"
          }}>
            {apiMessage}
          </div>
        </div>
      )}
    </div>
  );
}

export default Test;