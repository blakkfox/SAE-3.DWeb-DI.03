// Thèse 4 — « En 2022, la Nouvelle-Aquitaine a dû importer de l'électricité à cause de la chute de son nucléaire »
//
// Figure 4.1 (D3 sur mesure) : cascade du solde, d'une année « normale » à 2022 ;
//   interactions : choix de l'année de référence, « et si le nucléaire avait produit normalement ? »,
//   panneau lié : part de l'écart due au nucléaire pour chaque référence, face au seuil de 2/3.
// Figure 4.2 (Observable Plot) : production nucléaire mois par mois, 2021-2023 face aux autres années.
// Figure 4.3 (Observable Plot) : solde mensuel 2020-2024.

import {
  chargerCSV, fmt, FILIERES, couleur, remplirTableau, largeur, surRedimensionnement,
  afficherBulle, afficherBulleSurElement, masquerBulle, optionsPlot, MOIS_COURTS, MOIS_LONGS, legende,
} from "./commun.js";

const d3 = window.d3;
const Plot = window.Plot;

const SEUIL_PART = 2 / 3; // seuil de décision fixé avant calcul (T4-01)
const PAR_DEFAUT = "mediane";
// Références prévues dans le cadrage (T4-01) ; « pire » est un test ajouté après calcul (T4-04).
const AIDE_REFERENCE = {
  mediane: "Pour chaque filière et pour la consommation, la valeur du milieu des 12 autres années (2013-2025 sans 2022). C'est la référence principale.",
  "2021": "L'année d'avant. Son nucléaire était déjà bas en fin d'année : la chute de 2022 paraît plus petite.",
  "2019": "La dernière année avant le covid, une année de nucléaire fort.",
  avant: "Moyenne des neuf années 2013-2021.",
  apres: "Moyenne des trois années 2023-2025, où le solaire et l'éolien sont plus forts qu'en 2022.",
  minimums: "Chaque grandeur à son plus bas des 12 autres années : le nucléaire de départ est le plus faible (2021).",
  pire: "Test extrême, ajouté après calcul : une année qui n'a jamais existé, avec le nucléaire le plus faible, chaque autre filière à son plus haut et la consommation à son plus bas. Tout est fait pour que le nucléaire paraisse peu compter.",
};
const LIBELLE_COURT = {
  mediane: "Médiane", "2021": "2021", "2019": "2019", avant: "2013-2021", apres: "2023-2025",
  minimums: "Minimums", pire: "Année fictive",
};

export async function initThese4() {
  const [etapes, refs, mois] = await Promise.all([
    chargerCSV("these4_references.csv"),
    chargerCSV("these4_contrefactuels.csv"),
    chargerCSV("these4_mois.csv"),
  ]);
  // chargerCSV transforme « 2021 » en nombre : on garde les clés en texte
  for (const d of etapes) d.reference = String(d.reference);
  for (const d of refs) d.reference = String(d.reference);

  figureCascade(document.getElementById("fig-t4-cascade"), etapes, refs);
  figureNucleaire(document.getElementById("fig-t4-nucleaire"), mois);
  figureSolde(document.getElementById("fig-t4-solde"), mois);
}

/* =========================================================================
   Figure 4.1 — D3 sur mesure : cascade
   ========================================================================= */

