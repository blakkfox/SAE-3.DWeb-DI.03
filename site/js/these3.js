// Thèse 3 — « Plus il fait froid, plus la Nouvelle-Aquitaine consomme d'électricité »
//
// Figure 3.1 (D3 sur mesure) : nuage température × consommation (un point par
//   jour), modèle en coude, curseur (et ligne déplaçable) de la température de
//   bascule, choix d'une année à mettre en avant, et vue liée : part des jours
//   concernés, pente, qualité de l'ajustement et verdict selon la bascule.
// Figure 3.2 (Observable Plot) : pente à l'intérieur de chaque mois.
// Figure 3.3 (Observable Plot) : effet du froid et de la chaleur, année par année.

import {
  chargerCSV, fmt, couleur, legende, remplirTableau, largeur, surRedimensionnement,
  afficherBulle, afficherBulleSurElement, masquerBulle, optionsPlot, MOIS_LONGS,
} from "./commun.js";

const d3 = window.d3;
const Plot = window.Plot;

const BASCULE_PRINCIPALE = 15.5; // estimée par scripts/analyser_these3.py (decisions/these-3.md)
const SEUIL_ETENDUE = 50;        // % des jours sous la bascule exigé par la règle (T3-01)
const degres = (v) => `${fmt.dec1(v).replace(",0", "")} °C`;

export async function initThese3() {
  const [jours, bascules, annees, mois] = await Promise.all([
    chargerCSV("these3_jours.csv"),
    chargerCSV("these3_bascules.csv"),
    chargerCSV("these3_annees.csv"),
    chargerCSV("these3_mois.csv"),
  ]);
  figureNuage(document.getElementById("fig-t3-nuage"), jours, bascules);
  figureMois(document.getElementById("fig-t3-mois"), mois);
  figureAnnees(document.getElementById("fig-t3-annees"), annees);
}

/* =========================================================================
   Figure 3.1 — D3 sur mesure : nuage de points et température de bascule
   ========================================================================= */

