import { Film } from "../models/filmModel.js"
import { Rating } from "../models/ratingModel.js"
import { HTTP_MESSAGES } from "../constants/index.js"
import { successResponse, errorResponse, parseWith } from "../utils/index.js"
import { ratingSchema } from "../validators/filmValidators.js"

const filmNotFound = (res) =>
  res.status(404).json(errorResponse(HTTP_MESSAGES.filmNotFound))

// PUT /films/:id/rating  (cualquier usuario autenticado) - crea o cambia MI puntuación
const putRating = async (req, res) => {
  const { data, errors } = parseWith(ratingSchema, req.body)
  if (errors) {
    return res.status(400).json(errorResponse("Error de validación", errors))
  }

  const film = await Film.findById(req.params.id)
  if (!film) return filmNotFound(res)

  // El usuario sale siempre del token, nunca del body: nadie puede puntuar por otro
  await Rating.findOneAndUpdate(
    { user: req.user.id, film: film._id },
    { value: data.rating },
    { upsert: true, runValidators: true, setDefaultsOnInsert: true }
  )

  res.json(successResponse({ ...film.toObject(), myRating: data.rating }, "Película puntuada con éxito"))
}

// DELETE /films/:id/rating  (cualquier usuario autenticado) - quita MI puntuación
const deleteRating = async (req, res) => {
  const film = await Film.findById(req.params.id)
  if (!film) return filmNotFound(res)

  await Rating.deleteOne({ user: req.user.id, film: film._id })

  res.json(successResponse({ ...film.toObject(), myRating: null }, "Puntuación eliminada con éxito"))
}

export { putRating, deleteRating }
