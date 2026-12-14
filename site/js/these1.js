// Thèse 1 — « La Nouvelle-Aquitaine exporte de l'électricité grâce à ses énergies renouvelables »
//
// Figure 1.1 (D3 sur mesure) : production empilée par filière et consommation ;
//   interaction : retirer des filières pour tester l'export « sans » elles.
// Figure 1.2 (Observable Plot) : soldes réel / sans EnR / sans nucléaire.
// Figure 1.3 (Observable Plot) : carte de chaleur mois × heure, choix de l'année.

import {
  chargerCSV, fmt, FILIERES, couleur, legende, remplirTableau, largeur, surRedimensionnement,
  afficherBulle, afficherBulleSurElement, masquerBulle, optionsPlot, MOIS_COURTS, MOIS_LONGS,
} from "./commun.js";

const d3 = window.d3;
const Plot = window.Plot;

const DERNIERE_ANNEE = 2025; // 2026 incomplète (voir SOURCES.md)

export async function initThese1() {
  const [annuel, bilans, moisHeure] = await Promise.all([
    chargerCSV("eco2mix_annuel.csv"),
    chargerCSV("these1_bilans_annuels.csv"),
    chargerCSV("these1_mois_heure.csv"),
  ]);
  const annees = annuel.filter((d) => d.annee_complete && d.annee <= DERNIERE_ANNEE);

  figureBilan(document.getElementById("fig-t1-bilan"), annees);
  figureContrefactuel(document.getElementById("fig-t1-contrefactuel"), bilans);
  figureHeures(document.getElementById("fig-t1-heures"), moisHeure);
}

/* =========================================================================
   Figure 1.1 — D3 sur mesure
   ========================================================================= */