function figureNuage(figure, jours, bascules) {
  const zone = figure.querySelector('[data-role="graphique"]');
  const panneau = figure.querySelector('[data-role="panneau"]');
  const curseur = figure.querySelector('[data-role="bascule"]');
  const sortie = figure.querySelector('[data-role="bascule-valeur"]');
  const choixAnnee = figure.querySelector('[data-role="annee"]');
  const resume = figure.querySelector('[data-role="resume"]');

  const etat = { bascule: BASCULE_PRINCIPALE, annee: "toutes" };
  const ajust = jours.filter((d) => d.echantillon === "2018-2025");
  const controle = jours.filter((d) => d.echantillon !== "2018-2025");
  const ligneDe = (t) => bascules.find((b) => Math.abs(b.tstar - t) < 0.01);

  // Menu des années
  const options = [["toutes", "toutes les années (2018-2025)"]]
    .concat(d3.range(2018, 2026).map((a) => [String(a), `l'année ${a}`]))
    .concat([["2026", "2026, jours de contrôle (janv.-août)"]]);
  for (const [v, t] of options) choixAnnee.add(new Option(t, v));

  const T_MIN = -4, T_MAX = 32, C_MAX = 230;
  const C = () => ({
    froid: couleur("--serie-1"), chaud: couleur("--serie-2"), neutre: couleur("--gris-neutre"),
    texte: couleur("--texte"), texte2: couleur("--texte-2"), grille: couleur("--grille"), axe: couleur("--axe"),
    fond: couleur("--fond-graphique"), ok: couleur("--statut-ok"), nuance: couleur("--statut-nuance"),
    non: couleur("--statut-non"),
  });

  let svg, x, y, W, H, marge, delaunay, visibles;

  function construire() {
    const c = C();
    W = largeur(zone, 600);
    H = 400;
    marge = { haut: 22, droite: 16, bas: 42, gauche: 50 };
    zone.innerHTML = "";
    zone.appendChild(legende([
      { nom: "Jour sous la bascule (le froid compte)", couleur: c.froid },
      { nom: "Jour au-dessus du seuil de climatisation", couleur: c.chaud },
      { nom: "Entre les deux", couleur: c.neutre },
    ]));
    x = d3.scaleLinear().domain([T_MIN, T_MAX]).range([marge.gauche, W - marge.droite]);
    y = d3.scaleLinear().domain([0, C_MAX]).range([H - marge.bas, marge.haut]);

    svg = d3.select(zone).append("svg")
      .attr("viewBox", `0 0 ${W} ${H}`).attr("width", W)
      .attr("role", "group").attr("aria-labelledby", "fig-t3-nuage-titre");
    svg.append("desc").text("Nuage de 2 922 points, un par jour de 2018 à 2025 : température moyenne en abscisse, " +
      "consommation en ordonnée. Sous la température de bascule, la consommation monte quand la température baisse ; " +
      "au-dessus, elle est presque plate, puis remonte légèrement par forte chaleur. Les bandes de 2 °C sont " +
      "atteignables avec la touche Tab et résument les jours de chaque tranche de température.");

    svg.append("g").attr("transform", `translate(${marge.gauche},0)`)
      .call(d3.axisLeft(y).ticks(6).tickSize(-(W - marge.gauche - marge.droite)).tickFormat(fmt.entier))
      .call((g) => g.select(".domain").remove())
      .call((g) => g.selectAll(".tick line").attr("stroke", c.grille))
      .call((g) => g.selectAll("text").attr("fill", c.texte2));
    svg.append("text").attr("x", 0).attr("y", marge.haut - 10)
      .attr("fill", c.texte2).attr("font-size", 11).text("↑ GWh consommés dans la journée");
    svg.append("g").attr("transform", `translate(0,${H - marge.bas})`)
      .call(d3.axisBottom(x).ticks(W < 480 ? 6 : 10).tickFormat((v) => `${v} °C`).tickSizeOuter(0))
      .call((g) => g.select(".domain").attr("stroke", c.axe))
      .call((g) => g.selectAll("text").attr("fill", c.texte2));
    svg.append("text").attr("x", W - marge.droite).attr("y", H - 6).attr("text-anchor", "end")
      .attr("fill", c.texte2).attr("font-size", 11).text("Température moyenne du jour →");
    svg.append("text").attr("x", marge.gauche + 4).attr("y", H - marge.bas - 8)
      .attr("fill", c.texte2).attr("font-size", 11).text("← plus froid");

    svg.append("g").attr("class", "points");
    svg.append("path").attr("class", "modele").attr("fill", "none").attr("stroke", c.texte).attr("stroke-width", 2.5);
    svg.append("g").attr("class", "clim");
    svg.append("g").attr("class", "bandes");

    // Ligne de bascule, déplaçable à la souris (le curseur reste la commande clavier)
    const gB = svg.append("g").attr("class", "bascule").style("cursor", "ew-resize");
    gB.append("line").attr("class", "bascule-saisie").attr("stroke", "transparent").attr("stroke-width", 16)
      .attr("y1", marge.haut).attr("y2", H - marge.bas);
    gB.append("line").attr("class", "bascule-ligne").attr("stroke", c.texte).attr("stroke-width", 2)
      .attr("stroke-dasharray", "6 4").attr("y1", marge.haut).attr("y2", H - marge.bas);
    gB.append("text").attr("class", "bascule-texte").attr("y", marge.haut + 4).attr("fill", c.texte)
      .attr("font-size", 12).attr("font-weight", 600);
    gB.call(d3.drag().on("drag", (ev) => changerBascule(x.invert(ev.x))));

    // Survol : point le plus proche (Delaunay) sur une surface transparente
    svg.insert("rect", ".bandes").attr("class", "survol").attr("fill", "transparent")
      .attr("x", marge.gauche).attr("y", marge.haut)
      .attr("width", W - marge.gauche - marge.droite).attr("height", H - marge.haut - marge.bas)
      .on("pointermove", (ev) => {
        if (!delaunay) return;
        const [px, py] = d3.pointer(ev);
        const i = delaunay.find(px, py);
        const d = visibles[i];
        if (!d || Math.hypot(x(d.tmoy) - px, y(d.conso_corrigee) - py) > 20) return masquerBulle();
        afficherBulle(htmlJour(d), ev.clientX, ev.clientY);
      })
      .on("pointerleave", masquerBulle);
  }

  function mettreAJour() {
    const c = C();
    const b = ligneDe(etat.bascule);
    const tc = b.tclim;
    sortie.textContent = degres(b.tstar);
    curseur.value = b.tstar;
    curseur.setAttribute("aria-valuetext", `bascule à ${degres(b.tstar)}`);

    // Points : l'échantillon d'ajustement, ou 2026 en contrôle
    const base = etat.annee === "2026" ? controle : ajust;
    const enAvant = (d) => etat.annee === "toutes" || etat.annee === "2026" || String(d.annee) === etat.annee;
    const ordonnes = [...base].sort((p, q) => enAvant(p) - enAvant(q)); // années en avant dessinées au-dessus
    visibles = ordonnes.filter(enAvant);
    delaunay = d3.Delaunay.from(visibles, (d) => x(d.tmoy), (d) => y(d.conso_corrigee));
    const coul = (d) => (d.tmoy < b.tstar ? c.froid : d.tmoy > tc ? c.chaud : c.neutre);
    svg.select(".points").selectAll("circle").data(ordonnes, (d) => d.date).join("circle")
      .attr("cx", (d) => x(d.tmoy)).attr("cy", (d) => y(d.conso_corrigee))
      .attr("r", (d) => (enAvant(d) && etat.annee !== "toutes" ? 3 : 2.2))
      .attr("fill", (d) => (enAvant(d) ? coul(d) : c.neutre))
      .attr("fill-opacity", (d) => (enAvant(d) ? (etat.annee === "toutes" ? 0.45 : 0.85) : 0.15));

    // Modèle en coude pour cette bascule
    const f = (t) => b.a_gwh + b.g_gwh_par_degre * Math.max(b.tstar - t, 0) + b.c_gwh_par_degre * Math.max(t - tc, 0);
    const ts = d3.range(T_MIN, T_MAX + 0.01, 0.25);
    svg.select(".modele").attr("d", d3.line().x(x).y((t) => y(f(t)))(ts)).raise();

    // Seuil de climatisation (repère discret)
    svg.select(".clim").selectAll("*").remove();
    svg.select(".clim").append("line").attr("x1", x(tc)).attr("x2", x(tc))
      .attr("y1", marge.haut + 18).attr("y2", H - marge.bas)
      .attr("stroke", c.chaud).attr("stroke-width", 1.5).attr("stroke-dasharray", "2 3");
    svg.select(".clim").append("text").attr("x", x(tc) + 4).attr("y", marge.haut + 28)
      .attr("fill", c.texte2).attr("font-size", 11).text(`clim. ${degres(tc)}`);

    // Ligne de bascule
    svg.selectAll(".bascule-ligne, .bascule-saisie").attr("x1", x(b.tstar)).attr("x2", x(b.tstar));
    svg.select(".bascule-texte").attr("x", x(b.tstar) - 6).attr("text-anchor", "end")
      .text(`bascule ${degres(b.tstar)}`);

    // Bandes de 2 °C focalisables (navigation au clavier)
    const bandes = d3.range(-2, 30, 2).map((t0) => {
      const dj = visibles.filter((d) => d.tmoy >= t0 && d.tmoy < t0 + 2);
      return { t0, n: dj.length, moy: d3.mean(dj, (d) => d.conso_corrigee), modele: f(t0 + 1) };
    }).filter((g) => g.n > 0);
    const gb = svg.select(".bandes").selectAll("g").data(bandes, (g) => g.t0).join((entree) => {
      const g = entree.append("g").attr("tabindex", 0).attr("role", "img");
      g.append("rect").attr("class", "marque-cadre").attr("fill", "none").attr("stroke", "none").attr("rx", 3);
      return g;
    });
    gb.attr("aria-label", (g) => texteBande(g, b))
      .on("focus", function (ev, g) { afficherBulleSurElement(htmlBande(g, b), this); })
      .on("blur", masquerBulle);
    gb.select(".marque-cadre")
      .attr("x", (g) => x(g.t0)).attr("width", (g) => x(g.t0 + 2) - x(g.t0))
      .attr("y", marge.haut).attr("height", H - marge.haut - marge.bas);
    svg.select(".bascule").raise();

    // Résumé
    let texte;
    if (etat.annee === "2026") {
      const err = d3.mean(controle, (d) => Math.abs(d.consommation_gwh - d.modele));
      const moyC = d3.mean(controle, (d) => d.consommation_gwh);
      texte = `Contrôle : sur les ${controle.length} jours de 2026, que le modèle n'a jamais vus, il se trompe en ` +
        `moyenne de ${fmt.dec1(err)} GWh par jour (${fmt.pct0((100 * err) / moyC)}).`;
    } else {
      texte = `Avec une bascule à ${degres(b.tstar)} : ${fmt.pct0(b.pct_jours_sous_tstar)} des jours sont concernés, ` +
        `et chaque degré en moins ajoute ${fmt.dec1(b.g_gwh_par_degre)} GWh par jour ` +
        `(${fmt.dec1(b.g_pct_par_degre)} % de la consommation moyenne). Verdict avec notre règle : ${b.verdict}.`;
    }
    resume.textContent = texte;
    dessinerPanneau(b);
  }

  /* ---- Vue liée : chiffres clés + bande des bascules ---- */
  function dessinerPanneau(b) {
    const c = C();
    panneau.innerHTML = "";
    const compteur = document.createElement("p");
    compteur.className = "compteur";
    compteur.innerHTML = `<span class="compteur-chiffre">${fmt.entier(b.pct_jours_sous_tstar)}<span class="compteur-total">&nbsp;%</span></span>` +
      `<span class="compteur-texte">des jours de l'année sont sous ${degres(b.tstar)} : là où la thèse s'applique (règle : au moins ${SEUIL_ETENDUE} %)</span>`;
    panneau.appendChild(compteur);
    const pente = document.createElement("p");
    pente.className = "compteur";
    pente.innerHTML = `<span class="compteur-chiffre">+${fmt.dec1(b.g_gwh_par_degre)}</span>` +
      `<span class="compteur-texte">GWh par jour pour chaque degré en moins sous la bascule ; ` +
      `la température explique ${fmt.pct0(100 * b.r2)} des écarts de consommation d'un jour à l'autre</span>`;
    panneau.appendChild(pente);

    const titre = document.createElement("p");
    titre.className = "bande-titre";
    titre.textContent = "Selon la température de bascule, la thèse est…";
    panneau.appendChild(titre);

    // Segments de verdict + courbe de qualité de l'ajustement (R²)
    const segments = [];
    for (const l of bascules) {
      const dernier = segments[segments.length - 1];
      if (dernier && dernier.v === l.verdict) dernier.fin = l.tstar + 0.25;
      else segments.push({ v: l.verdict, debut: l.tstar - 0.25, fin: l.tstar + 0.25 });
    }
    const STYLE = {
      "confirmée": { coul: c.ok, texte: "✓ confirmée" },
      "nuancée": { coul: c.nuance, texte: "≈ nuancée" },
      "réfutée": { coul: c.non, texte: "✕ réfutée" },
    };
    const Wb = largeur(panneau, 380), Hb = 150;
    const m = { g: 10, d: 10 };
    const xb = d3.scaleLinear().domain([9.75, 20.25]).range([m.g, Wb - m.d]);
    const yr = d3.scaleLinear().domain([0.65, 0.92]).range([104, 40]);
    const sv = d3.select(panneau).append("svg").attr("viewBox", `0 0 ${Wb} ${Hb}`).attr("width", Wb)
      .attr("role", "img")
      .attr("aria-label", "Verdict selon la température de bascule : " + segments.map((g) =>
        `de ${degres(g.debut + 0.25)} à ${degres(g.fin - 0.25)}, ${g.v}`).join(" ; ") +
        ". La courbe indique la qualité de l'ajustement, la meilleure à 15,5 °C.");
    sv.append("g").selectAll("rect").data(segments).join("rect")
      .attr("x", (g) => xb(g.debut)).attr("width", (g) => Math.max(0, xb(g.fin) - xb(g.debut) - 2))
      .attr("y", 34).attr("height", 76).attr("rx", 3)
      .attr("fill", (g) => STYLE[g.v].coul).attr("opacity", 0.18)
      .attr("stroke", (g) => STYLE[g.v].coul).attr("stroke-width", 1.2);
    sv.append("path").attr("fill", "none").attr("stroke", c.texte2).attr("stroke-width", 1.5)
      .attr("d", d3.line().x((l) => xb(l.tstar)).y((l) => yr(l.r2))(bascules));
    sv.append("text").attr("x", xb(10) + 2).attr("y", yr(bascules[0].r2) - 6).attr("font-size", 10)
      .attr("fill", c.texte2).text("qualité de l'ajustement (haut = mieux)");
    sv.append("g").attr("transform", `translate(0,${114})`)
      .call(d3.axisBottom(xb).tickValues([10, 12, 14, 16, 18, 20]).tickFormat((v) => `${v} °C`).tickSize(4))
      .call((g) => g.select(".domain").remove())
      .call((g) => g.selectAll("line").attr("stroke", c.axe))
      .call((g) => g.selectAll("text").attr("fill", c.texte2));
    sv.append("path").attr("d", d3.symbol(d3.symbolTriangle, 70)())
      .attr("transform", `translate(${xb(b.tstar)},${25}) rotate(180)`).attr("fill", c.texte);
    sv.append("line").attr("x1", xb(b.tstar)).attr("x2", xb(b.tstar)).attr("y1", 30).attr("y2", 112)
      .attr("stroke", c.texte).attr("stroke-width", 2);
    sv.append("circle").attr("cx", xb(b.tstar)).attr("cy", yr(b.r2)).attr("r", 4).attr("fill", c.texte);
    sv.append("text").attr("x", xb(b.tstar)).attr("y", 12)
      .attr("text-anchor", b.tstar < 12 ? "start" : b.tstar > 18 ? "end" : "middle")
      .attr("font-size", 12).attr("font-weight", 600).attr("fill", c.texte).text(`votre bascule : ${degres(b.tstar)}`);

    const leg = document.createElement("ul");
    leg.className = "legende";
    for (const k of ["confirmée", "nuancée"]) {
      const li = document.createElement("li");
      li.innerHTML = `<span class="pastille" aria-hidden="true" style="background:${STYLE[k].coul};opacity:.6"></span>${STYLE[k].texte}`;
      leg.appendChild(li);
    }
    panneau.appendChild(leg);
    const note = document.createElement("p");
    note.className = "controles-aide";
    note.textContent = b.verdict === "confirmée" ? "Tous les critères fixés avant calcul sont remplis."
      : b.pct_jours_sous_tstar < SEUIL_ETENDUE
        ? "Nuancée : la bascule est si basse que la relation concerne moins de la moitié des jours."
        : "Nuancée : la bascule est si haute que l'on range dans le « froid » des jours où la climatisation joue déjà (la pente de chaleur dépasse le tiers de celle du froid).";
    panneau.appendChild(note);
  }

  function changerBascule(v) {
    etat.bascule = Math.min(20, Math.max(10, Math.round(v * 2) / 2));
    mettreAJour();
  }

  curseur.addEventListener("input", () => changerBascule(+curseur.value));
  choixAnnee.addEventListener("change", () => { etat.annee = choixAnnee.value; mettreAJour(); });
  figure.querySelector('[data-role="reinitialiser"]').addEventListener("click", () => changerBascule(BASCULE_PRINCIPALE));

  // Tableau : jours regroupés par tranche de 2 °C (2018-2025)
  const b0 = ligneDe(BASCULE_PRINCIPALE);
  const f0 = (t) => b0.a_gwh + b0.g_gwh_par_degre * Math.max(b0.tstar - t, 0) + b0.c_gwh_par_degre * Math.max(t - b0.tclim, 0);
  remplirTableau(
    figure.querySelector('[data-role="tableau"]'),
    d3.range(-4, 32, 2).map((t0) => {
      const dj = ajust.filter((d) => d.tmoy >= t0 && d.tmoy < t0 + 2);
      return { t0, n: dj.length, moy: d3.mean(dj, (d) => d.conso_corrigee), min: d3.min(dj, (d) => d.conso_corrigee),
        max: d3.max(dj, (d) => d.conso_corrigee), modele: f0(t0 + 1) };
    }).filter((g) => g.n > 0),
    [
      { titre: "Température du jour", valeur: (g) => `${g.t0} à ${g.t0 + 2} °C` },
      { titre: "Nombre de jours", valeur: (g) => g.n },
      { titre: "Consommation moyenne (GWh)", valeur: (g) => fmt.dec1(g.moy) },
      { titre: "Minimum", valeur: (g) => fmt.dec1(g.min) },
      { titre: "Maximum", valeur: (g) => fmt.dec1(g.max) },
      { titre: "Modèle (bascule 15,5 °C)", valeur: (g) => fmt.dec1(g.modele) },
    ],
    "Jours de 2018 à 2025 regroupés par tranche de température : consommation ramenée à un jour de semaine ordinaire, en GWh par jour"
  );

  construire();
  mettreAJour();
  surRedimensionnement(zone, () => { construire(); mettreAJour(); });
}

