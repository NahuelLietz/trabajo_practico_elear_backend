import bcryptjs from "bcryptjs"
import jwt from "jsonwebtoken"
import { User } from "../models/userModel.js"
import { env } from "../config/env.js"
import { successResponse, errorResponse, parseWith } from "../utils/index.js"
import { registerSchema, loginSchema } from "../validators/userValidators.js"

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role
})

// GET /users  (admin)
const getUsers = async (req, res) => {
  const users = await User.find().select("-password")

  res.json(successResponse(users, "Usuarios recuperados con éxito"))
}

// GET /users/me  (autenticado)
const getMe = async (req, res) => {
  const user = await User.findById(req.user.id)

  if (!user) {
    return res.status(401).json(errorResponse("El usuario ya no existe"))
  }

  res.json(successResponse(publicUser(user), "Sesión válida"))
}

// POST /users/register
const registerUser = async (req, res) => {
  const { data, errors } = parseWith(registerSchema, req.body)
  if (errors) {
    return res.status(400).json(errorResponse("Error de validación", errors))
  }

  const { name, email, password } = data

  const foundUser = await User.findOne({ email })
  if (foundUser) {
    return res.status(409).json(errorResponse("Este correo ya se encuentra en uso"))
  }

  const passwordEncrypted = await bcryptjs.hash(password, 10)

  // El email configurado en ADMIN_EMAIL obtiene el rol admin
  const role = env.ADMIN_EMAIL && email === env.ADMIN_EMAIL ? "admin" : "user"

  const newUser = await User.create({ name, email, password: passwordEncrypted, role })

  res.status(201).json(successResponse(publicUser(newUser), "Usuario creado exitosamente"))
}

// POST /users/login
const loginUser = async (req, res) => {
  const { data, errors } = parseWith(loginSchema, req.body)
  if (errors) {
    return res.status(400).json(errorResponse("Error de validación", errors))
  }

  const { email, password } = data

  const foundUser = await User.findOne({ email })
  const passwordValidated = foundUser
    ? await bcryptjs.compare(password, foundUser.password)
    : false

  // Mismo mensaje en ambos casos para no revelar si el email existe
  if (!passwordValidated) {
    return res.status(401).json(errorResponse("Credenciales inválidas"))
  }

  const token = jwt.sign(
    { id: foundUser._id, name: foundUser.name, email: foundUser.email, role: foundUser.role },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN }
  )

  res.json(successResponse({ token, user: publicUser(foundUser) }, "Login exitoso"))
}

export { getUsers, getMe, registerUser, loginUser }
