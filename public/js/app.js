const TOKEN_KEY = "films_token"

const state = { token: localStorage.getItem(TOKEN_KEY), user: null, genres: [], editingId: null, authMode: "login" }

const $ = (selector) => document.querySelector(selector)
const el = {
  session: $("#session"), userName: $("#userName"), userRole: $("#userRole"), logoutBtn: $("#logoutBtn"),
  authView: $("#authView"), appView: $("#appView"),
  tabLogin: $("#tabLogin"), tabRegister: $("#tabRegister"), authForm: $("#authForm"),
  nameField: $("#nameField"), authName: $("#authName"), authEmail: $("#authEmail"),
  authPassword: $("#authPassword"), authError: $("#authError"), authSubmit: $("#authSubmit"),
  search: $("#search"), genreFilter: $("#genreFilter"), sortBy: $("#sortBy"), newFilmBtn: $("#newFilmBtn"),
  notice: $("#notice"), filmList: $("#filmList"), emptyState: $("#emptyState"),
  dialog: $("#filmDialog"), dialogTitle: $("#dialogTitle"), filmForm: $("#filmForm"),
  filmTitle: $("#filmTitle"), filmYear: $("#filmYear"), filmGenre: $("#filmGenre"),
  dialogError: $("#dialogError"), cancelDialog: $("#cancelDialog"), saveFilm: $("#saveFilm"),
  filmImage: $("#filmImage"), imagePreview: $("#imagePreview"), removeImageRow: $("#removeImageRow"), removeImage: $("#removeImage")
}

const isAdmin = () => state.user?.role === "admin"

// ---------- API ----------
class ApiError extends Error {
  constructor(message, details, status) {
    super(message)
    this.details = details
    this.status = status
  }
}

const api = async (path, { method = "GET", body } = {}) => {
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
    if (response.status === 401 && state.token) logout()
    throw new ApiError(payload.message || "Ocurrió un error inesperado", payload.error, response.status)
  }
  return payload.data
}

// Los <img src> no pueden enviar el header Authorization, así que la imagen se baja con fetch
// (con el token) y se muestra como blob. Se cachea por película + updatedAt.
const posterCache = new Map()

const loadPoster = async (film, img) => {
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
    img.classList.remove("hidden")
  } catch {
    posterCache.delete(key)
    img.remove()
  }
}

const clearPosterCache = () => {
  for (const pending of posterCache.values()) pending.then(URL.revokeObjectURL).catch(() => {})
  posterCache.clear()
}

// Muestra el mensaje y, si hay detalle de validación, la lista de campos
const showError = (node, error) => {
  node.replaceChildren()
  node.append(error.message || "Ocurrió un error inesperado")

  if (Array.isArray(error.details) && error.details.length > 0) {
    const list = document.createElement("ul")
    for (const item of error.details) {
      const li = document.createElement("li")
      li.textContent = item.message
      list.append(li)
    }
    node.append(list)
  }
  node.classList.remove("hidden")
}

const hide = (node) => node.classList.add("hidden")

let noticeTimer
const showNotice = (text) => {
  el.notice.textContent = text
  el.notice.classList.remove("hidden")
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => hide(el.notice), 3500)
}

// ---------- Sesión ----------
const renderSession = () => {
  const logged = Boolean(state.user)
  el.session.classList.toggle("hidden", !logged)
  el.authView.classList.toggle("hidden", logged)
  el.appView.classList.toggle("hidden", !logged)

  if (!logged) return

  el.userName.textContent = state.user.name
  el.userRole.textContent = isAdmin() ? "Administrador" : "Usuario"
  el.userRole.classList.toggle("admin", isAdmin())
  el.newFilmBtn.classList.toggle("hidden", !isAdmin())
}

const logout = () => {
  state.token = null
  state.user = null
  localStorage.removeItem(TOKEN_KEY)
  clearPosterCache()
  renderSession()
}

const startSession = async () => {
  renderSession()
  if (!state.user) return
  if (state.genres.length === 0) await loadGenres()
  await loadFilms()
}

const setAuthMode = (mode) => {
  state.authMode = mode
  const isRegister = mode === "register"
  el.tabLogin.classList.toggle("active", !isRegister)
  el.tabRegister.classList.toggle("active", isRegister)
  el.nameField.classList.toggle("hidden", !isRegister)
  el.authSubmit.textContent = isRegister ? "Crear cuenta" : "Ingresar"
  el.authPassword.autocomplete = isRegister ? "new-password" : "current-password"
  hide(el.authError)
}