function htmlJour(d) {
  const [a, m, j] = d.date.split("-");
  const ferie = d.ferie ? " (férié)" : "";
  return `<strong>${+j} ${MOIS_LONGS[+m - 1]} ${a}${ferie}</strong>
    <table><tr><td>Température</td><td>${fmt.dec1(d.tmoy)} °C</td></tr>
    <tr><td>Consommation</td><td>${fmt.dec1(d.consommation_gwh)} GWh</td></tr>
    <tr><td>Jour ordinaire équivalent</td><td><b>${fmt.dec1(d.conso_corrigee)} GWh</b></td></tr>
    <tr><td>Modèle</td><td>${fmt.dec1(d.modele)} GWh</td></tr></table>`;
}

function texteBande(g, b) {
  return `Jours entre ${g.t0} et ${g.t0 + 2} °C : ${g.n} jours, consommation moyenne ${fmt.dec1(g.moy)} GWh par jour ; ` +
    `modèle avec une bascule à ${degres(b.tstar)} : ${fmt.dec1(g.modele)} GWh.`;
}

function htmlBande(g, b) {
  return `<strong>Jours entre ${g.t0} et ${g.t0 + 2} °C</strong>
    <table><tr><td>Nombre de jours</td><td>${g.n}</td></tr>
    <tr><td>Consommation moyenne</td><td><b>${fmt.dec1(g.moy)} GWh</b></td></tr>
    <tr><td>Modèle (bascule ${degres(b.tstar)})</td><td>${fmt.dec1(g.modele)} GWh</td></tr></table>`;
}

