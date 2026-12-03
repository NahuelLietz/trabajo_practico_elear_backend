import path from "node:path"
import { fileURLToPath } from "node:url"
import express from "express"
import cors from "cors"
import mongoose from "mongoose"
import { env } from "./config/env.js"
import { filmsRouter } from "./routes/filmsRouter.js"
import { usersRouter } from "./routes/usersRouter.js"
import { authMiddleware } from "./middleware/authMiddleware.js"
import { errorMiddleware, notFoundMiddleware } from "./middleware/errorMiddleware.js"

const __dirname = path.dirname(fileURLToPath(import.meta.url))

let cachedConnection = null
async function ensureDbConnection() {
  if (mongoose.connection.readyState === 1) return
  if (!cachedConnection) {
    cachedConnection = mongoose.connect(env.URI_DB, {
      serverSelectionTimeoutMS: 5000,
    }).catch((err) => {
      cachedConnection = null
      throw err
    })
  }
  await cachedConnection
}

const app = express()
app.use(express.json())
app.use(cors())

// Front end estático (carpeta /public)
app.use(express.static(path.join(__dirname, "..", "public")))

app.get("/health", (req, res) => {
  res.json({
    status: { ok: true, description: "All Systems Operational" },
    dbState: mongoose.connection.readyState,
  })
})

app.use(async (req, res, next) => {
  try {
    await ensureDbConnection()
    next()
  } catch (err) {
    next(err)
  }
})

app.use("/users", usersRouter)
app.use("/films", authMiddleware, filmsRouter)

app.use(notFoundMiddleware)
app.use(errorMiddleware)

export { app }
export default app