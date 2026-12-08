# Fiches sources

Une fiche par source retenue, remplie avant la revue de fin de J2.

**Paquet Énergie** — territoire : région Nouvelle-Aquitaine (code INSEE 75).

Les trois sources sont publiées sur **ODRÉ** (Open Data Réseaux Énergies), la plateforme open data commune à RTE, NaTran et Teréga. Elles sont téléchargées filtrées sur la région 75 par l'API Opendatasoft v2.1 (`exports/csv`), avec le script reproductible [`scripts/telecharger_donnees.sh`](scripts/telecharger_donnees.sh). Les fichiers bruts sont dans [`data/raw/`](data/raw/).

| # | Source | Fichier brut | Thèses |
|---|---|---|---|
| 1 | Données éCO2mix régionales consolidées et définitives | `eco2mix-regional-cons-def_nouvelle-aquitaine.csv` | 1, 2, 3, 4, 5 |
| 2 | Température quotidienne régionale | `temperature-quotidienne-regionale_nouvelle-aquitaine.csv` | 3 (2) |
| 3 | Parc régional annuel de production par filière | `parc-region-annuel-production-filiere_nouvelle-aquitaine.csv` | 4, 5 |

**Règle d'usage commune :** éCO2mix (source 1) est la **seule source** pour l'électricité (consommation, production, échanges), à toutes les échelles de temps : les totaux annuels sont recalculés en additionnant les demi-heures. Voir la décision [D-01](decisions/DECISIONS.md) et la limite « hydraulique » de la source 1.

---

## Source 1 — Données éCO2mix régionales consolidées et définitives

| Rubrique | Contenu |
|---|---|
| Thèse(s) concernée(s) | 1, 2, 3, 4, 5 |
| Producteur et lien | **RTE** (Réseau de transport d'électricité). Jeu `eco2mix-regional-cons-def` : <https://odre.opendatasoft.com/explore/dataset/eco2mix-regional-cons-def/>. Téléchargé le 07/12/2026 (jeu modifié par RTE le 07/10/2026). |
| Couverture | 01/01/2013 → 31/08/2026, Nouvelle-Aquitaine. 2013-2025 en « données définitives » ; 2026 en « données consolidées » (non définitives) et **incomplète** (janvier à août). Trous : 2 demi-heures vides seulement (01/01/2013 00:00 et 01/01/2026 00:00 heure locale). |
| Granularité | Pas de **30 minutes** ; maille **région**. Valeurs en **MW** (puissance moyenne sur la demi-heure) : énergie en MWh = MW × 0,5. |
| Format et accès | CSV (séparateur `;`), 239 568 lignes, 39 Mo. API publique sans clé. Quota de 50 000 appels API par utilisateur et par mois. Colonnes utilisées : `consommation`, `nucleaire`, `thermique`, `hydraulique`, `eolien`, `solaire`, `bioenergies`, `pompage`, `ech_physiques`, et les taux `tco_*` (couverture) et `tch_*` (charge). |
| Licence | Licence Ouverte v2.0 (Etalab). Mention : « Source : RTE, éCO2mix — données régionales consolidées et définitives, via ODRÉ ». |
| Limites repérées | **Signe des échanges** : `ech_physiques` est le solde avec les **régions limitrophes** ; il est **exportateur si négatif**, importateur si positif (définition officielle du champ). Il ne dit pas **quelle filière** est exportée. **Hydraulique** : de 2014 à 2020, la somme annuelle éCO2mix est environ 15 % inférieure au bilan annuel officiel de RTE (`prod-region-annuelle-filiere`, non retenu), par exemple 4 121 contre 4 805 GWh en 2014. Les deux séries se rejoignent à partir de 2021. **Solaire 2022-2024** : éCO2mix n'intègre pas la révision de RTE sur l'autoconsommation (4 702 contre 4 810 GWh en 2022, soit environ 2 %). **Pas de données avant 2013.** Selon RTE, les données sont « élaborées à partir des comptages et complétées par des forfaits », ce qui peut expliquer l'écart (hypothèse non vérifiée). Thermique et bioénergies montrent aussi de petits écarts. **Pas de puissance installée**. |
| Pourquoi celle-ci | C'est la seule source qui donne **consommation, production par filière et échanges au même pas de temps**, nécessaire pour les saisons (thèse 2), le croisement avec la température (thèse 3), le détail mensuel de 2022 (thèse 4) et le solde exportateur (thèse 1). Alternatives écartées : `prod-region-annuelle-filiere` (production annuelle officielle révisée depuis 2008 : même grandeur à une autre échelle de temps, écartée pour garder une seule source, voir D-01) ; `prod-region-annuelle-enr` (mêmes valeurs que le précédent, hors bioénergies) ; `eco2mix-regional-tr` (temps réel, non consolidé) ; `consommation-annuelle-brute-regionale` (redondante : moins de 1,4 % d'écart avec la somme éCO2mix, et le gaz y est inutile) ; `fc-tc-regionaux-mensuels-enr` (taux de couverture et facteurs de charge recalculables à partir des sources 1 et 3). |