function figureCascade(figure, etapes, refs) {
  const zone = figure.querySelector('[data-role="graphique"]');
  const panneau = figure.querySelector('[data-role="panneau"]');
  const resume = figure.querySelector('[data-role="resume"]');
  const aide = figure.querySelector('[data-role="reference-aide"]');
  const choix = figure.querySelector('[data-role="reference"]');
  const bouton = figure.querySelector('[data-role="contrefactuel"]');

  const parRef = new Map(refs.map((r) => [r.reference, r]));
  for (const r of refs) {
    const o = document.createElement("option");
    o.value = r.reference;
    o.textContent = r.reference === "pire" ? `${r.libelle} (test extrême)` : r.libelle;
    choix.appendChild(o);
  }
  choix.value = PAR_DEFAUT;

  const etat = { ref: PAR_DEFAUT, nucleaireNormal: false };

  // Couleur et nom de chaque marche
  const STYLE = Object.fromEntries(FILIERES.map((f) => [f.cle, { nom: f.nom, varCss: f.varCss }]));
  STYLE.consommation = { nom: "Consommation", varCss: "--texte-2" };

  // Marches d'une référence, en TWh, en tenant compte du « et si »
  function calculer() {
    const r = parRef.get(etat.ref);
    const lignes = etapes.filter((e) => e.reference === etat.ref).sort((a, b) => a.ordre - b.ordre);
    const marches = [];
    let cumul = r.solde_reference_gwh / 1000;
    marches.push({ cle: "reference", nom: "Année normale", type: "total", debut: 0, fin: cumul, v: cumul });
    for (const l of lignes.filter((l) => l.etape !== "reference" && l.etape !== "solde_2022")) {
      const v = l.variation_gwh / 1000;
      const annule = etat.nucleaireNormal && l.etape === "nucleaire";
      const debut = cumul;
      if (!annule) cumul += v;
      marches.push({ cle: l.etape, nom: STYLE[l.etape].nom, type: "marche", debut, fin: annule ? debut + v : cumul, v, annule });
    }
    marches.push({
      cle: "final", nom: etat.nucleaireNormal ? "2022, nucléaire normal" : "2022 réel", type: "total",
      debut: 0, fin: cumul, v: cumul,
    });
    return { r, marches, solde22: r.solde_2022_gwh / 1000 };
  }

  // Échelle verticale FIXE pour toutes les références et le « et si » : les hauteurs restent comparables.
  const extremes = [0];
  for (const r of refs) {
    extremes.push(r.solde_reference_gwh / 1000, r.solde_2022_nucleaire_normal_gwh / 1000);
  }
  for (const e of etapes) extremes.push(e.cumul_gwh / 1000);
  const domaineY = d3.extent(extremes);

  function dessiner() {
    const { r, marches, solde22 } = calculer();
    aide.textContent = AIDE_REFERENCE[etat.ref] ?? "";
    bouton.setAttribute("aria-pressed", String(etat.nucleaireNormal));
    bouton.textContent = etat.nucleaireNormal ? "Revenir au nucléaire réel de 2022" : "Et si le nucléaire avait produit normalement ?";

    const part = r.part_nucleaire_pct;
    const sRef = r.solde_reference_gwh / 1000;
    resume.textContent = etat.nucleaireNormal
      ? `Avec le nucléaire de l'année de départ (${fmt.dec1(r.nucleaire_reference_gwh / 1000)} TWh au lieu de 21,9) et tout le reste de 2022 inchangé, ` +
        `la région aurait ${r.solde_2022_nucleaire_normal_gwh > 0 ? "exporté" : "importé"} ${fmt.dec1(Math.abs(r.solde_2022_nucleaire_normal_gwh / 1000))} TWh au lieu d'importer 6,3 TWh.`
      : `Départ : ${sensTexte(sRef)}. En 2022, le solde perd ${fmt.dec1(-r.ecart_solde_gwh / 1000)} TWh ; le nucléaire à lui seul en fait perdre ` +
        `${fmt.dec1(-r.effet_nucleaire_gwh / 1000)}, soit ${fmt.pct0(part)} de l'écart ` +
        `(${part >= 100 ? "les autres changements ont amorti la chute" : "les autres changements ont ajouté à la chute"}).`;

    // ----- Cascade -----
    const W = largeur(zone, 620);
    const H = 400;
    const marge = { haut: 24, droite: 10, bas: 64, gauche: 44 };
    const x = d3.scaleBand().domain(marches.map((m) => m.cle)).range([marge.gauche, W - marge.droite]).padding(0.22);
    const y = d3.scaleLinear().domain(domaineY).nice().range([H - marge.bas, marge.haut]);

    zone.innerHTML = "";
    const svg = d3.select(zone).append("svg")
      .attr("viewBox", `0 0 ${W} ${H}`).attr("width", W)
      .attr("role", "group").attr("aria-labelledby", "fig-t4-cascade-titre");
    svg.append("desc").text(
      "Cascade du solde : barre de départ (année normale), une marche par filière et pour la consommation, " +
      "barre d'arrivée (2022). Chaque barre est atteignable avec la touche Tab."
    );

    // Grille, axe, zones export / import
    svg.append("g")
      .attr("transform", `translate(${marge.gauche},0)`)
      .call(d3.axisLeft(y).ticks(8).tickSize(-(W - marge.gauche - marge.droite)).tickFormat((v) => fmt.signe1(v).replace(",0", "")))
      .call((g) => g.select(".domain").remove())
      .call((g) => g.selectAll(".tick line").attr("stroke", couleur("--grille")))
      .call((g) => g.selectAll("text").attr("fill", couleur("--texte-2")))
      .call((g) => g.append("text").attr("x", -marge.gauche).attr("y", marge.haut - 10)
        .attr("fill", couleur("--texte-2")).attr("text-anchor", "start").text("TWh"));
    svg.append("line")
      .attr("x1", marge.gauche).attr("x2", W - marge.droite).attr("y1", y(0)).attr("y2", y(0))
      .attr("stroke", couleur("--texte")).attr("stroke-width", 1.5);
    svg.append("text").attr("x", 0).attr("y", y(0) - 14).attr("text-anchor", "start")
      .attr("font-size", 10).attr("font-weight", 600).attr("fill", couleur("--statut-ok")).text("▲ exp.");
    svg.append("text").attr("x", 0).attr("y", y(0) + 20).attr("text-anchor", "start")
      .attr("font-size", 10).attr("font-weight", 600).attr("fill", couleur("--statut-non")).text("▼ imp.");

    // Traits de liaison entre marches
    svg.append("g").attr("pointer-events", "none").selectAll("line")
      .data(marches.slice(0, -1).map((m, i) => ({ m, suiv: marches[i + 1] })))
      .join("line")
      .attr("x1", (d) => x(d.m.cle) + x.bandwidth()).attr("x2", (d) => x(d.suiv.cle))
      .attr("y1", (d) => y(d.m.annule ? d.m.debut : d.m.fin)).attr("y2", (d) => y(d.m.annule ? d.m.debut : d.m.fin))
      .attr("stroke", couleur("--axe")).attr("stroke-dasharray", "2 2");

    const barres = svg.append("g").selectAll("g").data(marches).join("g")
      .attr("tabindex", 0).attr("role", "img")
      .attr("aria-label", (m) => descriptionMarche(m));

    barres.append("rect")
      .attr("x", (m) => x(m.cle)).attr("width", x.bandwidth())
      .attr("y", (m) => y(Math.max(m.debut, m.fin)))
      .attr("height", (m) => Math.max(1, Math.abs(y(m.debut) - y(m.fin))))
      .attr("rx", 2)
      .attr("fill", (m) => {
        if (m.annule) return "transparent";
        if (m.type === "total") return m.fin >= 0 ? couleur("--statut-ok") : couleur("--statut-non");
        return couleur(STYLE[m.cle].varCss);
      })
      .attr("fill-opacity", (m) => (m.type === "total" ? 0.85 : 1))
      .attr("stroke", (m) => (m.annule ? couleur(STYLE[m.cle].varCss) : "none"))
      .attr("stroke-width", 2).attr("stroke-dasharray", (m) => (m.annule ? "4 3" : null));

    // Repère du solde réel de 2022 quand on montre le « et si »
    if (etat.nucleaireNormal) {
      const xf = x("final");
      svg.append("line").attr("x1", xf - 4).attr("x2", xf + x.bandwidth() + 4)
        .attr("y1", y(solde22)).attr("y2", y(solde22))
        .attr("stroke", couleur("--statut-non")).attr("stroke-width", 2).attr("stroke-dasharray", "4 3");
      svg.append("text").attr("x", xf + x.bandwidth() / 2).attr("y", y(solde22) + 14).attr("text-anchor", "middle")
        .attr("font-size", 11).attr("fill", couleur("--statut-non")).text(`réel : ${fmt.signe1(solde22)}`);
    }

    // Valeurs (texte : l'information ne repose pas sur la couleur)
    barres.append("text")
      .attr("x", (m) => x(m.cle) + x.bandwidth() / 2)
      .attr("y", (m) => (m.type === "total"
        ? (m.fin >= 0 ? y(m.fin) - 6 : y(m.fin) + 14)
        : (m.v >= 0 ? y(Math.max(m.debut, m.fin)) - 6 : y(Math.min(m.debut, m.fin)) + 14)))
      .attr("text-anchor", "middle").attr("font-size", W < 480 ? 10 : 12).attr("font-weight", 600)
      .attr("fill", couleur("--texte"))
      .text((m) => (m.annule ? "annulé" : fmt.signe1(m.v)));

    // Cadre de focus
    barres.append("rect").attr("class", "marque-cadre")
      .attr("x", (m) => x(m.cle) - 3).attr("width", x.bandwidth() + 6)
      .attr("y", marge.haut).attr("height", H - marge.bas - marge.haut)
      .attr("fill", "transparent").attr("stroke", "none").attr("rx", 4);

    // Axe X : libellés sur deux lignes au besoin
    const axeX = svg.append("g").attr("aria-hidden", "true");
    marches.forEach((m) => {
      const mots = libelleAxe(m, W);
      const t = axeX.append("text").attr("text-anchor", "middle").attr("font-size", 11)
        .attr("fill", couleur(m.type === "total" ? "--texte" : "--texte-2"))
        .attr("font-weight", m.type === "total" ? 600 : 400);
      mots.forEach((mot, i) => t.append("tspan")
        .attr("x", x(m.cle) + x.bandwidth() / 2).attr("y", H - marge.bas + 18 + i * 13).text(mot));
    });

    barres
      .on("pointerenter pointermove", (ev, m) => afficherBulle(htmlMarche(m), ev.clientX, ev.clientY))
      .on("pointerleave blur", masquerBulle)
      .on("focus", function (ev, m) { afficherBulleSurElement(htmlMarche(m), this); });

    dessinerPanneau();

    // Tableau : la cascade de la référence choisie, puis les contrefactuels de toutes les références
    remplirTableau(
      figure.querySelector('[data-role="tableau"]'),
      refs,
      [
        { titre: "Année de départ", valeur: (d) => d.libelle },
        { titre: "Solde de départ", valeur: (d) => fmt.signe1(d.solde_reference_gwh / 1000) },
        { titre: "Écart 2022", valeur: (d) => fmt.signe1(d.ecart_solde_gwh / 1000) },
        { titre: "dont nucléaire", valeur: (d) => fmt.signe1(d.effet_nucleaire_gwh / 1000) },
        { titre: "dont autres", valeur: (d) => fmt.signe1(d.effet_autres_gwh / 1000) },
        { titre: "Part du nucléaire", valeur: (d) => fmt.pct0(d.part_nucleaire_pct) },
        { titre: "2022 avec nucléaire normal", valeur: (d) => fmt.signe1(d.solde_2022_nucleaire_normal_gwh / 1000) },
        { titre: "Départ avec le nucléaire de 2022", valeur: (d) => fmt.signe1(d.solde_reference_nucleaire_2022_gwh / 1000) },
      ],
      "Solde en TWh (positif = export) selon l'année prise comme normale ; solde réel 2022 : −6,3 TWh"
    );
  }

  // ----- Panneau lié : part due au nucléaire pour chaque référence -----
  function dessinerPanneau() {
    panneau.innerHTML = "";
    const r = parRef.get(etat.ref);
    const compteur = document.createElement("div");
    compteur.className = "compteur";
    compteur.innerHTML = `<span class="compteur-chiffre">${fmt.entier(r.part_nucleaire_pct)}<span class="compteur-total"> %</span></span>
      <span class="compteur-texte">de la bascule vient du nucléaire<br>(départ&nbsp;: ${LIBELLE_COURT[etat.ref].toLowerCase()})</span>`;
    panneau.appendChild(compteur);

    const Wp = Math.max(240, Math.min(340, panneau.clientWidth || 300));
    const ligne = 30;
    const margeP = { haut: 26, droite: 34, bas: 22, gauche: 92 };
    const Hp = margeP.haut + refs.length * ligne + margeP.bas;
    const x = d3.scaleLinear().domain([0, 200]).range([margeP.gauche, Wp - margeP.droite]);
    const svg = d3.select(panneau).append("svg")
      .attr("viewBox", `0 0 ${Wp} ${Hp}`).attr("width", Wp)
      .attr("role", "img")
      .attr("aria-label", "Part de la bascule due au nucléaire selon l'année de départ : " +
        refs.map((d) => `${LIBELLE_COURT[d.reference]} ${fmt.pct0(d.part_nucleaire_pct)}`).join(", ") +
        ". Seuil fixé avant calcul : deux tiers.");

    svg.append("text").attr("x", margeP.gauche).attr("y", 12).attr("font-size", 12).attr("font-weight", 600)
      .attr("fill", couleur("--texte")).text("Part due au nucléaire, selon le départ");

    // seuil 2/3
    const xs = x(100 * SEUIL_PART);
    svg.append("line").attr("x1", xs).attr("x2", xs).attr("y1", margeP.haut - 4).attr("y2", Hp - margeP.bas + 2)
      .attr("stroke", couleur("--texte")).attr("stroke-dasharray", "4 3");
    svg.append("text").attr("x", xs).attr("y", Hp - 6).attr("text-anchor", "middle").attr("font-size", 10)
      .attr("fill", couleur("--texte-2")).text("seuil : 2/3");
    const x100 = x(100);
    svg.append("line").attr("x1", x100).attr("x2", x100).attr("y1", margeP.haut - 4).attr("y2", Hp - margeP.bas + 2)
      .attr("stroke", couleur("--axe"));
    svg.append("text").attr("x", x100 + 4).attr("y", Hp - 6).attr("font-size", 10)
      .attr("fill", couleur("--texte-2")).text("100 %");

    refs.forEach((d, i) => {
      const yy = margeP.haut + i * ligne;
      const actif = d.reference === etat.ref;
      const ok = d.part_nucleaire_pct >= 100 * SEUIL_PART;
      svg.append("text").attr("x", margeP.gauche - 6).attr("y", yy + ligne / 2 + 4).attr("text-anchor", "end")
        .attr("font-size", 11).attr("font-weight", actif ? 700 : 400)
        .attr("fill", couleur(actif ? "--texte" : "--texte-2"))
        .text(LIBELLE_COURT[d.reference] + (d.reference === "pire" ? " *" : ""));
      svg.append("rect").attr("x", x(0)).attr("y", yy + 6)
        .attr("width", Math.max(0, x(Math.min(200, d.part_nucleaire_pct)) - x(0))).attr("height", ligne - 12)
        .attr("rx", 2).attr("fill", couleur("--serie-1")).attr("fill-opacity", actif ? 1 : 0.45)
        .attr("stroke", actif ? couleur("--texte") : "none").attr("stroke-width", 1.5);
      svg.append("text").attr("x", x(Math.min(200, d.part_nucleaire_pct)) + 4).attr("y", yy + ligne / 2 + 4)
        .attr("font-size", 11).attr("font-weight", actif ? 700 : 400).attr("fill", couleur("--texte"))
        .text(`${fmt.pct0(d.part_nucleaire_pct)} ${ok ? "✓" : "✗"}`);
    });

    const note = document.createElement("p");
    note.className = "controles-aide";
    note.textContent = "Au-dessus de 100 %, le nucléaire fait perdre plus que la bascule entière : les autres changements de 2022 l'ont amortie. " +
      "* Année fictive : test extrême ajouté après calcul, hors règle de verdict.";
    panneau.appendChild(note);
  }

  choix.addEventListener("change", () => { etat.ref = choix.value; dessiner(); });
  bouton.addEventListener("click", () => { etat.nucleaireNormal = !etat.nucleaireNormal; dessiner(); });

  dessiner();
  surRedimensionnement(zone, dessiner);
}

