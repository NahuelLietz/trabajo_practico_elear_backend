import z from "zod"
import { GENRES } from "../constants/index.js"

const ratingField = z
  .number({ error: "La puntuación debe ser un número" })
  .int("La puntuación debe ser un número entero")
  .min(1, "La puntuación mínima es 1")
  .max(10, "La puntuación máxima es 10")

const filmSchema = z.object({
  title: z
    .string({ error: "El título es obligatorio" })
    .trim()
    .min(1, "El título no puede estar vacío")
    .max(150, "El título no puede superar los 150 caracteres"),

  year: z
    .coerce
    .number({ error: "El año debe ser un número" })
    .int("El año de estreno debe ser un número entero")
    .min(1888, "El año debe ser posterior a 1888")
    .max(new Date().getFullYear() + 5, "El año de estreno no puede ser tan futuro"),

  genre: z.enum(GENRES, { error: "El género debe estar dentro de las posibilidades" })
})

// Puntuación personal de un usuario sobre una película
const ratingSchema = z.object({
  rating: ratingField
})

export { filmSchema, ratingSchema }
