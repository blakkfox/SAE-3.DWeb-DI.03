# Fiches sources

Une fiche par source retenue, remplie avant la revue de fin de J2.

**Paquet Énergie** — territoire : région **Nouvelle-Aquitaine** (code INSEE région **75**).
Trois sources retenues, toutes diffusées sur **ODRÉ** (Open Data Réseaux Énergies, <https://odre.opendatasoft.com/>), la plateforme open data de RTE, NaTran et Teréga. Elles sont téléchargées avec le script reproductible [`scripts/telecharger_donnees.sh`](scripts/telecharger_donnees.sh) dans [`data/raw/`](data/raw/), et les fichiers bruts ne sont jamais modifiés à la main. Une version **lisible dans un simple éditeur de texte** de chaque source (extrait représentatif quand le fichier complet est trop volumineux) est dans [`data/extraits/`](data/extraits/) ; chaque fiche y renvoie à la rubrique « Fichier de données ».

Règle d'usage ([D-01](decisions/DECISIONS.md)) : éCO2mix (source 1) est la **seule source pour l'électricité** à toutes les échelles de temps. Les totaux mensuels et annuels sont recalculés en additionnant les demi-heures.

Légende : 📄 information officielle du producteur · 🔢 constat calculé par l'équipe sur le fichier brut · ❓ hypothèse à confirmer.

| # | Source | Producteur | Fichier brut | Fichier lisible | Thèses |
|---|---|---|---|---|---|
| 1 | Données éCO2mix régionales consolidées et définitives | RTE | `eco2mix-regional-cons-def_nouvelle-aquitaine.csv` | [extrait 2022](data/extraits/eco2mix-regional-cons-def_nouvelle-aquitaine_extrait-2022.csv) | 1, 2, 3, 4, 5 |
| 2 | Température quotidienne régionale | Weathernews France | `temperature-quotidienne-regionale_nouvelle-aquitaine.csv` | [complet](data/extraits/temperature-quotidienne-regionale_nouvelle-aquitaine.csv) | 3 (2) |
| 3 | Parc régional annuel de production par filière | RTE | `parc-region-annuel-production-filiere_nouvelle-aquitaine.csv` | [complet, sans `geo_*`](data/extraits/parc-region-annuel-production-filiere_nouvelle-aquitaine_sans-geo.csv) | 4, 5 (1) |

---

## Source 1 — Données éCO2mix régionales consolidées et définitives

### Thèse(s) concernée(s)
**1, 2, 3, 4, 5.**
- **Thèse 1** : solde des échanges (`ech_physiques`), production par filière, consommation.
- **Thèse 2** : consommation agrégée par mois ou par saison (2013-2025).
- **Thèse 3** : consommation agrégée par jour, croisée avec la source 2 (2016-2025).
- **Thèse 4** : production totale et par filière, annuelle et mensuelle ; 2022 comparé à 2013-2025.
- **Thèse 5** : production solaire annuelle (2015-2025).

### Producteur et lien
- **Producteur** 📄 : **RTE** (Réseau de transport d'électricité), gestionnaire du réseau public de transport d'électricité.
- **Titre officiel** : *Données éCO2mix régionales consolidées et définitives*. Identifiant : `eco2mix-regional-cons-def`.
- **Page d'accès** : <https://odre.opendatasoft.com/explore/dataset/eco2mix-regional-cons-def/>
- **Présentation d'éCO2mix** : <https://www.rte-france.com/fr/eco2mix/eco2mix>
- **Requête utilisée** : `https://odre.opendatasoft.com/api/explore/v2.1/catalog/datasets/eco2mix-regional-cons-def/exports/csv?where=code_insee_region%3D%2275%22&order_by=date_heure&delimiter=%3B`
- **Date de téléchargement** : 07/12/2026, 14:35 (heure de Paris). Dernière modification par RTE 📄 : 07/10/2026.
- **Méthode** 📄 : les données sont « élaborées à partir des comptages et complétées par des forfaits ». Les données *consolidées* sont vérifiées et complétées, livrées vers le milieu du mois M+1. Les données *définitives* intègrent tous les comptages vérifiés des partenaires, livrées au 2e trimestre A+1. Le jeu est rafraîchi une fois par jour.

### Couverture
- **Période** 🔢 : du 01/01/2013 00:00 au 31/08/2026 23:30 (heure locale), soit 239 568 demi-heures.
- **Statut** 🔢 :
  - **2013 → 2025 : « Données définitives »** (227 904 lignes) ;
  - **01/01 → 31/08/2026 : « Données consolidées »** (11 664 lignes), révisables. **2026 est incomplète** (8 mois) et doit être exclue des comparaisons annuelles.
- **Années complètes exploitables** : 2013 à 2025 (13 ans).
- **Zone** : la région Nouvelle-Aquitaine entière, sans détail départemental.
- **Trous** 🔢 : toutes les journées comptent 48 demi-heures. Seules **2 demi-heures sont vides** sur toutes les colonnes : 01/01/2013 00:00 et 01/01/2026 00:00.
- **Colonnes partielles** 🔢 : les taux `tco_*` et `tch_*` ne sont remplis que **depuis 2020** ; `pompage`, `stockage_batterie`, `destockage_batterie`, `eolien_terrestre` et `eolien_offshore` seulement **depuis 2021**.

### Granularité
- **Pas de temps** : **30 minutes**. Chaque valeur est une **puissance moyenne en MW** sur la demi-heure.
  - Énergie (MWh) = MW × 0,5.
  - Total annuel (GWh) = Σ MW × 0,5 ÷ 1 000.
- **Échelle spatiale** : la **région**, une seule valeur pour la Nouvelle-Aquitaine.
- **Temps** :
  - `date` et `heure` sont en **heure locale**, sur une grille fixe de 48 créneaux par jour ;
  - `date_heure` est en **UTC** (ISO 8601).
- **Changements d'heure** 🔢 :
  - **fin mars**, les créneaux locaux 02:00 et 02:30 (qui n'existent pas) sont présents et dupliquent les valeurs de 03:00 et 03:30 : **28 horodatages UTC en double** sur la période ;
  - **fin octobre**, l'heure répétée n'apparaît qu'une fois.
  - Il faut donc utiliser `date` + `heure` comme clé. L'effet net sur un total annuel est quasi nul.

### Format et accès
- **Format** : CSV, UTF-8 avec BOM (caractère invisible en début de fichier, à lire en `utf-8-sig`), séparateur `;`, décimales avec `.`.
- **Volume** : 239 568 lignes, 40 166 614 octets (38,3 Mo), 32 colonnes. SHA-256 🔢 : `fdb8e177ecf48473e930f8604ec1e5053f9075bfc0f5c4984b83723a0a122471`.
- **Accès** : API publique Opendatasoft Explore v2.1, **sans clé ni inscription**. 📄 Quota de 50 000 appels par utilisateur et par mois ; un téléchargement complet n'en consomme qu'un.
- **Colonnes** (définitions 📄, statistiques 🔢 sur les demi-heures non vides, min / moyenne / max) :

| Colonne | Contenu | Unité | Min / Moy / Max |
|---|---|---|---|
| `code_insee_region`, `libelle_region` | Région (75, Nouvelle-Aquitaine) | — | — |
| `nature` | « Données définitives » / « Données consolidées » | — | — |
| `date`, `heure` | Date et heure locales | — | — |
| `date_heure` | Horodatage UTC | ISO 8601 | — |
| `consommation` | Consommation réalisée dans la région | MW | 2 055 / 4 865 / 9 663 |
| `nucleaire` | Production nucléaire | MW | 297 / 4 564 / 6 781 |
| `thermique` | Production thermique fossile | MW | 4 / 93 / 428 |
| `hydraulique` | Production hydraulique | MW | 15 / 450 / 1 752 |
| `eolien` | Production éolienne (stockée en **texte**) | MW | 0 / 249 / 1 924 |
| `solaire` | Production photovoltaïque | MW | −2 / 436 / 5 485 |
| `bioenergies` | Production biomasse, biogaz, déchets | MW | 67 / 168 / 260 |
| `pompage` | Consommation des pompes des STEP (stations de transfert d'énergie par pompage) | MW | toujours 0 |
| `ech_physiques` | 📄 « Solde des échanges avec les régions limitrophes. **Exportateur si négatif, importateur si positif** » | MW | −7 187 / −1 096 / 4 666 |
| `stockage_batterie`, `destockage_batterie` | Charge et décharge des batteries | MW | toujours 0 |
| `eolien_terrestre`, `eolien_offshore` | Détail de l'éolien | MW | terrestre = éolien ; offshore toujours 0 |
| `tco_<filière>` | 📄 Taux de couverture : part de la consommation régionale couverte par la filière | % | ex. nucléaire 7 / 89 / 203 |
| `tch_<filière>` | 📄 Taux de charge : production ÷ capacité installée et en service | % | ex. nucléaire 4 / 62 / 102 |
| `column_30` | Colonne vide (artefact de publication) | — | toujours vide |

### Fichier de données
- **Extrait représentatif** : [`data/extraits/eco2mix-regional-cons-def_nouvelle-aquitaine_extrait-2022.csv`](data/extraits/eco2mix-regional-cons-def_nouvelle-aquitaine_extrait-2022.csv) — année 2022 complète (17 520 demi-heures, toutes les colonnes, 3,4 Mo).
- **Fichier complet** 2013 → 2026 (38 Mo, trop lourd pour un éditeur) : [`data/raw/eco2mix-regional-cons-def_nouvelle-aquitaine.csv`](data/raw/eco2mix-regional-cons-def_nouvelle-aquitaine.csv).

### Licence
- 📄 **Licence Ouverte v2.0 (Etalab)** : <https://www.etalab.gouv.fr/wp-content/uploads/2017/04/ETALAB-Licence-Ouverte-v2.0.pdf>. Réutilisation libre, y compris commerciale, à condition de **mentionner la source et la date de dernière mise à jour**.
- **Mention à citer sur les graphiques** : « Source : RTE, éCO2mix — données régionales consolidées et définitives (ODRÉ), mise à jour du 07/10/2026 ».
- **Référence** : RTE. (2026). *Données éCO2mix régionales consolidées et définitives* [Jeu de données]. ODRÉ. https://odre.opendatasoft.com/explore/dataset/eco2mix-regional-cons-def/ (consulté le 7 décembre 2026).

### Limites repérées
**Ce que la source ne permet pas de dire**
- **Les échanges ne sont pas ventilés par filière** : on sait combien la région exporte, pas si l'électricité exportée est nucléaire ou renouvelable. Pour la thèse 1, l'attribution aux renouvelables passe par un raisonnement (par exemple un bilan sans telle filière), pas par une lecture directe.
- **Les échanges se font avec les régions limitrophes** : « exporter » signifie ici fournir d'autres régions françaises, pas forcément l'étranger.
- **Pas de puissance installée** (voir source 3), et taux de charge seulement depuis 2020.
- **Pas de données avant 2013.**
- **Pas de détail par secteur** (résidentiel, tertiaire, industrie) : on ne peut pas dire *qui* consomme davantage en hiver (thèse 2).
- **Consommation brute, non corrigée du climat** : c'est ce qu'il faut pour la thèse 3, mais elle ne doit pas être présentée comme une tendance de fond.

**Écarts avec les bilans annuels officiels de RTE** 🔢 (comparaison avec `prod-region-annuelle-filiere`, non retenu, voir D-01)

| Filière | Écart d'éCO2mix | Commentaire |
|---|---|---|
| Nucléaire | < 0,1 % | Concordant |
| Éolien | < 1 % | Concordant |
| Solaire | < 1 % jusqu'en 2021, **environ −2 % en 2022-2024** (4 702 contre 4 810 GWh en 2022) | 📄 RTE a révisé le solaire 2022-2024 (autoconsommation) dans ses bilans, pas dans éCO2mix |
| **Hydraulique** | **environ −15 % de 2014 à 2020** (4 121 contre 4 805 GWh en 2014), < 0,5 % ensuite | ❓ Lié aux forfaits ou à un changement de périmètre ; coïncide avec le saut du parc hydraulique en 2014 (source 3). Cela **sous-estime les renouvelables sur 2014-2020 (thèse 1)** |
| Thermique, bioénergies | de moins de 1 % à 33 % selon les années (pire cas en 2014), < 1 % depuis 2021 | Filières faibles en volume (environ 2 % et 3 % de la production) |
| Consommation | < 1,4 % | Concordant (comparé à `consommation-annuelle-brute-regionale`) |

**Anomalies** 🔢
- **Solaire négatif la nuit** (−1 ou −2 MW) sur 33 387 demi-heures, surtout de 2015 à 2019. ❓ Probablement la consommation des auxiliaires des installations. Effet de moins de 0,2 % sur les totaux.
- **`tch_nucleaire` au-dessus de 100 %** sur 2 688 demi-heures. ❓ Capacité de référence sous-estimée.
- `eolien` stocké en texte, avec `ND` et `-` sur les 2 demi-heures vides : à convertir en nombre.
- **Bilan cohérent** : consommation ≈ production + échanges, avec un écart moyen de 0,2 MW et au maximum ±106 MW (arrondis).
- **Doublons de changement d'heure** : voir Granularité.

### Pourquoi celle-ci
- C'est la **seule source** qui fournit **consommation, production par filière et échanges au même pas de temps et sur la même zone**. Une seule base, homogène de la demi-heure à l'année, suffit pour les cinq thèses.
- C'est une source **officielle** : RTE est le gestionnaire du réseau. Les données sont **définitives** pour toutes les années complètes.
- **Alternatives envisagées et écartées** :
  - `eco2mix-regional-tr` (temps réel) : non consolidé, révisé ensuite.
  - `prod-region-annuelle-filiere` (bilans annuels révisés, depuis 2008) : même grandeur à l'échelle annuelle. Écarté pour garder une seule source (D-01), au prix des écarts listés ci-dessus.
  - `prod-region-annuelle-enr` : mêmes valeurs que le précédent, hors part non renouvelable des bioénergies.
  - `consommation-annuelle-brute-regionale` : doublon annuel de la consommation (écart < 1,4 %) ; le gaz qu'il ajoute ne sert à aucune thèse.
  - `fc-tc-regionaux-mensuels-enr` : taux de couverture et facteurs de charge recalculables à partir des sources 1 et 3.
  - `eco2mix-national-*` : échelle nationale, hors du territoire étudié.

---

## Source 2 — Température quotidienne régionale (depuis janvier 2016)

### Thèse(s) concernée(s)
**3**, et **2** en complément.
- **Thèse 3** : jointure par `date` avec la consommation journalière d'éCO2mix ; relation température / consommation sur 2016-2025.
- **Thèse 2** : illustrer l'écart de température entre l'hiver et l'été.

### Producteur et lien
- **Producteur** 📄 : **Weathernews France**, société privée de services météorologiques. Le jeu est diffusé sur ODRÉ.
- **Origine des mesures** 📄 : « mesures officielles du réseau de stations météorologiques françaises » (réseau Météo-France).
- **Titre officiel** : *Température quotidienne régionale (depuis janvier 2016)*. Identifiant : `temperature-quotidienne-regionale`.
- **Page d'accès** : <https://odre.opendatasoft.com/explore/dataset/temperature-quotidienne-regionale/>
- **Requête utilisée** : `https://odre.opendatasoft.com/api/explore/v2.1/catalog/datasets/temperature-quotidienne-regionale/exports/csv?where=code_insee_region%3D%2275%22&order_by=date&delimiter=%3B`
- **Date de téléchargement** : 07/12/2026, 14:36 (heure de Paris). Mise à jour 📄 : mensuelle.

### Couverture
- **Période** 🔢 : du 01/01/2016 au 30/11/2026.
- **Zone** : région Nouvelle-Aquitaine, une valeur agrégée pour toute la région.
- **Complétude** 🔢 : **3 950 jours sur 3 987, soit 37 jours manquants (0,9 %)**. Aucun doublon ni valeur vide sur les jours présents.
- **Motif des trous** 🔢 : presque toujours le **dernier jour du mois**. C'est systématique depuis mars 2024 (chaque fin de mois, plus le 30 et le 31/12/2024). Avant, quelques cas isolés : 30/04/2021, 31/07 et 31/08/2022, 31/01, 28/02, 31/08 et 31/10/2023. ❓ Bug probable de publication.
- **Jours par an** 🔢 : 2016 : 366 · 2017-2019 : 365 · 2020 : 366 · 2021 : 364 · 2022 : 363 · 2023 : 361 · **2024 : 355 · 2025 : 353** · 2026 : 327 (jusqu'au 30/11).
- **Période commune avec éCO2mix** : du 01/01/2016 au 31/08/2026, soit **2016-2025 en années complètes**.

### Granularité
- **Pas de temps** : **jour**.
- **Échelle spatiale** : **région**, une température agrégée pour la Nouvelle-Aquitaine.
- **Unité** : degré Celsius (°C), deux décimales.

### Format et accès
- **Format** : CSV, UTF-8 avec BOM, séparateur `;`, décimales avec `.`.
- **Volume** : 3 950 lignes, 291 805 octets, 7 colonnes. SHA-256 🔢 : `9409d19ce7ef00ee7629e631918fc1072788c32a9667469ec52992d0210e44a3`.
- **Accès** : API publique Opendatasoft Explore v2.1, sans clé.
- **Colonnes** (définitions 📄, statistiques 🔢, min / moyenne / max) :

| Colonne | Contenu | Unité | Min / Moy / Max |
|---|---|---|---|
| `id` | Date + code région (ex. `2016-01-01T00:00:00-75`) | — | — |
| `date` | Date de l'observation (clé de jointure avec éCO2mix) | AAAA-MM-JJ | — |
| `code_insee_region`, `region` | Région (75, Nouvelle-Aquitaine) | — | — |
| `tmin` | Température minimale quotidienne | °C | −6,74 (27/02/2018) / 9,64 / 23,70 (25/06/2026) |
| `tmax` | Température maximale quotidienne | °C | −0,06 (18/01/2017) / 19,23 / 41,27 (24/06/2026) |
| `tmoy` | Température moyenne quotidienne | °C | −2,82 (27/02/2018) / 14,44 / 32,34 (24/06/2026) |

🔢 Cohérence : aucun jour où `tmin` > `tmax`. `tmoy` = (`tmin` + `tmax`) ÷ 2 à 0,005 °C près.

### Fichier de données
- **Complet** : [`data/extraits/temperature-quotidienne-regionale_nouvelle-aquitaine.csv`](data/extraits/temperature-quotidienne-regionale_nouvelle-aquitaine.csv) (3 950 jours, 285 Ko).
- **Fichier brut** : [`data/raw/temperature-quotidienne-regionale_nouvelle-aquitaine.csv`](data/raw/temperature-quotidienne-regionale_nouvelle-aquitaine.csv).

### Licence
- 📄 **Licence Ouverte v2.0 (Etalab)** : réutilisation libre avec mention de la source et de la date de mise à jour.
- **Mention à citer** : « Source : Weathernews France, température quotidienne régionale (ODRÉ) ».
- **Référence** : Weathernews France. (2026). *Température quotidienne régionale (depuis janvier 2016)* [Jeu de données]. ODRÉ. https://odre.opendatasoft.com/explore/dataset/temperature-quotidienne-regionale/ (consulté le 7 décembre 2026).

### Limites repérées
- **Commence en 2016** : la thèse 3 ne peut être testée que sur **2016-2025**, pas sur 2013-2015.
- **Méthode d'agrégation régionale non documentée** ❓ : on ne sait ni quelles stations sont retenues ni comment elles sont pondérées (surface ? population ?). Une moyenne régionale lisse les écarts entre le littoral atlantique, le Limousin et les Pyrénées.
- **`tmoy` est une moyenne conventionnelle** de `tmin` et `tmax`, pas une moyenne de mesures horaires.
- **37 jours manquants**, à exclure de la jointure. Comme ce sont presque toujours des fins de mois, ils ne devraient pas biaiser la relation, mais 2024 et 2025 comptent environ 12 jours de moins.
- **Producteur privé** : moins de documentation méthodologique publique que Météo-France.
- **Température seule** : ni ensoleillement, ni vent, ni durée du jour. Or la durée du jour (éclairage) varie avec les saisons comme la température : les deux effets se confondent dans la thèse 3.

### Pourquoi celle-ci
- **Même maille que la consommation** (région, jour) : jointure directe avec éCO2mix agrégé par jour, sans construire nous-mêmes de moyenne régionale, ce qui serait un choix méthodologique de plus à défendre.
- **Même plateforme et même licence** que les données électriques.
- **Alternatives envisagées** :
  - `temperature-quotidienne-departementale` (même producteur) : il faudrait choisir et pondérer les 12 départements nous-mêmes.
  - Stations Météo-France (data.gouv.fr) : historique plus long et méthode transparente, mais l'agrégation régionale est à construire.
  - **À reconsidérer** si une période antérieure à 2016 est jugée nécessaire ou si la méthode d'agrégation est contestée.

---

## Source 3 — Parc régional annuel de production par filière

### Thèse(s) concernée(s)
**4, 5**, et **1** en complément.
- **Thèse 4** : parc nucléaire constant, à mettre en regard de la production nucléaire de 2022. Une production qui chute à parc constant signifie une indisponibilité, pas une fermeture.
- **Thèse 5** : évolution du parc solaire de 2015 à 2025, et facteur de charge annuel (production éCO2mix ÷ parc) pour séparer l'effet des nouvelles installations de celui de l'ensoleillement.
- **Thèse 1** : poids des renouvelables dans les capacités de la région.

### Producteur et lien
- **Producteur** 📄 : **RTE**.
- **Titre officiel** : *Parc régional annuel de production par filière*. Identifiant : `parc-region-annuel-production-filiere`.
- **Page d'accès** : <https://odre.opendatasoft.com/explore/dataset/parc-region-annuel-production-filiere/>
- **Requête utilisée** : `https://odre.opendatasoft.com/api/explore/v2.1/catalog/datasets/parc-region-annuel-production-filiere/exports/csv?where=code_insee_region%3D%2275%22&order_by=annee&delimiter=%3B`
- **Date de téléchargement** : 07/12/2026, 14:41 (heure de Paris). Dernière modification 📄 : 10/11/2025 (données traitées le 17/02/2026).
- **Méthode** 📄 : parc au **31 décembre** de chaque année. Il prend en compte « l'ensemble des installations de production d'électricité raccordées aux réseaux publics de transport (RTE) et de distribution (Enedis, EDF SEI et les ELD) ». Les ELD sont les entreprises locales de distribution. « Suite à un recalcul de l'autoconsommation photovoltaïque, le parc photovoltaïque sur les années 2022 à 2024 a augmenté. »

### Couverture
- **Période** 🔢 : de **2008 à 2025**, 18 années, état au 31/12 de chaque année.
- **Zone** : région Nouvelle-Aquitaine.
- **Trous** 🔢 : **aucune valeur manquante**.
- **Période commune avec éCO2mix** : **2013 → 2025**.

### Granularité
- **Pas de temps** : **année**, photographie au 31 décembre.
- **Échelle spatiale** : **région**.
- **Unité** : **MW** de puissance installée, c'est-à-dire la puissance maximale théorique et non la production.

### Format et accès
- **Format** : CSV, UTF-8 avec BOM, séparateur `;`.
- **Volume** : 18 lignes, 343 513 octets, 11 colonnes. SHA-256 🔢 : `429500a5f81c2718acf887d7336a46e957e923ce00d5a2ef1efa73a14a64f533`.
- **Accès** : API publique Opendatasoft Explore v2.1, sans clé.
- **Colonnes** 📄 :
  - `annee` ;
  - `code_insee_region`, `region` ;
  - `parc_nucleaire_mw`, `parc_thermique_fossile_mw`, `parc_hydraulique_mw`, `parc_eolien_mw`, `parc_solaire_mw`, `parc_bioenergies_mw` ;
  - `geo_shape_region` et `geo_point_region` : contour et centre de la région en GeoJSON, inutiles ici. Elles font environ 99 % du poids du fichier et seront retirées au traitement.
- **Contenu complet** 🔢 (MW) :

| Année | Nucléaire | Thermique fossile | Hydraulique | Éolien | Solaire | Bioénergies |
|---|---|---|---|---|---|---|
| 2008 | 6 630 | 573 | 1 754 | 73 | 4 | 107 |
| 2009 | 6 630 | 531 | 1 765 | 105 | 16 | 108 |
| 2010 | 6 630 | 517 | 1 776 | 165 | 137 | 174 |
| 2011 | 6 630 | 460 | 1 763 | 298 | 446 | 179 |
| 2012 | 6 630 | 488 | 1 765 | 343 | 669 | 202 |
| 2013 | 6 630 | 463 | 1 764 | 385 | 777 | 206 |
| 2014 | 6 630 | 438 | **2 227** | 483 | 1 139 | 268 |
| 2015 | 6 630 | 464 | 2 223 | 555 | 1 594 | 292 |
| 2016 | 6 630 | 481 | 2 223 | 688 | 1 739 | 305 |
| 2017 | 6 630 | 520 | 2 223 | 856 | 2 030 | 308 |
| 2018 | 6 630 | 551 | 2 224 | 945 | 2 245 | 319 |
| 2019 | 6 630 | 553 | 2 226 | 1 039 | 2 468 | 337 |
| 2020 | 6 630 | 554 | 2 226 | 1 165 | 2 663 | 334 |
| 2021 | 6 630 | 565 | 2 225 | 1 312 | 3 288 | 351 |
| 2022 | 6 630 | 579 | 2 238 | 1 616 | 3 928 | 333 |
| 2023 | 6 630 | 570 | 2 241 | 1 864 | 4 546 | 359 |
| 2024 | 6 630 | 567 | 2 236 | 2 082 | 5 610 | 357 |
| 2025 | 6 630 | 552 | 2 238 | 2 152 | 6 782 | 358 |

### Fichier de données
- **Complet** : [`data/extraits/parc-region-annuel-production-filiere_nouvelle-aquitaine_sans-geo.csv`](data/extraits/parc-region-annuel-production-filiere_nouvelle-aquitaine_sans-geo.csv) (18 années ; colonnes `geo_*` retirées pour la lisibilité).
- **Fichier brut** : [`data/raw/parc-region-annuel-production-filiere_nouvelle-aquitaine.csv`](data/raw/parc-region-annuel-production-filiere_nouvelle-aquitaine.csv).

### Licence
- 📄 **Licence Ouverte v2.0 (Etalab)** : réutilisation libre avec mention de la source et de la date de mise à jour. Attribution des fonds cartographiques 📄 : INSEE, IGN, Natural Earth (concerne seulement les colonnes `geo_*`, non utilisées).
- **Mention à citer** : « Source : RTE, parc régional annuel de production par filière (ODRÉ), mise à jour du 10/11/2025 ».
- **Référence** : RTE. (2025). *Parc régional annuel de production par filière* [Jeu de données]. ODRÉ. https://odre.opendatasoft.com/explore/dataset/parc-region-annuel-production-filiere/ (consulté le 7 décembre 2026).

### Limites repérées
- **Puissance installée ≠ puissance disponible** : un réacteur à l'arrêt (maintenance, contrôle) reste compté. En 2022, le parc nucléaire reste à 6 630 MW. La source montre donc qu'**aucune centrale n'a fermé**, mais **ne dit rien des arrêts** ; ceux-ci se lisent dans la production (source 1).
- **Photographie au 31 décembre** : une installation mise en service en cours d'année est comptée pour l'année entière. Pour calculer un facteur de charge, mieux vaut utiliser la moyenne du parc entre le 31/12 de l'année précédente et celui de l'année.
- **Saut de l'hydraulique en 2014 : +463 MW** en un an (1 764 → 2 227 MW), sans évolution comparable ensuite. ❓ Probablement un changement de périmètre de comptage plutôt que de nouveaux barrages. Il coïncide avec le début de l'écart hydraulique d'éCO2mix.
- **Solaire révisé pour 2022-2024** 📄 (autoconsommation) : la série n'est pas calculée de façon strictement identique sur toute la période (thèse 5).
- **Installations raccordées aux réseaux publics uniquement.**
- **Nucléaire** 🔢 : 6 630 MW correspond aux deux centrales de la région, le Blayais (Gironde, 4 × 910 MW) et Civaux (Vienne, 2 × 1 495 MW). ❓ Les puissances unitaires sont à confirmer (EDF / ASN) avant de les citer.
- **Annuel uniquement**, aucun détail infra-annuel.

### Pourquoi celle-ci
- C'est la **seule source de puissance installée** : éCO2mix n'en donne pas. Ses taux de charge `tch_*` permettraient de l'estimer, mais **seulement depuis 2020**, donc pas sur les dix ans de la thèse 5.
- Elle permet de **distinguer capacité et production**, indispensable pour les thèses 4 et 5.
- Source **officielle** (RTE), couvrant toute la période d'éCO2mix sans trou.
- **Alternative écartée** : `parc-regional-annuel-prod-eolien-solaire`. Il est identique de 2008 à 2025 pour l'éolien et le solaire, ajoute seulement 2001-2007 (solaire quasi nul) et ne contient pas le nucléaire.
