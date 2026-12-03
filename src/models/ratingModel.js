import mongoose from "mongoose"

// Puntuación personal: un documento por usuario y película.
// Si no existe el documento, esa película está "sin puntuar" para ese usuario.
const ratingSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  film: { type: mongoose.Schema.Types.ObjectId, ref: "Film", required: true },
  value: { type: Number, required: true, min: 1, max: 10 }
}, {
  versionKey: false,
  timestamps: true
})

// Un usuario solo puede tener una puntuación por película
ratingSchema.index({ user: 1, film: 1 }, { unique: true })
// Para borrar rápido las puntuaciones de una película
ratingSchema.index({ film: 1 })

const Rating = mongoose.model("Rating", ratingSchema)

export { Rating }
