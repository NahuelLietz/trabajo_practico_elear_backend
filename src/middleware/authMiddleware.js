import jwt from "jsonwebtoken"
import { env } from "../config/env.js"
import { errorResponse } from "../utils/index.js"

// Verifica el JWT y deja los datos del usuario en req.user
const authMiddleware = (req, res, next) => {
  const header = req.headers.authorization

  if (!header) {
    return res.status(401).json(errorResponse("Token requerido"))
  }

  const [scheme, token] = header.split(" ")

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json(errorResponse("Formato de token inválido, usá: Bearer <token>"))
  }

  try {
    req.user = jwt.verify(token, env.JWT_SECRET)
    next()
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json(errorResponse("Token vencido"))
    }
    return res.status(401).json(errorResponse("Token inválido"))
  }
}

// Debe usarse después de authMiddleware
const adminMiddleware = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json(errorResponse("Solo un administrador puede realizar esta acción"))
  }
  next()
}

export { authMiddleware, adminMiddleware }
