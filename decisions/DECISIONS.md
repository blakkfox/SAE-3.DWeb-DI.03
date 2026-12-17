# Journal général des décisions

## Index des journaux

- [Thèse 1](these-1.md)
- [Thèse 2](these-2.md)
- [Thèse 3](these-3.md)
- [Thèse 4](these-4.md)
- [Thèse 5](these-5.md)

## Décisions communes

Chaque entrée est numérotée, horodatée et écrite avant sa mise en œuvre.

### D-01 — 2026-12-08 09:36 — Sources retenues : éCO2mix comme source unique pour l'électricité

- **Décision :** retenir trois jeux de données ODRÉ pour la Nouvelle-Aquitaine (code région 75) :
  1. `eco2mix-regional-cons-def` (RTE) : **seule source** pour la consommation, la production par filière et les échanges, à toutes les échelles de temps. Les totaux annuels sont recalculés en additionnant les demi-heures.
  2. `temperature-quotidienne-regionale` (Weathernews France) : la température, absente d'éCO2mix. *Remplacé par `temperature-quotidienne-departementale` (D-02).*
  3. `parc-region-annuel-production-filiere` (RTE) : la puissance installée, absente d'éCO2mix.

  Le jeu `prod-region-annuelle-filiere` est retiré.
- **Alternatives écartées :**
  - *Garder `prod-region-annuelle-filiere` pour les totaux annuels* (série officielle révisée, depuis 2008) : écartée, car elle reprend la même grandeur qu'éCO2mix à une autre échelle de temps. La garder obligeait à manier deux sources pour la production et à justifier une règle de répartition (« annuel ici, infra-annuel là »).
  - *`prod-region-annuelle-enr`, `consommation-annuelle-brute-regionale`, `fc-tc-regionaux-mensuels-enr`, `parc-regional-annuel-prod-eolien-solaire`* : écartés comme doublons (mêmes valeurs, ou valeurs recalculables à partir des trois jeux retenus). Voir `SOURCES.md`.
- **Raison :** une seule source de vérité pour l'électricité, homogène du pas de 30 minutes jusqu'à l'année, et un raisonnement plus simple à défendre.
- **Conséquences acceptées (à signaler dans les limites du récit) :**
  - L'**hydraulique** est environ 15 % plus basse dans éCO2mix que dans le bilan annuel officiel de **2014 à 2020** (par exemple 4 121 contre 4 805 GWh en 2014). Cela sous-estime légèrement les renouvelables sur cette période, ce qui compte surtout pour la thèse 1.
  - Le **solaire 2022-2024** n'intègre pas la révision de RTE sur l'autoconsommation (par exemple 4 702 GWh dans éCO2mix contre 4 810 GWh dans le bilan révisé pour 2022, soit environ 2 %).
  - Pas de données de production **avant 2013**.
  - Le nucléaire, l'éolien et le solaire concordent à 1 à 2 % près avec le bilan officiel : l'impact sur les thèses 4 et 5 est faible.

### D-02 — 2026-12-10 12:50 — Température : jeu départemental au lieu du jeu régional

- **Décision :** remplacer `temperature-quotidienne-regionale` par `temperature-quotidienne-departementale` (Weathernews France, ODRÉ), filtré sur les 12 départements de la Nouvelle-Aquitaine. Pour la jointure avec la consommation régionale d'éCO2mix, la température « région » d'un jour est la **moyenne simple des 12 départements** (un jour incomplet serait laissé vide). Les valeurs par département sont gardées pour les visualisations (`temperature_departements_mensuelle.csv`).
- **Alternatives écartées :**
  - *Garder le jeu régional* : une seule moyenne pour toute la région, méthode d'agrégation non documentée, 37 jours manquants. Seul avantage : il commence en 2016.
  - *Stations Météo-France (data.gouv.fr)* : méthode transparente et historique long, mais ce sont des stations, pas des moyennes départementales ; il faudrait les choisir et les agréger nous-mêmes.
  - *Moyenne pondérée par la population* : plus proche de la consommation (la Gironde pèse environ un quart des habitants), mais demande une source de plus (INSEE). **À valider par l'équipe.**
- **Raison :** voir les écarts réels entre départements (en moyenne 5,1 °C entre le plus froid et le plus chaud un même jour) et rendre la moyenne régionale transparente, calculée par l'équipe. Série complète, sans jour manquant.
- **Conséquences acceptées :**
  - La thèse 3 est étudiée sur **2018-2025** (8 ans) au lieu de 2016-2025.
  - La moyenne simple des départements est en moyenne 0,24 °C plus basse que l'ancienne série régionale ; les valeurs de température et de degrés-jours de `data/processed/` changent en conséquence.

### D-03 — 2026-12-14 10:00 — Socle technique du site

- **Décision (validée par l'équipe en D-04) :** site statique dans `site/`, sans étape de compilation : HTML, CSS et
  JavaScript (modules ES). Graphiques sur mesure en **D3.js v7** (au moins deux, exigence du sujet : figures 1.1 et
  2.2), les autres en **Observable Plot** (construit sur D3). Les deux bibliothèques sont copiées dans `site/vendor/`
  plutôt que chargées depuis un CDN. Les tables utilisées sont recopiées de `data/processed/` dans `site/data/` par
  `scripts/copier_donnees_site.py`. Couleurs définies une seule fois, en variables CSS (palette validée pour le
  daltonisme, clair et sombre).
- **Alternatives écartées :**
  - *Framework (React, Vue, Svelte) ou générateur (Vite, Observable Framework)* : une étape de compilation en plus,
    sans besoin réel pour un récit d'une page.
  - *Bibliothèque de graphiques seule (Chart.js, ECharts)* : ne satisfait pas l'exigence de deux visualisations sur
    mesure et contrôle moins finement l'accessibilité (focus clavier sur les marques).
  - *Lire `../data/processed/` directement* : impossible si seul `site/` est publié.
  - *Charger D3 et Plot depuis un CDN* : le site ne marcherait plus hors ligne (soutenance, réseau de l'IUT).
- **Raison :** un site qui s'ouvre partout avec un simple serveur statique, et un code lisible par toute l'équipe.

### D-04 — 2026-12-17 20:00 — Validation des cinq thèses par l'équipe

- **Décision :** l'équipe valide l'ensemble : les **énoncés** des cinq thèses tels qu'écrits dans les journaux, leurs
  **seuils** et leurs **verdicts** — thèse 1 nuancée (T1-05, T1-08), thèse 2 confirmée (T2-04, T2-07), thèse 3
  confirmée (T3-07, T3-08), thèse 4 confirmée (T4-05), thèse 5 confirmée (T5-04) —, ainsi que le socle du site (D-03).
  Les mentions « à valider » / « à confirmer » sont retirées des statuts, des sections de verdict, du site et du bilan ;
  celles des entrées datées sont laissées telles quelles, comme trace de l'historique.
- **Alternatives écartées :** aucune (décision de l'équipe à la suite du second audit).
- **Points de vigilance gardés dans le récit :** thèse 1, la marge du nucléaire est un plafond observé (2019), pas une
  production atteignable chaque année, et 2022 en est exclue ; thèse 3, verdict de justesse (rapport chaleur / froid
  0,29, intervalle 0,25 à 0,33, limite 1/3) ; thèse 5, le facteur de charge est un ensoleillement *apparent*.
