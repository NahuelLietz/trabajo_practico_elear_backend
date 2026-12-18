import { Router } from "express"
import { getMe, getUsers, loginUser, registerUser } from "../controllers/usersControllers.js"
import { adminMiddleware, authMiddleware } from "../middleware/authMiddleware.js"

const usersRouter = Router()

// Todas las rutas llegan como http://localhost:3000/users

// Públicas
usersRouter.post("/register", registerUser)
usersRouter.post("/login", loginUser)

// Protegidas
usersRouter.get("/me", authMiddleware, getMe)
usersRouter.get("/", authMiddleware, adminMiddleware, getUsers)

export { usersRouter }
