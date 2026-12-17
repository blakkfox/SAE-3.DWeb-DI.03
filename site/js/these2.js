// Thèse 2 — « La Nouvelle-Aquitaine consomme nettement plus d'électricité en hiver qu'en été »
//
// Figure 2.1 (Observable Plot) : saisonnalité mois par mois.
// Figure 2.2 (D3 sur mesure) : « combien de plus en hiver ? » par année (en %),
//   curseur de seuil, choix de la comparaison, et vue liée : compteur + bande
//   qui montre pour quels seuils la thèse tient toutes / certaines / aucune année(s).
// Figure 2.3 (Observable Plot) : distribution des jours d'hiver et d'été.
// Figure 2.4 (Observable Plot) : la même distribution, axes inversés.

import {
  chargerCSV, fmt, couleur, legende, remplirTableau, largeur, surRedimensionnement,
  afficherBulle, afficherBulleSurElement, masquerBulle, optionsPlot, MOIS_COURTS, MOIS_LONGS,
} from "./commun.js";

const d3 = window.d3;
const Plot = window.Plot;

const SEUIL_PRINCIPAL = 1.25; // fixé avant calcul (decisions/these-2.md)
const DERNIER_COUPLE = 2025;  // été 2025 / hiver 2025-2026

const INDICATEURS = {
  I1: {
    colonne: "rapport_djf_jja", court: "Hiver / été", nbCol: "nb_annees_I1",
    nom: "hiver (déc.-fév.) comparé à l'été (juin-août)",
    explication: "On compare la consommation moyenne d'un jour de décembre, janvier ou février à celle d'un jour de " +
      "juin, juillet ou août : les trois mois les plus froids contre les trois plus chauds. C'est la comparaison " +
      "choisie avant les calculs pour trancher la thèse.",
  },
  I2: {
    colonne: "rapport_semestres", court: "6 mois froids / 6 mois chauds", nbCol: "nb_annees_I2",
    nom: "6 mois froids (oct.-mars) comparés aux 6 mois chauds",
    explication: "On coupe l'année en deux moitiés : d'octobre à mars contre d'avril à septembre. Chaque moitié " +
      "contient des mois de transition (mars, octobre, avril, septembre), où l'on ne consomme ni beaucoup ni peu : " +
      "l'écart est donc plus petit. C'est le découpage le moins favorable à la thèse.",
  },
  I3: {
    colonne: "rapport_mois_max_min", court: "Mois max / mois min", nbCol: "nb_annees_I3",
    nom: "mois le plus consommateur comparé au moins consommateur",
    explication: "Sur les douze mois qui vont de juin à mai de l'année suivante (l'été puis l'hiver de la même barre), " +
      "on prend le mois qui consomme le plus (toujours décembre, janvier ou février) et celui qui consomme le moins " +
      "(entre mai et octobre). On compare les deux extrêmes : l'écart est donc le plus grand.",
  },
  I4: {
    colonne: "rapport_pointes", court: "Pic d'hiver / pic d'été", nbCol: "nb_annees_I4",
    nom: "pic de consommation d'hiver comparé à celui d'été",
    explication: "On ne compare plus l'énergie consommée sur toute la saison, mais le moment le plus chargé : la " +
      "demi-heure où la région a demandé le plus de puissance en hiver, contre la plus chargée de l'été. C'est ce que le réseau électrique doit pouvoir fournir.",
  },
};

export async function initThese2() {
  const [moisMoyen, saisons, sensibilite, jours] = await Promise.all([
    chargerCSV("these2_mois_moyen.csv"),
    chargerCSV("these2_saisons.csv"),
    chargerCSV("these2_sensibilite_seuil.csv"),
    chargerCSV("these2_jours.csv"),
  ]);
  figureMois(document.getElementById("fig-t2-mois"), moisMoyen);
  figureSeuil(document.getElementById("fig-t2-seuil"), saisons.filter((d) => d.couple <= DERNIER_COUPLE), sensibilite);
  figureJours(document.getElementById("fig-t2-jours"), jours.filter((d) => d.couple <= DERNIER_COUPLE));
  figureJoursInverse(document.getElementById("fig-t2-jours-inverse"), jours.filter((d) => d.couple <= DERNIER_COUPLE));
}

