const btnSubir = document.getElementById("btn-subir");

// 1. Mostrar u ocultar el botón según el scroll
window.addEventListener("scroll", () => {
  if (window.scrollY > 300) {
    btnSubir.classList.add("visible");
  } else {
    btnSubir.classList.remove("visible");
  }
});

// 2. Subir suavemente al hacer clic
btnSubir.addEventListener("click", () => {
  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
});