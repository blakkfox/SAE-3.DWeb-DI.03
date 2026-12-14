// Outils communs à toutes les thèses : chargement des données, formats
// français, couleurs (lues dans css/style.css), infobulle, tableaux de données.
// D3 et Observable Plot sont chargés en scripts classiques (globales d3 et Plot).

const d3 = window.d3;

/* ---------- Formats français ---------- */

export const fr = d3.formatLocale({
  decimal: ",",
  thousands: " ",
  grouping: [3],
  currency: ["", " €"],
  percent: " %",
});

export const fmt = {
  entier: fr.format(",.0f"),
  dec1: fr.format(",.1f"),
  dec2: fr.format(",.2f"),
  pct0: (v) => fr.format(",.0f")(v) + " %",
  pct1: (v) => fr.format(",.1f")(v) + " %",
  signe1: (v) => (v > 0 ? "+" : v < 0 ? "−" : "") + fr.format(",.1f")(Math.abs(v)),
};

export const MOIS_COURTS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
export const MOIS_LONGS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

/* ---------- Données ---------- */

/** Charge un CSV de site/data/ en convertissant les nombres et les booléens. */
export function chargerCSV(nom) {
  return d3.csv(`data/${nom}`, (ligne) => {
    const o = {};
    for (const [k, v] of Object.entries(ligne)) {
      if (v === "") o[k] = null;
      else if (v === "True" || v === "False") o[k] = v === "True";
      else if (!isNaN(+v) && !/^\d{4}-\d{2}/.test(v)) o[k] = +v;
      else o[k] = v;
    }
    return o;
  });
}

/* ---------- Couleurs (source unique : variables CSS) ---------- */

export function couleur(nomVariable) {
  return getComputedStyle(document.documentElement).getPropertyValue(nomVariable).trim();
}

/** Filières de production, dans l'ordre d'empilement (du bas vers le haut).
 *  L'ordre suit celui de la palette, validé pour le daltonisme sur les paires voisines. */
export const FILIERES = [
  { cle: "nucleaire", nom: "Nucléaire", enr: false, varCss: "--serie-1" },
  { cle: "thermique", nom: "Thermique fossile", enr: false, varCss: "--serie-2" },
  { cle: "hydraulique", nom: "Hydraulique", enr: true, varCss: "--serie-3" },
  { cle: "solaire", nom: "Solaire", enr: true, varCss: "--serie-4" },
  { cle: "eolien", nom: "Éolien", enr: true, varCss: "--serie-5" },
  { cle: "bioenergies", nom: "Bioénergies", enr: true, varCss: "--serie-6" },
];

/* ---------- Infobulle partagée ---------- */

const bulle = document.querySelector(".infobulle");

export function afficherBulle(html, x, y) {
  bulle.innerHTML = html;
  bulle.hidden = false;
  const { width, height } = bulle.getBoundingClientRect();
  const marge = 12;
  let gauche = x + marge;
  let haut = y + marge;
  if (gauche + width > window.innerWidth - 8) gauche = x - width - marge;
  if (haut + height > window.innerHeight - 8) haut = y - height - marge;
  bulle.style.left = `${Math.max(8, gauche)}px`;
  bulle.style.top = `${Math.max(8, haut)}px`;
}

export function masquerBulle() {
  bulle.hidden = true;
}

/** Place l'infobulle à côté d'un élément (utilisé pour la navigation au clavier). */
export function afficherBulleSurElement(html, element) {
  const r = element.getBoundingClientRect();
  afficherBulle(html, r.right, r.top);
}

/* ---------- Tableau de données (alternative textuelle) ---------- */

/**
 * Remplit un conteneur avec un tableau HTML.
 * @param {HTMLElement} conteneur
 * @param {Array<object>} lignes
 * @param {Array<{titre:string, valeur:(d:object)=>string}>} colonnes
 * @param {string} legende  légende du tableau (caption), avec les unités
 */
export function remplirTableau(conteneur, lignes, colonnes, legende) {
  conteneur.innerHTML = "";
  const div = document.createElement("div");
  div.className = "tableau-defilant";
  div.tabIndex = 0; // défilable au clavier
  div.setAttribute("role", "region");
  div.setAttribute("aria-label", legende);
  const table = document.createElement("table");
  const cap = table.createCaption();
  cap.textContent = legende;
  const tr = table.createTHead().insertRow();
  for (const c of colonnes) {
    const th = document.createElement("th");
    th.scope = "col";
    th.textContent = c.titre;
    tr.appendChild(th);
  }
  const corps = table.createTBody();
  for (const l of lignes) {
    const ligne = corps.insertRow();
    colonnes.forEach((c, i) => {
      const cellule = i === 0 ? document.createElement("th") : document.createElement("td");
      if (i === 0) cellule.scope = "row";
      cellule.textContent = c.valeur(l);
      ligne.appendChild(cellule);
    });
  }
  div.appendChild(table);
  conteneur.appendChild(div);
}

/* ---------- Légende HTML ---------- */

export function legende(elements) {
  const ul = document.createElement("ul");
  ul.className = "legende";
  for (const e of elements) {
    const li = document.createElement("li");
    const p = document.createElement("span");
    p.className = "pastille";
    p.style.background = e.couleur;
    if (e.contour) p.style.border = `2px solid ${e.contour}`;
    p.setAttribute("aria-hidden", "true");
    li.append(p, e.nom);
    ul.appendChild(li);
  }
  return ul;
}

/* ---------- Divers ---------- */

/** Largeur disponible d'un conteneur (bornée pour rester lisible). */
export function largeur(conteneur, max = 860) {
  return Math.max(320, Math.min(max, conteneur.clientWidth || max));
}

/** Rappelle `fn` quand la largeur du conteneur change (graphiques adaptatifs). */
export function surRedimensionnement(conteneur, fn) {
  let derniere = conteneur.clientWidth;
  const obs = new ResizeObserver(() => {
    const l = conteneur.clientWidth;
    if (Math.abs(l - derniere) > 20) {
      derniere = l;
      fn();
    }
  });
  obs.observe(conteneur);
}

/** Options communes aux graphiques Observable Plot. */
export function optionsPlot(extra = {}) {
  return {
    style: {
      background: "transparent",
      color: couleur("--texte-2"),
      fontFamily: "system-ui, -apple-system, 'Segoe UI', sans-serif",
      fontSize: "12px",
    },
    ...extra,
  };
}
