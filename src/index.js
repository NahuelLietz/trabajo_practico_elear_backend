import { env } from "./config/env.js"
import { connectMongoDb } from "./config/connectMongoDb.js"
import { app } from "./app.js"

await connectMongoDb(env.URI_DB)

app.listen(env.PORT, () => {
  console.log(`Servidor en escucha por el puerto http://localhost:${env.PORT}`)
})
