// Catálogo: listado de películas, tarjetas, puntuación personal y borrado
import { api } from "./api.js"
import { loadAverages } from "./averages.js"
import { state, isAdmin } from "./state.js"
import { loadPoster } from "./cache.js"
import { getFilterParams, hasActiveFilters, setFilterGenres } from "./filters.js"
import { openFilmDialog, setFormGenres, updateAdminControls } from "./filmForm.js"
import { $, create, hide, show, showNotice } from "./ui.js"

const el = {
  list: $("#filmList"),
  emptyState: $("#emptyState")
}

// Marquesina con la puntuación del usuario
const buildScore = (rating) => {
  const score = create("div", "score")
  score.append(create("div", rating ? "score-value" : "score-value empty", rating ? String(rating) : "–"))

  const bulbs = create("div", "bulbs")
  bulbs.setAttribute("aria-hidden", "true")
  for (let i = 1; i <= 10; i ++) bulbs.append(create("span", i <= (rating || 0) ? "bulb on" : "bulb"))
  score.append(bulbs)

  score.append(create("div", "score-label", rating ? "tu puntaje" : "sin puntuar"))
  return score
}

// Puntuación personal: la ven y usan todos los usuarios
const buildRating = (film) => {
  const block = create("div", "rate-block")
  block.append(create("div", "rate-label", "Tu puntuación"))

  const row = create("div", "rate-row")
  const input = create("input", "rate-input")
  input.type = "number"
  input.min = "1"
  input.max = "10"
  input.step = "0.5"
  input.placeholder = "1-10"
  input.value = film.myRating ?? ""
  input.setAttribute("aria-label", `Puntuar ${film.title} de 1 a 10`)

  const save = () => {
    const raw = input.value.trim()
    if (raw === "") {
      rateFilm(film, null)
      return
    }
    const n = Number(raw)
    if (!Number.isNaN(n) && n >= 1 && n <= 10) {
      rateFilm(film, n)
    } else {
      input.value = film.myRating ?? ""
    }
  }

  input.addEventListener("change", save)
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      input.blur()
    }
  })

  row.append(input)
  block.append(row)
  return block

}

// Editar y borrar películas: solo administrador
const buildAdminActions = (film) => {
  const actions = create("div", "film-actions")

  const edit = create("button", "btn btn-ghost", "Editar")
  edit.type = "button"
  edit.addEventListener("click", () => openFilmDialog(film))

  const remove = create("button", "btn btn-danger", "Borrar")
  remove.type = "button"
  remove.addEventListener("click", () => deleteFilm(film))

  actions.append(edit, remove)
  return actions
}

const buildFilm = (film) => {
  const item = create("li", "film")
  const body = create("div", "film-body")
  const main = create("div", "film-main")
  const info = create("div", "film-info")

  info.append(create("h2", "film-title", film.title), create("p", "film-meta", `${film.genre} · ${film.year}`))
  main.append(info)

  if (film.hasImage) {
    const poster = create("img", "poster")
    poster.alt = `Afiche de ${film.title}`
    main.append(poster)
    loadPoster(film, poster)
  }

  body.append(main, buildRating(film))
  if (isAdmin()) body.append(buildAdminActions(film))

  item.append(buildScore(film.myRating), body)
  return item
}

const emptyMessage = () => {
  if (hasActiveFilters()) return "No hay películas que coincidan con tu búsqueda."

  return isAdmin()
    ? "Todavía no hay películas. Cargá la primera con “Nueva película”."
    : "Todavía no hay películas cargadas."
}

const renderFilms = (films) => {
  el.list.replaceChildren()
  el.emptyState.classList.toggle("hidden", films.length > 0)

  if (films.length === 0) {
    el.emptyState.textContent = emptyMessage()
    return
  }

  for (const film of films) el.list.append(buildFilm(film))
}

export const loadFilms = async () => {
  try {
    renderFilms(await api(`/films?${getFilterParams()}`))
  } catch (error) {
    el.list.replaceChildren()
    el.emptyState.textContent = error.message
    show(el.emptyState)
  }
}

// Listado y promedios (los promedios cambian cuando alguien puntúa, o se edita o borra una película)
export const refreshCatalog = () => Promise.all([loadFilms(), loadAverages()])

const rateFilm = async (film, rating) => {
  try {
    if (rating === null) {
      await api(`/films/${film._id}/rating`, { method: "DELETE" })
      showNotice(`Quitaste tu puntuación de “${film.title}”`)
    } else {
      await api(`/films/${film._id}/rating`, { method: "PUT", body: { rating } })
      showNotice(`Puntuaste “${film.title}” con ${rating}`)
    }
    await refreshCatalog()
  } catch (error) {
    showNotice(error.message)
  }
}

const deleteFilm = async (film) => {
  if (!confirm(`¿Borrar “${film.title}”? Esta acción no se puede deshacer.`)) return

  try {
    await api(`/films/${film._id}`, { method: "DELETE" })
    showNotice(`Se borró “${film.title}”`)
    await refreshCatalog()
  } catch (error) {
    showNotice(error.message)
  }
}

// Se ejecuta al iniciar sesión: carga los géneros (una sola vez) y el listado
export const loadCatalog = async () => {
  updateAdminControls()

  if (state.genres.length === 0) {
    state.genres = await api("/films/genres")
    setFilterGenres(state.genres)
    setFormGenres(state.genres)
  }

  await refreshCatalog()
}