/* =========================================================================
   Figure 3.2 — pente à l'intérieur de chaque mois
   ========================================================================= */

function figureMois(figure, mois) {
  const zone = figure.querySelector('[data-role="graphique"]');
  const parMois = mois.filter((d) => d.mois > 0);
  const hivers = mois.filter((d) => d.mois === 0);
  const PENTE_ANNEE = 5.72; // g du modèle principal (these3_bascules.csv, bascule 15,5 °C)
  const SENS = { froid: "Un jour plus froid consomme plus", chaud: "Un jour plus chaud consomme plus" };
  const coul = { [SENS.froid]: couleur("--serie-1"), [SENS.chaud]: couleur("--serie-2") };
  const donnees = parMois.map((d) => ({ ...d, sens: d.pente_gwh_par_degre_en_moins >= 0 ? SENS.froid : SENS.chaud }));

  function dessiner() {
    const W = largeur(zone);
    zone.innerHTML = "";
    zone.appendChild(legende(Object.entries(coul).map(([nom, c]) => ({ nom, couleur: c }))));
    zone.appendChild(Plot.plot(optionsPlot({
      width: W, height: 320, marginLeft: 52,
      ariaLabel: "Pente consommation / température à l'intérieur de chaque mois, 2018-2025",
      ariaDescription: "De novembre à mars, 4 à 5 GWh de plus par degré en moins ; avril 2,8, mai 1,2, octobre 1,8 ; " +
        "en juin, juillet et août, la pente s'inverse (−0,9 à −1,4) : un jour plus chaud consomme plus.",
      x: { label: null, domain: parMois.map((d) => d.nom), padding: 0.25 },
      y: { label: "↑ GWh de plus par degré en moins", domain: [-2, 6.5], grid: true, tickFormat: fmt.entier },
      color: { domain: Object.keys(coul), range: Object.values(coul) },
      marks: [
        Plot.barY(donnees, { x: "nom", y: "pente_gwh_par_degre_en_moins", fill: "sens", rx: 2 }),
        Plot.ruleY([0], { stroke: couleur("--axe") }),
        Plot.ruleY([PENTE_ANNEE], { stroke: couleur("--texte"), strokeDasharray: "5 4" }),
        Plot.text([PENTE_ANNEE], {
          y: (d) => d, frameAnchor: "right", text: () => "pente sur l'année entière", dy: -8, textAnchor: "end",
          fill: couleur("--texte"), fontSize: 11,
        }),
        // valeurs au bout des barres (au-dessus si positive, en dessous si négative)
        ...[[true, -8], [false, 10]].map(([positif, dy]) => Plot.text(
          donnees.filter((d) => (d.pente_gwh_par_degre_en_moins >= 0) === positif), {
            x: "nom", y: "pente_gwh_par_degre_en_moins", text: (d) => fmt.dec1(d.pente_gwh_par_degre_en_moins),
            dy, fill: couleur("--texte-2"), fontSize: 11,
          })),
        Plot.tip(donnees, Plot.pointerX({
          x: "nom", y: "pente_gwh_par_degre_en_moins",
          title: (d) => `${MOIS_LONGS[d.mois - 1]} (2018-2025)\n` +
            (d.pente_gwh_par_degre_en_moins >= 0
              ? `${fmt.dec1(d.pente_gwh_par_degre_en_moins)} GWh de plus par degré en moins`
              : `${fmt.dec1(-d.pente_gwh_par_degre_en_moins)} GWh de plus par degré en plus`) +
            `\nTempérature moyenne : ${fmt.dec1(d.tmoy)} °C\nJours sous 15,5 °C : ${fmt.pct0(d.pct_jours_sous_tstar)}`,
        })),
      ],
    })));
  }
  dessiner();
  surRedimensionnement(zone, dessiner);

  remplirTableau(
    figure.querySelector('[data-role="tableau"]'),
    parMois.concat(hivers),
    [
      { titre: "Mois ou hiver", valeur: (d) => (d.mois > 0 ? MOIS_LONGS[d.mois - 1] : d.nom) },
      { titre: "GWh de plus par degré en moins", valeur: (d) => fmt.dec2(d.pente_gwh_par_degre_en_moins) },
      { titre: "Température moyenne (°C)", valeur: (d) => fmt.dec1(d.tmoy) },
      { titre: "Jours sous 15,5 °C", valeur: (d) => fmt.pct0(d.pct_jours_sous_tstar) },
    ],
    "Pente de la consommation par rapport à la température à l'intérieur de chaque mois (2018-2025), puis de chaque hiver (déc.-fév.)"
  );
}

