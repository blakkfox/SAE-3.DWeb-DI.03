// Thèse 5 — « De 2015 à 2025, la production solaire de la Nouvelle-Aquitaine a fortement augmenté
//            grâce à l'essor de son parc, pas grâce à un meilleur ensoleillement »
//
// Figure 5.1 (D3 sur mesure) : production, parc en service et facteur de charge en indice (échelle log) ;
//   interactions : choix de l'année de départ et d'arrivée ; panneau lié : part de la hausse due au parc,
//   critères pour ce choix, et part du parc pour les variantes prévues avant calcul, face au seuil de 2/3.
// Figure 5.2 (Observable Plot) : production annuelle réelle et production à facteur de charge médian.
// Figure 5.3 (Observable Plot) : écart du facteur de charge mensuel à la médiane du même mois.

import {
  chargerCSV, fmt, couleur, remplirTableau, largeur, surRedimensionnement,
  afficherBulle, afficherBulleSurElement, masquerBulle, optionsPlot, MOIS_LONGS, legende,
} from "./commun.js";

const d3 = window.d3;
const Plot = window.Plot;

// Seuils de décision fixés avant calcul (T5-01)
const SEUIL_HAUSSE = 2;
const SEUIL_PART = 2 / 3;
const SEUIL_FC_PCT = 10;
const DEBUT_DEFAUT = 2015;
const FIN_DEFAUT = 2025;
const LIBELLE_COURT = {
  "2015-2025": "2015 → 2025", moy: "Moy. 15-16 → 24-25", "2016-2024": "2016 → 2024",
  "2015-2024": "2015 → 2024", "2013-2025": "2013 → 2025",
};

const mult = (v) => "×" + fmt.dec1(v);

export async function initThese5() {
  const [annees, variantes, mois] = await Promise.all([
    chargerCSV("these5_annees.csv"),
    chargerCSV("these5_variantes.csv"),
    chargerCSV("these5_mois.csv"),
  ]);
  figureIndices(document.getElementById("fig-t5-indices"), annees, variantes);
  figureProduction(document.getElementById("fig-t5-production"), annees);
  figureMois(document.getElementById("fig-t5-mois"), mois);
}

/** Décomposition exacte entre deux années : production = parc × heures × FC. */
function decomposer(parAn, d, f) {
  const a = parAn.get(d), b = parAn.get(f);
  const rp = b.production_gwh / a.production_gwh;
  const rc = b.parc_service_mw / a.parc_service_mw;
  const rh = b.heures / a.heures;
  const rf = b.fc_pct / a.fc_pct;
  return {
    d, f, rp, rc, rh, rf,
    partParc: (100 * Math.log(rc)) / Math.log(rp),
    partFc: (100 * Math.log(rf)) / Math.log(rp),
    partHeures: (100 * Math.log(rh)) / Math.log(rp),
    prodFcDebut: a.production_gwh * rc * rh, // même ensoleillement apparent qu'au départ
  };
}

/* =========================================================================
   Figure 5.1 — D3 sur mesure : indices et décomposition
   ========================================================================= */

