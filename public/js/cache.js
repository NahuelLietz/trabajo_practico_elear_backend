// Cache de afiches.
// Los <img src> no pueden enviar el header Authorization, así que la imagen se baja con fetch
// (con el token) y se muestra como blob. Se cachea por película + updatedAt.
import { state } from "./state.js"
import { show } from "./ui.js"

const posterCache = new Map()

export const loadPoster = async (film, img) => {
  const key = `${film._id}:${film.updatedAt}`

  if (!posterCache.has(key)) {
    posterCache.set(key, fetch(`/films/${film._id}/image?v=${encodeURIComponent(film.updatedAt)}`, {
      headers: { Authorization: `Bearer ${state.token}` }
    }).then(async (response) => {
      if (!response.ok) throw new Error("Sin imagen")
      return URL.createObjectURL(await response.blob())
    }))
  }

  try {
    img.src = await posterCache.get(key)
    show(img)
  } catch {
    posterCache.delete(key)
    img.remove()
  }
}

export const clearPosterCache = () => {
  for (const pending of posterCache.values()) pending.then(URL.revokeObjectURL).catch(() => {})
  posterCache.clear()
}