/* =========================================================================
   Figure 2.1 — saisonnalité
   ========================================================================= */

function figureMois(figure, donnees) {
  const zone = figure.querySelector('[data-role="graphique"]');
  const moyenne = d3.range(1, 13).map((m) => ({
    mois: m,
    conso: donnees.find((d) => d.mois === m).conso_jour_moyenne_2013_2025_gwh,
  }));

  function dessiner() {
    const W = largeur(zone);
    zone.innerHTML = "";
    zone.appendChild(legende([
      { nom: "Une année (2013 à 2025)", couleur: couleur("--gris-neutre") },
      { nom: "Moyenne 2013-2025", couleur: couleur("--serie-1") },
    ]));
    zone.appendChild(Plot.plot(optionsPlot({
      width: W, height: 340, marginLeft: 48,
      ariaLabel: "Consommation moyenne par jour, par mois, 2013-2025",
      ariaDescription: "Courbe en U : maximum en janvier (environ 154 GWh par jour), minimum de mai à septembre (97 à 102).",
      x: { label: null, domain: d3.range(1, 13), tickFormat: (m) => MOIS_COURTS[m - 1], type: "point", inset: 12 },
      y: { label: "GWh par jour", domain: [0, 180], grid: true, tickFormat: fmt.entier },
      marks: [
        Plot.ruleY([0], { stroke: couleur("--axe") }),
        Plot.line(donnees, { x: "mois", y: "conso_jour_gwh", z: "annee", stroke: couleur("--gris-neutre"), strokeWidth: 1 }),
        Plot.line(moyenne, { x: "mois", y: "conso", stroke: couleur("--serie-1"), strokeWidth: 3 }),
        Plot.dot(moyenne, { x: "mois", y: "conso", fill: couleur("--serie-1"), r: 4, stroke: couleur("--fond-graphique"), strokeWidth: 2 }),
        Plot.tip(donnees, Plot.pointer({
          x: "mois", y: "conso_jour_gwh",
          title: (d) => `${MOIS_LONGS[d.mois - 1]} ${d.annee}\n${fmt.dec1(d.conso_jour_gwh)} GWh par jour\n(moyenne 2013-2025 : ${fmt.dec1(d.conso_jour_moyenne_2013_2025_gwh)})`,
        })),
      ],
    })));
  }
  dessiner();
  surRedimensionnement(zone, dessiner);

  const annees = [...new Set(donnees.map((d) => d.annee))].sort();
  remplirTableau(
    figure.querySelector('[data-role="tableau"]'),
    annees.map((a) => ({ annee: a, mois: donnees.filter((d) => d.annee === a).sort((x, y) => x.mois - y.mois) }))
      .concat([{ annee: "Moyenne", mois: moyenne.map((m) => ({ conso_jour_gwh: m.conso })) }]),
    [
      { titre: "Année", valeur: (d) => d.annee },
      ...MOIS_COURTS.map((m, i) => ({ titre: m, valeur: (d) => fmt.entier(d.mois[i]?.conso_jour_gwh ?? NaN) })),
    ],
    "Consommation moyenne par jour, en GWh"
  );
}

/* =========================================================================
   Figure 2.2 — D3 sur mesure : « combien de plus en hiver ? » et seuil
   Les rapports hiver / été sont affichés en « % de plus en hiver »
   ((rapport − 1) × 100) : 1,45 devient +45 %, plus parlant, et l'axe part de 0.
   ========================================================================= */

const pctDePlus = (rapport) => (rapport - 1) * 100;

