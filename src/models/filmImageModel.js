import mongoose from "mongoose"

// La imagen vive en su propia colección para que listar películas no cargue los binarios
const filmImageSchema = new mongoose.Schema({
  film: { type: mongoose.Schema.Types.ObjectId, ref: "Film", required: true, unique: true },
  data: { type: Buffer, required: true },
  contentType: { type: String, required: true },
  size: { type: Number, required: true }
}, {
  versionKey: false,
  timestamps: true
})

const FilmImage = mongoose.model("FilmImage", filmImageSchema)

export { FilmImage }
