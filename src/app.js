import path from "node:path"
import { fileURLToPath } from "node:url"
import express from "express"
import cors from "cors"
import { filmsRouter } from "./routes/filmsRouter.js"
import { usersRouter } from "./routes/usersRouter.js"
import { authMiddleware } from "./middleware/authMiddleware.js"
import { errorMiddleware, notFoundMiddleware } from "./middleware/errorMiddleware.js"

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const app = express()
app.use(express.json())
app.use(cors())

// Front end estático (carpeta /public)
app.use(express.static(path.join(__dirname, "..", "public")))

app.get("/health", (req, res) => {
  res.json({ status: { ok: true, description: "All Systems Operational" } })
})

app.use("/users", usersRouter)
app.use("/films", authMiddleware, filmsRouter)

app.use(notFoundMiddleware)
app.use(errorMiddleware)

export { app }
export default app
