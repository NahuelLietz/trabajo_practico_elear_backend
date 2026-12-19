// Panel "Promedios": ranking con el promedio de todos los usuarios.
// Muestra el top 5 y un botón que despliega el resto de las películas hacia abajo.
import { api } from "./api.js"
import { $, create, hide, show } from "./ui.js"

const TOP = 5

const el = {
  top: $("#averagesTop"),
  rest: $("#averagesRest"),
  more: $("#averagesMore"),
  empty: $("#averagesEmpty"),
  toggle: $("#averagesToggle"),
  collapse: $("#averagesCollapse"),
  body: $("#averagesBody")
}

let expanded = false
let collapsed = false
// 8.5 → "8,5" · 10 → "10" · sin votos → "–"
export const formatAverage = (average) => (average === null ? "–" : String(average).replace(".", ","))

const buildStars = (average) => {
  const stars = create("span", "stars")
  const fill = create("span", "stars-fill", "★".repeat(10))
  fill.style.width = `${average === null ? 0 : average * 10}%`
  stars.setAttribute("role", "img")
  stars.setAttribute("aria-label", average === null ? "Sin votos" : `Promedio ${formatAverage(average)} de 10`)
  stars.append("★".repeat(10), fill)
  return stars
}

const buildItem = (item, rank) => {
  const row = create("li", "avg-item")
  const main = create("div", "avg-main")
  const votes = item.votes === 1 ? "1 voto" : `${item.votes} votos`

  main.append(
    create("span", "avg-title", item.title),
    buildStars(item.average),
    create("span", "avg-meta", item.votes === 0 ? "Sin votos" : votes)
  )

  row.append(
    create("span", "avg-rank", rank === null ? "–" : String(rank)),
    main,
    create("span", item.average === null ? "avg-value none" : "avg-value", formatAverage(item.average))
  )
  return row
}

const setExpanded = (value) => {
  expanded = value
  el.more.classList.toggle("open", expanded)
  el.more.inert = !expanded
  el.toggle.setAttribute("aria-expanded", String(expanded))
  el.toggle.textContent = expanded ? "Ver solo el top 5" : "Ver todas las películas"
}

const render = (items) => {
  // El top 5 son las mejor puntuadas; las películas sin votos solo aparecen al desplegar
  const rated = items.filter(item => item.votes > 0)
  const top = rated.slice(0, TOP)
  const rest = items.slice(top.length)

  el.top.replaceChildren(...top.map((item, index) => buildItem(item, index + 1)))
  el.rest.replaceChildren(...rest.map(item => buildItem(item, item.votes > 0 ? rated.indexOf(item) + 1 : null)))

  if (items.length === 0) {
    el.empty.textContent = "Todavía no hay películas cargadas."
    show(el.empty)
  } else if (rated.length === 0) {
    el.empty.textContent = "Todavía nadie puntuó películas."
    show(el.empty)
  } else {
    hide(el.empty)
  }

  // Si ya se ven todas, no hace falta el botón
  el.toggle.classList.toggle("hidden", rest.length === 0)
  if (rest.length === 0) setExpanded(false)
}

export const loadAverages = async () => {
  try {
    render(await api("/films/averages"))
  } catch (error) {
    el.top.replaceChildren()
    el.rest.replaceChildren()
    el.empty.textContent = error.message
    show(el.empty)
    hide(el.toggle)
  }
}
const setCollapsed = (value) => {
  collapsed = value
  el.body.classList.toggle("open", !collapsed)
  el.body.inert = collapsed
  el.collapse.setAttribute("aria-expanded", String(!collapsed))
  el.collapse.setAttribute("aria-label", collapsed ? "Mostrar promedios" : "Minimizar promedios")
}
export const initAverages = () => {
  el.toggle.addEventListener("click", () => setExpanded(!expanded))
  el.collapse.addEventListener("click", () => setCollapsed(!collapsed))
}