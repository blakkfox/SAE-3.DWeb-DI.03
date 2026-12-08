# Fiches sources

Une fiche par source retenue, remplie avant la revue de fin de J2.

**Paquet Énergie** — territoire : région Nouvelle-Aquitaine (code INSEE 75).

Les quatre sources sont publiées sur **ODRÉ** (Open Data Réseaux Énergies), la plateforme open data commune à RTE, NaTran et Teréga. Elles sont téléchargées filtrées sur la région 75 par l'API Opendatasoft v2.1 (`exports/csv`), avec le script reproductible [`scripts/telecharger_donnees.sh`](scripts/telecharger_donnees.sh). Les fichiers bruts sont dans [`data/raw/`](data/raw/). Une version **lisible dans un simple éditeur de texte** de chaque source (extrait représentatif quand le fichier complet est trop volumineux) est dans [`data/extraits/`](data/extraits/) ; chaque fiche y renvoie à la rubrique « Fichier de données ».

| # | Source | Fichier brut | Fichier lisible | Thèses |
|---|---|---|---|---|
| 1 | Données éCO2mix régionales consolidées et définitives | `eco2mix-regional-cons-def_nouvelle-aquitaine.csv` | [extrait 2022](data/extraits/eco2mix-regional-cons-def_nouvelle-aquitaine_extrait-2022.csv) | 1, 2, 3, 4, 5 |
| 2 | Température quotidienne régionale | `temperature-quotidienne-regionale_nouvelle-aquitaine.csv` | [complet](data/extraits/temperature-quotidienne-regionale_nouvelle-aquitaine.csv) | 3 (2) |
| 3 | Production régionale annuelle par filière | `prod-region-annuelle-filiere_nouvelle-aquitaine.csv` | [complet, sans `geo_*`](data/extraits/prod-region-annuelle-filiere_nouvelle-aquitaine_sans-geo.csv) | 1, 4, 5 |
| 4 | Parc régional annuel de production par filière | `parc-region-annuel-production-filiere_nouvelle-aquitaine.csv` | [complet, sans `geo_*`](data/extraits/parc-region-annuel-production-filiere_nouvelle-aquitaine_sans-geo.csv) | 4, 5 |

**Règle d'usage commune :** tout **total annuel** de production vient de la source 3 ; tout calcul **infra-annuel** (saisons, jours, mois, échanges, consommation) vient de la source 1. Voir la limite « hydraulique » de la source 1.

---

## Source 1 — Données éCO2mix régionales consolidées et définitives

| Rubrique | Contenu |
|---|---|
| Thèse(s) concernée(s) | 1, 2, 3, 4, 5 |
| Producteur et lien | **RTE** (Réseau de transport d'électricité). Jeu `eco2mix-regional-cons-def` : <https://odre.opendatasoft.com/explore/dataset/eco2mix-regional-cons-def/>. Téléchargé le 07/12/2026 (jeu modifié par RTE le 07/10/2026). |
| Couverture | 01/01/2013 → 31/08/2026, Nouvelle-Aquitaine. 2013-2025 en « données définitives » ; 2026 en « données consolidées » (non définitives) et **incomplète** (janvier à août). Trous : 2 demi-heures vides seulement (01/01/2013 00:00 et 01/01/2026 00:00 heure locale). |
| Granularité | Pas de **30 minutes** ; maille **région**. Valeurs en **MW** (puissance moyenne sur la demi-heure) : énergie en MWh = MW × 0,5. |
| Format et accès | CSV (séparateur `;`), 239 568 lignes, 39 Mo. API publique sans clé. Quota de 50 000 appels API par utilisateur et par mois. Colonnes utilisées : `consommation`, `nucleaire`, `thermique`, `hydraulique`, `eolien`, `solaire`, `bioenergies`, `pompage`, `ech_physiques`, et les taux `tco_*` (couverture) et `tch_*` (charge). |
| Fichier de données | **Extrait représentatif** : [`data/extraits/eco2mix-regional-cons-def_nouvelle-aquitaine_extrait-2022.csv`](data/extraits/eco2mix-regional-cons-def_nouvelle-aquitaine_extrait-2022.csv) — année 2022 complète (17 520 demi-heures, toutes les colonnes, 3,4 Mo). Fichier complet 2013 → 2026 (39 Mo, trop lourd pour un éditeur) : [`data/raw/eco2mix-regional-cons-def_nouvelle-aquitaine.csv`](data/raw/eco2mix-regional-cons-def_nouvelle-aquitaine.csv). |
| Licence | Licence Ouverte v2.0 (Etalab). Mention : « Source : RTE, éCO2mix — données régionales consolidées et définitives, via ODRÉ ». |
| Limites repérées | **Signe des échanges** : `ech_physiques` est le solde avec les **régions limitrophes** ; il est **exportateur si négatif**, importateur si positif (définition officielle du champ). Il ne dit pas **quelle filière** est exportée. **Hydraulique** : de 2014 à 2020, la somme annuelle éCO2mix est environ 15 % inférieure au bilan annuel officiel (source 3), par exemple 4 121 contre 4 805 GWh en 2014. Les deux séries se rejoignent à partir de 2021. Selon RTE, les données sont « élaborées à partir des comptages et complétées par des forfaits », ce qui peut expliquer l'écart (hypothèse non vérifiée). Thermique et bioénergies montrent aussi de petits écarts. **Pas de puissance installée**. |
| Pourquoi celle-ci | C'est la seule source qui donne **consommation, production par filière et échanges au même pas de temps**, nécessaire pour les saisons (thèse 2), le croisement avec la température (thèse 3), le détail mensuel de 2022 (thèse 4) et le solde exportateur (thèse 1). Alternatives écartées : `eco2mix-regional-tr` (temps réel, non consolidé) ; `consommation-annuelle-brute-regionale` (redondante : moins de 1,4 % d'écart avec la somme éCO2mix, et le gaz y est inutile) ; `fc-tc-regionaux-mensuels-enr` (taux de couverture et facteurs de charge recalculables à partir des sources 1 et 4). |