const login = async (email, password) => {
  const data = await api("/users/login", { method: "POST", body: { email, password } })
  state.token = data.token
  state.user = data.user
  localStorage.setItem(TOKEN_KEY, data.token)
}

el.authForm.addEventListener("submit", async (event) => {
  event.preventDefault()
  hide(el.authError)
  el.authSubmit.disabled = true

  const email = el.authEmail.value
  const password = el.authPassword.value

  try {
    if (state.authMode === "register") {
      await api("/users/register", { method: "POST", body: { name: el.authName.value, email, password } })
    }
    await login(email, password)
    el.authForm.reset()
    await startSession()
  } catch (error) {
    showError(el.authError, error)
  } finally {
    el.authSubmit.disabled = false
  }
})

el.tabLogin.addEventListener("click", () => setAuthMode("login"))
el.tabRegister.addEventListener("click", () => setAuthMode("register"))
el.logoutBtn.addEventListener("click", logout)

// ---------- Películas ----------
const loadGenres = async () => {
  state.genres = await api("/films/genres")

  for (const genre of state.genres) {
    el.genreFilter.append(new Option(genre, genre))
    el.filmGenre.append(new Option(genre, genre))
  }
}

const loadFilms = async () => {
  const params = new URLSearchParams()
  if (el.search.value.trim()) params.set("title", el.search.value.trim())
  if (el.genreFilter.value) params.set("genre", el.genreFilter.value)
  params.set("sort", el.sortBy.value)

  try {
    const films = await api(`/films?${params}`)
    renderFilms(films)
  } catch (error) {
    el.filmList.replaceChildren()
    el.emptyState.textContent = error.message
    el.emptyState.classList.remove("hidden")
  }
}

const create = (tag, className, text) => {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text !== undefined) node.textContent = text
  return node
}

const buildScore = (rating) => {
  const score = create("div", "score")
  score.append(create("div", rating ? "score-value" : "score-value empty", rating ? String(rating) : "–"))

  const bulbs = create("div", "bulbs")
  bulbs.setAttribute("aria-hidden", "true")
  for (let i = 1; i <= 10; i++) bulbs.append(create("span", i <= (rating || 0) ? "bulb on" : "bulb"))
  score.append(bulbs)

  score.append(create("div", "score-label", rating ? "tu puntaje" : "sin puntuar"))
  return score
}

// Puntuación personal: la ven y usan todos los usuarios
const buildRating = (film) => {
  const block = create("div", "rate-block")
  block.append(create("div", "rate-label", "Tu puntuación"))

  const row = create("div", "rate-row")
  for (let n = 1; n <= 10; n++) {
    const active = film.myRating === n
    const button = create("button", active ? "rate-btn active" : "rate-btn", String(n))
    button.type = "button"
    button.setAttribute("aria-label", `Puntuar ${film.title} con ${n}`)
    button.setAttribute("aria-pressed", String(active))
    // Tocar tu puntuación actual la quita
    button.addEventListener("click", () => rateFilm(film, active ? null : n))
    row.append(button)
  }
  block.append(row)
  return block
}

// Editar y borrar películas: solo administrador
const buildAdminActions = (film) => {
  const actions = create("div", "film-actions")

  const edit = create("button", "btn btn-ghost", "Editar")
  edit.type = "button"
  edit.addEventListener("click", () => openDialog(film))

  const remove = create("button", "btn btn-danger", "Borrar")
  remove.type = "button"
  remove.addEventListener("click", () => deleteFilm(film))

  actions.append(edit, remove)
  return actions
}

const renderFilms = (films) => {
  el.filmList.replaceChildren()
  el.emptyState.classList.toggle("hidden", films.length > 0)

  if (films.length === 0) {
    const filtering = el.search.value || el.genreFilter.value
    el.emptyState.textContent = filtering
      ? "No hay películas que coincidan con tu búsqueda."
      : isAdmin() ? "Todavía no hay películas. Cargá la primera con “Nueva película”." : "Todavía no hay películas cargadas."
    return
  }

  for (const film of films) {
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
    el.filmList.append(item)
  }
}

