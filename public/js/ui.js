// Helpers de DOM compartidos por todos los módulos

export const $ = (selector) => document.querySelector(selector)

export const create = (tag, className, text) => {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text !== undefined) node.textContent = text
  return node
}

export const show = (node) => node.classList.remove("hidden")
export const hide = (node) => node.classList.add("hidden")

// Muestra el mensaje y, si hay detalle de validación, la lista de campos
export const showError = (node, error) => {
  node.replaceChildren()
  node.append(error.message || "Ocurrió un error inesperado")

  if (Array.isArray(error.details) && error.details.length > 0) {
    const list = create("ul")
    for (const item of error.details) list.append(create("li", "", item.message))
    node.append(list)
  }
  show(node)
}

// Aviso temporal (se oculta solo a los 3,5 segundos)
let noticeTimer
export const showNotice = (text) => {
  const notice = $("#notice")
  notice.textContent = text
  show(notice)
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => hide(notice), 3500)
}
