import { env } from "./config/env.js"
import { connectMongoDb } from "./config/connectMongoDb.js"
import { app } from "./app.js"

let isConnected = false

const connectIfNeeded = async () => {
  if (!isConnected) {
    await connectMongoDb(env.URI_DB)
    isConnected = true
  }
}

if (process.env.NODE_ENV !== "production" && !process.env.VERCEL) {
  await connectIfNeeded()
  app.listen(env.PORT, () => {
    console.log(`Servidor en escucha por el puerto http://localhost:${env.PORT}`)
  })
}

export default async function handler(req, res) {
  await connectIfNeeded()
  return app(req, res)
}