function figureBilan(figure, donnees) {
  const zone = figure.querySelector('[data-role="graphique"]');
  const zoneFilieres = figure.querySelector('[data-role="filieres"]');
  const resume = figure.querySelector('[data-role="resume"]');
  const lecture = figure.querySelector('[data-role="lecture"]');

  // Données en TWh
  const lignes = donnees.map((d) => {
    const o = { annee: d.annee, conso: d.consommation_gwh / 1000 };
    for (const f of FILIERES) o[f.cle] = d[`${f.cle}_gwh`] / 1000;
    return o;
  });

  // État : filières comptées
  const actives = new Set(FILIERES.map((f) => f.cle));

  // Cases à cocher (une par filière, avec sa couleur)
  for (const f of FILIERES) {
    const label = document.createElement("label");
    const input = document.createElement("input");
    input.type = "checkbox";
    input.checked = true;
    input.value = f.cle;
    input.addEventListener("change", () => {
      input.checked ? actives.add(f.cle) : actives.delete(f.cle);
      dessiner();
    });
    const pastille = document.createElement("span");
    pastille.className = "pastille";
    pastille.style.background = couleur(f.varCss);
    pastille.setAttribute("aria-hidden", "true");
    label.append(input, pastille, `${f.nom}${f.enr ? " (EnR)" : ""}`);
    zoneFilieres.appendChild(label);
  }

  // Raccourcis
  figure.querySelectorAll("[data-preset]").forEach((bouton) => {
    bouton.addEventListener("click", () => {
      const p = bouton.dataset.preset;
      actives.clear();
      for (const f of FILIERES) {
        if (p === "tout" || (p === "sans-enr" && !f.enr) || (p === "sans-nucleaire" && f.cle !== "nucleaire")) {
          actives.add(f.cle);
        }
      }
      zoneFilieres.querySelectorAll("input").forEach((i) => (i.checked = actives.has(i.value)));
      dessiner();
    });
  });

  // Échelle verticale FIXE (production totale maximale) : la hauteur des barres
  // reste comparable quand on retire des filières.
  const maxY = d3.max(lignes, (d) => Math.max(d.conso, d3.sum(FILIERES, (f) => d[f.cle])));

  function dessiner() {
    const filieres = FILIERES.filter((f) => actives.has(f.cle));
    const calc = lignes.map((d) => {
      const prod = d3.sum(filieres, (f) => d[f.cle]);
      return { ...d, prod, solde: prod - d.conso };
    });

    // Résumé (annoncé aux lecteurs d'écran)
    const nbExport = calc.filter((d) => d.solde > 0).length;
    const nomSelection = libelleSelection(filieres);
    resume.textContent = `${nomSelection} : la région exporterait ${nbExport} année${nbExport > 1 ? "s" : ""} sur ${calc.length}.`;
    lecture.textContent = lectureBilan(calc, filieres);

    // Dimensions
    const W = largeur(zone);
    const marge = { haut: 16, droite: 16, bas: 52, gauche: 48 };
    const H = 380;
    const x = d3.scaleBand().domain(calc.map((d) => d.annee)).range([marge.gauche, W - marge.droite]).padding(0.28);
    const y = d3.scaleLinear().domain([0, maxY]).nice().range([H - marge.bas, marge.haut]);

    zone.innerHTML = "";
    zone.appendChild(legende([
      ...filieres.map((f) => ({ nom: f.nom, couleur: couleur(f.varCss) })),
      { nom: "Consommation", couleur: "transparent", contour: couleur("--texte") },
    ]));

    const svg = d3.select(zone).append("svg")
      .attr("viewBox", `0 0 ${W} ${H}`)
      .attr("width", W)
      .attr("role", "group")
      .attr("aria-labelledby", "fig-t1-bilan-titre");
    svg.append("desc").text(
      "Barres empilées de la production par filière pour chaque année de 2013 à 2025, avec la consommation en trait. " +
      "Chaque année est atteignable avec la touche Tab."
    );

    // Grille et axe Y
    svg.append("g")
      .attr("transform", `translate(${marge.gauche},0)`)
      .call(d3.axisLeft(y).ticks(6).tickSize(-(W - marge.gauche - marge.droite)).tickFormat((v) => fmt.entier(v)))
      .call((g) => g.select(".domain").remove())
      .call((g) => g.selectAll(".tick line").attr("stroke", couleur("--grille")))
      .call((g) => g.selectAll("text").attr("fill", couleur("--texte-2")))
      .call((g) => g.append("text")
        .attr("x", -marge.gauche).attr("y", marge.haut - 4)
        .attr("fill", couleur("--texte-2")).attr("text-anchor", "start")
        .text("TWh"));

    // Une colonne par année
    const colonnes = svg.append("g").selectAll("g").data(calc).join("g")
      .attr("tabindex", 0)
      .attr("role", "img")
      .attr("aria-label", (d) => descriptionAnnee(d, filieres));

    // Zone de survol plus large que la barre
    colonnes.append("rect")
      .attr("x", (d) => x(d.annee) - (x.step() * x.paddingInner()) / 2)
      .attr("width", x.step())
      .attr("y", marge.haut).attr("height", H - marge.bas - marge.haut)
      .attr("fill", "transparent");

    // Segments empilés (2 px d'écart entre segments)
    colonnes.each(function (d) {
      let base = 0;
      const g = d3.select(this);
      filieres.forEach((f, i) => {
        const v = d[f.cle];
        const y0 = y(base), y1 = y(base + v);
        const h = Math.max(0, y0 - y1 - (i > 0 ? 2 : 0));
        if (h > 0) {
          g.append("rect")
            .attr("x", x(d.annee)).attr("width", x.bandwidth())
            .attr("y", y1).attr("height", h)
            .attr("rx", i === filieres.length - 1 ? 3 : 0)
            .attr("fill", couleur(f.varCss));
        }
        base += v;
      });
      // Cadre de focus
      g.append("rect").attr("class", "marque-cadre")
        .attr("x", x(d.annee) - 3).attr("width", x.bandwidth() + 6)
        .attr("y", marge.haut).attr("height", H - marge.bas - marge.haut)
        .attr("fill", "none").attr("stroke", "none").attr("rx", 4);
    });

    // Consommation : trait horizontal par année + ligne pointillée qui les relie
    const ligneConso = d3.line().x((d) => x(d.annee) + x.bandwidth() / 2).y((d) => y(d.conso));
    svg.append("path").datum(calc)
      .attr("d", ligneConso).attr("fill", "none")
      .attr("stroke", couleur("--texte")).attr("stroke-width", 1.5).attr("stroke-dasharray", "3 3")
      .attr("pointer-events", "none");
    svg.append("g").attr("pointer-events", "none").selectAll("line").data(calc).join("line")
      .attr("x1", (d) => x(d.annee) - 4).attr("x2", (d) => x(d.annee) + x.bandwidth() + 4)
      .attr("y1", (d) => y(d.conso)).attr("y2", (d) => y(d.conso))
      .attr("stroke", couleur("--texte")).attr("stroke-width", 2.5);

    // Axe X : année + export (▲) / import (▼), en texte : l'information ne repose pas sur la couleur
    const axeX = svg.append("g").attr("transform", `translate(0,${H - marge.bas})`);
    axeX.append("line")
      .attr("x1", marge.gauche).attr("x2", W - marge.droite)
      .attr("stroke", couleur("--axe"));
    const etiq = axeX.selectAll("g").data(calc).join("g")
      .attr("transform", (d) => `translate(${x(d.annee) + x.bandwidth() / 2},0)`)
      .attr("aria-hidden", "true");
    etiq.append("text").attr("y", 16).attr("text-anchor", "middle")
      .attr("fill", couleur("--texte-2")).attr("font-size", 12)
      .text((d) => (W < 560 ? `’${String(d.annee).slice(2)}` : d.annee));
    etiq.append("text").attr("y", 34).attr("text-anchor", "middle")
      .attr("font-size", 12).attr("font-weight", 600)
      .attr("fill", (d) => (d.solde > 0 ? couleur("--statut-ok") : couleur("--statut-non")))
      .text((d) => (d.solde > 0 ? "▲ exp." : "▼ imp."));

    // Infobulle : souris et clavier
    colonnes
      .on("pointerenter pointermove", (ev, d) => afficherBulle(htmlAnnee(d, filieres), ev.clientX, ev.clientY))
      .on("pointerleave blur", masquerBulle)
      .on("focus", function (ev, d) { afficherBulleSurElement(htmlAnnee(d, filieres), this); });

    // Tableau
    remplirTableau(
      figure.querySelector('[data-role="tableau"]'),
      calc,
      [
        { titre: "Année", valeur: (d) => d.annee },
        ...FILIERES.map((f) => ({ titre: f.nom, valeur: (d) => fmt.dec1(d[f.cle]) })),
        { titre: "Consommation", valeur: (d) => fmt.dec1(d.conso) },
        { titre: `Solde (${libelleSelection(filieres).toLowerCase()})`, valeur: (d) => fmt.signe1(d.solde) },
      ],
      "Production par filière, consommation et solde, en TWh (solde positif = export)"
    );
  }

  dessiner();
  surRedimensionnement(zone, dessiner);
}

