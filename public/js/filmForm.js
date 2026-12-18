// Diálogo de alta y edición de películas (solo administrador), con subida de imagen
import { api } from "./api.js"
import { state, isAdmin } from "./state.js"
import { loadPoster } from "./cache.js"
import { $, hide, show, showError, showNotice } from "./ui.js"

const el = {
  newFilmBtn: $("#newFilmBtn"),
  dialog: $("#filmDialog"),
  dialogTitle: $("#dialogTitle"),
  form: $("#filmForm"),
  title: $("#filmTitle"),
  year: $("#filmYear"),
  genre: $("#filmGenre"),
  image: $("#filmImage"),
  imagePreview: $("#imagePreview"),
  removeImageRow: $("#removeImageRow"),
  removeImage: $("#removeImage"),
  error: $("#dialogError"),
  cancel: $("#cancelDialog"),
  save: $("#saveFilm")
}

// null = película nueva; si hay valor, se está editando esa película
let editingId = null

export const setFormGenres = (genres) => {
  for (const genre of genres) el.genre.append(new Option(genre, genre))
}

// El botón "Nueva película" solo lo ve el administrador
export const updateAdminControls = () => {
  el.newFilmBtn.classList.toggle("hidden", !isAdmin())
}

export const openFilmDialog = (film = null) => {
  editingId = film?._id ?? null
  el.dialogTitle.textContent = film ? "Editar película" : "Nueva película"
  el.title.value = film?.title ?? ""
  el.year.value = film?.year ?? new Date().getFullYear()
  el.genre.value = film?.genre ?? state.genres[0]
  el.image.value = ""
  el.removeImage.checked = false
  el.removeImageRow.classList.toggle("hidden", !film?.hasImage)

  if (film?.hasImage) {
    hide(el.imagePreview)
    loadPoster(film, el.imagePreview)
  } else {
    el.imagePreview.removeAttribute("src")
    hide(el.imagePreview)
  }

  hide(el.error)
  el.dialog.showModal()
  el.title.focus()
}

// Guarda los datos y después sube, reemplaza o quita la imagen
const saveFilm = async (onSaved) => {
  const body = {
    title: el.title.value,
    year: Number(el.year.value),
    genre: el.genre.value
  }
  const file = el.image.files[0]
  const wasEditing = Boolean(editingId)

  el.save.disabled = true

  // 1) Datos de la película
  let film
  try {
    film = wasEditing
      ? await api(`/films/${editingId}`, { method: "PATCH", body })
      : await api("/films", { method: "POST", body })
    // Si la imagen falla, reintentar actualiza esta película en vez de intentar crearla de nuevo
    editingId = film._id
  } catch (error) {
    showError(el.error, error)
    el.save.disabled = false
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
    showError(el.error, error)
    el.save.disabled = false
    await onSaved()
    return
  }

  el.save.disabled = false
  el.dialog.close()
  showNotice(wasEditing ? "Película actualizada" : "Película creada")
  await onSaved()
}

// onSaved se ejecuta después de guardar, para refrescar el listado
export const initFilmForm = ({ onSaved }) => {
  el.newFilmBtn.addEventListener("click", () => openFilmDialog())
  el.cancel.addEventListener("click", () => el.dialog.close())

  // Vista previa de la imagen elegida
  el.image.addEventListener("change", () => {
    const file = el.image.files[0]
    if (!file) return

    el.removeImage.checked = false
    el.imagePreview.src = URL.createObjectURL(file)
    show(el.imagePreview)
  })

  el.removeImage.addEventListener("change", () => {
    if (!el.removeImage.checked) return

    el.image.value = ""
    hide(el.imagePreview)
  })

  el.form.addEventListener("submit", (event) => {
    event.preventDefault()
    hide(el.error)
    return saveFilm(onSaved)
  })
}