function figureSeuil(figure, saisons, sensibilite) {
  const zone = figure.querySelector('[data-role="graphique"]');
  const zoneVerdict = figure.querySelector('[data-role="sensibilite"]');
  const curseur = figure.querySelector('[data-role="seuil"]');
  const sortie = figure.querySelector('[data-role="seuil-valeur"]');
  const choixIndic = figure.querySelector('[data-role="indicateur"]');
  const resume = figure.querySelector('[data-role="resume"]');
  const explication = figure.querySelector('[data-role="explication"]');

  const SEUIL_PCT = Math.round(pctDePlus(SEUIL_PRINCIPAL)); // 25
  const etat = { seuil: SEUIL_PCT, indic: "I1" };

  // Axe vertical commun aux quatre façons de comparer (comparables entre elles), à partir de 0
  const maxPct = d3.max(saisons, (d) => d3.max(Object.values(INDICATEURS), (i) => pctDePlus(d[i.colonne])));
  const yMax = Math.ceil(maxPct / 10) * 10;

  const C = () => ({
    serie: couleur("--serie-1"), texte: couleur("--texte"), texte2: couleur("--texte-2"),
    grille: couleur("--grille"), axe: couleur("--axe"), fond: couleur("--fond-graphique"),
    ok: couleur("--statut-ok"), nuance: couleur("--statut-nuance"), non: couleur("--statut-non"),
  });

  let svg, x, y, H, marge, W;

  /* ---- Graphique de gauche : une barre par année ---- */
  function construire() {
    const c = C();
    W = largeur(zone, 560);
    H = 340;
    marge = { haut: 20, droite: 84, bas: 30, gauche: 46 };
    zone.innerHTML = "";
    zone.appendChild(legende([
      { nom: "Année au-dessus du seuil", couleur: c.serie },
      { nom: "Année en dessous", couleur: "transparent", contour: c.serie },
    ]));
    x = d3.scaleBand().domain(saisons.map((d) => d.couple)).range([marge.gauche, W - marge.droite]).padding(0.3);
    y = d3.scaleLinear().domain([0, yMax]).range([H - marge.bas, marge.haut]);

    svg = d3.select(zone).append("svg")
      .attr("viewBox", `0 0 ${W} ${H}`).attr("width", W)
      .attr("role", "group").attr("aria-labelledby", "fig-t2-seuil-titre");
    svg.append("desc").text("Pour chaque année de 2013 à 2025, une barre indique de combien de pour cent la consommation d'hiver dépasse celle de l'été. Une ligne horizontale marque le seuil choisi. Chaque barre est atteignable avec la touche Tab.");

    svg.append("g").attr("transform", `translate(${marge.gauche},0)`)
      .call(d3.axisLeft(y).ticks(5).tickSize(-(W - marge.gauche - marge.droite)).tickFormat((v) => `+${v} %`))
      .call((g) => g.select(".domain").remove())
      .call((g) => g.selectAll(".tick line").attr("stroke", c.grille))
      .call((g) => g.selectAll("text").attr("fill", c.texte2));
    svg.append("text").attr("x", 0).attr("y", marge.haut - 8)
      .attr("fill", c.texte2).attr("font-size", 11).text("↑ de plus en hiver qu'en été");

    svg.append("g").attr("transform", `translate(0,${H - marge.bas})`)
      .call(d3.axisBottom(x).tickFormat((d) => (W < 480 ? `’${String(d).slice(2)}` : d)).tickSizeOuter(0))
      .call((g) => g.select(".domain").attr("stroke", c.axe))
      .call((g) => g.selectAll("line").remove())
      .call((g) => g.selectAll("text").attr("fill", c.texte2));

    svg.append("g").attr("class", "barres");

    // Ligne de seuil, déplaçable à la souris (le curseur reste la commande clavier)
    const gSeuil = svg.append("g").attr("class", "seuil").style("cursor", "ns-resize");
    gSeuil.append("line").attr("class", "seuil-zone-saisie")
      .attr("x1", marge.gauche).attr("x2", W - marge.droite).attr("stroke", "transparent").attr("stroke-width", 16);
    gSeuil.append("line").attr("class", "seuil-ligne")
      .attr("x1", marge.gauche).attr("x2", W - marge.droite)
      .attr("stroke", c.texte).attr("stroke-width", 2).attr("stroke-dasharray", "6 4");
    gSeuil.append("text").attr("class", "seuil-texte")
      .attr("x", W - marge.droite + 6).attr("fill", c.texte).attr("font-size", 12).attr("font-weight", 600)
      .attr("dominant-baseline", "middle");
    gSeuil.call(d3.drag().on("drag", (ev) => {
      changerSeuil(Math.min(100, Math.max(0, y.invert(ev.y))));
    }));
  }

  function mettreAJour() {
    const c = C();
    const ind = INDICATEURS[etat.indic];
    const s = etat.seuil;
    const pct = (d) => pctDePlus(d[ind.colonne]);

    const [mini, maxi] = d3.extent(saisons, pct);
    explication.textContent = `${ind.explication} Résultat de 2013 à 2025 : de +${fmt.entier(mini)} % ` +
      `à +${fmt.entier(maxi)} % en hiver selon les années.`;

    sortie.textContent = `+${s} %`;
    curseur.value = s;
    curseur.setAttribute("aria-valuetext", `${s} % de plus en hiver qu'en été`);

    svg.selectAll(".seuil-ligne, .seuil-zone-saisie").attr("y1", y(s)).attr("y2", y(s));
    svg.select(".seuil-texte").attr("y", y(s)).text(`seuil +${s} %`);

    const barres = svg.select(".barres").selectAll("g").data(saisons, (d) => d.couple).join((entree) => {
      const g = entree.append("g").attr("tabindex", 0).attr("role", "img");
      g.append("rect").attr("class", "cible").attr("fill", "transparent");
      g.append("rect").attr("class", "barre").attr("stroke-width", 2).attr("rx", 3);
      g.append("rect").attr("class", "marque-cadre").attr("fill", "none").attr("stroke", "none").attr("rx", 4);
      return g;
    });
    barres.attr("aria-label", (d) => texteAnnee(d, ind, s));
    barres.select(".cible")
      .attr("x", (d) => x(d.couple) - 4).attr("width", x.bandwidth() + 8)
      .attr("y", marge.haut).attr("height", H - marge.bas - marge.haut);
    barres.select(".barre")
      .attr("x", (d) => x(d.couple) + 1).attr("width", x.bandwidth() - 2)
      .attr("y", (d) => y(pct(d))).attr("height", (d) => Math.max(0, y(0) - y(pct(d)) - 1))
      .attr("stroke", c.serie)
      .attr("fill", (d) => (pct(d) >= s ? c.serie : c.fond));
    barres.select(".marque-cadre")
      .attr("x", (d) => x(d.couple) - 3).attr("width", x.bandwidth() + 6)
      .attr("y", (d) => y(pct(d)) - 3).attr("height", (d) => y(0) - y(pct(d)) + 3);
    barres
      .on("pointerenter pointermove", (ev, d) => afficherBulle(htmlAnnee(d, ind, s), ev.clientX, ev.clientY))
      .on("pointerleave blur", masquerBulle)
      .on("focus", function (ev, d) { afficherBulleSurElement(htmlAnnee(d, ind, s), this); });
    svg.select(".seuil").raise();

    const nb = saisons.filter((d) => pct(d) >= s).length;
    let verdict = "";
    const ligne = sensibilite.find((d) => Math.abs(pctDePlus(d.seuil) - s) < 0.5);
    if (ligne) {
      verdict = ` Verdict avec notre règle (les quatre façons de comparer) : ${ligne.verdict_I1_a_I4}` +
        ` ; avec la seule comparaison hiver contre été : ${ligne.verdict_I1}.`;
    }
    const bilan = nb === saisons.length ? "tient toutes les années"
      : nb === 0 ? "ne tient aucune année" : `tient ${nb} année${nb > 1 ? "s" : ""} sur ${saisons.length}`;
    resume.textContent = `Si « nettement plus » veut dire au moins +${s} % : la thèse ${bilan}.${verdict}`;

    dessinerVerdict(nb);
  }

  /* ---- À droite : compteur + bande « où la thèse tient » (vue liée) ---- */
  function dessinerVerdict(nb) {
    const c = C();
    const ind = INDICATEURS[etat.indic];
    const s = etat.seuil;
    const total = saisons.length;

    // Pour chaque seuil de 0 à 100 % : la thèse tient toutes / certaines / aucune année(s)
    const etats = sensibilite.map((d) => {
      const n = d[ind.nbCol];
      return { pct: Math.round(pctDePlus(d.seuil)), cat: n === total ? "toutes" : n === 0 ? "aucune" : "certaines" };
    });
    const segments = [];
    for (const e of etats) {
      const dernier = segments[segments.length - 1];
      if (dernier && dernier.cat === e.cat) dernier.fin = e.pct + 1;
      else segments.push({ cat: e.cat, debut: e.pct, fin: e.pct + 1 });
    }
    segments[segments.length - 1].fin = 100;
    const STYLE = {
      toutes: { coul: c.ok, texte: "✓ toutes les années" },
      certaines: { coul: c.nuance, texte: "≈ certaines années" },
      aucune: { coul: c.non, texte: "✕ aucune année" },
    };

    zoneVerdict.innerHTML = "";
    const compteur = document.createElement("p");
    compteur.className = "compteur";
    compteur.innerHTML = `<span class="compteur-chiffre">${nb}<span class="compteur-total">/${total}</span></span>` +
      `<span class="compteur-texte">années où l'hiver dépasse l'été d'au moins +${s} %</span>`;
    zoneVerdict.appendChild(compteur);

    const titre = document.createElement("p");
    titre.className = "bande-titre";
    titre.textContent = "Selon le seuil choisi, la thèse tient…";
    zoneVerdict.appendChild(titre);

    const Wb = largeur(zoneVerdict, 380);
    const Hb = 120;
    const m = { g: 10, d: 10 };
    const xb = d3.scaleLinear().domain([0, 100]).range([m.g, Wb - m.d]);
    const sv = d3.select(zoneVerdict).append("svg")
      .attr("viewBox", `0 0 ${Wb} ${Hb}`).attr("width", Wb)
      .attr("role", "img")
      .attr("aria-label", "Bande des seuils de 0 à +100 % : " + segments.map((g) =>
        `de +${g.debut} à +${Math.min(100, g.fin)} %, la thèse ${g.cat === "toutes" ? "tient toutes les années" : g.cat === "aucune" ? "ne tient aucune année" : "tient certaines années"}`).join(" ; ") + ".");

    const yb = 34, hb = 26;
    sv.append("g").selectAll("rect").data(segments).join("rect")
      .attr("x", (g) => xb(g.debut)).attr("width", (g) => Math.max(0, xb(g.fin) - xb(g.debut) - 2))
      .attr("y", yb).attr("height", hb).attr("rx", 3)
      .attr("fill", (g) => STYLE[g.cat].coul).attr("opacity", 0.25)
      .attr("stroke", (g) => STYLE[g.cat].coul).attr("stroke-width", 1.5);
    // Libellés des zones assez larges
    sv.append("g").selectAll("text").data(segments.filter((g) => xb(g.fin) - xb(g.debut) > 70)).join("text")
      .attr("x", (g) => (xb(g.debut) + xb(g.fin)) / 2).attr("y", yb + hb / 2)
      .attr("text-anchor", "middle").attr("dominant-baseline", "middle")
      .attr("font-size", 11).attr("font-weight", 600).attr("fill", c.texte)
      .text((g) => STYLE[g.cat].texte.replace(" les années", "").replace(" années", "").replace(" année", ""));
    // Axe
    sv.append("g").attr("transform", `translate(0,${yb + hb + 4})`)
      .call(d3.axisBottom(xb).tickValues([0, 25, 50, 75, 100]).tickFormat((v) => `+${v} %`).tickSize(4))
      .call((g) => g.select(".domain").remove())
      .call((g) => g.selectAll("line").attr("stroke", c.axe))
      .call((g) => g.selectAll("text").attr("fill", c.texte2));
    // Repère : seuil choisi
    sv.append("path").attr("d", d3.symbol(d3.symbolTriangle, 70)())
      .attr("transform", `translate(${xb(s)},${yb - 9}) rotate(180)`).attr("fill", c.texte);
    sv.append("line").attr("x1", xb(s)).attr("x2", xb(s)).attr("y1", yb - 4).attr("y2", yb + hb + 2)
      .attr("stroke", c.texte).attr("stroke-width", 2);
    sv.append("text").attr("x", xb(s)).attr("y", yb - 18)
      .attr("text-anchor", s < 15 ? "start" : s > 85 ? "end" : "middle")
      .attr("font-size", 12).attr("font-weight", 600).attr("fill", c.texte).text(`votre seuil : +${s} %`);
    // Légende des zones (texte, pas seulement la couleur)
    const leg = document.createElement("ul");
    leg.className = "legende";
    for (const k of ["toutes", "certaines", "aucune"]) {
      const li = document.createElement("li");
      li.innerHTML = `<span class="pastille" aria-hidden="true" style="background:${STYLE[k].coul};opacity:.6"></span>${STYLE[k].texte}`;
      leg.appendChild(li);
    }
    zoneVerdict.appendChild(leg);
  }

  function changerSeuil(v) {
    etat.seuil = Math.round(v);
    mettreAJour();
  }

  curseur.addEventListener("input", () => changerSeuil(+curseur.value));
  choixIndic.addEventListener("change", () => { etat.indic = choixIndic.value; mettreAJour(); });
  figure.querySelector('[data-role="reinitialiser"]').addEventListener("click", () => changerSeuil(SEUIL_PCT));

  remplirTableau(
    figure.querySelector('[data-role="tableau"]'),
    saisons,
    [
      { titre: "Année", valeur: (d) => d.couple },
      { titre: "Hiver (GWh/jour)", valeur: (d) => fmt.dec1(d.conso_jour_hiver_gwh) },
      { titre: "Été (GWh/jour)", valeur: (d) => fmt.dec1(d.conso_jour_ete_gwh) },
      ...Object.values(INDICATEURS).map((i) => ({ titre: i.court, valeur: (d) => `+${fmt.entier(pctDePlus(d[i.colonne]))} %` })),
    ],
    "Consommation moyenne par jour (GWh) et écart hiver / été (% de plus en hiver), par année"
  );

  construire();
  mettreAJour();
  surRedimensionnement(zone, () => { construire(); mettreAJour(); });
}