function figureIndices(figure, annees, variantes) {
  const zone = figure.querySelector('[data-role="graphique"]');
  const panneau = figure.querySelector('[data-role="panneau"]');
  const resume = figure.querySelector('[data-role="resume"]');
  const choixDebut = figure.querySelector('[data-role="debut"]');
  const choixFin = figure.querySelector('[data-role="fin"]');

  const parAn = new Map(annees.map((a) => [a.annee, a]));
  const ans = annees.map((a) => a.annee);
  for (const a of ans.slice(0, -1)) choixDebut.add(new Option(String(a), a));
  for (const a of ans.slice(1)) choixFin.add(new Option(String(a), a));
  const etat = { debut: DEBUT_DEFAUT, fin: FIN_DEFAUT };
  choixDebut.value = etat.debut;
  choixFin.value = etat.fin;

  const SERIES = [
    { cle: "production_gwh", nom: "Production", varCss: "--serie-4", largeur: 3.5, tirets: null, rapport: "rp" },
    { cle: "parc_service_mw", nom: "Parc en service", varCss: "--texte", largeur: 2, tirets: "7 4", rapport: "rc" },
    { cle: "fc_pct", nom: "Facteur de charge", varCss: "--texte-2", largeur: 2, tirets: "2 3", rapport: "rf" },
  ];

  // Échelle verticale fixe (toutes les paires possibles) : les pentes restent comparables d'un choix à l'autre.
  let ymin = 100, ymax = 100;
  for (const d of ans) for (const f of ans) if (f > d) for (const s of SERIES) {
    const v = (100 * parAn.get(f)[s.cle]) / parAn.get(d)[s.cle];
    ymin = Math.min(ymin, v); ymax = Math.max(ymax, v);
  }
  const domaineY = [Math.min(50, ymin * 0.95), ymax * 1.1];

  function dessiner() {
    const { debut, fin } = etat;
    const r = decomposer(parAn, debut, fin);
    const periode = ans.filter((a) => a >= debut && a <= fin);
    const points = periode.map((a) => {
      const o = { annee: a };
      for (const s of SERIES) o[s.cle] = (100 * parAn.get(a)[s.cle]) / parAn.get(debut)[s.cle];
      o.brut = parAn.get(a);
      return o;
    });

    resume.textContent =
      `De ${debut} à ${fin}, la production est multipliée par ${fmt.dec2(r.rp)}, le parc en service par ${fmt.dec2(r.rc)}, ` +
      `le facteur de charge par ${fmt.dec2(r.rf)} (${fmt.signe1(100 * (r.rf - 1))} %). ` +
      `Le parc explique ${fmt.pct0(r.partParc)} de la hausse, le facteur de charge ${fmt.signe1(r.partFc)} %` +
      (Math.abs(r.partHeures) >= 0.5 ? ` (et le nombre d'heures de l'année ${fmt.signe1(r.partHeures)} %).` : ".");

    const W = largeur(zone, 620);
    const H = 380;
    const marge = { haut: 20, droite: 132, bas: 34, gauche: 46 };
    const x = d3.scaleLinear().domain([ans[0], ans[ans.length - 1]]).range([marge.gauche, W - marge.droite]);
    const y = d3.scaleLog().domain(domaineY).range([H - marge.bas, marge.haut]);

    zone.innerHTML = "";
    zone.appendChild(legende(SERIES.map((s) => ({ nom: s.nom + (s.tirets ? (s.cle === "fc_pct" ? " (pointillés)" : " (tirets)") : ""), couleur: couleur(s.varCss) }))));
    const svg = d3.select(zone).append("svg")
      .attr("viewBox", `0 0 ${W} ${H}`).attr("width", W)
      .attr("role", "group").attr("aria-labelledby", "fig-t5-indices-titre");
    svg.append("desc").text(
      `Indices base 100 en ${debut}, de ${debut} à ${fin}, échelle logarithmique : production, parc en service et facteur de charge. ` +
      "Chaque année est atteignable avec la touche Tab."
    );

    // Période choisie mise en évidence
    svg.append("rect").attr("x", x(debut)).attr("width", Math.max(0, x(fin) - x(debut)))
      .attr("y", marge.haut).attr("height", H - marge.bas - marge.haut).attr("fill", couleur("--accent-doux"));

    // Grille et axes
    const ticks = [50, 100, 200, 400, 800, 1600].filter((t) => t >= domaineY[0] && t <= domaineY[1]);
    svg.append("g").attr("transform", `translate(${marge.gauche},0)`)
      .call(d3.axisLeft(y).tickValues(ticks).tickFormat(fmt.entier).tickSize(-(W - marge.gauche - marge.droite)))
      .call((g) => g.select(".domain").remove())
      .call((g) => g.selectAll(".tick line").attr("stroke", couleur("--grille")))
      .call((g) => g.selectAll("text").attr("fill", couleur("--texte-2")))
      .call((g) => g.append("text").attr("x", -marge.gauche).attr("y", marge.haut - 8).attr("text-anchor", "start")
        .attr("fill", couleur("--texte-2")).text(`indice (${debut} = 100)`));
    svg.append("line").attr("x1", marge.gauche).attr("x2", W - marge.droite).attr("y1", y(100)).attr("y2", y(100))
      .attr("stroke", couleur("--axe")).attr("stroke-width", 1.5);
    svg.append("g").attr("transform", `translate(0,${H - marge.bas})`)
      .call(d3.axisBottom(x).ticks(W < 480 ? 6 : 13).tickFormat((a) => (W < 480 ? `’${String(a).slice(2)}` : String(a))))
      .call((g) => g.select(".domain").attr("stroke", couleur("--axe")))
      .call((g) => g.selectAll("line").attr("stroke", couleur("--axe")))
      .call((g) => g.selectAll("text").attr("fill", couleur("--texte-2")));

    // Courbes
    for (const s of SERIES) {
      svg.append("path").datum(points)
        .attr("fill", "none").attr("stroke", couleur(s.varCss)).attr("stroke-width", s.largeur)
        .attr("stroke-dasharray", s.tirets).attr("stroke-linejoin", "round")
        .attr("d", d3.line().x((p) => x(p.annee)).y((p) => y(p[s.cle])));
    }
    // Points de la production
    svg.append("g").selectAll("circle").data(points).join("circle")
      .attr("cx", (p) => x(p.annee)).attr("cy", (p) => y(p.production_gwh)).attr("r", 3.5)
      .attr("fill", couleur("--serie-4")).attr("stroke", couleur("--fond-graphique") || "#fff").attr("stroke-width", 1);

    // Étiquettes en bout de courbe (l'information ne repose pas sur la couleur), écartées si elles se chevauchent
    const fins = SERIES.map((s) => ({ s, y: y(points[points.length - 1][s.cle]), v: r[s.rapport] }));
    fins.sort((a, b) => a.y - b.y);
    for (let i = 1; i < fins.length; i++) if (fins[i].y - fins[i - 1].y < 28) fins[i].y = fins[i - 1].y + 28;
    for (const e of fins) {
      const t = svg.append("text").attr("x", x(fin) + 8).attr("y", e.y).attr("font-size", 11)
        .attr("fill", couleur(e.s.varCss === "--serie-4" ? "--texte" : e.s.varCss));
      t.append("tspan").attr("x", x(fin) + 8).attr("dy", "-0.1em").attr("font-weight", 700).text(`${e.s.nom}`);
      t.append("tspan").attr("x", x(fin) + 8).attr("dy", "1.2em").text(`×${fmt.dec2(e.v)}`);
    }

    // Zones de focus, une par année
    const pas = (x(ans[1]) - x(ans[0]));
    const cibles = svg.append("g").selectAll("g").data(points).join("g")
      .attr("tabindex", 0).attr("role", "img")
      .attr("aria-label", (p) => descriptionAnnee(p, debut));
    cibles.append("rect").attr("class", "marque-cadre")
      .attr("x", (p) => x(p.annee) - pas / 2 + 1).attr("width", pas - 2)
      .attr("y", marge.haut).attr("height", H - marge.bas - marge.haut)
      .attr("fill", "transparent").attr("stroke", "none").attr("rx", 4);
    cibles
      .on("pointerenter pointermove", (ev, p) => afficherBulle(htmlAnnee(p, debut), ev.clientX, ev.clientY))
      .on("pointerleave blur", masquerBulle)
      .on("focus", function (ev, p) { afficherBulleSurElement(htmlAnnee(p, debut), this); });

    dessinerPanneau(r);
  }

  // ----- Panneau lié -----
  function dessinerPanneau(r) {
    panneau.innerHTML = "";
    const compteur = document.createElement("div");
    compteur.className = "compteur";
    compteur.innerHTML = `<span class="compteur-chiffre">${fmt.entier(r.partParc)}<span class="compteur-total"> %</span></span>
      <span class="compteur-texte">de la hausse vient du parc<br>(${r.d} → ${r.f})</span>`;
    panneau.appendChild(compteur);

    // Critères pour le choix courant (rappel des seuils fixés avant calcul)
    const crit = [
      [`Production au moins doublée (${mult(r.rp)})`, r.rp >= SEUIL_HAUSSE],
      [`Parc ≥ 2/3 de la hausse (${fmt.pct0(r.partParc)})`, r.partParc >= 100 * SEUIL_PART],
      [`À soleil constant, au moins doublée (${mult(r.prodFcDebut / parAn.get(r.d).production_gwh)})`, r.prodFcDebut / parAn.get(r.d).production_gwh >= SEUIL_HAUSSE],
      [`Facteur de charge pas plus de 10 % au-dessus (${fmt.signe1(100 * (r.rf - 1))} %)`, 100 * (r.rf - 1) <= SEUIL_FC_PCT],
    ];
    const ul = document.createElement("ul");
    ul.className = "criteres";
    ul.setAttribute("aria-label", `Critères de la thèse pour ${r.d} → ${r.f}`);
    for (const [texte, ok] of crit) {
      const li = document.createElement("li");
      li.innerHTML = `<span aria-hidden="true" style="color:var(${ok ? "--statut-ok" : "--statut-non"});font-weight:700">${ok ? "✓" : "✗"}</span> ${texte}<span class="visuellement-cache">${ok ? " : oui" : " : non"}</span>`;
      ul.appendChild(li);
    }
    panneau.appendChild(ul);

    // Variantes prévues avant calcul
    const Wp = Math.max(240, Math.min(340, panneau.clientWidth || 300));
    const ligne = 28;
    const margeP = { haut: 26, droite: 40, bas: 22, gauche: 112 };
    const Hp = margeP.haut + variantes.length * ligne + margeP.bas;
    const x = d3.scaleLinear().domain([0, 130]).range([margeP.gauche, Wp - margeP.droite]);
    const svg = d3.select(panneau).append("svg")
      .attr("viewBox", `0 0 ${Wp} ${Hp}`).attr("width", Wp)
      .attr("role", "img")
      .attr("aria-label", "Part de la hausse due au parc pour les bornes prévues avant calcul : " +
        variantes.map((v) => `${v.libelle} ${fmt.pct0(v.part_parc_pct)}`).join(", ") + ". Seuil : deux tiers.");
    svg.append("text").attr("x", 0).attr("y", 12).attr("font-size", 12).attr("font-weight", 600)
      .attr("fill", couleur("--texte")).text("Part du parc, bornes prévues");
    const xs = x(100 * SEUIL_PART);
    svg.append("line").attr("x1", xs).attr("x2", xs).attr("y1", margeP.haut - 4).attr("y2", Hp - margeP.bas + 2)
      .attr("stroke", couleur("--texte")).attr("stroke-dasharray", "4 3");
    svg.append("text").attr("x", xs).attr("y", Hp - 6).attr("text-anchor", "middle").attr("font-size", 10)
      .attr("fill", couleur("--texte-2")).text("seuil : 2/3");
    svg.append("line").attr("x1", x(100)).attr("x2", x(100)).attr("y1", margeP.haut - 4).attr("y2", Hp - margeP.bas + 2)
      .attr("stroke", couleur("--axe"));
    svg.append("text").attr("x", x(100) + 4).attr("y", Hp - 6).attr("font-size", 10)
      .attr("fill", couleur("--texte-2")).text("100 %");
    variantes.forEach((v, i) => {
      const yy = margeP.haut + i * ligne;
      const actif = String(v.debut) === String(r.d) && String(v.fin) === String(r.f);
      const ok = v.part_parc_pct >= 100 * SEUIL_PART;
      svg.append("text").attr("x", margeP.gauche - 6).attr("y", yy + ligne / 2 + 4).attr("text-anchor", "end")
        .attr("font-size", 11).attr("font-weight", actif ? 700 : 400)
        .attr("fill", couleur(actif ? "--texte" : "--texte-2")).text(LIBELLE_COURT[v.variante] ?? v.libelle);
      svg.append("rect").attr("x", x(0)).attr("y", yy + 6)
        .attr("width", Math.max(0, x(Math.min(130, v.part_parc_pct)) - x(0))).attr("height", ligne - 12).attr("rx", 2)
        .attr("fill", couleur("--serie-4")).attr("fill-opacity", actif ? 1 : 0.5)
        .attr("stroke", actif ? couleur("--texte") : "none").attr("stroke-width", 1.5);
      svg.append("text").attr("x", x(Math.min(130, v.part_parc_pct)) + 4).attr("y", yy + ligne / 2 + 4)
        .attr("font-size", 11).attr("font-weight", actif ? 700 : 400).attr("fill", couleur("--texte"))
        .text(`${fmt.pct0(v.part_parc_pct)} ${ok ? "✓" : "✗"}`);
    });
    const note = document.createElement("p");
    note.className = "controles-aide";
    note.textContent = "Au-dessus de 100 %, le parc a grandi plus vite que la production : le facteur de charge a baissé et freiné la hausse.";
    panneau.appendChild(note);
  }

  function corriger(source) {
    let d = +choixDebut.value, f = +choixFin.value;
    if (d >= f) {
      if (source === "debut") f = Math.min(ans[ans.length - 1], d + 1);
      else d = Math.max(ans[0], f - 1);
    }
    etat.debut = d; etat.fin = f;
    choixDebut.value = d; choixFin.value = f;
    dessiner();
  }
  choixDebut.addEventListener("change", () => corriger("debut"));
  choixFin.addEventListener("change", () => corriger("fin"));

  dessiner();
  surRedimensionnement(zone, dessiner);

  remplirTableau(
    figure.querySelector('[data-role="tableau"]'),
    annees,
    [
      { titre: "Année", valeur: (d) => String(d.annee) },
      { titre: "Production (GWh)", valeur: (d) => fmt.entier(d.production_gwh) },
      { titre: "Parc au 31/12 (MW)", valeur: (d) => fmt.entier(d.parc_31dec_mw) },
      { titre: "Parc en service (MW)", valeur: (d) => fmt.entier(d.parc_service_mw) },
      { titre: "Facteur de charge (%)", valeur: (d) => fmt.dec1(d.fc_pct) },
      { titre: "Production / an. préc.", valeur: (d) => (d.variation_production_pct == null ? "—" : fmt.signe1(d.variation_production_pct) + " %") },
      { titre: "Parc / an. préc.", valeur: (d) => (d.variation_parc_pct == null ? "—" : fmt.signe1(d.variation_parc_pct) + " %") },
      { titre: "FC / an. préc.", valeur: (d) => (d.variation_fc_pct == null ? "—" : fmt.signe1(d.variation_fc_pct) + " %") },
    ],
    "Production solaire, parc et facteur de charge, 2013-2025 (variations par rapport à l'année précédente)"
  );
}