---

## Source 2 — Température quotidienne régionale (depuis janvier 2016)

| Rubrique | Contenu |
|---|---|
| Thèse(s) concernée(s) | 3 (et 2 en complément) |
| Producteur et lien | **Weathernews France**, à partir des « mesures officielles du réseau de stations météorologiques françaises » ; diffusé sur ODRÉ. Jeu `temperature-quotidienne-regionale` : <https://odre.opendatasoft.com/explore/dataset/temperature-quotidienne-regionale/>. Téléchargé le 07/12/2026. |
| Couverture | 01/01/2016 → 30/11/2026, Nouvelle-Aquitaine. **37 jours manquants** (0,9 %), presque tous le **dernier jour du mois**, de façon systématique depuis mars 2024 (plus 30-31/12/2024 et quelques jours isolés en 2021-2023). Aucune valeur vide sur les jours présents. |
| Granularité | **Jour** ; maille **région** (température régionale agrégée). Valeurs en **°C**. |
| Format et accès | CSV (`;`), 3 950 lignes, 285 Ko. API publique sans clé. Colonnes : `date`, `tmin`, `tmax`, `tmoy`. |
| Fichier de données | **Complet** : [`data/extraits/temperature-quotidienne-regionale_nouvelle-aquitaine.csv`](data/extraits/temperature-quotidienne-regionale_nouvelle-aquitaine.csv) (3 950 jours, 285 Ko). Fichier brut : [`data/raw/temperature-quotidienne-regionale_nouvelle-aquitaine.csv`](data/raw/temperature-quotidienne-regionale_nouvelle-aquitaine.csv). |
| Licence | Licence Ouverte v2.0 (Etalab). Mention : « Source : Weathernews France, via ODRÉ ». |
| Limites repérées | **Commence en 2016** : le croisement avec la consommation ne couvre que 2016 → 2025, pas 2013-2015. **Méthode d'agrégation régionale non documentée** (choix et pondération des stations inconnus) : une moyenne régionale masque les écarts entre le littoral, le Limousin et les Pyrénées. Jours manquants à exclure (ou signaler) lors du croisement avec la consommation. |
| Pourquoi celle-ci | Elle est **à la même maille que la consommation** (région, jour), donc directement croisable avec la source 1, et diffusée sur la même plateforme. Alternatives envisagées : `temperature-quotidienne-departementale` (même producteur, mais il faudrait choisir et pondérer les départements nous-mêmes) ; données de stations Météo-France sur data.gouv.fr (historique plus long, mais une agrégation régionale serait à construire et à justifier). À reconsidérer si une période antérieure à 2016 est jugée nécessaire. |

---

## Source 3 — Production régionale annuelle par filière (2008 à 2025)