/* =========================================================================
   Figure 3.3 — effet du froid et de la chaleur, année par année
   ========================================================================= */

function figureAnnees(figure, annees) {
  const zone = figure.querySelector('[data-role="graphique"]');
  const FROID = "Froid : par degré en moins sous 15,5 °C";
  const CHAUD = "Chaleur : par degré en plus au-dessus de 20,5 °C";
  const LIMITE = "Limite fixée avant calcul : 1/3 de l'effet du froid";
  const coul = { [FROID]: couleur("--serie-1"), [CHAUD]: couleur("--serie-2") };
  const pts = annees.flatMap((d) => [
    { annee: d.annee, effet: FROID, v: d.g_gwh_par_degre, bas: d.g_ic95_bas, haut: d.g_ic95_haut, d },
    { annee: d.annee, effet: CHAUD, v: d.c_gwh_par_degre, bas: d.c_ic95_bas, haut: d.c_ic95_haut, d },
  ]);

  function dessiner() {
    const W = largeur(zone);
    zone.innerHTML = "";
    zone.appendChild(legende([
      ...Object.entries(coul).map(([nom, c]) => ({ nom, couleur: c })),
      { nom: LIMITE, couleur: "transparent", contour: couleur("--texte-2") },
    ]));
    zone.appendChild(Plot.plot(optionsPlot({
      width: W, height: 320, marginLeft: 52,
      ariaLabel: "Effet du froid et de la chaleur sur la consommation, année par année, 2018-2025",
      ariaDescription: "Effet du froid : entre 5,3 et 6,0 GWh par degré selon l'année. Effet de la chaleur : entre " +
        "1,3 et 2,1 GWh par degré, nettement au-dessus de zéro ; il dépasse le tiers de l'effet du froid en 2024 et 2025.",
      x: { label: null, domain: annees.map((d) => d.annee), type: "band", padding: 0.4, tickFormat: (v) => String(v) },
      y: { label: "↑ GWh de plus par jour, par degré", domain: [0, 7], grid: true, tickFormat: fmt.entier },
      color: { domain: Object.keys(coul), range: Object.values(coul) },
      marks: [
        Plot.ruleY([0], { stroke: couleur("--axe") }),
        Plot.ruleX(pts, { x: "annee", y1: "bas", y2: "haut", stroke: "effet", strokeWidth: 2 }),
        Plot.line(pts, { x: "annee", y: "v", z: "effet", stroke: "effet", strokeOpacity: 0.4 }),
        Plot.tickY(annees, { x: "annee", y: (d) => d.g_gwh_par_degre / 3, stroke: couleur("--texte-2"), strokeDasharray: "3 2", strokeWidth: 1.5 }),
        Plot.dot(pts, { x: "annee", y: "v", fill: "effet", r: 5, stroke: couleur("--fond-graphique"), strokeWidth: 1.5 }),
        Plot.tip(pts, Plot.pointer({
          x: "annee", y: "v",
          title: (p) => `${p.annee}\n${p.effet === FROID ? "Froid" : "Chaleur"} : ${fmt.dec2(p.v)} GWh par degré` +
            `\nIntervalle à 95 % : ${fmt.dec2(p.bas)} à ${fmt.dec2(p.haut)}` +
            (p.effet === CHAUD ? `\n= ${fmt.dec2(p.d.rapport_chaleur_froid)} × l'effet du froid (limite : 0,33)` +
              `\nEffet moyen les jours chauds : ${fmt.dec1(p.d.effet_chaleur_moyen_gwh)} GWh/jour` : "") +
            `\nJours sous 15,5 °C : ${fmt.pct0(p.d.pct_jours_sous_tstar)}\nPart de la conso due au froid : ${fmt.pct0(p.d.pct_conso_due_au_froid)}`,
        })),
      ],
    })));
  }
  dessiner();
  surRedimensionnement(zone, dessiner);

  remplirTableau(
    figure.querySelector('[data-role="tableau"]'),
    annees,
    [
      { titre: "Année", valeur: (d) => d.annee },
      { titre: "Température moyenne (°C)", valeur: (d) => fmt.dec1(d.tmoy) },
      { titre: "Effet du froid (GWh/°C)", valeur: (d) => fmt.dec2(d.g_gwh_par_degre) },
      { titre: "Effet du froid (% par °C)", valeur: (d) => fmt.dec1(d.g_pct_par_degre) },
      { titre: "Effet de la chaleur (GWh/°C)", valeur: (d) => fmt.dec2(d.c_gwh_par_degre) },
      { titre: "Chaleur / froid (limite 0,33)", valeur: (d) => fmt.dec2(d.rapport_chaleur_froid) },
      { titre: "Chaleur / froid, intervalle à 95 %", valeur: (d) => `${fmt.dec2(d.rapport_ic95_bas)} à ${fmt.dec2(d.rapport_ic95_haut)}` },
      { titre: "Effet moyen les jours chauds (GWh/jour)", valeur: (d) => fmt.dec1(d.effet_chaleur_moyen_gwh) },
      { titre: "Jours sous 15,5 °C", valeur: (d) => fmt.pct0(d.pct_jours_sous_tstar) },
      { titre: "Conso due au froid", valeur: (d) => fmt.pct0(d.pct_conso_due_au_froid) },
    ],
    "Effet de la température sur la consommation, année par année (2018-2025)"
  );
}
