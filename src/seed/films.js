// Películas y series para cargar con `npm run seed`.
// Los géneros deben ser alguno de los definidos en src/constants/index.js
const SEED_FILMS = [
  // Piratas del Caribe
  { title: "Piratas del Caribe: La maldición de la Perla Negra", year: 2003, genre: "aventura" },
  { title: "Piratas del Caribe: El cofre del hombre muerto", year: 2006, genre: "aventura" },
  { title: "Piratas del Caribe: En el fin del mundo", year: 2007, genre: "aventura" },
  { title: "Piratas del Caribe: En mareas misteriosas", year: 2011, genre: "aventura" },
  { title: "Piratas del Caribe: La venganza de Salazar", year: 2017, genre: "aventura" },

  // Series (año de estreno)
  { title: "Game of Thrones", year: 2011, genre: "fantasía" },
  { title: "House of the Dragon", year: 2022, genre: "fantasía" },
  { title: "Breaking Bad", year: 2008, genre: "crimen" },
  { title: "Better Call Saul", year: 2015, genre: "crimen" },
  { title: "Gutiérrez is mai neim", year: 2026, genre: "comedia" },

  // Marvel
  { title: "Iron Man", year: 2008, genre: "acción" },
  { title: "Iron Man 2", year: 2010, genre: "acción" },
  { title: "Hulk", year: 2003, genre: "acción" },
  { title: "Deadpool", year: 2016, genre: "acción" },
  { title: "Deadpool 2", year: 2018, genre: "acción" },
  { title: "Deadpool & Wolverine", year: 2024, genre: "acción" },
  { title: "Logan", year: 2017, genre: "acción" },

  // Acción y thriller
  { title: "John Wick", year: 2014, genre: "acción" },
  { title: "John Wick 2", year: 2017, genre: "acción" },
  { title: "Búsqueda implacable", year: 2008, genre: "acción" },
  { title: "Búsqueda implacable 2", year: 2012, genre: "acción" },
  { title: "Kingsman: El servicio secreto", year: 2014, genre: "acción" },
  { title: "El justiciero", year: 2014, genre: "acción" },
  { title: "Kick-Ass", year: 2010, genre: "acción" },
  { title: "Hombre en llamas", year: 2004, genre: "acción" },

  // Comedia
  { title: "Sólo para parejas", year: 2009, genre: "comedia" },
  { title: "Loco por Mary", year: 1998, genre: "comedia" },
  { title: "Ted", year: 2012, genre: "comedia" },
  { title: "Chicas pesadas", year: 2004, genre: "comedia" },
  { title: "Irene, yo y mi otro yo", year: 2000, genre: "comedia" },
  { title: "¡Sí señor!", year: 2008, genre: "comedia" },

  // Romance
  { title: "El eterno resplandor de una mente sin recuerdos", year: 2004, genre: "romance" },
  { title: "A él no le gustas tanto", year: 2009, genre: "romance" },
  { title: "Orgullo y prejuicio", year: 2005, genre: "romance" },

  // Drama
  { title: "Hasta el último hombre", year: 2016, genre: "drama" },
  { title: "Barreda", year: 2026, genre: "drama" },
  { title: "El show de Truman", year: 1998, genre: "drama" },
  { title: "Historias cruzadas", year: 2011, genre: "drama" },
  { title: "Yo soy Sam", year: 2001, genre: "drama" },
  { title: "Girl, Interrupted", year: 1999, genre: "drama" },

  // Ciencia ficción
  { title: "Interestelar", year: 2014, genre: "ciencia ficción" },
  { title: "12 monos", year: 1995, genre: "ciencia ficción" },
  { title: "La llegada", year: 2016, genre: "ciencia ficción" },
  { title: "Gravedad", year: 2013, genre: "ciencia ficción" },

  // Terror
  { title: "Obsesión", year: 2025, genre: "terror" },
  { title: "Resident Evil: Noche Cero", year: 2026, genre: "terror" }
]

export { SEED_FILMS }
