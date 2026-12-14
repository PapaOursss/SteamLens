// Navigation du diaporama : flèches, espace, Début/Fin ; F plein écran, N notes de l'orateur.
// Un clic « avance » d'abord les éléments data-step de la diapo, puis passe à la suivante.
// Ajouter ?tout à l'adresse affiche tous les pas (relecture, captures).

const PARTS = [
  { name: "But", who: "PapaOursss", min: 1.83 },
  { name: "Équipe", who: "Antoine", min: 1.83 },
  { name: "Architecture", who: "Nathan", min: 4.5 },
  { name: "Prix", who: "Léandre", min: 1.83 },
  { name: "Cartes", who: "Dorian", min: 1.83 },
  { name: "Joueurs", who: "Samuel", min: 2.25 },
  { name: "Jeux", who: "Pashtet", min: 1.78 },
  { name: "Bilan", who: "Antoine", min: 1.83 },
];

const stage = document.querySelector(".stage");
const slides = [...document.querySelectorAll(".slide")];
const notesPanel = document.querySelector(".np");
const showAll = location.search.includes("tout");
let current = 0;
let step = 0;

const stepsOf = (slide) => Math.max(0, ...[...slide.querySelectorAll("[data-step]")].map((e) => +e.dataset.step));

function fit() {
  const k = Math.min(innerWidth / 1920, innerHeight / 1080);
  stage.style.transform = `translate(-50%, -50%) scale(${k})`;
}

function decorate() {
  slides.forEach((slide, index) => {
    const part = PARTS[+slide.dataset.seg];
    if (part && !slide.classList.contains("title") && !slide.classList.contains("end")) {
      slide.insertAdjacentHTML(
        "afterbegin",
        `<div class="tag"><b>${String(index + 1).padStart(2, "0")}</b>${part.name} · ${part.who}</div>`
      );
    }
    if (slide.dataset.rail) {
      const on = slide.dataset.rail.split(",").map(Number);
      const names = ["Sources", "Imports", "Base", "API", "Site"];
      slide.insertAdjacentHTML(
        "afterbegin",
        `<div class="rail">${names.map((n, k) => `<span class="${on.includes(k + 1) ? "on" : ""}">${k + 1} · ${n}</span>`).join("")}</div>`
      );
    }
  });
  stage.insertAdjacentHTML(
    "beforeend",
    `<div class="foot"><div class="bar">${PARTS.map((p) => `<i style="flex:${p.min}"></i>`).join("")}</div><div class="nb"></div></div>`
  );
}

function render() {
  slides.forEach((slide, index) => slide.classList.toggle("on", index === current));
  const slide = slides[current];
  slide.querySelectorAll("[data-step]").forEach((e) => e.classList.toggle("show", showAll || +e.dataset.step <= step));
  stage.classList.toggle("nofoot", slide.classList.contains("title") || slide.classList.contains("end"));
  const seg = +slide.dataset.seg;
  document.querySelectorAll(".foot .bar i").forEach((bar, index) => {
    bar.classList.toggle("on", index === seg);
    bar.classList.toggle("done", index < seg);
  });
  document.querySelector(".foot .nb").textContent = `${current + 1} / ${slides.length}`;
  const notes = slide.querySelector(".notes");
  notesPanel.innerHTML = notes ? notes.innerHTML : "";
  history.replaceState(null, "", `${location.pathname}${location.search}#${current + 1}`);
}

function go(index, atEnd = false) {
  current = Math.max(0, Math.min(slides.length - 1, index));
  step = atEnd ? stepsOf(slides[current]) : 0;
  render();
}

function next() {
  if (step < stepsOf(slides[current])) {
    step += 1;
    render();
  } else if (current < slides.length - 1) {
    go(current + 1);
  }
}

function previous() {
  if (step > 0) {
    step -= 1;
    render();
  } else if (current > 0) {
    go(current - 1, true);
  }
}

addEventListener("keydown", (event) => {
  const key = event.key;
  if (["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"].includes(key)) {
    event.preventDefault();
    next();
  } else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(key)) {
    event.preventDefault();
    previous();
  } else if (key === "Home") {
    go(0);
  } else if (key === "End") {
    go(slides.length - 1, true);
  } else if (key === "f" || key === "F") {
    document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  } else if (key === "n" || key === "N") {
    notesPanel.classList.toggle("on");
  }
});

addEventListener("click", (event) => {
  if (event.target.closest(".np")) return;
  event.clientX < innerWidth * 0.25 ? previous() : next();
});

addEventListener("resize", fit);
decorate();
fit();
go((parseInt(location.hash.slice(1), 10) || 1) - 1);
