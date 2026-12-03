const successResponse = (data, message) => ({
  success: true,
  data,
  message
})

const errorResponse = (message, error = null) => ({
  success: false,
  error,
  message
})

// Valida con un schema de Zod. Devuelve { data } o { errors }
const parseWith = (schema, input) => {
  const result = schema.safeParse(input)

  if (result.success) return { data: result.data }

  return {
    errors: result.error.issues.map(issue => ({
      origin: issue.path[0],
      message: issue.message
    }))
  }
}

// Evita que el texto del usuario se interprete como regex
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

export { successResponse, errorResponse, parseWith, escapeRegex }
