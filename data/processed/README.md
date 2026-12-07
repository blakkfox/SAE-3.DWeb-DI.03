# Données préparées — Nouvelle-Aquitaine (région 75)

Générées par `python3 scripts/preparer_donnees.py` à partir de `data/raw/`
(téléchargées avec `bash scripts/telecharger_donnees.sh`, source ODRÉ / RTE).
Ne pas modifier ces fichiers à la main : relancer le script.

Conventions : CSV séparés par des virgules, point décimal, UTF-8 ; énergie en
**GWh**, puissance en **MW**, températures en **°C**, pourcentages en **%** ;
cellule vide = donnée absente. Échanges : négatif = la région **exporte**.

## Fichiers

| Fichier | Grain | Période | Usage typique |
|---|---|---|---|
| `bilan_annuel.csv` | 1 ligne / année | 2008 → 2025 (conso dès 2013) | évolutions longues, mix, parc, indicateurs |
| `production_annuelle_long.csv` | année × filière | 2008 → 2025 | aires empilées, barres groupées (format « tidy » pour D3 / Observable Plot) |
| `eco2mix_journalier.csv` | 1 ligne / jour | 2013-01-01 → 2026-08-31 (températures dès 2016) | calendrier thermique, conso vs température, records |
| `eco2mix_mensuel.csv` | 1 ligne / mois | 2013-01 → 2026-08 | saisonnalité, facteurs de charge mensuels (2014 → 2024) |
| `eco2mix_annuel.csv` | 1 ligne / année | 2013 → 2026 (2026 incomplète) | contrôle de cohérence, solde exportateur |
| `profil_horaire.csv` | année × mois × heure | 2013 → 2026 | courbes de charge types (ex. « cloche » solaire de juillet) |
| `region_nouvelle-aquitaine.geojson` | 1 polygone | — | carte / fond de contexte |

## Colonnes principales

### `bilan_annuel.csv`
- `prod_<filiere>_gwh` : production annuelle (filières : nucleaire, thermique, hydraulique, eolien, solaire, bioenergies).
- `prod_bioenergies_renouvelable_gwh`, `prod_gaz_renouvelable_gwh` : part renouvelable des bioénergies, biométhane injecté.
- `parc_<filiere>_mw` : puissance installée au 31/12.
- `conso_electricite_gwh`, `conso_gaz_gwh`, `conso_totale_gwh`, `statut_conso_electricite`.
- **Calculées :** `prod_totale_gwh` ; `prod_enr_gwh` (hydro + éolien + solaire + bioénergies renouvelables) ;
  `part_enr_production_pct`, `part_nucleaire_production_pct` ; `couverture_conso_par_prod_pct` et
  `couverture_conso_par_enr_pct` (production / consommation) ; `solde_export_gwh` (production − consommation) ;
  `fc_<filiere>_pct` = production / (parc × heures de l'année).

### `eco2mix_journalier.csv` / `eco2mix_mensuel.csv` / `eco2mix_annuel.csv`
- `<filiere>_gwh`, `consommation_gwh`, `production_totale_gwh`, `production_enr_gwh`, `echanges_gwh`
  = Σ puissance (MW) × 0,5 h / 1000.
- `pointe_conso_mw` / `creux_conso_mw` : max / min de la consommation sur la période (pas 30 min).
- `taux_couverture_enr_pct`, `taux_couverture_prod_pct` : production (EnR / totale) ÷ consommation.
- `nb_pas` : nombre de pas de 30 min agrégés (48 par jour) ; `nature` : définitives / consolidées.
- Journalier seulement : `annee`, `mois`, `jour_semaine` (1 = lundi), `tmin`, `tmax`, `tmoy`,
  `dju_chauffage` / `dju_climatisation` (degrés-jours base 18 °C).
- Mensuel seulement : `tmoy`, DJU cumulés, et `fc_moyen_mensuel_*` / `tc_moyen_mensuel_*` publiés par ODRÉ.
- Annuel seulement : `annee_complete`.

### `profil_horaire.csv`
Puissance moyenne (MW) par `annee`, `mois`, `heure` (heure locale 0–23) pour la consommation, chaque filière et `ech_physiques_mw`.

## Traitements et limites

- Colonnes géographiques (`geo_shape_region`, `geo_point_region`) retirées des tables et extraites une seule fois dans le GeoJSON.
- Horodatage : on garde la date et l'heure **locales** fournies par RTE (48 pas par jour, y compris aux changements d'heure).
- Valeurs « ND » → vides ; 2 trous ponctuels de consommation (début 2013) comblés par interpolation linéaire (≤ 1 h).
- **Contrôles réalisés :** production + échanges = consommation à 0,1 % près chaque jour ; les sommes éCO2mix
  diffèrent des bilans annuels RTE de moins de 1,5 % (solaire 2022 : −2,2 %).
- Bioénergies : éCO2mix et `prod_bioenergies_gwh` incluent la part non renouvelable (déchets) ; seule
  `prod_bioenergies_renouvelable_gwh` entre dans les EnR du bilan annuel.
- Facteur de charge annuel calculé avec le parc **de fin d'année** : il sous-estime les filières en forte
  croissance (solaire). Préférer `fc_moyen_mensuel_*` d'ODRÉ quand c'est possible.
- 2022 : chute du nucléaire (arrêts pour corrosion sous contrainte) → région importatrice cette année-là.
- 2026 incomplète (jusqu'au 31/08) et données « consolidées » (non définitives).