| Rubrique | Contenu |
|---|---|
| Thèse(s) concernée(s) | 1, 4, 5 |
| Producteur et lien | **RTE**, NaTran, Teréga (bilans annuels). Jeu `prod-region-annuelle-filiere` : <https://odre.opendatasoft.com/explore/dataset/prod-region-annuelle-filiere/>. Téléchargé le 07/12/2026 (modifié le 07/05/2025, données traitées le 17/02/2026). |
| Couverture | 2008 → 2025, Nouvelle-Aquitaine. 18 années, aucune valeur manquante. |
| Granularité | **Année** ; maille **région**. Valeurs en **GWh**. |
| Format et accès | CSV (`;`), 18 lignes. API publique sans clé. Colonnes : `production_nucleaire`, `production_thermique`, `production_hydraulique`, `production_eolienne`, `production_solaire`, `production_bioenergies`. Contient aussi des colonnes `geo_shape_region` et `geo_point_region` (contour de la région) inutiles, qui expliquent le poids du fichier (336 Ko). |
| Fichier de données | **Complet** : [`data/extraits/prod-region-annuelle-filiere_nouvelle-aquitaine_sans-geo.csv`](data/extraits/prod-region-annuelle-filiere_nouvelle-aquitaine_sans-geo.csv) (18 années ; colonnes `geo_*` retirées pour la lisibilité). Fichier brut : [`data/raw/prod-region-annuelle-filiere_nouvelle-aquitaine.csv`](data/raw/prod-region-annuelle-filiere_nouvelle-aquitaine.csv). |
| Licence | Licence Ouverte v2.0 (Etalab). Mention : « Source : RTE, NaTran, Teréga — production régionale annuelle par filière, via ODRÉ » (attribution des fonds cartographiques : INSEE, IGN, Natural Earth). |
| Limites repérées | **Annuel uniquement** : pas de saisonnalité ni de détail mensuel. **Ni consommation ni échanges**. **Solaire révisé** : selon le producteur, « suite à un recalcul de l'autoconsommation photovoltaïque, la production photovoltaïque sur les années 2022 à 2024 a augmenté » (par exemple 4 810 GWh en 2022 contre 4 702 GWh dans éCO2mix). La série solaire n'est donc pas calculée de façon strictement identique sur toute la période. Bioénergies : total, **part non renouvelable incluse**. |
| Pourquoi celle-ci | C'est la **série annuelle officielle et révisée**. Elle corrige l'hydraulique sous-estimée par éCO2mix avant 2021 (voir source 1) et remonte à **2008**, ce qui permet de situer 2022 sur une longue période (thèse 4) et de couvrir « dix ans » de solaire (thèse 5). Alternative écartée : `prod-region-annuelle-enr` (mêmes valeurs pour l'hydraulique, l'éolien et le solaire ; seule différence, la part renouvelable des bioénergies, environ 90 % du total). |

---

## Source 4 — Parc régional annuel de production par filière

| Rubrique | Contenu |
|---|---|
| Thèse(s) concernée(s) | 4, 5 |
| Producteur et lien | **RTE**. Jeu `parc-region-annuel-production-filiere` : <https://odre.opendatasoft.com/explore/dataset/parc-region-annuel-production-filiere/>. Téléchargé le 07/12/2026 (modifié le 10/11/2025). |
| Couverture | 2008 → 2025 (au 31 décembre de chaque année), Nouvelle-Aquitaine. 18 années, aucune valeur manquante. |
| Granularité | **Année** (état au 31/12) ; maille **région**. Valeurs en **MW** (puissance installée). |
| Format et accès | CSV (`;`), 18 lignes. API publique sans clé. Colonnes : `parc_nucleaire_mw`, `parc_thermique_fossile_mw`, `parc_hydraulique_mw`, `parc_eolien_mw`, `parc_solaire_mw`, `parc_bioenergies_mw` (plus `geo_*` inutiles). |
| Fichier de données | **Complet** : [`data/extraits/parc-region-annuel-production-filiere_nouvelle-aquitaine_sans-geo.csv`](data/extraits/parc-region-annuel-production-filiere_nouvelle-aquitaine_sans-geo.csv) (18 années ; colonnes `geo_*` retirées pour la lisibilité). Fichier brut : [`data/raw/parc-region-annuel-production-filiere_nouvelle-aquitaine.csv`](data/raw/parc-region-annuel-production-filiere_nouvelle-aquitaine.csv). |
| Licence | Licence Ouverte v2.0 (Etalab). Mention : « Source : RTE — parc régional annuel de production par filière, via ODRÉ ». |
| Limites repérées | **Photographie au 31 décembre** : ne montre ni la date de mise en service en cours d'année ni la **disponibilité** réelle. Un réacteur à l'arrêt reste compté dans le parc. **Solaire révisé 2022-2024** (recalcul de l'autoconsommation, même remarque que la source 3). Couvre toutes les installations raccordées aux réseaux publics (RTE, Enedis, EDF SEI, ELD), donc pas l'autoconsommation non raccordée. |
| Pourquoi celle-ci | C'est la **seule source de puissance installée** (absente d'éCO2mix). Elle permet de distinguer une **baisse de production à parc constant** (indisponibilité, thèse 4) d'une baisse de capacité, et de séparer dans la hausse du solaire ce qui vient de **nouvelles installations** de ce qui vient de l'ensoleillement (thèse 5). Alternative écartée : `parc-regional-annuel-prod-eolien-solaire` (valeurs identiques de 2008 à 2025 ; il ajoute seulement 2001-2007, où le solaire est quasi nul, et ne contient pas le nucléaire). |
