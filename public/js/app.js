// Punto de entrada: conecta los módulos entre sí.
//   api.js       → comunicación con el servidor
//   session.js   → login, registro y cierre de sesión
//   films.js     → listado, puntuación y borrado
//   filmForm.js  → alta y edición de películas (admin)
//   filters.js   → búsqueda, género y orden
//   averages.js  → panel de promedios (top 5 y ranking completo)
//   cache.js     → cache de afiches
import { initAverages } from "./averages.js"
import { clearPosterCache } from "./cache.js"
import { initFilmForm } from "./filmForm.js"
import { initFilters } from "./filters.js"
import { loadCatalog, loadFilms, refreshCatalog } from "./films.js"
import { initSession } from "./session.js"

initFilters({ onChange: loadFilms })
initFilmForm({ onSaved: refreshCatalog })
initAverages()
initSession({ onLogin: loadCatalog, onLogout: clearPosterCache })
