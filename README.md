# 🛡️ Lab OAuth 2.0 — Lista de Tareas

Proyecto académico que implementa un flujo de autenticación **OAuth 2.0 con PKCE** usando **Auth0**, compuesto por:

- **Frontend** (SPA en React)
- **Backend** (Node.js + Express)
- **Proveedor de identidad** (Auth0)

El objetivo es simular un entorno moderno y seguro de autenticación entre cliente y servidor.

---

## 📦 Estructura del Proyecto

```
/frontend      → SPA en React (Vite)
/backend       → API en Node.js + Express
.env.example   → Plantilla de variables de entorno (copiar a .env y rellenar)
```

> 📝 Por seguridad, el repositorio **NO incluye** los archivos `.env` reales ni la
> base de datos local. Copia cada `.env.example` a `.env` y rellénalo con los valores
> de tu propio tenant de Auth0. Tampoco se incluye `node_modules`.

---

## 🔧 Configuración de Auth0

El panel de control donde se encuentran las aplicaciones (API + SPA) está en:

```
https://manage.auth0.com/dashboard/
```

### ✔️ Aplicación SPA (Frontend)
Configura las siguientes secciones en Auth0:

- **URLs de callback**
- **URLs de logout**
- **Orígenes permitidos**

### ✔️ API (Backend)
- **Identificador (API Audience)**
- **Permisos (scopes)**

> ⚠️ Si tu entorno local utiliza un puerto distinto, deberás añadir la URL correspondiente en Auth0  
> (ej: `http://localhost:5173` o `http://localhost:3000`).

---

## 🚀 Instalación Rápida

Instala dependencias en cada servicio:

### 🔹 1. Frontend
```bash
cd frontend
npm install
npm run dev
```

### 🔹 2. Backend
```bash
cd backend
npm install
node server.js
```

---

## ▶️ Puesta en Marcha

- **Backend**:
```
http://localhost:3000
```

- **Frontend** (Vite):
```
http://localhost:5173
```

Una vez ambos servidores estén activos, la SPA podrá autenticarse a través de Auth0 y comunicarse con la API protegida.

---

## 🗄️ Base de datos local (perfiles)

El backend crea automáticamente `backend/data/auth.db` (SQLite mediante `better-sqlite3`). Allí mantiene la tabla `user_profiles`, que guarda únicamente:

- `auth0_sub`: identificador único del usuario en Auth0.
- `display_name`: nombre que llega desde el token o desde el cuerpo de la petición.
- `role`: rol deducido a partir del token o el valor enviado manualmente.
- `created_at`: marca temporal automática de cuándo se insertó el registro.

> ❗️Nota: ya **no** se almacena el JWT completo; solo guardamos metadatos mínimos para saber quién se autenticó y qué rol tenía en ese momento.

### 👁️ Visualizar la Base de Datos
Para verificar rápidamente los registros almacenados en SQLite sin necesidad de herramientas externas, ejecuta el siguiente comando desde la carpeta `backend`:

```bash
npm run db:check
```

### Configuración y scopes

1. Crea los scopes en tu API Auth0:
   - `manage:tokens` → permite crear registros.
   - `read:tokens` → permite consultar el histórico.
2. (Opcional) Si Auth0 envía los roles en un claim con namespace personalizado (por ejemplo `https://midominio.com/roles`), define esa URL en tu `.env` como `AUTH0_ROLE_NAMESPACE`. El backend la usará para inferir el rol antes de guardar.

### Endpoints disponibles

| Método | Ruta | Descripción | Scope |
|--------|------|-------------|-------|
| `POST` | `/api/tokens` | Inserta un perfil basado en el usuario autenticado. Acepta `displayName` y `role` en el cuerpo para sobreescribir. | `manage:tokens` |
| `GET` | `/api/tokens` | Lista todos los perfiles almacenados (sin los tokens). | `read:tokens` |
| `GET` | `/api/tokens/role/:role` | Filtra perfiles por rol (`admin`, `lector`, etc.). | `read:tokens` |

Ejemplos:

```bash
# Guardar un registro (usa el JWT con el scope manage:tokens)
curl -X POST http://localhost:8080/api/tokens \
  -H "Authorization: Bearer TU_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"displayName": "Admin Demo", "role": "admin"}'

# Consultar los perfiles guardados
curl -H "Authorization: Bearer TU_TOKEN_CON_READ" \
  http://localhost:8080/api/tokens
```
