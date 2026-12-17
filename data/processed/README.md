# Données préparées — Nouvelle-Aquitaine (région 75)

Générées par `python3 scripts/preparer_donnees.py` à partir de `data/raw/`
(téléchargées avec `bash scripts/telecharger_donnees.sh`, source ODRÉ / RTE).
Ne pas modifier ces fichiers à la main : relancer le script.

Sources (voir [`SOURCES.md`](../../SOURCES.md) et la décision [D-01](../../decisions/DECISIONS.md)) :
éCO2mix est la **seule source pour l'électricité** (production, consommation, échanges, à toutes les
échelles de temps : les totaux annuels sont des sommes de demi-heures) ; le parc installé vient de
`parc-region-annuel-production-filiere` ; la température de `temperature-quotidienne-departementale`
(12 départements, décision [D-02](../../decisions/DECISIONS.md)).

Conventions : CSV séparés par des virgules, point décimal, UTF-8 ; énergie en
**GWh**, puissance en **MW**, températures en **°C**, pourcentages en **%** ;
cellule vide = donnée absente. Échanges : négatif = la région **exporte**.

## Fichiers

| Fichier | Grain | Période | Usage typique |
|---|---|---|---|
| `bilan_annuel.csv` | 1 ligne / année complète | 2013 → 2025 (climat dès 2018) | évolutions, mix, parc, indicateurs, conso vs climat |
| `production_annuelle_long.csv` | année × filière | 2013 → 2025 | aires empilées, barres groupées (format « tidy » pour D3 / Observable Plot) |
| `eco2mix_journalier.csv` | 1 ligne / jour | 2013-01-01 → 2026-08-31 (températures dès 2018) | calendrier thermique, conso vs température, records |
| `eco2mix_mensuel.csv` | 1 ligne / mois | 2013-01 → 2026-08 (températures dès 2018-01) | saisonnalité, température mensuelle |
| `eco2mix_annuel.csv` | 1 ligne / année | 2013 → 2026 (2026 incomplète) | sommes annuelles, 2026 incluse (repérée par `annee_complete`) |
| `profil_horaire.csv` | année × mois × heure | 2013 → 2026 | courbes de charge types (ex. « cloche » solaire de juillet) |
| `temperature_departements_mensuelle.csv` | mois × département | 2018-01 → 2026-11 | écarts de température entre départements, carte |
| `region_nouvelle-aquitaine.geojson` | 1 polygone | — | carte / fond de contexte |
| `these1_bilans_annuels.csv` | 1 ligne / année | 2013 → 2025 | thèse 1 : solde réel et soldes « sans EnR » / « sans nucléaire » |
| `these1_decomposition.csv` | 1 ligne / étape | 2013 → 2025 | thèse 1 : cascade de la variation du solde |
| `these1_pas30_annuel.csv` | 1 ligne / année | 2013 → 2025 | thèse 1 : part du temps en export, part dépendant des EnR |
| `these1_mois_heure.csv` | année × mois × heure | 2013 → 2025 | thèse 1 : carte de chaleur des heures d'export |
| `these2_saisons.csv` | 1 ligne / couple été N – hiver N-N+1 | 2013 → 2025-2026 | thèse 2 : consommation par jour hiver / été, rapports I1 à I4, part des jours d'hiver au-dessus du seuil |
| `these2_sensibilite_seuil.csv` | 1 ligne / seuil (1,00 → 2,00) | — | thèse 2 : nombre d'années validées par indicateur, verdict selon le seuil |
| `these2_mois_moyen.csv` | année × mois | 2013 → 2025 | thèse 2 : courbe de saisonnalité (consommation moyenne par jour) |
| `these2_jours.csv` | 1 ligne / jour d'hiver ou d'été | 2013 → 2026 | thèse 2 : histogrammes des jours d'hiver et d'été |
| `these3_jours.csv` | 1 ligne / jour | 2018-01-01 → 2026-08-31 | thèse 3 : nuage température × consommation (brute, corrigée du jour de la semaine et des fériés, modèle) ; 2026 = contrôle |
| `these3_bascules.csv` | 1 ligne / température de bascule (10 → 20 °C) | 2018 → 2025 | thèse 3 : coefficients du modèle en coude, R², corrélation, part des jours sous la bascule, verdict |
| `these3_annees.csv` | 1 ligne / année | 2018 → 2025 | thèse 3 : effet du froid et de la chaleur par année, part de la consommation due au froid |
| `these3_mois.csv` | 1 ligne / mois (puis / hiver) | 2018 → 2025 | thèse 3 : pente consommation / température à l'intérieur de chaque mois |
| `these3_sensibilite_seuils.csv` | seuil de corrélation × seuil d'étendue | — | thèse 3 : verdict selon les seuils de décision |
| `these4_annees.csv` | 1 ligne / année | 2013 → 2025 | thèse 4 : production par filière, consommation, solde, nucléaire (écart à la médiane des autres années, facteur de charge, parc), part du temps en import |
| `these4_references.csv` | 1 ligne / référence × étape | 2022 face aux autres années | thèse 4 : cascade du solde, de l'« année normale » à 2022 |
| `these4_contrefactuels.csv` | 1 ligne / référence | 2022 face aux autres années | thèse 4 : part de la bascule due au nucléaire, soldes contrefactuels (nucléaire normal, nucléaire de 2022 seul, autres causes seules) |
| `these4_mois.csv` | 1 ligne / mois | 2013-01 → 2025-12 | thèse 4 : nucléaire et solde mensuels, plage et médiane du même mois les autres années (2022 exclue) |
| `these4_sensibilite.csv` | seuil de chute × seuil de part | — | thèse 4 : verdict selon les seuils de décision |
| `these5_annees.csv` | 1 ligne / année | 2013 → 2025 | thèse 5 : production solaire, parc (31/12 et en service), facteur de charge, production à facteur de charge médian, décomposition de la variation annuelle (parc / facteur de charge) |
| `these5_variantes.csv` | 1 ligne / variante de bornes | 2013 → 2025 | thèse 5 : rapports de production, de parc et de facteur de charge, part du parc dans la hausse, contrefactuels, critères C1 à C4 |
| `these5_mois.csv` | 1 ligne / mois | 2013-01 → 2025-12 | thèse 5 : facteur de charge mensuel (parc interpolé), écart à la médiane du même mois (2015-2025) |
| `these5_controle_parc.csv` | 1 ligne / année | 2020 → 2025 | thèse 5 : puissance déduite du taux de charge éCO2mix face au parc de la source 3 |
| `these5_sensibilite.csv` | 1 ligne / valeur d'un seuil | — | thèse 5 : verdict quand on fait varier un seuil à la fois |
| `justification_seuils.csv` | 1 ligne / repère | — | thèses 1 à 5 : grandeurs mesurées qui situent chaque seuil de décision (variation ordinaire, bruit de mesure, pente du plateau…), produites par `python3 scripts/justifier_seuils.py` |