function sensTexte(v) {
  return v >= 0 ? `la région exporte ${fmt.dec1(v)} TWh` : `la région importe ${fmt.dec1(-v)} TWh`;
}

function libelleAxe(m, W) {
  if (m.cle === "reference") return ["Année", "normale"];
  if (m.cle === "final") return m.nom.startsWith("2022,") ? ["2022", "(si normal)"] : ["2022", "réel"];
  const court = {
    nucleaire: ["Nuclé-", "aire"], thermique: ["Ther-", "mique"], hydraulique: ["Hydrau-", "lique"],
    eolien: ["Éolien"], solaire: ["Solaire"], bioenergies: ["Bio-", "énergies"], consommation: ["Consom-", "mation"],
  };
  return court[m.cle] ?? [m.nom];
}

function descriptionMarche(m) {
  if (m.type === "total") return `${m.nom} : ${sensTexte(m.v)}.`;
  if (m.annule) return `${m.nom} : variation de ${fmt.signe1(m.v)} TWh annulée (nucléaire remis à la normale).`;
  const sens = m.cle === "consommation"
    ? (m.v >= 0 ? "consommation plus basse, ce qui améliore" : "consommation plus haute, ce qui creuse")
    : (m.v >= 0 ? "production plus forte, ce qui améliore" : "production plus faible, ce qui creuse");
  return `${m.nom} : ${fmt.signe1(m.v)} TWh (${sens} le solde) ; le solde passe de ${fmt.signe1(m.debut)} à ${fmt.signe1(m.fin)} TWh.`;
}

