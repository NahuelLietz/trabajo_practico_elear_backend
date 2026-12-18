import { env } from "./config/env.js"
import { connectMongoDb } from "./config/connectMongoDb.js"
import app from "./app.js"

if (process.env.NODE_ENV !== "production" && !process.env.VERCEL) {
  await connectMongoDb(env.URI_DB)
  app.listen(env.PORT, () => {
    console.log(`Servidor en escucha por el puerto http://localhost:${env.PORT}`)
  })
}

export default async function handler(req, res) {
  await connectMongoDb(env.URI_DB)
  return app(req, res)
}