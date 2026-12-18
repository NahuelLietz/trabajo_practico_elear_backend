// Estado compartido de la aplicación

export const TOKEN_KEY = "films_token"

export const state = {
  token: localStorage.getItem(TOKEN_KEY),
  user: null,
  genres: []
}

export const isAdmin = () => state.user?.role === "admin"