function libelleSelection(filieres) {
  if (filieres.length === FILIERES.length) return "Avec toutes les filières";
  if (filieres.length === 0) return "Sans aucune filière";
  const manquantes = FILIERES.filter((f) => !filieres.includes(f));
  const enr = FILIERES.filter((f) => f.enr);
  if (manquantes.length === enr.length && manquantes.every((f) => f.enr)) return "Sans les renouvelables";
  return "Sans " + manquantes.map((f) => f.nom.toLowerCase()).join(", ");
}

function descriptionAnnee(d, filieres) {
  const detail = filieres.map((f) => `${f.nom} ${fmt.dec1(d[f.cle])}`).join(", ");
  const sens = d.solde > 0 ? `export de ${fmt.dec1(d.solde)}` : `import de ${fmt.dec1(-d.solde)}`;
  return `${d.annee} : production ${fmt.dec1(d.prod)} TWh (${detail}), consommation ${fmt.dec1(d.conso)} TWh, ${sens} TWh.`;
}

function htmlAnnee(d, filieres) {
  const lignes = filieres.slice().reverse().map((f) =>
    `<tr><td><span class="pastille" style="background:${couleur(f.varCss)}"></span> ${f.nom}</td><td>${fmt.dec1(d[f.cle])}</td></tr>`
  ).join("");
  const sens = d.solde > 0 ? "▲ Export" : "▼ Import";
  return `<strong>${d.annee}</strong><table>${lignes}
    <tr><td>Production comptée</td><td><b>${fmt.dec1(d.prod)}</b></td></tr>
    <tr><td>Consommation</td><td><b>${fmt.dec1(d.conso)}</b></td></tr>
    <tr><td>${sens}</td><td><b>${fmt.dec1(Math.abs(d.solde))}</b></td></tr></table>
    <span style="color:var(--texte-2)">en TWh</span>`;
}

