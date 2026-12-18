# API UTN Films — Puntuador de películas

API REST con **Node.js, Express y MongoDB (Mongoose)** para gestionar y puntuar películas, más un front end básico para visualizarla.

- Un **administrador** puede cargar, actualizar y borrar películas, y subir una **imagen (afiche)** a cada una desde su equipo.
- Cualquier **usuario registrado** puede ver el catálogo y **puntuar (1 a 10) todas las películas**, pero no editarlas ni borrarlas.
- Las **puntuaciones son personales**: cada usuario tiene las suyas y nadie ve las de otro. Todas las películas empiezan "sin puntuar" para cada usuario nuevo.
- El panel **Promedios** muestra el ranking con el promedio de todos los usuarios (top 5 y, al desplegarlo, todas las películas). Solo se exponen promedios y cantidad de votos, nunca quién votó qué.
- Las imágenes se guardan **dentro de MongoDB**.
- Autenticación con **JWT**, validación con **Zod**, contraseñas con **bcrypt**.

## Requisitos

- Node.js 20 o superior
- MongoDB local (`mongodb://127.0.0.1:27017`) o una base en [MongoDB Atlas](https://www.mongodb.com/atlas)

## Instalación

```bash
git clone <url-de-tu-repositorio>
cd api-utn-films
npm install
```

## Configuración

Copiá el archivo de ejemplo y completalo:

```bash
cp .env.example .env
```

| Variable         | Obligatoria | Descripción                                                              |
| ---------------- | ----------- | ------------------------------------------------------------------------ |
| `PORT`           | No (3000)   | Puerto del servidor                                                      |
| `URI_DB`         | **Sí**      | Cadena de conexión a MongoDB                                             |
| `JWT_SECRET`     | **Sí**      | Clave para firmar los tokens. Usá un valor largo y aleatorio             |
| `JWT_EXPIRES_IN` | No (1h)     | Duración del token (`30m`, `1h`, `7d`...)                                |
| `IMAGE_MAX_MB`   | No (2)      | Tamaño máximo de cada imagen, en MB                                      |
| `ADMIN_EMAIL`    | No          | El usuario que se registre con este email obtiene el rol `admin`         |
| `GMAIL_USER`, `GMAIL_PASS` | No | Si se completan, se envía un email ante errores 500 (clave de aplicación de Gmail) |

Si falta alguna variable obligatoria, el servidor no arranca y lo avisa por consola.

## Ejecución

```bash
npm run dev     # desarrollo, reinicia al guardar cambios
npm start       # producción
```

Abrí **http://localhost:3000** para usar el front end.

### Cargar películas de ejemplo

```bash
npm run seed
```

Carga en la base configurada en `URI_DB` las películas definidas en `src/seed/films.js` (editá ese archivo para agregar o corregir títulos).
Es seguro ejecutarlo varias veces: las películas que ya existen (mismo título) no se modifican, así que no se pierden imágenes ni puntuaciones.

### Migrar puntuaciones de una versión anterior (opcional)

Si tu base se creó cuando el administrador puntuaba directamente cada película (campo `rating` dentro de la película), ejecutá una sola vez:

```bash
npm run migrate:ratings
```

Pasa esas puntuaciones a la colección de puntuaciones **a nombre del administrador** (el usuario con `ADMIN_EMAIL`, que debe estar registrado) y elimina el campo antiguo. Si no hay administrador, no modifica nada y lo avisa. También es seguro repetirlo.

### Cómo obtener un usuario administrador

1. Definí `ADMIN_EMAIL` en tu `.env` (por ejemplo `admin@example.com`).
2. Entrá al front, pestaña **Crear cuenta**, y registrate con **ese mismo email**.
3. Ese usuario queda con rol `admin`. Cualquier otro email se registra como `user`.

> El rol se toma al registrarse. Si ya tenías el usuario creado antes de definir `ADMIN_EMAIL`, cambiá su campo `role` a `"admin"` directamente en MongoDB.

## Endpoints

Las respuestas siguen el formato `{ success, data, message }` (o `{ success: false, error, message }`).
Las rutas protegidas requieren el header `Authorization: Bearer <token>`.

### Usuarios

| Método | Ruta              | Acceso        | Descripción                         |
| ------ | ----------------- | ------------- | ----------------------------------- |
| POST   | `/users/register` | Público       | Registro (`name`, `email`, `password`) |
| POST   | `/users/login`    | Público       | Login, devuelve `token` y `user`    |
| GET    | `/users/me`       | Autenticado   | Datos del usuario del token         |
| GET    | `/users`          | Admin         | Lista de usuarios                   |

### Películas

| Método | Ruta                  | Acceso      | Descripción                                    |
| ------ | --------------------- | ----------- | ---------------------------------------------- |
| GET    | `/films`              | Autenticado | Lista con filtros y orden (ver abajo)          |
| GET    | `/films/genres`       | Autenticado | Géneros permitidos                             |
| GET    | `/films/averages`     | Autenticado | Ranking de promedios de todas las películas (`average`, `votes`) |
| GET    | `/films/:id`          | Autenticado | Detalle de una película                        |
| POST   | `/films`              | Admin       | Crear (`title`, `year`, `genre`)               |
| PUT    | `/films/:id`          | Admin       | Reemplazo completo (`title`, `year`, `genre`)  |
| PATCH  | `/films/:id`          | Admin       | Actualización parcial                          |
| PUT    | `/films/:id/rating`   | Autenticado | Pone o cambia **tu** puntuación: `{ "rating": 1..10 }` |
| DELETE | `/films/:id/rating`   | Autenticado | Quita **tu** puntuación                        |
| DELETE | `/films/:id`          | Admin       | Borrar (también elimina su imagen)             |
| GET    | `/films/:id/image`    | Autenticado | Devuelve la imagen (binario)                   |
| PUT    | `/films/:id/image`    | Admin       | Sube o reemplaza la imagen (`multipart/form-data`, campo `image`) |
| DELETE | `/films/:id/image`    | Admin       | Elimina la imagen                              |

**Imágenes:** formatos JPG, PNG, WEBP y GIF, hasta `IMAGE_MAX_MB`. El formato se valida por el contenido real
del archivo, no por su extensión. Cada película expone `hasImage` (true/false) para saber si tiene imagen.

**Filtros de `GET /films`:** `title` (búsqueda parcial), `genre`, `year`, `yearFrom`, `yearTo`,
`sort` (`recent` · `rating` · `year` · `title`), `results` (máx. 100) y `offset`.

`GET /films/averages` devuelve todas las películas ordenadas por promedio (descendente; ante empate, más votos y luego título). El promedio va redondeado a 2 decimales; las películas que nadie puntuó tienen `average: null` y `votes: 0` y quedan al final.

Cada película del listado incluye `myRating`: **tu** puntuación (1 a 10) o `null` si no la puntuaste. Con `sort=rating` se ordena por tus puntuaciones, dejando al final las que no puntuaste. La API nunca devuelve puntuaciones de otros usuarios.

### Ejemplo rápido

```bash
# Login
curl -X POST http://localhost:3000/users/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"secreto1"}'

# Crear una película (con el token recibido)
curl -X POST http://localhost:3000/films \
  -H "Authorization: Bearer <token>" -H "Content-Type: application/json" \
  -d '{"title":"Blade Runner","year":1982,"genre":"ciencia ficción"}'

# Subir un afiche (multipart, el campo se llama "image")
curl -X PUT http://localhost:3000/films/<id>/image \
  -H "Authorization: Bearer <token>" \
  -F "image=@./alien.jpg"

# Descargarlo
curl -H "Authorization: Bearer <token>" http://localhost:3000/films/<id>/image -o afiche.jpg

# Puntuarla (cualquier usuario logueado; queda a nombre de quien tiene el token)
curl -X PUT http://localhost:3000/films/<id>/rating \
  -H "Authorization: Bearer <token>" -H "Content-Type: application/json" \
  -d '{"rating":9}'
```

### Códigos de estado

`200` OK · `201` creado · `400` datos inválidos o ID mal formado · `401` token ausente, inválido o vencido ·
`403` sin permisos de administrador · `404` no encontrado · `409` duplicado (título o email) · `413` imagen demasiado grande · `500` error interno.

## Estructura del proyecto

```
├── public/               # Front end (HTML, CSS y JS sin dependencias)
│   ├── index.html
│   ├── css/styles.css
│   └── js/               # Módulos ES (type="module"), se importan desde app.js
│       ├── app.js        # Punto de entrada: conecta los módulos
│       ├── api.js        # Llamadas a la API (agrega el token, normaliza errores)
│       ├── session.js    # Login, registro, logout y restaurar sesión
│       ├── films.js      # Listado, puntuación personal y borrado
│       ├── filmForm.js   # Diálogo de alta/edición de películas e imágenes (admin)
│       ├── filters.js    # Búsqueda, género y orden
│       ├── averages.js   # Panel de promedios (top 5 y ranking completo)
│       ├── cache.js      # Cache de afiches
│       ├── state.js      # Estado compartido (token, usuario, géneros)
│       └── ui.js         # Helpers de DOM
├── src/
│   ├── config/           # Variables de entorno y conexión a MongoDB
│   ├── constants/        # Géneros, roles y mensajes
│   ├── controllers/      # Lógica de cada endpoint
│   ├── middleware/       # JWT, rol admin, validación de ID, subida de imágenes y errores
│   ├── models/           # Esquemas de Mongoose (User, Film, FilmImage, Rating)
│   ├── routes/           # Definición de rutas
│   ├── seed/             # Carga inicial (npm run seed) y migración (npm run migrate:ratings)
│   ├── utils/            # Helpers de respuesta y validación
│   ├── validators/       # Esquemas de Zod
│   ├── app.js            # Configuración de Express
│   └── index.js          # Punto de entrada
├── .env.example
└── package.json
```

## Decisiones de diseño

- **Puntuaciones personales en su propia colección (`Rating`)**: un documento por usuario y película, con índice único.
  La ausencia de documento significa "sin puntuar", así que un usuario o una película nueva no requieren crear nada.
  Se eligió "sin puntuar" en lugar de 0 porque la escala es de 1 a 10.
- **El usuario de una puntuación sale siempre del token**, nunca del cuerpo de la petición: nadie puede puntuar por otro.
- Al borrar una película se eliminan también su imagen y las puntuaciones de todos los usuarios.
- **Express sirve el front** desde `/public`, así el navegador y la API comparten origen.
- **El front está dividido en módulos ES** sin dependencias circulares: los módulos de más bajo nivel (`api`, `session`) reciben por parámetro lo que deben ejecutar (por ejemplo, qué hacer al iniciar sesión), en lugar de importarse entre sí.
- **Promedios calculados en MongoDB**, no en el navegador, para no enviar las puntuaciones individuales de todos los usuarios.
- **Imágenes en MongoDB, en una colección aparte (`FilmImage`).** Así listar películas no carga los binarios;
  la película solo guarda `hasImage`. Cada documento de MongoDB admite hasta 16 MB, por eso el límite por defecto es de 2 MB.
- **Las imágenes requieren token.** Como un `<img src>` no puede enviar el header `Authorization`, el front las
  descarga con `fetch` y las muestra desde un blob.
- **Errores centralizados** en un middleware: Express 5 envía allí los errores de los handlers `async`.