const rateFilm = async (film, rating) => {
  try {
    if (rating === null) {
      await api(`/films/${film._id}/rating`, { method: "DELETE" })
      showNotice(`Quitaste tu puntuación de “${film.title}”`)
    } else {
      await api(`/films/${film._id}/rating`, { method: "PUT", body: { rating } })
      showNotice(`Puntuaste “${film.title}” con ${rating}`)
    }
    await loadFilms()
  } catch (error) {
    showNotice(error.message)
  }
}

const deleteFilm = async (film) => {
  if (!confirm(`¿Borrar “${film.title}”? Esta acción no se puede deshacer.`)) return

  try {
    await api(`/films/${film._id}`, { method: "DELETE" })
    showNotice(`Se borró “${film.title}”`)
    await loadFilms()
  } catch (error) {
    showNotice(error.message)
  }
}

// ---------- Alta y edición ----------
const openDialog = (film = null) => {
  state.editingId = film?._id ?? null
  el.dialogTitle.textContent = film ? "Editar película" : "Nueva película"
  el.filmTitle.value = film?.title ?? ""
  el.filmYear.value = film?.year ?? new Date().getFullYear()
  el.filmGenre.value = film?.genre ?? state.genres[0]
  el.filmImage.value = ""
  el.removeImage.checked = false
  el.removeImageRow.classList.toggle("hidden", !film?.hasImage)
  if (film?.hasImage) {
    el.imagePreview.classList.add("hidden")
    loadPoster(film, el.imagePreview)
  } else {
    el.imagePreview.removeAttribute("src")
    el.imagePreview.classList.add("hidden")
  }
  hide(el.dialogError)
  el.dialog.showModal()
  el.filmTitle.focus()
}

el.newFilmBtn.addEventListener("click", () => openDialog())
el.cancelDialog.addEventListener("click", () => el.dialog.close())

// Vista previa de la imagen elegida
el.filmImage.addEventListener("change", () => {
  const file = el.filmImage.files[0]
  if (!file) return

  el.removeImage.checked = false
  el.imagePreview.src = URL.createObjectURL(file)
  el.imagePreview.classList.remove("hidden")
})

el.removeImage.addEventListener("change", () => {
  if (!el.removeImage.checked) return

  el.filmImage.value = ""
  el.imagePreview.classList.add("hidden")
})

el.filmForm.addEventListener("submit", async (event) => {
  event.preventDefault()
  hide(el.dialogError)

  const body = {
    title: el.filmTitle.value,
    year: Number(el.filmYear.value),
    genre: el.filmGenre.value
  }
  const file = el.filmImage.files[0]
  const wasEditing = Boolean(state.editingId)

  el.saveFilm.disabled = true

  // 1) Datos de la película
  let film
  try {
    film = wasEditing
      ? await api(`/films/${state.editingId}`, { method: "PATCH", body })
      : await api("/films", { method: "POST", body })
    // Si la imagen falla, reintentar actualiza esta película en vez de intentar crearla de nuevo
    state.editingId = film._id
  } catch (error) {
    showError(el.dialogError, error)
    el.saveFilm.disabled = false
    return
  }

  // 2) Imagen (subir, reemplazar o quitar)
  try {
    if (file) {
      const form = new FormData()
      form.append("image", file)
      await api(`/films/${film._id}/image`, { method: "PUT", body: form })
    } else if (el.removeImage.checked && film.hasImage) {
      await api(`/films/${film._id}/image`, { method: "DELETE" })
    }
  } catch (error) {
    error.message = `La película se guardó, pero la imagen no: ${error.message}`
    showError(el.dialogError, error)
    el.saveFilm.disabled = false
    await loadFilms()
    return
  }

  el.saveFilm.disabled = false
  el.dialog.close()
  showNotice(wasEditing ? "Película actualizada" : "Película creada")
  await loadFilms()
})

// ---------- Filtros ----------
let searchTimer
el.search.addEventListener("input", () => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(loadFilms, 300)
})
el.genreFilter.addEventListener("change", loadFilms)
el.sortBy.addEventListener("change", loadFilms)

// ---------- Inicio ----------
const init = async () => {
  if (state.token) {
    try {
      state.user = await api("/users/me")
    } catch {
      logout()
    }
  }
  setAuthMode("login")
  await startSession()
}

init()
