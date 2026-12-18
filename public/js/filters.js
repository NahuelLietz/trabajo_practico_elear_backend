// Búsqueda por título, filtro por género y orden
import { $ } from "./ui.js"

const el = {
  search: $("#search"),
  genreFilter: $("#genreFilter"),
  sortBy: $("#sortBy")
}

// onChange se ejecuta cada vez que cambia algún filtro (la búsqueda espera 300 ms al escribir)
export const initFilters = ({ onChange }) => {
  let searchTimer

  el.search.addEventListener("input", () => {
    clearTimeout(searchTimer)
    searchTimer = setTimeout(onChange, 300)
  })
  el.genreFilter.addEventListener("change", onChange)
  el.sortBy.addEventListener("change", onChange)
}

export const setFilterGenres = (genres) => {
  for (const genre of genres) el.genreFilter.append(new Option(genre, genre))
}

// Parámetros para GET /films
export const getFilterParams = () => {
  const params = new URLSearchParams()

  if (el.search.value.trim()) params.set("title", el.search.value.trim())
  if (el.genreFilter.value) params.set("genre", el.genreFilter.value)
  params.set("sort", el.sortBy.value)

  return params
}

export const hasActiveFilters = () => Boolean(el.search.value || el.genreFilter.value)
