import mongoose from "mongoose"
import { env } from "../config/env.js"
import { Film } from "../models/filmModel.js"
import { filmSchema } from "../validators/filmValidators.js"
import { SEED_FILMS } from "./films.js"

// Carga las películas de src/seed/films.js en la base configurada en URI_DB.
// Es seguro ejecutarlo varias veces: si una película ya existe (mismo título) no se toca,
// así que no se pierden puntuaciones ni imágenes cargadas desde la app.

// Se valida con el mismo esquema que usa la API
const films = SEED_FILMS.map((film) => {
  const result = filmSchema.safeParse(film)

  if (!result.success) {
    const detail = result.error.issues.map(issue => issue.message).join(", ")
    console.error(`Datos inválidos en "${film.title}": ${detail}`)
    process.exit(1)
  }

  return result.data
})

try {
  await mongoose.connect(env.URI_DB)

  const existing = new Set((await Film.find({}, "title")).map(film => film.title))
  const toInsert = films.filter(film => !existing.has(film.title))

  if (toInsert.length > 0) {
    await Film.insertMany(toInsert)
  }

  console.log(`Base de datos: ${mongoose.connection.name}`)
  console.log(`Agregadas: ${toInsert.length} · Ya existían: ${films.length - toInsert.length}`)
  toInsert.forEach(film => console.log(`  + ${film.title} (${film.year})`))
} catch (error) {
  console.error("No se pudieron cargar las películas:", error.message)
  process.exitCode = 1
} finally {
  await mongoose.disconnect()
}