---

## Source 2 — Température quotidienne régionale (depuis janvier 2016)

| Rubrique | Contenu |
|---|---|
| Thèse(s) concernée(s) | 3 (et 2 en complément) |
| Producteur et lien | **Weathernews France**, à partir des « mesures officielles du réseau de stations météorologiques françaises » ; diffusé sur ODRÉ. Jeu `temperature-quotidienne-regionale` : <https://odre.opendatasoft.com/explore/dataset/temperature-quotidienne-regionale/>. Téléchargé le 07/12/2026. |
| Couverture | 01/01/2016 → 30/11/2026, Nouvelle-Aquitaine. **37 jours manquants** (0,9 %), presque tous le **dernier jour du mois**, de façon systématique depuis mars 2024 (plus 30-31/12/2024 et quelques jours isolés en 2021-2023). Aucune valeur vide sur les jours présents. |
| Granularité | **Jour** ; maille **région** (température régionale agrégée). Valeurs en **°C**. |
| Format et accès | CSV (`;`), 3 950 lignes, 285 Ko. API publique sans clé. Colonnes : `date`, `tmin`, `tmax`, `tmoy`. |
| Licence | Licence Ouverte v2.0 (Etalab). Mention : « Source : Weathernews France, via ODRÉ ». |
| Limites repérées | **Commence en 2016** : le croisement avec la consommation ne couvre que 2016 → 2025, pas 2013-2015. **Méthode d'agrégation régionale non documentée** (choix et pondération des stations inconnus) : une moyenne régionale masque les écarts entre le littoral, le Limousin et les Pyrénées. Jours manquants à exclure (ou signaler) lors du croisement avec la consommation. |
| Pourquoi celle-ci | Elle est **à la même maille que la consommation** (région, jour), donc directement croisable avec la source 1, et diffusée sur la même plateforme. Alternatives envisagées : `temperature-quotidienne-departementale` (même producteur, mais il faudrait choisir et pondérer les départements nous-mêmes) ; données de stations Météo-France sur data.gouv.fr (historique plus long, mais une agrégation régionale serait à construire et à justifier). À reconsidérer si une période antérieure à 2016 est jugée nécessaire. |

---

## Source 3 — Parc régional annuel de production par filière

| Rubrique | Contenu |
|---|---|
| Thèse(s) concernée(s) | 4, 5 |
| Producteur et lien | **RTE**. Jeu `parc-region-annuel-production-filiere` : <https://odre.opendatasoft.com/explore/dataset/parc-region-annuel-production-filiere/>. Téléchargé le 07/12/2026 (modifié le 10/11/2025). |
| Couverture | 2008 → 2025 (au 31 décembre de chaque année), Nouvelle-Aquitaine. 18 années, aucune valeur manquante. |
| Granularité | **Année** (état au 31/12) ; maille **région**. Valeurs en **MW** (puissance installée). |
| Format et accès | CSV (`;`), 18 lignes. API publique sans clé. Colonnes : `parc_nucleaire_mw`, `parc_thermique_fossile_mw`, `parc_hydraulique_mw`, `parc_eolien_mw`, `parc_solaire_mw`, `parc_bioenergies_mw` (plus `geo_*` inutiles). |
| Licence | Licence Ouverte v2.0 (Etalab). Mention : « Source : RTE — parc régional annuel de production par filière, via ODRÉ ». |
| Limites repérées | **Photographie au 31 décembre** : ne montre ni la date de mise en service en cours d'année ni la **disponibilité** réelle. Un réacteur à l'arrêt reste compté dans le parc. **Solaire révisé 2022-2024** : selon RTE, « suite à un recalcul de l'autoconsommation photovoltaïque, le parc photovoltaïque sur les années 2022 à 2024 a augmenté ». Couvre toutes les installations raccordées aux réseaux publics (RTE, Enedis, EDF SEI, ELD), donc pas l'autoconsommation non raccordée. |
| Pourquoi celle-ci | C'est la **seule source de puissance installée** (absente d'éCO2mix). Elle permet de distinguer une **baisse de production à parc constant** (indisponibilité, thèse 4) d'une baisse de capacité, et de séparer dans la hausse du solaire ce qui vient de **nouvelles installations** de ce qui vient de l'ensoleillement (thèse 5). Alternative écartée : `parc-regional-annuel-prod-eolien-solaire` (valeurs identiques de 2008 à 2025 ; il ajoute seulement 2001-2007, où le solaire est quasi nul, et ne contient pas le nucléaire). |
