import { Router } from "express"
import {
  deleteFilm, getFilmById, getFilms, getGenres,
  patchFilm, postFilm, putFilm
} from "../controllers/filmsControllers.js"
import { deleteFilmImage, getFilmImage, putFilmImage } from "../controllers/imagesControllers.js"
import { deleteRating, getAverages, putRating } from "../controllers/ratingsControllers.js"
import { adminMiddleware } from "../middleware/authMiddleware.js"
import { uploadImage } from "../middleware/uploadImage.js"
import { validateObjectId } from "../middleware/validateObjectId.js"

const filmsRouter = Router()

// Todas las rutas llegan como http://localhost:3000/films y ya pasaron por authMiddleware (JWT)
filmsRouter.param("id", validateObjectId)

// Lectura: cualquier usuario autenticado
filmsRouter.get("/", getFilms)
filmsRouter.get("/search", getFilms) // alias de GET /films
filmsRouter.get("/genres", getGenres)
filmsRouter.get("/averages", getAverages) // antes de "/:id"
filmsRouter.get("/:id", getFilmById)
filmsRouter.get("/:id/image", getFilmImage)

// Puntuación personal: cualquier usuario autenticado, solo sobre su propia puntuación
filmsRouter.put("/:id/rating", putRating)
filmsRouter.delete("/:id/rating", deleteRating)

// Alta, edición y borrado de películas: solo administrador
filmsRouter.post("/", adminMiddleware, postFilm)
filmsRouter.put("/:id", adminMiddleware, putFilm)
filmsRouter.patch("/:id", adminMiddleware, patchFilm)
filmsRouter.delete("/:id", adminMiddleware, deleteFilm)
filmsRouter.put("/:id/image", adminMiddleware, uploadImage, putFilmImage)
filmsRouter.delete("/:id/image", adminMiddleware, deleteFilmImage)

export { filmsRouter }
