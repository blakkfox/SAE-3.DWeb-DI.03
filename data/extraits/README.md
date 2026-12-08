# Données lisibles, une par source

Un fichier par source de [`SOURCES.md`](../../SOURCES.md), lisible dans un simple éditeur de texte (CSV, séparateur `;`, UTF-8, fins de ligne Unix). Les valeurs ne sont pas modifiées par rapport aux fichiers bruts de [`data/raw/`](../raw/).

Fichiers produits par [`scripts/extraire_donnees_lisibles.py`](../../scripts/extraire_donnees_lisibles.py) à partir de `data/raw/`.

| Source | Fichier | Contenu | Pourquoi un extrait |
|---|---|---|---|
| 1 — éCO2mix régional | [`eco2mix-regional-cons-def_nouvelle-aquitaine_extrait-2022.csv`](eco2mix-regional-cons-def_nouvelle-aquitaine_extrait-2022.csv) | **Extrait** : année 2022 complète, 17 520 demi-heures, toutes les colonnes (3,4 Mo) | Le fichier complet (2013 → 2026) fait 39 Mo et 239 568 lignes. 2022 est l'année étudiée dans la thèse 4 et contient les quatre saisons. |
| 2 — Température quotidienne | [`temperature-quotidienne-regionale_nouvelle-aquitaine.csv`](temperature-quotidienne-regionale_nouvelle-aquitaine.csv) | **Complet** : 2016 → 2026, 3 950 jours (285 Ko) | Pas d'extrait nécessaire. |
| 3 — Production annuelle par filière | [`prod-region-annuelle-filiere_nouvelle-aquitaine_sans-geo.csv`](prod-region-annuelle-filiere_nouvelle-aquitaine_sans-geo.csv) | **Complet** : 2008 → 2025, 18 années | Colonnes `geo_shape_region` et `geo_point_region` retirées : contour de la région en GeoJSON, une ligne de 19 000 caractères illisible et inutile aux thèses. |
| 4 — Parc annuel par filière | [`parc-region-annuel-production-filiere_nouvelle-aquitaine_sans-geo.csv`](parc-region-annuel-production-filiere_nouvelle-aquitaine_sans-geo.csv) | **Complet** : 2008 → 2025, 18 années | Mêmes colonnes `geo_*` retirées. |

Régénérer les fichiers :

```bash
bash scripts/telecharger_donnees.sh        # données brutes dans data/raw/
python3 scripts/extraire_donnees_lisibles.py
```