function lectureBilan(calc, filieres) {
  const imports = calc.filter((d) => d.solde <= 0).map((d) => d.annee);
  if (filieres.length === FILIERES.length) {
    return "Lecture : la production dépasse la consommation toutes les années sauf 2022, quand l'arrêt de réacteurs " +
      "nucléaires (corrosion sous contrainte) a fait passer la région en import. Le nucléaire, en bas, atteint " +
      "presque à lui seul le trait de consommation.";
  }
  if (imports.length === 0) return "Lecture : même sans ces filières, la production dépasse la consommation toutes les années.";
  if (imports.length === calc.length) return "Lecture : sans ces filières, la production n'atteint jamais la consommation : la région importerait toutes les années.";
  return `Lecture : sans ces filières, la région importerait en ${listeAnnees(imports)}.`;
}

function listeAnnees(a) {
  return a.length === 1 ? String(a[0]) : `${a.slice(0, -1).join(", ")} et ${a[a.length - 1]}`;
}

/* =========================================================================
   Figure 1.2 — Observable Plot : bilans contrefactuels
   ========================================================================= */

function figureContrefactuel(figure, bilans) {
  const zone = figure.querySelector('[data-role="graphique"]');
  const series = [
    { cle: "solde_reel_gwh", nom: "Solde réel", couleur: couleur("--texte"), symbole: "circle" },
    { cle: "solde_sans_enr_gwh", nom: "Sans les renouvelables", couleur: couleur("--serie-1"), symbole: "square" },
    { cle: "solde_sans_nucleaire_gwh", nom: "Sans le nucléaire", couleur: couleur("--serie-3"), symbole: "triangle" },
  ];
  const long = bilans.flatMap((d) => series.map((s) => ({ annee: d.annee, serie: s.nom, twh: d[s.cle] / 1000 })));
  const echelleCouleur = { domain: series.map((s) => s.nom), range: series.map((s) => s.couleur) };
  const echelleSymbole = { domain: series.map((s) => s.nom), range: series.map((s) => s.symbole) };

  function dessiner() {
    const W = largeur(zone);
    zone.innerHTML = "";
    zone.appendChild(legende(series.map((s) => ({ nom: s.nom, couleur: s.couleur }))));
    const graphique = Plot.plot(optionsPlot({
      width: W, height: 360,
      marginLeft: 48, marginRight: W < 560 ? 16 : 130,
      ariaLabel: "Soldes annuels 2013-2025 : réel, sans renouvelables, sans nucléaire",
      ariaDescription: "Le solde réel est positif sauf en 2022 ; sans renouvelables, il est négatif 8 années sur 13 ; sans nucléaire, il est toujours très négatif.",
      x: { label: null, tickFormat: (d) => String(d), ticks: W < 560 ? 5 : 13 },
      y: { label: "TWh", grid: true, tickFormat: fmt.entier },
      color: echelleCouleur,
      symbol: echelleSymbole,
      marks: [
        Plot.ruleY([0], { stroke: couleur("--texte-2"), strokeWidth: 1.5 }),
        Plot.text([{ y: 2.5, t: "export ↑" }, { y: -2.5, t: "import ↓" }], {
          x: () => 2013, y: "y", text: "t", textAnchor: "start", dx: 6, fill: couleur("--texte-2"), fontSize: 11,
        }),
        Plot.line(long, { x: "annee", y: "twh", stroke: "serie", strokeWidth: 2 }),
        Plot.dot(long, { x: "annee", y: "twh", stroke: "serie", fill: couleur("--fond-graphique"), symbol: "serie", r: 4, strokeWidth: 2 }),
        W >= 560 ? Plot.text(long.filter((d) => d.annee === 2025), {
          x: "annee", y: "twh", text: "serie", fill: couleur("--texte"), textAnchor: "start", dx: 10, fontSize: 11,
        }) : null,
        Plot.tip(long, Plot.pointer({
          x: "annee", y: "twh",
          title: (d) => `${d.annee} — ${d.serie}\n${d.twh > 0 ? "Export" : "Import"} : ${fmt.dec1(Math.abs(d.twh))} TWh`,
        })),
      ],
    }));
    zone.appendChild(graphique);
  }
  dessiner();
  surRedimensionnement(zone, dessiner);

  remplirTableau(
    figure.querySelector('[data-role="tableau"]'),
    bilans,
    [
      { titre: "Année", valeur: (d) => d.annee },
      ...series.map((s) => ({ titre: s.nom, valeur: (d) => fmt.signe1(d[s.cle] / 1000) })),
      { titre: "Renouvelables / conso.", valeur: (d) => fmt.pct0(d.couverture_enr_pct) },
      { titre: "Nucléaire / conso.", valeur: (d) => fmt.pct0(d.couverture_nucleaire_pct) },
    ],
    "Solde production − consommation, en TWh (positif = export), et couverture de la consommation"
  );
}

