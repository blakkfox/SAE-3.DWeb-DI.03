// Point d'entrée : lance chaque thèse indépendamment, pour qu'une erreur dans
// l'une n'empêche pas les autres de s'afficher.
import { initThese1 } from "./these1.js";
import { initThese2 } from "./these2.js";

const THESES = [
  ["these-1", initThese1],
  ["these-2", initThese2],
  // ["these-3", initThese3], …  à ajouter quand les analyses seront prêtes
];

for (const [id, init] of THESES) {
  init().catch((err) => {
    console.error(`Erreur dans ${id}`, err);
    const section = document.getElementById(id);
    const p = document.createElement("p");
    p.setAttribute("role", "alert");
    p.textContent = "Les graphiques de cette thèse n'ont pas pu être chargés. " +
      "Le site doit être ouvert via un serveur web (voir site/README.md), pas en double-cliquant sur le fichier.";
    section?.appendChild(p);
  });
}

// Sommaire : indique la section en cours de lecture
const liens = [...document.querySelectorAll(".sommaire a")];
const obs = new IntersectionObserver((entrees) => {
  for (const e of entrees) {
    if (e.isIntersecting) {
      liens.forEach((a) => a.setAttribute("aria-current", a.getAttribute("href") === `#${e.target.id}` ? "true" : "false"));
    }
  }
}, { rootMargin: "-40% 0px -55% 0px" });
document.querySelectorAll("main > section").forEach((s) => obs.observe(s));
