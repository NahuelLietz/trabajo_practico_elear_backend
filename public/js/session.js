// Sesión: login, registro, cierre de sesión y restauración al recargar la página
import { api, setUnauthorizedHandler } from "./api.js"
import { state, isAdmin, TOKEN_KEY } from "./state.js"
import { $, hide, show, showError } from "./ui.js"

const el = {
  session: $("#session"),
  userName: $("#userName"),
  userRole: $("#userRole"),
  logoutBtn: $("#logoutBtn"),
  authView: $("#authView"),
  appView: $("#appView"),
  tabLogin: $("#tabLogin"),
  tabRegister: $("#tabRegister"),
  form: $("#authForm"),
  nameField: $("#nameField"),
  name: $("#authName"),
  email: $("#authEmail"),
  password: $("#authPassword"),
  error: $("#authError"),
  submit: $("#authSubmit")
}

let authMode = "login"
// Los define app.js: qué hacer al entrar y al salir (así este módulo no depende del catálogo)
let hooks = { onLogin: async () => {}, onLogout: () => {} }

const renderSession = () => {
  const logged = Boolean(state.user)
  el.session.classList.toggle("hidden", !logged)
  el.authView.classList.toggle("hidden", logged)
  el.appView.classList.toggle("hidden", !logged)

  if (!logged) return

  el.userName.textContent = state.user.name
  el.userRole.textContent = isAdmin() ? "Administrador" : "Usuario"
  el.userRole.classList.toggle("admin", isAdmin())
}

const enterApp = async () => {
  renderSession()
  if (state.user) await hooks.onLogin()
}

export const logout = () => {
  state.token = null
  state.user = null
  localStorage.removeItem(TOKEN_KEY)
  hooks.onLogout()
  renderSession()
}

const setAuthMode = (mode) => {
  authMode = mode
  const isRegister = mode === "register"
  el.tabLogin.classList.toggle("active", !isRegister)
  el.tabRegister.classList.toggle("active", isRegister)
  el.nameField.classList.toggle("hidden", !isRegister)
  el.submit.textContent = isRegister ? "Crear cuenta" : "Ingresar"
  el.password.autocomplete = isRegister ? "new-password" : "current-password"
  hide(el.error)
}

const login = async (email, password) => {
  const data = await api("/users/login", { method: "POST", body: { email, password } })
  state.token = data.token
  state.user = data.user
  localStorage.setItem(TOKEN_KEY, data.token)
}

const submitAuth = async (event) => {
  event.preventDefault()
  hide(el.error)
  el.submit.disabled = true

  const email = el.email.value
  const password = el.password.value

  try {
    if (authMode === "register") {
      await api("/users/register", { method: "POST", body: { name: el.name.value, email, password } })
    }
    await login(email, password)
    el.form.reset()
    await enterApp()
  } catch (error) {
    showError(el.error, error)
  } finally {
    el.submit.disabled = false
  }
}

export const initSession = async ({ onLogin, onLogout }) => {
  hooks = { onLogin, onLogout }
  setUnauthorizedHandler(logout)

  el.form.addEventListener("submit", submitAuth)
  el.tabLogin.addEventListener("click", () => setAuthMode("login"))
  el.tabRegister.addEventListener("click", () => setAuthMode("register"))
  el.logoutBtn.addEventListener("click", logout)

  // Si quedó un token guardado, se restaura la sesión
  if (state.token) {
    try {
      state.user = await api("/users/me")
    } catch {
      logout()
    }
  }

  setAuthMode("login")
  await enterApp()
}