/* =========================================================================
   Figure 1.3 — Observable Plot : carte de chaleur mois × heure
   ========================================================================= */

function figureHeures(figure, donnees) {
  const zone = figure.querySelector('[data-role="graphique"]');
  const choixAnnee = figure.querySelector('[data-role="annee"]');
  const choixIndic = figure.querySelector('[data-role="indicateur"]');
  const lecture = figure.querySelector('[data-role="lecture"]');

  const annees = [...new Set(donnees.map((d) => d.annee))].sort();
  for (const a of annees) choixAnnee.add(new Option(a, a, false, a === DERNIERE_ANNEE));
  const libelles = {
    pct_temps_export_grace_enr: "Temps où l'export n'existe que grâce aux renouvelables",
    pct_temps_export: "Temps où la région exporte",
  };

  function dessiner() {
    const annee = +choixAnnee.value;
    const indic = choixIndic.value;
    const lignes = donnees.filter((d) => d.annee === annee);
    const W = largeur(zone);
    const moyenne = d3.sum(lignes, (d) => d[indic] * d.nb_pas) / d3.sum(lignes, (d) => d.nb_pas);
    const max = d3.greatest(lignes, (d) => d[indic]);

    zone.innerHTML = "";
    const graphique = Plot.plot(optionsPlot({
      width: W, height: 380, marginLeft: 52, marginBottom: 40,
      ariaLabel: `${libelles[indic]}, en ${annee}, par mois et heure`,
      ariaDescription: `Moyenne sur l'année : ${fmt.pct0(moyenne)}. Maximum : ${fmt.pct0(max[indic])} en ${MOIS_LONGS[max.mois - 1]} vers ${max.heure} h.`,
      padding: 0.04,
      x: { label: "Heure de la journée (heure de Paris) →", tickFormat: (h) => `${h} h`, ticks: 8, labelAnchor: "right" },
      y: { label: null, tickFormat: (m) => MOIS_COURTS[m - 1], domain: d3.range(1, 13) },
      color: {
        type: "linear", domain: [0, 100], range: [couleur("--seq-0"), couleur("--seq-1")], interpolate: "hcl",
        legend: true, label: `${libelles[indic]} (%)`, tickFormat: (v) => `${v}`, width: Math.min(360, W - 20),
      },
      marks: [
        Plot.cell(lignes, {
          x: "heure", y: "mois", fill: indic, inset: 0.5,
          tip: true,
          title: (d) => `${MOIS_LONGS[d.mois - 1]} ${annee}, ${d.heure} h – ${d.heure + 1} h\n` +
            `Région en export : ${fmt.pct0(d.pct_temps_export)} du temps\n` +
            `Export grâce aux renouvelables : ${fmt.pct0(d.pct_temps_export_grace_enr)} du temps`,
        }),
      ],
    }));
    zone.appendChild(graphique);

    lecture.textContent = `Lecture : en ${annee}, ${indic === "pct_temps_export"
      ? `la région exporte ${fmt.pct0(moyenne)} du temps`
      : `l'export n'existe que grâce aux renouvelables ${fmt.pct0(moyenne)} du temps`} ; ` +
      `au plus haut, ${fmt.pct0(max[indic])} en ${MOIS_LONGS[max.mois - 1]} entre ${max.heure} h et ${max.heure + 1} h.` +
      (indic === "pct_temps_export_grace_enr" ? " Les cases foncées en milieu de journée, au printemps et en été, sont la marque du solaire." : "");

    remplirTableau(
      figure.querySelector('[data-role="tableau"]'),
      d3.range(1, 13).map((m) => ({ mois: m, valeurs: lignes.filter((d) => d.mois === m).sort((a, b) => a.heure - b.heure) })),
      [
        { titre: "Mois", valeur: (d) => MOIS_LONGS[d.mois - 1] },
        ...d3.range(24).map((h) => ({ titre: `${h} h`, valeur: (d) => fmt.entier(d.valeurs[h]?.[indic] ?? NaN) })),
      ],
      `${libelles[indic]}, en % des demi-heures, ${annee}`
    );
  }

  choixAnnee.addEventListener("change", dessiner);
  choixIndic.addEventListener("change", dessiner);
  dessiner();
  surRedimensionnement(zone, dessiner);
}
