# API UTN Films - Contexto del Proyecto

API REST para la gestión y puntuación de películas, con un front-end básico integrado.

## Descripción General
Este proyecto es una aplicación de gestión de películas donde los usuarios pueden registrarse, explorar un catálogo, y calificar películas del 1 al 10. Los administradores tienen permisos adicionales para crear, editar, eliminar películas y gestionar sus afiches (imágenes).

### Tecnologías Principales
- **Backend:** Node.js, Express 5.
- **Base de Datos:** MongoDB con Mongoose.
- **Autenticación:** JWT (JSON Web Tokens) y bcryptjs.
- **Validación:** Zod.
- **Gestión de Imágenes:** Multer (imágenes almacenadas directamente en MongoDB en una colección dedicada `FilmImage`).
- **Frontend:** Vanilla JS (ES Modules), HTML5, CSS3.

## Estructura del Proyecto
- `public/`: Frontend estático servido por Express.
  - `js/`: Módulos de JavaScript (api, session, films, etc.).
- `src/`: Código fuente del backend.
  - `config/`: Configuración de entorno y base de datos.
  - `controllers/`: Lógica de los endpoints.
  - `middleware/`: Auth, validación de ID, manejo de errores, subida de imágenes.
  - `models/`: Esquemas de Mongoose (Film, User, Rating, FilmImage).
  - `routes/`: Definición de rutas de la API.
  - `seed/`: Scripts para poblar la base de datos y migraciones.
  - `validators/`: Esquemas de validación Zod.

## Comandos Clave
- `npm run dev`: Inicia el servidor en modo desarrollo con recarga automática (requiere Node 20+).
- `npm start`: Inicia el servidor en modo producción.
- `npm run seed`: Carga películas de ejemplo en la base de datos (seguro de ejecutar múltiples veces).
- `npm run migrate:ratings`: Migra puntuaciones de versiones antiguas al nuevo esquema.

## Convenciones de Desarrollo
- **Variables de Entorno:** Se gestionan mediante un archivo `.env` (ver `.env.example`).
- **Respuestas de API:** Siguen el formato estándar `{ success: true, data, message }` o `{ success: false, error, message }`.
- **Autenticación:** Las rutas protegidas requieren el encabezado `Authorization: Bearer <JWT_TOKEN>`.
- **Roles:**
  - `admin`: Puede realizar operaciones CRUD en películas e imágenes. El rol se asigna si el email de registro coincide con `ADMIN_EMAIL` en `.env`.
  - `user`: Puede ver películas y gestionar sus propias puntuaciones.
- **Imágenes:** Se validan por contenido real (no solo extensión) y se sirven como blobs en el frontend para permitir el envío del token de autenticación en el `fetch`.
- **Manejo de Errores:** Centralizado en `src/middleware/errorMiddleware.js`.

## Notas de Arquitectura
- **Puntuaciones:** Cada usuario tiene sus propias puntuaciones almacenadas en la colección `Rating`. La API nunca expone quién votó qué, solo promedios y votos totales en `/films/averages`.
- **Estado del Frontend:** Se mantiene de forma reactiva simple en `public/js/state.js`.
- **Acoplamiento:** El frontend está diseñado para evitar dependencias circulares mediante la inyección de manejadores (callbacks).
