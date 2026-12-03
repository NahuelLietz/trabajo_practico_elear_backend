import mongoose from "mongoose"
import { GENRES } from "../constants/index.js"

const filmSchema = new mongoose.Schema({
  title: { type: String, required: true, unique: true, trim: true },
  year: { type: Number, required: true },
  genre: { type: String, enum: GENRES, default: "drama" },
  // La imagen en sí está en la colección FilmImage; acá solo se indica si existe
  hasImage: { type: Boolean, default: false }
}, {
  versionKey: false,
  timestamps: true
})

const Film = mongoose.model("Film", filmSchema)

export { Film }
