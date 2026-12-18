const GENRES = [
  "ciencia ficción",
  "drama",
  "acción",
  "crimen",
  "romance",
  "aventura",
  "fantasía",
  "thriller",
  "musical",
  "comedia",
  "terror",
  "animación"
]

const ROLES = ["user", "admin"]

const HTTP_MESSAGES = {
  serverError: "Error interno del servidor",
  invalidId: "ID inválido, debería ser en formato ObjectId",
  filmNotFound: "La película no se encuentra en nuestra base de datos"
}

export { GENRES, ROLES, HTTP_MESSAGES }