function descriptionAnnee(p, debut) {
  const b = p.brut;
  return `${p.annee} : production ${fmt.dec2(b.production_gwh / 1000)} TWh (indice ${fmt.entier(p.production_gwh)}), ` +
    `parc en service ${fmt.entier(b.parc_service_mw)} MW (indice ${fmt.entier(p.parc_service_mw)}), ` +
    `facteur de charge ${fmt.dec1(b.fc_pct)} % (indice ${fmt.entier(p.fc_pct)}), base 100 en ${debut}.`;
}

function htmlAnnee(p, debut) {
  const b = p.brut;
  return `<strong>${p.annee}</strong> <span style="color:var(--texte-2)">(indice ${debut} = 100)</span><br>` +
    `Production : <b>${fmt.dec2(b.production_gwh / 1000)}</b> TWh · ${fmt.entier(p.production_gwh)}<br>` +
    `Parc en service : <b>${fmt.entier(b.parc_service_mw)}</b> MW · ${fmt.entier(p.parc_service_mw)}<br>` +
    `Facteur de charge : <b>${fmt.dec1(b.fc_pct)}</b> % · ${fmt.entier(p.fc_pct)}`;
}

/* =========================================================================
   Figure 5.2 — Plot : production réelle et production à facteur de charge médian
   ========================================================================= */

