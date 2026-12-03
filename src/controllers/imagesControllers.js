import { Film } from "../models/filmModel.js"
import { FilmImage } from "../models/filmImageModel.js"
import { HTTP_MESSAGES } from "../constants/index.js"
import { successResponse, errorResponse } from "../utils/index.js"
import { detectImageType } from "../utils/image.js"

const filmNotFound = (res) =>
  res.status(404).json(errorResponse(HTTP_MESSAGES.filmNotFound))

// GET /films/:id/image  (autenticado) - devuelve el binario
const getFilmImage = async (req, res) => {
  const image = await FilmImage.findOne({ film: req.params.id })

  if (!image) {
    return res.status(404).json(errorResponse("La película no tiene imagen"))
  }

  res.set({
    "Content-Type": image.contentType,
    "Content-Length": image.size,
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "private, max-age=86400"
  })
  res.send(image.data)
}

// PUT /films/:id/image  (admin) - multipart/form-data, campo "image". Crea o reemplaza
const putFilmImage = async (req, res) => {
  if (!req.file) {
    return res.status(400).json(errorResponse("Debes enviar una imagen en el campo \"image\""))
  }

  const contentType = detectImageType(req.file.buffer)

  if (!contentType) {
    return res.status(400).json(errorResponse("Formato no soportado. Usá una imagen JPG, PNG, WEBP o GIF"))
  }

  const film = await Film.findById(req.params.id)
  if (!film) return filmNotFound(res)

  await FilmImage.findOneAndUpdate(
    { film: film._id },
    { data: req.file.buffer, contentType, size: req.file.size },
    { upsert: true, runValidators: true }
  )

  // findByIdAndUpdate siempre actualiza updatedAt (save() no lo hace si no hay cambios),
  // y el front usa ese valor para saber cuándo recargar la imagen
  const updatedFilm = await Film.findByIdAndUpdate(film._id, { hasImage: true }, { returnDocument: "after" })

  res.json(successResponse(updatedFilm, "Imagen guardada con éxito"))
}

// DELETE /films/:id/image  (admin)
const deleteFilmImage = async (req, res) => {
  const film = await Film.findById(req.params.id)
  if (!film) return filmNotFound(res)

  await FilmImage.deleteOne({ film: film._id })

  const updatedFilm = await Film.findByIdAndUpdate(film._id, { hasImage: false }, { returnDocument: "after" })

  res.json(successResponse(updatedFilm, "Imagen eliminada con éxito"))
}

export { getFilmImage, putFilmImage, deleteFilmImage }
