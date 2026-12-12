# Sistema API REST

API REST modular construida con Node.js, Express y SQLite.

## Requisitos previos

- Node.js (versión LTS) instalado
- npm (viene incluido con Node.js)

## Instalación

1. Abre una terminal en la carpeta del proyecto:
   ```powershell
   cd ruta\a\sistema-api
   ```

2. Instala las dependencias:
   ```powershell
   npm install
   ```

## Ejecución en modo desarrollo

```powershell
npm run dev
```

El servidor iniciará en: http://localhost:3000

## Ejecución en modo producción

```powershell
npm start
```

## Ejecutar pruebas automáticas

```powershell
npm run test:run
```

## Endpoints disponibles

### Módulo: Autenticación (Auth)

| Método | Endpoint | Descripción | Requiere token |
|--------|----------|-------------|----------------|
| POST | `/api/auth/register` | Registrar un nuevo usuario | No |
| POST | `/api/auth/login` | Iniciar sesión y obtener token | No |
| GET | `/api/auth/me` | Obtener datos del usuario autenticado | Sí |

### Módulo: Usuarios

| Método | Endpoint | Descripción | Requiere token |
|--------|----------|-------------|----------------|
| GET | `/api/users` | Listar todos los usuarios | Sí |
| GET | `/api/users/:id` | Obtener un usuario por ID | Sí |
| POST | `/api/users` | Crear un nuevo usuario | No |
| PUT | `/api/users/:id` | Actualizar un usuario existente | Sí |
| DELETE | `/api/users/:id` | Eliminar un usuario | Sí |

Ejemplo de creación de usuario (con curl):
```powershell
curl -X POST http://localhost:3000/api/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"name\":\"Juan Pérez\",\"email\":\"juan@ejemplo.com\",\"password\":\"123456\"}"
```

## Variables de entorno

Copia `.env.example` a `.env` y ajusta los valores:

```
PORT=3000
NODE_ENV=development
DB_PATH=./database.sqlite
JWT_SECRET=tu_clave_secreta_muy_larga_y_aleatoria_aqui
JWT_EXPIRES_IN=24h
```
