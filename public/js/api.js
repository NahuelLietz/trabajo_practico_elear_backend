// Comunicación con la API: agrega el token y normaliza los errores
import { state } from "./state.js"

export class ApiError extends Error {
  constructor(message, details, status) {
    super(message)
    this.details = details
    this.status = status
  }
}

// Lo define session.js al iniciar. Así api.js no depende de la sesión (evita dependencias circulares)
let onUnauthorized = () => {}
export const setUnauthorizedHandler = (handler) => { onUnauthorized = handler }

export const api = async (path, { method = "GET", body } = {}) => {
  const headers = {}
  const isForm = body instanceof FormData
  // Con FormData el navegador define solo el Content-Type (multipart + boundary)
  if (body !== undefined && !isForm) headers["Content-Type"] = "application/json"
  if (state.token) headers.Authorization = `Bearer ${state.token}`

  const response = await fetch(path, {
    method,
    headers,
    body: body === undefined ? undefined : isForm ? body : JSON.stringify(body)
  })
  const payload = await response.json().catch(() => ({}))

  if (!response.ok) {
    // Token vencido o inválido: se cierra la sesión
    if (response.status === 401 && state.token) onUnauthorized()
    throw new ApiError(payload.message || "Ocurrió un error inesperado", payload.error, response.status)
  }
  return payload.data
}
