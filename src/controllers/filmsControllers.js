import mongoose from "mongoose"
import { Film } from "../models/filmModel.js"
import { Rating } from "../models/ratingModel.js"
import { FilmImage } from "../models/filmImageModel.js"
import { GENRES, HTTP_MESSAGES } from "../constants/index.js"
import { successResponse, errorResponse, parseWith, escapeRegex } from "../utils/index.js"
import { filmSchema } from "../validators/filmValidators.js"

const SORTS = {
  recent: { createdAt: -1 },
  // Es la puntuación del usuario que consulta; las películas sin puntuar quedan al final
  rating: { myRating: -1, title: 1 },
  year: { year: -1, title: 1 },
  title: { title: 1 }
}

const validationFailed = (res, errors) =>
  res.status(400).json(errorResponse("Error de validación", errors))

const filmNotFound = (res) =>
  res.status(404).json(errorResponse(HTTP_MESSAGES.filmNotFound))

// Devuelve la película junto con la puntuación del usuario (null si no la puntuó)
const withMyRating = async (film, userId) => {
  const rating = await Rating.findOne({ user: userId, film: film._id })

  return { ...film.toObject(), myRating: rating ? rating.value : null }
}

// GET /films?title=&genre=&year=&yearFrom=&yearTo=&sort=&results=&offset=
const getFilms = async (req, res) => {
  const { title, genre, year, yearFrom, yearTo, sort, results, offset } = req.query
  const filters = {}

  if (title) filters.title = new RegExp(escapeRegex(String(title)), "i")
  if (genre) filters.genre = String(genre)

  if (yearFrom || yearTo) {
    filters.year = {}
    if (yearFrom) filters.year.$gte = Number(yearFrom)
    if (yearTo) filters.year.$lte = Number(yearTo)
  } else if (year) {
    filters.year = Number(year)
  }

  const limit = Number(results) > 0 ? Math.min(Number(results), 100) : 0
  const skip = Number(offset) > 0 ? Number(offset) : 0
  const userId = new mongoose.Types.ObjectId(req.user.id)

  const pipeline = [
    { $match: filters },
    // Solo se busca la puntuación del usuario autenticado, nunca la de otros
    {
      $lookup: {
        from: Rating.collection.name,
        let: { filmId: "$_id" },
        pipeline: [
          { $match: { $expr: { $and: [{ $eq: ["$film", "$$filmId"] }, { $eq: ["$user", userId] }] } } }
        ],
        as: "mine"
      }
    },
    { $addFields: { myRating: { $ifNull: [{ $arrayElemAt: ["$mine.value", 0] }, null] } } },
    { $project: { mine: 0 } },
    { $sort: SORTS[sort] || SORTS.recent },
    { $skip: skip }
  ]

  if (limit > 0) pipeline.push({ $limit: limit })

  const films = await Film.aggregate(pipeline)

  res.json(successResponse(films, "Películas recuperadas con éxito"))
}

// GET /films/genres
const getGenres = (req, res) => {
  res.json(successResponse(GENRES, "Géneros disponibles"))
}

// GET /films/:id
const getFilmById = async (req, res) => {
  const film = await Film.findById(req.params.id)
  if (!film) return filmNotFound(res)

  res.json(successResponse(await withMyRating(film, req.user.id), "Película recuperada con éxito"))
}

// POST /films  (admin)
const postFilm = async (req, res) => {
  const { data, errors } = parseWith(filmSchema, req.body)
  if (errors) return validationFailed(res, errors)

  const newFilm = await Film.create(data)

  // Una película nueva está sin puntuar para todos los usuarios
  res.status(201).json(successResponse({ ...newFilm.toObject(), myRating: null }, "Película creada exitosamente"))
}

// PUT /films/:id  (admin) - reemplaza title, year y genre
const putFilm = async (req, res) => {
  const { data, errors } = parseWith(filmSchema, req.body)
  if (errors) return validationFailed(res, errors)

  const updatedFilm = await Film.findByIdAndUpdate(
    req.params.id,
    data,
    { returnDocument: "after", runValidators: true }
  )
  if (!updatedFilm) return filmNotFound(res)

  res.json(successResponse(await withMyRating(updatedFilm, req.user.id), "Película reemplazada con éxito"))
}

// PATCH /films/:id  (admin) - actualización parcial
const patchFilm = async (req, res) => {
  const { data, errors } = parseWith(filmSchema.partial(), req.body)
  if (errors) return validationFailed(res, errors)

  if (Object.keys(data).length === 0) {
    return res.status(400).json(errorResponse("Debes enviar al menos un campo para actualizar"))
  }

  const updatedFilm = await Film.findByIdAndUpdate(
    req.params.id,
    data,
    { returnDocument: "after", runValidators: true }
  )
  if (!updatedFilm) return filmNotFound(res)

  res.json(successResponse(await withMyRating(updatedFilm, req.user.id), "Película actualizada con éxito"))
}

// DELETE /films/:id  (admin) - también borra su imagen y las puntuaciones de todos los usuarios
const deleteFilm = async (req, res) => {
  const deletedFilm = await Film.findByIdAndDelete(req.params.id)
  if (!deletedFilm) return filmNotFound(res)

  await Promise.all([
    FilmImage.deleteOne({ film: deletedFilm._id }),
    Rating.deleteMany({ film: deletedFilm._id })
  ])

  res.json(successResponse(deletedFilm, "Película borrada con éxito"))
}

export { getFilms, getGenres, getFilmById, postFilm, putFilm, patchFilm, deleteFilm }