function texteAnnee(d, ind, s) {
  const p = pctDePlus(d[ind.colonne]);
  return `Été ${d.couple} et hiver ${d.couple}-${d.couple + 1} : ${ind.nom}, +${fmt.entier(p)} % en hiver, ` +
    (p >= s ? "au-dessus" : "en dessous") + ` du seuil de +${s} %.`;
}

function htmlAnnee(d, ind, s) {
  const p = pctDePlus(d[ind.colonne]);
  const detail = ind === INDICATEURS.I1
    ? `<tr><td>Hiver ${d.couple}-${String(d.couple + 1).slice(2)}</td><td>${fmt.dec1(d.conso_jour_hiver_gwh)} GWh/jour</td></tr>
       <tr><td>Été ${d.couple}</td><td>${fmt.dec1(d.conso_jour_ete_gwh)} GWh/jour</td></tr>`
    : "";
  return `<strong>${ind.court}, ${d.couple}</strong>
    <table>${detail}<tr><td>Écart</td><td><b>+${fmt.entier(p)} % en hiver</b></td></tr></table>
    ${p >= s ? "■ au-dessus" : "□ en dessous"} du seuil de +${s} %`;
}

/* =========================================================================
   Figure 2.3 — distribution des jours
   ========================================================================= */

function figureJours(figure, jours) {
  const zone = figure.querySelector('[data-role="graphique"]');
  const lecture = figure.querySelector('[data-role="lecture"]');
  const SAISONS = { hiver: "Hiver (déc.-fév.)", ete: "Été (juin-août)" };
  const donnees = jours.map((d) => ({ ...d, nomSaison: SAISONS[d.saison] }));
  const coul = { "Hiver (déc.-fév.)": couleur("--serie-1"), "Été (juin-août)": couleur("--serie-2") };

  const maxEte = d3.max(donnees.filter((d) => d.saison === "ete"), (d) => d.consommation_gwh);
  const hiver = donnees.filter((d) => d.saison === "hiver");
  const sousMaxEte = hiver.filter((d) => d.consommation_gwh < maxEte).length;
  const pctSous = (100 * sousMaxEte) / hiver.length;
  lecture.textContent = `Lecture : les jours d'hiver sont presque tous plus à droite que les jours d'été. ` +
    `Le jour d'été qui a le plus consommé (${fmt.dec1(maxEte)} GWh, ligne pointillée) consomme moins que ` +
    `${fmt.pct0(100 - pctSous)} des jours d'hiver : seuls ${sousMaxEte} jours d'hiver sur ${fmt.entier(hiver.length)} ` +
    `consomment moins que lui.`;

  function dessiner() {
    const W = largeur(zone);
    zone.innerHTML = "";
    zone.appendChild(legende(Object.entries(coul).map(([nom, c]) => ({ nom, couleur: c }))));
    zone.appendChild(Plot.plot(optionsPlot({
      width: W, height: 380, marginLeft: 48, marginRight: 110,
      ariaLabel: "Nombre de jours par tranche de consommation, jours d'hiver et jours d'été, 2013-2025",
      ariaDescription: lecture.textContent,
      x: { label: "Consommation du jour (GWh) →", domain: [0, 200], grid: false, labelAnchor: "right" },
      y: { label: "↑ Nombre de jours", grid: true },
      fy: { label: null, domain: Object.values(SAISONS) },
      color: { domain: Object.keys(coul), range: Object.values(coul) },
      marks: [
        Plot.rectY(donnees, Plot.binX({ y: "count" }, {
          x: "consommation_gwh", fy: "nomSaison", fill: "nomSaison", thresholds: d3.range(0, 205, 5), insetLeft: 1, insetRight: 1,
          tip: true,
        })),
        Plot.ruleY([0], { stroke: couleur("--axe") }),
        Plot.ruleX([maxEte], { stroke: couleur("--texte"), strokeDasharray: "4 3" }),
        Plot.text([maxEte], {
          x: (d) => d, frameAnchor: "top", fy: [SAISONS.ete], text: () => `record de l'été : ${fmt.dec1(maxEte)} GWh`,
          dx: 6, dy: 4, textAnchor: "start", fill: couleur("--texte"), fontSize: 11,
        }),
      ],
    })));
  }
  dessiner();
  surRedimensionnement(zone, dessiner);

  // Tableau : nombre de jours par tranche de 10 GWh
  const tranches = d3.range(60, 200, 10);
  remplirTableau(
    figure.querySelector('[data-role="tableau"]'),
    tranches.map((t) => ({
      t,
      hiver: hiver.filter((d) => d.consommation_gwh >= t && d.consommation_gwh < t + 10).length,
      ete: donnees.filter((d) => d.saison === "ete" && d.consommation_gwh >= t && d.consommation_gwh < t + 10).length,
    })).filter((d) => d.hiver + d.ete > 0),
    [
      { titre: "Consommation du jour", valeur: (d) => `${d.t} à ${d.t + 10} GWh` },
      { titre: "Jours d'hiver", valeur: (d) => d.hiver },
      { titre: "Jours d'été", valeur: (d) => d.ete },
    ],
    "Nombre de jours par tranche de consommation, étés et hivers 2013-2025"
  );
}

