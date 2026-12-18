import nodemailer from "nodemailer"
import { env } from "../config/env.js"
import { errorResponse } from "../utils/index.js"
import { HTTP_MESSAGES } from "../constants/index.js"

// El envío de email es opcional: solo se activa si hay credenciales
const transporter = env.GMAIL_USER && env.GMAIL_PASS
  ? nodemailer.createTransport({
    service: "gmail",
    auth: { user: env.GMAIL_USER, pass: env.GMAIL_PASS }
  })
  : null

const escapeHtml = (text) => String(text).replace(/[&<>"']/g, c => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"
}[c]))

const sendErrorEmail = async (err, req) => {
  if (!transporter) return

  await transporter.sendMail({
    from: "\"Alertas API\" <api-utn-films>",
    to: env.GMAIL_USER,
    subject: `Error en la API: ${err.message}`,
    html: `
      <h2>Se detectó un error</h2>
      <p><b>Fecha:</b> ${new Date().toLocaleString("es-AR")}</p>
      <p><b>Ruta:</b> ${escapeHtml(req.method)} ${escapeHtml(req.originalUrl)}</p>
      <p><b>Mensaje:</b> ${escapeHtml(err.message)}</p>
      <pre>${escapeHtml(err.stack)}</pre>
    `
  })
}

const notFoundMiddleware = (req, res) => {
  res.status(404).json(errorResponse("Ruta no encontrada"))
}

// Manejo centralizado de errores (Express 5 envía acá los errores de handlers async)
const errorMiddleware = (err, req, res, next) => {
  if (res.headersSent) return next(err)

  if (err.type === "entity.parse.failed") {
    return res.status(400).json(errorResponse("El cuerpo de la petición no es un JSON válido"))
  }

  if (err.name === "MulterError") {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json(errorResponse(`La imagen supera el máximo de ${env.IMAGE_MAX_MB} MB`))
    }
    if (err.code === "LIMIT_UNEXPECTED_FILE") {
      return res.status(400).json(errorResponse("La imagen debe enviarse en el campo \"image\""))
    }
    return res.status(400).json(errorResponse(err.message))
  }

  if (err.name === "ValidationError") {
    return res.status(400).json(errorResponse("Error de validación", err.message))
  }

  if (err.name === "CastError") {
    return res.status(400).json(errorResponse("Valor inválido en el campo " + err.path))
  }

  if (err.code === 11000) {
    const names = { title: "título", email: "correo" }
    const key = Object.keys(err.keyValue || {})[0]
    return res.status(409).json(errorResponse(`Ya existe un registro con ese ${names[key] || key || "valor"}`))
  }

  const status = err.status || err.statusCode || 500

  if (status < 500) {
    return res.status(status).json(errorResponse(err.message))
  }

  console.error(err)
  sendErrorEmail(err, req).catch(mailError => {
    console.error("No se pudo enviar el email de error:", mailError.message)
  })

  res.status(500).json(errorResponse(HTTP_MESSAGES.serverError))
}

export { errorMiddleware, notFoundMiddleware }
