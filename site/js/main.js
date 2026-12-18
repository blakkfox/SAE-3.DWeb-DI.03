// Point d'entrée : lance chaque thèse indépendamment, pour qu'une erreur dans
// l'une n'empêche pas les autres de s'afficher.
import { initThese1 } from "./these1.js";
import { initThese2 } from "./these2.js";
import { initThese3 } from "./these3.js";
import { initThese4 } from "./these4.js";
import { initThese5 } from "./these5.js";

const THESES = [
  ["these-1", initThese1],
  ["these-2", initThese2],
  ["these-3", initThese3],
  ["these-4", initThese4],
  ["these-5", initThese5],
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

// ---------------------------------------------------------------------------
// Navigation par onglets : une seule section affichée à la fois.
// La section affichée suit l'ancre de l'adresse (#these-1, #these-2…), ce qui
// garde les liens partageables et le bouton « Précédent » du navigateur.
// Sans JavaScript, toutes les sections restent visibles les unes sous les autres.
// ---------------------------------------------------------------------------
const sections = [...document.querySelectorAll("main > section")];
const liens = [...document.querySelectorAll(".sommaire a")];
const PAR_DEFAUT = sections[0].id;

function titreCourt(section) {
  const lien = liens.find((a) => a.getAttribute("href") === `#${section.id}`);
  return lien?.querySelector(".onglet-texte")?.textContent ?? section.id;
}

// Boutons « précédent / suivant » en bas de chaque section
sections.forEach((section, i) => {
  const nav = document.createElement("nav");
  nav.className = "suite";
  nav.setAttribute("aria-label", "Passer à une autre partie");
  const prec = sections[i - 1];
  const suiv = sections[i + 1];
  if (prec) {
    const a = document.createElement("a");
    a.href = `#${prec.id}`;
    a.className = "suite-lien suite-lien--prec";
    a.innerHTML = `<span class="suite-sens">← Précédent</span><span class="suite-titre"></span>`;
    a.querySelector(".suite-titre").textContent = titreCourt(prec);
    nav.appendChild(a);
  }
  if (suiv) {
    const a = document.createElement("a");
    a.href = `#${suiv.id}`;
    a.className = "suite-lien suite-lien--suiv";
    a.innerHTML = `<span class="suite-sens">Suivant →</span><span class="suite-titre"></span>`;
    a.querySelector(".suite-titre").textContent = titreCourt(suiv);
    nav.appendChild(a);
  }
  section.appendChild(nav);
});

document.body.classList.add("mode-onglets");

function afficher(id, { defiler = false } = {}) {
  const cible = sections.find((s) => s.id === id) ?? sections.find((s) => s.id === PAR_DEFAUT);
  for (const s of sections) s.hidden = s !== cible;
  for (const a of liens) {
    if (a.getAttribute("href") === `#${cible.id}`) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  }
  // Rejoue l'animation d'apparition
  cible.classList.remove("apparition");
  void cible.offsetWidth;
  cible.classList.add("apparition");
  if (defiler) {
    const sommaire = document.querySelector(".sommaire");
    const haut = sommaire.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: Math.min(window.scrollY, haut), behavior: "auto" });
    // Place le focus sur le titre de la section pour les lecteurs d'écran
    const titre = cible.querySelector("h2");
    if (titre) {
      titre.tabIndex = -1;
      titre.focus({ preventScroll: true });
    }
  }
}

// Clic sur un onglet ou un lien interne vers une section
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute("href").slice(1);
  if (!sectionDe(id)) return;
  e.preventDefault();
  if (location.hash !== `#${id}`) history.pushState(null, "", `#${id}`);
  aller(id);
});

// Une ancre peut viser une section (#these-2) ou un élément à l'intérieur
// d'une section (#lex-twh, un mot du lexique) : on affiche alors sa section
// puis on fait défiler jusqu'à l'élément.
function sectionDe(id) {
  if (!id) return null;
  const el = document.getElementById(id);
  return el?.closest("main > section") ?? null;
}

function aller(id, { defiler = true } = {}) {
  const section = sectionDe(id);
  if (!section || section.id === id) {
    afficher(section?.id ?? id, { defiler });
    return;
  }
  afficher(section.id);
  const el = document.getElementById(id);
  el.classList.add("surligne");
  setTimeout(() => el.classList.remove("surligne"), 2000);
  el.tabIndex = -1;
  el.scrollIntoView({ block: "center" });
  el.focus({ preventScroll: true });
}

window.addEventListener("popstate", () => aller(location.hash.slice(1)));
window.addEventListener("hashchange", () => aller(location.hash.slice(1)));

aller(location.hash.slice(1), { defiler: false });
