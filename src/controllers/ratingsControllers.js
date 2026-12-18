import { Film } from "../models/filmModel.js"
import { Rating } from "../models/ratingModel.js"
import { HTTP_MESSAGES } from "../constants/index.js"
import { successResponse, errorResponse, parseWith } from "../utils/index.js"
import { ratingSchema } from "../validators/filmValidators.js"

const filmNotFound = (res) =>
  res.status(404).json(errorResponse(HTTP_MESSAGES.filmNotFound))

// GET /films/averages  (autenticado) - ranking de promedios de todas las películas
// Solo devuelve datos agregados (promedio y cantidad de votos): nunca quién votó qué.
const getAverages = async (req, res) => {
  const averages = await Film.aggregate([
    {
      $lookup: {
        from: Rating.collection.name,
        let: { filmId: "$_id" },
        pipeline: [
          { $match: { $expr: { $eq: ["$film", "$$filmId"] } } },
          { $group: { _id: null, average: { $avg: "$value" }, votes: { $sum: 1 } } }
        ],
        as: "stats"
      }
    },
    {
      $project: {
        title: 1,
        year: 1,
        genre: 1,
        // null = nadie puntuó todavía esa película
        average: { $ifNull: [{ $round: [{ $arrayElemAt: ["$stats.average", 0] }, 2] }, null] },
        votes: { $ifNull: [{ $arrayElemAt: ["$stats.votes", 0] }, 0] }
      }
    },
    // Mejor promedio primero; ante empate, más votos; las películas sin votos quedan al final
    { $sort: { average: -1, votes: -1, title: 1 } }
  ])

  res.json(successResponse(averages, "Promedios recuperados con éxito"))
}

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

export { getAverages, putRating, deleteRating }