function figureProduction(figure, annees) {
  const zone = figure.querySelector('[data-role="graphique"]');
  const donnees = annees.map((a) => ({
    annee: a.annee, reel: a.production_gwh / 1000, median: a.production_fc_median_gwh / 1000,
    effet: a.effet_soleil_gwh / 1000, ecart: a.fc_ecart_mediane_pct, fc: a.fc_pct, parc: a.parc_service_mw,
  }));

  function dessiner() {
    const W = largeur(zone);
    zone.innerHTML = "";
    zone.appendChild(legende([
      { nom: "Production réelle", couleur: couleur("--serie-4") },
      { nom: "Avec un ensoleillement apparent ordinaire (trait)", couleur: couleur("--texte") },
    ]));
    zone.appendChild(Plot.plot(optionsPlot({
      width: W, height: 340, marginLeft: 44,
      ariaLabel: "Production solaire annuelle 2013-2025, réelle et à facteur de charge médian",
      ariaDescription: "La production passe de 0,8 TWh en 2013 à 7,5 TWh en 2025 et suit de près la production attendue avec un " +
        "ensoleillement apparent ordinaire ; écart le plus grand en 2024 (−0,9 TWh) et 2025 (−0,6 TWh).",
      x: { label: null, type: "band", tickFormat: (a) => (W < 560 ? `’${String(a).slice(2)}` : String(a)), padding: 0.2 },
      y: { label: "↑ TWh", grid: true, domain: [0, 8.5], tickFormat: fmt.entier },
      marks: [
        Plot.barY(donnees, { x: "annee", y: "reel", fill: couleur("--serie-4"), rx: 2 }),
        Plot.tickY(donnees, { x: "annee", y: "median", stroke: couleur("--texte"), strokeWidth: 2.5 }),
        Plot.text(donnees.filter((d) => Math.abs(d.effet) >= 0.3), {
          x: "annee", y: (d) => Math.max(d.reel, d.median), dy: -10,
          text: (d) => `${fmt.signe1(d.effet)} TWh`, fontSize: 11, fontWeight: 600, fill: couleur("--texte"),
        }),
        Plot.ruleY([0], { stroke: couleur("--axe") }),
        Plot.tip(donnees, Plot.pointerX({
          x: "annee", y: "reel",
          title: (d) => `${d.annee}\nProduction réelle : ${fmt.dec2(d.reel)} TWh\nAvec un ensoleillement apparent ordinaire : ${fmt.dec2(d.median)} TWh\n` +
            `Effet de l'ensoleillement apparent : ${fmt.signe1(d.effet)} TWh (${fmt.signe1(d.ecart)} %)`,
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
      { titre: "Année", valeur: (d) => String(d.annee) },
      { titre: "Production réelle (TWh)", valeur: (d) => fmt.dec2(d.reel) },
      { titre: "À facteur de charge médian (TWh)", valeur: (d) => fmt.dec2(d.median) },
      { titre: "Effet de l'ensoleillement apparent (TWh)", valeur: (d) => fmt.signe1(d.effet) },
      { titre: "Facteur de charge (%)", valeur: (d) => fmt.dec1(d.fc) },
    ],
    "Production solaire annuelle réelle et production qu'aurait donnée le parc de l'année avec le facteur de charge médian 2015-2025 (14,9 %)"
  );
}

/* =========================================================================
   Figure 5.3 — Plot : ensoleillement apparent mois par mois
   ========================================================================= */

function figureMois(figure, mois) {
  const zone = figure.querySelector('[data-role="graphique"]');
  const donnees = mois.filter((d) => d.annee >= 2015).map((d) => ({
    date: new Date(d.annee, d.num_mois - 1, 1), fin: new Date(d.annee, d.num_mois, 1),
    annee: d.annee, m: d.num_mois, ecart: d.fc_ecart_mediane_pct, fc: d.fc_pct, med: d.fc_mediane_mois_pct,
    prod: d.production_gwh, sens: d.fc_ecart_mediane_pct >= 0 ? "Plus que d'habitude" : "Moins que d'habitude",
  }));
  // moyenne d'avril à septembre de chaque année (la saison qui fait l'essentiel de la production)
  const etes = d3.rollups(donnees.filter((d) => d.m >= 4 && d.m <= 9), (v) => d3.mean(v, (d) => d.ecart), (d) => d.annee)
    .map(([annee, v]) => ({ annee, v, x1: new Date(annee, 3, 1), x2: new Date(annee, 9, 1) }));

  function dessiner() {
    const W = largeur(zone);
    zone.innerHTML = "";
    zone.appendChild(legende([
      { nom: "▲ Plus que d'habitude", couleur: couleur("--serie-4") },
      { nom: "▼ Moins que d'habitude", couleur: couleur("--texte-2") },
      { nom: "Moyenne d'avril à septembre (trait)", couleur: couleur("--texte") },
    ]));
    zone.appendChild(Plot.plot(optionsPlot({
      width: W, height: 320, marginLeft: 44,
      ariaLabel: "Écart du facteur de charge mensuel à la médiane du même mois, 2015-2025",
      ariaDescription: "Les écarts alternent sans tendance à la hausse ; étés les plus forts : 2018 (+12 %) et 2019 (+9 %) ; " +
        "les plus faibles : 2024 (−13 %) et 2025 (−11 %).",
      x: { label: null, type: "time", tickFormat: (d) => (W < 560 ? `’${String(d.getFullYear()).slice(2)}` : String(d.getFullYear())), ticks: d3.timeYear.every(1) },
      y: { label: "↑ écart à la normale du mois (%)", grid: true, domain: [-40, 60], tickFormat: (v) => fmt.signe1(v).replace(",0", "") },
      color: { domain: ["Plus que d'habitude", "Moins que d'habitude"], range: [couleur("--serie-4"), couleur("--texte-2")] },
      marks: [
        Plot.rect(donnees, { x1: "date", x2: "fin", y1: 0, y2: "ecart", fill: "sens", inset: 0.6 }),
        Plot.ruleY([0], { stroke: couleur("--texte") }),
        Plot.ruleY(etes, { x1: "x1", x2: "x2", y: "v", stroke: couleur("--texte"), strokeWidth: 2.5 }),
        Plot.tip(donnees, Plot.pointerX({
          x: (d) => new Date((+d.date + +d.fin) / 2), y: "ecart",
          title: (d) => `${MOIS_LONGS[d.m - 1]} ${d.annee}\nFacteur de charge : ${fmt.dec1(d.fc)} % (normale du mois : ${fmt.dec1(d.med)} %)\n` +
            `Écart : ${fmt.signe1(d.ecart)} %`,
        })),
      ],
    })));
  }
  dessiner();
  surRedimensionnement(zone, dessiner);

  remplirTableau(
    figure.querySelector('[data-role="tableau"]'),
    etes.map((e) => ({ ...e, mois: donnees.filter((d) => d.annee === e.annee) })),
    [
      { titre: "Année", valeur: (d) => String(d.annee) },
      { titre: "Avril-septembre", valeur: (d) => fmt.signe1(d.v) + " %" },
      ...d3.range(1, 13).map((m) => ({
        titre: MOIS_LONGS[m - 1].slice(0, 4) + (MOIS_LONGS[m - 1].length > 4 ? "." : ""),
        valeur: (d) => { const x = d.mois.find((o) => o.m === m); return x ? fmt.signe1(x.ecart) : "—"; },
      })),
    ],
    "Écart du facteur de charge de chaque mois à la médiane du même mois sur 2015-2025, en %"
  );
}
