import dotenv from "dotenv"
dotenv.config({ quiet: true })

const required = ["URI_DB", "JWT_SECRET"]
const missing = required.filter(key => !process.env[key])

if (missing.length > 0) {
  console.error(`Faltan variables de entorno obligatorias: ${missing.join(", ")}`)
  console.error("Copiá .env.example a .env y completalo.")
  process.exit(1)
}

const env = {
  PORT: Number(process.env.PORT) || 3000,
  URI_DB: process.env.URI_DB,
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "1h",
  IMAGE_MAX_MB: Number(process.env.IMAGE_MAX_MB) || 2,
  ADMIN_EMAIL: (process.env.ADMIN_EMAIL || "").trim().toLowerCase(),
  GMAIL_USER: process.env.GMAIL_USER,
  GMAIL_PASS: process.env.GMAIL_PASS
}

export { env }