function htmlMarche(m) {
  if (m.type === "total") {
    return `<strong>${m.nom}</strong><br>${m.v >= 0 ? "▲ Export" : "▼ Import"} : <b>${fmt.dec1(Math.abs(m.v))}</b> TWh`;
  }
  const effet = m.annule ? "annulé (nucléaire remis à la normale)" : `<b>${fmt.signe1(m.v)}</b> TWh sur le solde`;
  const precision = m.cle === "consommation"
    ? `<br><span style="color:var(--texte-2)">Consommer moins améliore le solde.</span>` : "";
  return `<strong>${m.nom}</strong><br>${effet}<br>solde : ${fmt.signe1(m.debut)} → ${fmt.signe1(m.annule ? m.debut : m.fin)} TWh${precision}`;
}

/* =========================================================================
   Figure 4.2 — Plot : nucléaire mois par mois
   ========================================================================= */

function figureNucleaire(figure, mois) {
  const zone = figure.querySelector('[data-role="graphique"]');
  const ref = mois.filter((d) => d.annee === 2022).map((d) => ({
    m: d.num_mois, min: d.nucleaire_min_autres_gwh / 1000, max: d.nucleaire_max_autres_gwh / 1000,
    med: d.nucleaire_mediane_autres_gwh / 1000,
  }));
  const ANNEES = [2021, 2022, 2023];
  const courbes = mois.filter((d) => ANNEES.includes(d.annee))
    .map((d) => ({ annee: d.annee, m: d.num_mois, v: d.nucleaire_gwh / 1000, med: d.nucleaire_mediane_autres_gwh / 1000 }));
  const styleAnnee = {
    2021: { stroke: couleur("--texte-2"), dash: "2 3", largeur: 1.5 },
    2022: { stroke: couleur("--serie-1"), dash: null, largeur: 3 },
    2023: { stroke: couleur("--texte-2"), dash: "7 3", largeur: 1.5 },
  };

  function dessiner() {
    const W = largeur(zone);
    zone.innerHTML = "";
    zone.appendChild(legende([
      { nom: "2022", couleur: couleur("--serie-1") },
      { nom: "2021 (pointillé fin) et 2023 (tirets)", couleur: couleur("--texte-2") },
      { nom: "Autres années (min – max)", couleur: couleur("--grille"), contour: couleur("--axe") },
    ]));
    zone.appendChild(Plot.plot(optionsPlot({
      width: W, height: 340, marginLeft: 44, marginRight: 44,
      ariaLabel: "Production nucléaire mensuelle de la région, 2021, 2022 et 2023, face aux autres années",
      ariaDescription: "En 2022, chaque mois est sous la médiane des autres années, et 9 mois sur 12 sous la plus faible d'entre elles ; " +
        "minimum en août 2022 (0,8 TWh). La production baisse dès novembre 2021 et ne revient à la normale qu'en avril-mai 2023.",
      x: { label: null, domain: d3.range(1, 13), tickFormat: (m) => (W < 560 ? MOIS_COURTS[m - 1][0].toUpperCase() : MOIS_COURTS[m - 1]), type: "point", inset: 10 },
      y: { label: "↑ TWh par mois", domain: [0, 5.2], grid: true, ticks: 5, tickFormat: fmt.entier },
      marks: [
        Plot.areaY(ref, { x: "m", y1: "min", y2: "max", fill: couleur("--grille"), fillOpacity: 0.9, curve: "monotone-x" }),
        Plot.lineY(ref, { x: "m", y: "med", stroke: couleur("--texte"), strokeDasharray: "1 4", strokeWidth: 2, curve: "monotone-x" }),
        ...ANNEES.map((a) => Plot.lineY(courbes.filter((c) => c.annee === a), {
          x: "m", y: "v", stroke: styleAnnee[a].stroke, strokeWidth: styleAnnee[a].largeur,
          strokeDasharray: styleAnnee[a].dash, curve: "monotone-x",
        })),
        Plot.dot(courbes.filter((c) => c.annee === 2022), { x: "m", y: "v", fill: couleur("--serie-1"), r: 3.5 }),
        // étiquettes en bout de courbe : l'année se lit sans la couleur
        ...[[2021, -7], [2022, 7], [2023, 0]].map(([a, dy]) => Plot.text(courbes.filter((c) => c.m === 12 && c.annee === a), {
          x: "m", y: "v", text: () => String(a), dx: 8, dy, textAnchor: "start", fontSize: 11, fontWeight: 600,
          fill: styleAnnee[a].stroke,
        })),
        Plot.text(ref.filter((d) => d.m === 1), {
          x: "m", y: "med", text: () => "médiane", dy: -9, textAnchor: "start", fontSize: 10, fill: couleur("--texte-2"),
        }),
        Plot.ruleY([0], { stroke: couleur("--axe") }),
        Plot.tip(courbes, Plot.pointer({
          x: "m", y: "v",
          title: (c) => `${MOIS_LONGS[c.m - 1]} ${c.annee}\nNucléaire : ${fmt.dec2(c.v)} TWh\n` +
            `Médiane des autres années : ${fmt.dec2(c.med)} TWh (${fmt.signe1(100 * (c.v / c.med - 1))} %)`,
        })),
      ],
    })));
  }
  dessiner();
  surRedimensionnement(zone, dessiner);

  const lignes = d3.range(1, 13).map((m) => {
    const o = { m };
    for (const a of ANNEES) o[a] = courbes.find((c) => c.annee === a && c.m === m)?.v;
    Object.assign(o, ref.find((r) => r.m === m));
    return o;
  });
  remplirTableau(
    figure.querySelector('[data-role="tableau"]'),
    lignes,
    [
      { titre: "Mois", valeur: (d) => MOIS_LONGS[d.m - 1] },
      { titre: "2021", valeur: (d) => fmt.dec2(d[2021]) },
      { titre: "2022", valeur: (d) => fmt.dec2(d[2022]) },
      { titre: "2023", valeur: (d) => fmt.dec2(d[2023]) },
      { titre: "Autres années : min", valeur: (d) => fmt.dec2(d.min) },
      { titre: "médiane", valeur: (d) => fmt.dec2(d.med) },
      { titre: "max", valeur: (d) => fmt.dec2(d.max) },
    ],
    "Production nucléaire mensuelle, en TWh (autres années : 2013-2025 sans 2022)"
  );
}

