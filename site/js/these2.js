// Thèse 2 — « La Nouvelle-Aquitaine consomme nettement plus d'électricité en hiver qu'en été »
//
// Figure 2.1 (Observable Plot) : saisonnalité mois par mois.
// Figure 2.2 (D3 sur mesure) : rapport hiver / été par année, curseur de seuil,
//   choix de l'indicateur, et courbe de sensibilité liée (vues liées).
// Figure 2.3 (Observable Plot) : distribution des jours d'hiver et d'été.

import {
  chargerCSV, fmt, couleur, legende, remplirTableau, largeur, surRedimensionnement,
  afficherBulle, afficherBulleSurElement, masquerBulle, optionsPlot, MOIS_COURTS, MOIS_LONGS,
} from "./commun.js";

const d3 = window.d3;
const Plot = window.Plot;

const SEUIL_PRINCIPAL = 1.25; // fixé avant calcul (decisions/these-2.md)
const MARGE = 0.10;           // marge exigée pour « confirmée »
const DERNIER_COUPLE = 2025;  // été 2025 / hiver 2025-2026

const INDICATEURS = {
  I1: { colonne: "rapport_djf_jja", nom: "hiver / été", nbCol: "nb_annees_I1" },
  I2: { colonne: "rapport_semestres", nom: "semestre d'hiver / semestre d'été", nbCol: "nb_annees_I2" },
  I3: { colonne: "rapport_mois_max_min", nom: "mois max / mois min", nbCol: "nb_annees_I3" },
  I4: { colonne: "rapport_pointes", nom: "pointe d'hiver / pointe d'été", nbCol: "nb_annees_I4" },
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
   Figure 2.2 — D3 sur mesure : seuil et vues liées
   ========================================================================= */

function figureSeuil(figure, saisons, sensibilite) {
  const zone = figure.querySelector('[data-role="graphique"]');
  const zoneSens = figure.querySelector('[data-role="sensibilite"]');
  const curseur = figure.querySelector('[data-role="seuil"]');
  const sortie = figure.querySelector('[data-role="seuil-valeur"]');
  const choixIndic = figure.querySelector('[data-role="indicateur"]');
  const resume = figure.querySelector('[data-role="resume"]');

  const etat = { seuil: SEUIL_PRINCIPAL, indic: "I1" };

  // Domaine vertical commun aux quatre indicateurs (comparables entre eux)
  const maxRapport = d3.max(saisons, (d) => d3.max(Object.values(INDICATEURS), (i) => d[i.colonne]));
  const yDomaine = [1, Math.max(2, Math.ceil(maxRapport * 10) / 10)];

  const C = () => ({
    ok: couleur("--serie-1"),
    texte: couleur("--texte"),
    texte2: couleur("--texte-2"),
    grille: couleur("--grille"),
    axe: couleur("--axe"),
    fond: couleur("--fond-graphique"),
    zoneSous: couleur("--grille"),
  });

  let svg, x, y, H, marge, W;

  function construire() {
    const c = C();
    W = largeur(zone, 560);
    H = 360;
    marge = { haut: 16, droite: 76, bas: 34, gauche: 44 };
    zone.innerHTML = "";
    zone.appendChild(legende([
      { nom: "Au-dessus du seuil : thèse tenue", couleur: c.ok },
      { nom: "Sous le seuil", couleur: "transparent", contour: c.ok },
    ]));
    x = d3.scalePoint().domain(saisons.map((d) => d.couple)).range([marge.gauche + 10, W - marge.droite - 10]);
    y = d3.scaleLinear().domain(yDomaine).range([H - marge.bas, marge.haut]);

    svg = d3.select(zone).append("svg")
      .attr("viewBox", `0 0 ${W} ${H}`).attr("width", W)
      .attr("role", "group").attr("aria-labelledby", "fig-t2-seuil-titre");
    svg.append("desc").text("Rapport hiver sur été pour chaque année de 2013 à 2025, avec une ligne horizontale au seuil choisi. Chaque point est atteignable avec la touche Tab.");

    // Zone « sous le seuil »
    svg.append("rect").attr("class", "zone-sous")
      .attr("x", marge.gauche).attr("width", W - marge.gauche - marge.droite)
      .attr("fill", c.zoneSous).attr("opacity", 0.6);

    // Axe Y (commence à 1 : voir la légende de la figure)
    svg.append("g").attr("transform", `translate(${marge.gauche},0)`)
      .call(d3.axisLeft(y).ticks(5).tickSize(-(W - marge.gauche - marge.droite)).tickFormat(fmt.dec1))
      .call((g) => g.select(".domain").remove())
      .call((g) => g.selectAll(".tick line").attr("stroke", c.grille))
      .call((g) => g.selectAll("text").attr("fill", c.texte2))
      .call((g) => g.append("text").attr("x", -marge.gauche).attr("y", marge.haut - 4)
        .attr("fill", c.texte2).attr("text-anchor", "start").text("rapport"));
    svg.append("text").attr("x", marge.gauche + 4).attr("y", y(1) - 6)
      .attr("fill", c.texte2).attr("font-size", 11).text("1 = autant en hiver qu'en été");

    // Axe X
    svg.append("g").attr("transform", `translate(0,${H - marge.bas})`)
      .call(d3.axisBottom(x).tickFormat((d) => (W < 480 ? `’${String(d).slice(2)}` : d)).tickSizeOuter(0))
      .call((g) => g.select(".domain").attr("stroke", c.axe))
      .call((g) => g.selectAll("line").attr("stroke", c.axe))
      .call((g) => g.selectAll("text").attr("fill", c.texte2));

    svg.append("path").attr("class", "trace").attr("fill", "none").attr("stroke", c.ok).attr("stroke-width", 2);

    // Ligne de seuil, déplaçable à la souris (le curseur reste la commande clavier)
    const gSeuil = svg.append("g").attr("class", "seuil").style("cursor", "ns-resize");
    gSeuil.append("line").attr("class", "seuil-zone-saisie")
      .attr("x1", marge.gauche).attr("x2", W - marge.droite)
      .attr("stroke", "transparent").attr("stroke-width", 16);
    gSeuil.append("line").attr("class", "seuil-ligne")
      .attr("x1", marge.gauche).attr("x2", W - marge.droite)
      .attr("stroke", c.texte).attr("stroke-width", 2).attr("stroke-dasharray", "6 4");
    gSeuil.append("text").attr("class", "seuil-texte")
      .attr("x", W - marge.droite + 6).attr("fill", c.texte).attr("font-size", 12).attr("font-weight", 600)
      .attr("dominant-baseline", "middle");
    gSeuil.call(d3.drag().on("drag", (ev) => {
      const v = Math.round(Math.min(2, Math.max(1, y.invert(ev.y))) * 100) / 100;
      changerSeuil(v);
    }));

    svg.append("g").attr("class", "points");
  }

  function mettreAJour() {
    const c = C();
    const ind = INDICATEURS[etat.indic];
    const s = etat.seuil;
    const valeur = (d) => d[ind.colonne];

    sortie.textContent = fmt.dec2(s);
    curseur.value = s;
    curseur.setAttribute("aria-valuetext", `${fmt.dec2(s)}, soit ${Math.round((s - 1) * 100)} % de plus en hiver`);

    svg.select(".zone-sous").attr("y", y(s)).attr("height", Math.max(0, y(1) - y(s)));
    svg.selectAll(".seuil-ligne, .seuil-zone-saisie").attr("y1", y(s)).attr("y2", y(s));
    svg.select(".seuil-texte").attr("y", y(s)).text(`seuil ${fmt.dec2(s)}`);

    svg.select(".trace").attr("d", d3.line().x((d) => x(d.couple)).y((d) => y(valeur(d)))(saisons));

    const pts = svg.select(".points").selectAll("g").data(saisons, (d) => d.couple).join((entree) => {
      const g = entree.append("g").attr("tabindex", 0).attr("role", "img");
      g.append("circle").attr("class", "cible").attr("r", 14).attr("fill", "transparent");
      g.append("circle").attr("class", "marque-cadre").attr("r", 9).attr("fill", "none").attr("stroke", "none");
      g.append("circle").attr("class", "point").attr("r", 5.5).attr("stroke-width", 2);
      return g;
    });
    pts.attr("transform", (d) => `translate(${x(d.couple)},${y(valeur(d))})`)
      .attr("aria-label", (d) => texteAnnee(d, ind, s));
    pts.select(".point")
      .attr("stroke", c.ok)
      .attr("fill", (d) => (valeur(d) >= s ? c.ok : c.fond));
    pts
      .on("pointerenter pointermove", (ev, d) => afficherBulle(htmlAnnee(d, ind, s), ev.clientX, ev.clientY))
      .on("pointerleave blur", masquerBulle)
      .on("focus", function (ev, d) { afficherBulleSurElement(htmlAnnee(d, ind, s), this); });

    // Résumé
    const nb = saisons.filter((d) => valeur(d) >= s).length;
    const ligneSens = sensibilite.find((d) => Math.abs(d.seuil - s) < 0.001);
    let verdict = "";
    if (etat.indic === "I1" && ligneSens) {
      verdict = ` Verdict selon la règle fixée avant calcul (marge de ${fmt.dec2(MARGE)} comprise) : ${ligneSens.verdict_I1}.`;
    }
    resume.textContent = `Au seuil ${fmt.dec2(s)} (« ${Math.round((s - 1) * 100)} % de plus en hiver »), rapport ${ind.nom} : ` +
      `${nb} année${nb > 1 ? "s" : ""} sur ${saisons.length} au-dessus.${verdict}`;

    dessinerSensibilite();
  }

  function dessinerSensibilite() {
    const c = C();
    const Wd = largeur(zoneSens, 380);
    const s = etat.seuil;
    const ind = INDICATEURS[etat.indic];
    const lignes = sensibilite.map((d) => ({ seuil: d.seuil, nb: d[ind.nbCol] }));
    const courant = lignes.find((d) => Math.abs(d.seuil - s) < 0.001);
    zoneSens.innerHTML = "";
    zoneSens.appendChild(Plot.plot(optionsPlot({
      width: Wd, height: 360 + 26, marginLeft: 40, marginTop: 40, marginRight: 16,
      ariaLabel: `Nombre d'années où le rapport ${ind.nom} atteint le seuil, pour des seuils de 1 à 2`,
      ariaDescription: `Au seuil ${fmt.dec2(s)} : ${courant?.nb ?? "?"} années sur 13.`,
      x: { label: "Seuil →", domain: [1, 2], tickFormat: fmt.dec1, ticks: 5, labelAnchor: "right" },
      y: { label: "↑ Années (sur 13)", domain: [0, 13], grid: true, ticks: [0, 3, 6, 9, 13] },
      marks: [
        Plot.ruleY([0], { stroke: c.axe }),
        Plot.line(lignes, { x: "seuil", y: "nb", stroke: c.ok, strokeWidth: 2, curve: "step-after" }),
        Plot.ruleX([s], { stroke: c.texte, strokeDasharray: "6 4", strokeWidth: 2 }),
        Plot.dot(courant ? [courant] : [], { x: "seuil", y: "nb", r: 6, fill: c.ok, stroke: c.fond, strokeWidth: 2 }),
        Plot.text(courant ? [courant] : [], {
          x: "seuil", y: "nb", text: (d) => `${d.nb}/13`, dx: s > 1.8 ? -10 : 10, dy: -10, fill: c.texte, fontWeight: 600, fontSize: 12,
          textAnchor: s > 1.8 ? "end" : "start", stroke: c.fond, strokeWidth: 4, paintOrder: "stroke",
        }),
        Plot.tip(lignes, Plot.pointerX({
          x: "seuil", y: "nb",
          title: (d) => `Seuil ${fmt.dec2(d.seuil)}\n${d.nb} année${d.nb > 1 ? "s" : ""} sur 13 au-dessus`,
        })),
      ],
    })));
  }

  function changerSeuil(v) {
    etat.seuil = Math.round(v * 100) / 100;
    mettreAJour();
  }

  curseur.addEventListener("input", () => changerSeuil(+curseur.value));
  choixIndic.addEventListener("change", () => { etat.indic = choixIndic.value; mettreAJour(); remplir(); });
  figure.querySelector('[data-role="reinitialiser"]').addEventListener("click", () => changerSeuil(SEUIL_PRINCIPAL));

  function remplir() {
    remplirTableau(
      figure.querySelector('[data-role="tableau"]'),
      saisons,
      [
        { titre: "Année", valeur: (d) => d.couple },
        { titre: "Hiver (GWh/j)", valeur: (d) => fmt.dec1(d.conso_jour_hiver_gwh) },
        { titre: "Été (GWh/j)", valeur: (d) => fmt.dec1(d.conso_jour_ete_gwh) },
        { titre: "Hiver / été", valeur: (d) => fmt.dec2(d.rapport_djf_jja) },
        { titre: "Semestres", valeur: (d) => fmt.dec2(d.rapport_semestres) },
        { titre: "Mois max / min", valeur: (d) => fmt.dec2(d.rapport_mois_max_min) },
        { titre: "Pointes", valeur: (d) => fmt.dec2(d.rapport_pointes) },
      ],
      "Consommation moyenne par jour (GWh) et rapports hiver / été (sans unité), par année"
    );
  }

  construire();
  mettreAJour();
  remplir();
  surRedimensionnement(zone, () => { construire(); mettreAJour(); });
}

function texteAnnee(d, ind, s) {
  const v = d[ind.colonne];
  return `Été ${d.couple} et hiver ${d.couple}-${d.couple + 1} : rapport ${ind.nom} ${fmt.dec2(v)}, ` +
    (v >= s ? "au-dessus" : "en dessous") + ` du seuil ${fmt.dec2(s)}.`;
}

function htmlAnnee(d, ind, s) {
  const v = d[ind.colonne];
  return `<strong>Été ${d.couple} / hiver ${d.couple}-${String(d.couple + 1).slice(2)}</strong>
    <table>
      <tr><td>Hiver</td><td>${fmt.dec1(d.conso_jour_hiver_gwh)} GWh/j</td></tr>
      <tr><td>Été</td><td>${fmt.dec1(d.conso_jour_ete_gwh)} GWh/j</td></tr>
      <tr><td>Rapport ${ind.nom}</td><td><b>${fmt.dec2(v)}</b></td></tr>
    </table>${v >= s ? "● au-dessus" : "○ en dessous"} du seuil ${fmt.dec2(s)}`;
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
  lecture.textContent = `Lecture : les deux distributions se chevauchent peu. Le jour d'été le plus chargé consomme ` +
    `${fmt.dec1(maxEte)} GWh ; seuls ${fmt.pct0((100 * sousMaxEte) / hiver.length)} des jours d'hiver ` +
    `(${sousMaxEte} sur ${hiver.length}) consomment moins que lui.`;

  function dessiner() {
    const W = largeur(zone);
    zone.innerHTML = "";
    zone.appendChild(legende(Object.entries(coul).map(([nom, c]) => ({ nom, couleur: c }))));
    zone.appendChild(Plot.plot(optionsPlot({
      width: W, height: 380, marginLeft: 48, marginRight: 110,
      ariaLabel: "Histogrammes de la consommation journalière, jours d'hiver et jours d'été, 2013-2025",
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
          x: (d) => d, frameAnchor: "top", fy: [SAISONS.ete], text: () => "jour d'été le plus chargé",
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