Les tables `these1_*` sont produites par `python3 scripts/analyser_these1.py` (après `preparer_donnees.py`) ;
définitions dans l'en-tête du script et dans [`decisions/these-1.md`](../../decisions/these-1.md).
Les tables `these2_*` sont produites par `python3 scripts/analyser_these2.py` (seuil principal 1,25, modifiable en
argument) ; définitions dans l'en-tête du script et dans [`decisions/these-2.md`](../../decisions/these-2.md).
Les tables `these3_*` sont produites par `python3 scripts/analyser_these3.py` ; définitions dans l'en-tête du script et
dans [`decisions/these-3.md`](../../decisions/these-3.md).
Les tables `these4_*` sont produites par `python3 scripts/analyser_these4.py` (après `analyser_these1.py`, dont elle
reprend la part du temps en export) ; définitions dans l'en-tête du script et dans
[`decisions/these-4.md`](../../decisions/these-4.md).
Les tables `these5_*` sont produites par `python3 scripts/analyser_these5.py` ; définitions dans l'en-tête du script et
dans [`decisions/these-5.md`](../../decisions/these-5.md).

## Colonnes principales

### `bilan_annuel.csv`
- `prod_<filiere>_gwh` : production annuelle, somme éCO2mix (filières : nucleaire, thermique, hydraulique, eolien, solaire, bioenergies).
- `conso_electricite_gwh`, `echanges_gwh` : consommation et solde des échanges, sommes éCO2mix.
- `parc_<filiere>_mw` : puissance installée au 31/12 ; `parc_moyen_<filiere>_mw` : moyenne du 31/12 de N-1 et de N
  (parc « en service » pendant l'année).
- `tmoy` (moyenne des jours), `dju_chauffage`, `dju_climatisation` (sommes annuelles) : climat de l'année,
  rempli seulement si tous les jours ont une température (2018 → 2025), vide avant.
- **Calculées :** `prod_totale_gwh` ; `prod_enr_gwh` (hydro + éolien + solaire + bioénergies) ;
  `part_enr_production_pct`, `part_nucleaire_production_pct` ; `couverture_conso_par_prod_pct` et
  `couverture_conso_par_enr_pct` (production / consommation) ; `solde_export_gwh` (production − consommation) ;
  `fc_<filiere>_pct` = production / (parc **moyen** × heures de l'année).

### `eco2mix_journalier.csv` / `eco2mix_mensuel.csv` / `eco2mix_annuel.csv`
- `<filiere>_gwh`, `consommation_gwh`, `production_totale_gwh`, `production_enr_gwh`, `echanges_gwh`
  = Σ puissance (MW) × 0,5 h / 1000.
- `pointe_conso_mw` / `creux_conso_mw` : max / min de la consommation sur la période (pas 30 min).
- `taux_couverture_enr_pct`, `taux_couverture_prod_pct` : production (EnR / totale) ÷ consommation.
- `nb_pas` : nombre de pas de 30 min agrégés (48 par jour, **46** le jour du passage à l'heure d'été, **50** à l'heure d'hiver) ;
  `nb_pas_interpoles` : pas comblés par interpolation ; `nature` : définitives / consolidées.
- Journalier seulement : `annee`, `mois`, `jour_semaine` (1 = lundi), `jour_complet`, `tmin`, `tmax`, `tmoy`
  (**moyenne simple des 12 départements**, non pondérée), `dju_chauffage` / `dju_climatisation`
  (degrés-jours base 18 °C, calculés sur cette `tmoy`).
- Mensuel seulement : `mois_complet`, `tmoy`, DJU cumulés.
- Annuel seulement : `annee_complete` (tous les pas de l'année présents).

### `temperature_departements_mensuelle.csv`
`mois` (AAAA-MM), `code_insee_departement`, `departement`, `tmin`, `tmax`, `tmoy` (moyennes des jours du mois),
`nb_jours`. 2026-11 est le dernier mois complet.

### `profil_horaire.csv`
Puissance moyenne (MW) par `annee`, `mois`, `heure` (heure locale 0–23) pour la consommation, chaque filière et `ech_physiques_mw`.

## Couverture temporelle et période commune

| Source | Pas | Début | Fin | Années complètes |
|---|---|---|---|---|
| éCO2mix (1) | 30 min | 01/01/2013 | 31/08/2026 | 2013 → 2025 |
| Température départementale (2) | jour | 01/01/2018 | 30/11/2026 | 2018 → 2025 |
| Parc installé (3) | année (31/12) | 2008 | 2025 | 2008 → 2025 |

- **Période commune aux trois sources : 2018 → 2025** (8 années complètes). Électricité × température au jour ou au mois :
  du 01/01/2018 au 31/08/2026.
- Toutes les tables utilisent le **jour calendaire de Paris** : un jour éCO2mix va de 00:00 à 24:00 heure locale, comme
  `date_obs` de la température.
- Avant 2018, `tmin`, `tmax`, `tmoy` et les DJU sont vides (pas de valeur inventée).
- 2026 : à exclure des comparaisons annuelles (`annee_complete` = faux) ; mois complets jusqu'en 2026-08.
- Le script vérifie à chaque exécution que chaque jour, mois et année a le nombre de demi-heures attendu, que la
  température a bien 12 départements par jour sans trou, et affiche la période commune.

## Traitements et limites

- Colonnes géographiques (`geo_shape_region`, `geo_point_region`) retirées des tables et extraites une seule fois dans le GeoJSON.
- Horodatage : la série est recalée sur l'horodatage **UTC** (`date_heure`) puis reconvertie en heure de Paris. Le fichier
  brut force 48 pas par jour local : il **duplique** une heure le jour du passage à l'heure d'été (28 doublons retirés)
  et en **perd** une le jour du passage à l'heure d'hiver (26 demi-heures interpolées). Sans ce recalage, ces jours-là
  étaient faux d'environ 4 % ; l'effet sur les totaux annuels est inférieur à 0,005 %.
- Valeurs « ND » → vides, comblées par interpolation linéaire (≤ 1 h) : 01/01/2026 00:00 et les heures d'hiver ci-dessus.
  Seule la toute première demi-heure (01/01/2013 00:00) reste vide.
- **Contrôle réalisé :** production − consommation = −échanges à 0,11 % près chaque année.
- Écarts connus avec les bilans annuels officiels de RTE (acceptés par D-01, voir `SOURCES.md`) :
  hydraulique environ 15 % plus basse de 2014 à 2020 ; solaire 2022-2024 sans la révision de l'autoconsommation (≈ 2 %).
- Bioénergies : éCO2mix ne sépare pas la part non renouvelable (déchets) ; elles sont comptées **en entier**
  dans les EnR (`prod_enr_gwh`, `production_enr_gwh`), ce qui surestime légèrement les renouvelables.
- Facteur de charge annuel calculé avec le parc **moyen** de l'année (et non plus celui du 31/12, qui sous-estimait
  les filières en forte croissance comme le solaire). Les taux de charge `tch_*` d'éCO2mix (depuis 2020) peuvent servir de contrôle.
- 2022 : chute du nucléaire à parc constant (arrêts de réacteurs ; la cause, corrosion sous contrainte, n'est pas dans les données et doit être sourcée) → région importatrice cette année-là.
- Température : la moyenne des départements n'est pas pondérée par la population (choix à valider, voir D-02) ;
  elle est en moyenne 0,24 °C plus basse que l'ancienne série régionale de Weathernews.
- 2026 incomplète (jusqu'au 31/08) et données « consolidées » (non définitives).
