import mongoose from "mongoose"
import { env } from "../config/env.js"
import { Film } from "../models/filmModel.js"
import { Rating } from "../models/ratingModel.js"
import { User } from "../models/userModel.js"

// Migración de una sola vez, para bases creadas antes de las puntuaciones personales.
// Antes la puntuación vivía en la propia película (campo "rating", cargado por el admin).
// Este script la pasa a la colección de puntuaciones, a nombre del administrador,
// y después elimina el campo "rating" de las películas.
// Es seguro ejecutarlo varias veces: no pisa puntuaciones que el admin ya haya cargado de nuevo.

try {
  await mongoose.connect(env.URI_DB)

  // Se usa el driver directo porque el campo "rating" ya no existe en el modelo de Film
  const oldFilms = await Film.collection.find({ rating: { $exists: true } }).toArray()
  const rated = oldFilms.filter(film => Number.isInteger(film.rating) && film.rating >= 1 && film.rating <= 10)

  console.log(`Base de datos: ${mongoose.connection.name}`)

  if (oldFilms.length === 0) {
    console.log("Nada para migrar: ninguna película tiene el campo rating antiguo.")
  } else {
    let admin = null

    if (rated.length > 0) {
      admin = env.ADMIN_EMAIL ? await User.findOne({ email: env.ADMIN_EMAIL }) : null
      admin = admin || await User.findOne({ role: "admin" })

      if (!admin) {
        console.error(`Hay ${rated.length} película(s) puntuada(s), pero no existe ningún usuario administrador.`)
        console.error("Registrá el usuario con el email de ADMIN_EMAIL y volvé a ejecutar. No se modificó nada.")
        process.exitCode = 1
      }
    }

    if (process.exitCode !== 1) {
      let migrated = 0

      for (const film of rated) {
        // $setOnInsert: si el admin ya tiene una puntuación para esa película, se respeta
        const result = await Rating.updateOne(
          { user: admin._id, film: film._id },
          { $setOnInsert: { value: film.rating } },
          { upsert: true }
        )
        if (result.upsertedCount > 0) migrated++
      }

      await Film.collection.updateMany({ rating: { $exists: true } }, { $unset: { rating: "" } })

      console.log(`Puntuaciones pasadas al administrador${admin ? ` (${admin.email})` : ""}: ${migrated}`)
      console.log(`Películas limpiadas: ${oldFilms.length}`)
    }
  }
} catch (error) {
  console.error("La migración falló:", error.message)
  process.exitCode = 1
} finally {
  await mongoose.disconnect()
}