/* =========================================================================
   Figure 2.4 — distribution des jours, axes inversés
   (consommation du jour en vertical, nombre de jours en horizontal)
   ========================================================================= */

function figureJoursInverse(figure, jours) {
  const zone = figure.querySelector('[data-role="graphique"]');
  const lecture = figure.querySelector('[data-role="lecture"]');
  const SAISONS = { hiver: "Hiver (déc.-fév.)", ete: "Été (juin-août)" };
  const donnees = jours.map((d) => ({ ...d, nomSaison: SAISONS[d.saison] }));
  const coul = { "Hiver (déc.-fév.)": couleur("--serie-1"), "Été (juin-août)": couleur("--serie-2") };

  const maxEte = d3.max(donnees.filter((d) => d.saison === "ete"), (d) => d.consommation_gwh);
  const hiver = donnees.filter((d) => d.saison === "hiver");
  const sousMaxEte = hiver.filter((d) => d.consommation_gwh < maxEte).length;
  const pctSous = (100 * sousMaxEte) / hiver.length;
  lecture.textContent = `Lecture : les jours d'hiver sont presque tous plus haut que les jours d'été. ` +
    `Le jour d'été qui a le plus consommé (${fmt.dec1(maxEte)} GWh, ligne pointillée) consomme moins que ` +
    `${fmt.pct0(100 - pctSous)} des jours d'hiver : seuls ${sousMaxEte} jours d'hiver sur ${fmt.entier(hiver.length)} ` +
    `consomment moins que lui.`;

  function dessiner() {
    const W = largeur(zone);
    zone.innerHTML = "";
    zone.appendChild(legende(Object.entries(coul).map(([nom, c]) => ({ nom, couleur: c }))));
    zone.appendChild(Plot.plot(optionsPlot({
      width: W, height: 520, marginLeft: 56, marginTop: 30, marginBottom: 40,
      ariaLabel: "Nombre de jours par tranche de consommation, jours d'hiver et jours d'été, 2013-2025 (axes inversés)",
      ariaDescription: lecture.textContent,
      y: { label: "↑ Consommation du jour (GWh)", domain: [0, 200], grid: false },
      x: { label: "Nombre de jours →", grid: true, labelAnchor: "right" },
      fx: { label: null, domain: Object.values(SAISONS) },
      color: { domain: Object.keys(coul), range: Object.values(coul) },
      marks: [
        Plot.rectX(donnees, Plot.binY({ x: "count" }, {
          y: "consommation_gwh", fx: "nomSaison", fill: "nomSaison", thresholds: d3.range(0, 205, 5), insetTop: 1, insetBottom: 1,
          tip: true,
        })),
        Plot.ruleX([0], { stroke: couleur("--axe") }),
        Plot.ruleY([maxEte], { stroke: couleur("--texte"), strokeDasharray: "4 3" }),
        Plot.text([maxEte], {
          y: (d) => d, frameAnchor: "right", fx: [SAISONS.ete], text: () => `record de l'été : ${fmt.dec1(maxEte)} GWh`,
          dy: -8, textAnchor: "end", fill: couleur("--texte"), fontSize: 11,
        }),
      ],
    })));
  }
  dessiner();
  surRedimensionnement(zone, dessiner);

  // Tableau : nombre de jours par tranche de 10 GWh
  const tranches = d3.range(60, 200, 10);
  remplirTableau(
    figure.querySelector('[data-role="tableau"]'),
    tranches.map((t) => ({
      t,
      hiver: hiver.filter((d) => d.consommation_gwh >= t && d.consommation_gwh < t + 10).length,
      ete: donnees.filter((d) => d.saison === "ete" && d.consommation_gwh >= t && d.consommation_gwh < t + 10).length,
    })).filter((d) => d.hiver + d.ete > 0),
    [
      { titre: "Consommation du jour", valeur: (d) => `${d.t} à ${d.t + 10} GWh` },
      { titre: "Jours d'hiver", valeur: (d) => d.hiver },
      { titre: "Jours d'été", valeur: (d) => d.ete },
    ],
    "Nombre de jours par tranche de consommation, étés et hivers 2013-2025"
  );
}