/* =========================================================================
   Figure 4.3 — Plot : solde mensuel 2020-2024
   ========================================================================= */

function figureSolde(figure, mois) {
  const zone = figure.querySelector('[data-role="graphique"]');
  const donnees = mois.filter((d) => d.annee >= 2020 && d.annee <= 2024).map((d) => ({
    date: new Date(d.annee, d.num_mois - 1, 1),
    fin: new Date(d.annee, d.num_mois, 1),
    annee: d.annee, m: d.num_mois,
    solde: d.solde_gwh / 1000, nucleaire: d.nucleaire_gwh / 1000,
    sens: d.solde_gwh >= 0 ? "Export" : "Import",
  }));
  const crise = [{ debut: new Date(2021, 10, 1), fin: new Date(2023, 3, 1) }];

  function dessiner() {
    const W = largeur(zone);
    zone.innerHTML = "";
    zone.appendChild(legende([
      { nom: "▲ Export", couleur: couleur("--statut-ok") },
      { nom: "▼ Import", couleur: couleur("--statut-non") },
      { nom: "Nov. 2021 – mars 2023 : nucléaire en chute", couleur: couleur("--accent-doux"), contour: couleur("--axe") },
    ]));
    zone.appendChild(Plot.plot(optionsPlot({
      width: W, height: 320, marginLeft: 44,
      ariaLabel: "Solde mensuel de la région, de janvier 2020 à décembre 2024",
      ariaDescription: "De novembre 2021 à mars 2023, la région importe 16 mois sur 17 ; ailleurs elle exporte presque toujours " +
        "(sauf quatre mois de l'été 2020). Plus fort import : août 2022 (1,3 TWh).",
      x: { label: null, type: "time", tickFormat: (d) => String(d.getFullYear()), ticks: d3.timeYear.every(1) },
      y: { label: "↑ export · import ↓ (TWh)", domain: [-1.6, 2.2], grid: true, tickFormat: (v) => fmt.signe1(v).replace(",0", "") },
      color: { domain: ["Export", "Import"], range: [couleur("--statut-ok"), couleur("--statut-non")] },
      marks: [
        Plot.rect(crise, { x1: "debut", x2: "fin", y1: -1.6, y2: 2.2, fill: couleur("--accent-doux") }),
        Plot.text(crise, { x: (d) => new Date((+d.debut + +d.fin) / 2), y: 2.2, dy: 10, text: () => "chute du nucléaire",
          fontSize: 11, fill: couleur("--texte-2") }),
        Plot.rect(donnees, { x1: "date", x2: "fin", y1: 0, y2: "solde", fill: "sens", inset: 0.8 }),
        Plot.ruleY([0], { stroke: couleur("--texte") }),
        Plot.tip(donnees, Plot.pointerX({
          x: (d) => new Date((+d.date + +d.fin) / 2), y: "solde",
          title: (d) => `${MOIS_LONGS[d.m - 1]} ${d.annee}\n${d.sens} : ${fmt.dec2(Math.abs(d.solde))} TWh\nNucléaire : ${fmt.dec2(d.nucleaire)} TWh`,
        })),
      ],
    })));
  }
  dessiner();
  surRedimensionnement(zone, dessiner);

  remplirTableau(
    figure.querySelector('[data-role="tableau"]'),
    donnees,
    [
      { titre: "Mois", valeur: (d) => `${MOIS_LONGS[d.m - 1]} ${d.annee}` },
      { titre: "Solde (TWh)", valeur: (d) => fmt.signe1(d.solde) },
      { titre: "Sens", valeur: (d) => d.sens },
      { titre: "Nucléaire (TWh)", valeur: (d) => fmt.dec2(d.nucleaire) },
    ],
    "Solde mensuel (production − consommation) et production nucléaire, en TWh, 2020-2024"
  );
}
