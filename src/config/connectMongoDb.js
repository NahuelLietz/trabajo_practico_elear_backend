import mongoose from "mongoose"

export const connectMongoDb = async (uri) => {
  if (mongoose.connection.readyState === 1) return

  if (!uri) {
    throw new Error("Falta la variable de entorno URI_DB")
  }

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
  })
  console.log("Conectado a MongoDB Atlas")
}