import multer from "multer"
import { env } from "../config/env.js"

// Se guarda en memoria y de ahí pasa a MongoDB. El campo del formulario se llama "image"
const uploadImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.IMAGE_MAX_MB * 1024 * 1024, files: 1 }
}).single("image")

export { uploadImage }
