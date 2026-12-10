# Thèse 1 — La Nouvelle-Aquitaine exporte de l'électricité grâce à ses énergies renouvelables

Statut : en revue

Chaque entrée est numérotée, horodatée (date et heure) et écrite avant sa mise en œuvre.

## 1. Cadrage (espace, temps, critères pour trancher)

- **Espace :** région Nouvelle-Aquitaine (code 75), telle que RTE la mesure dans éCO2mix. « Exporter » = solde
  physique des échanges avec les régions voisines et l'Espagne (`ech_physiques` négatif), pas des contrats commerciaux.
- **Temps :** 2013 → 2025 (13 années complètes d'éCO2mix). 2026 est exclue (incomplète). Zoom au pas de 30 minutes
  pour voir *quand* la région exporte.
- **Ce que la thèse affirme :** deux choses, à tester séparément :
  1. la région **exporte** (solde annuel exportateur) ;
  2. elle le fait **grâce aux EnR**, c'est-à-dire que les EnR sont la cause de cet excédent.
- **Difficulté de fond :** les échanges ne sont pas ventilés par filière (voir `SOURCES.md`). Un électron exporté n'a pas
  d'étiquette : « grâce à » ne peut pas se lire directement, il faut un raisonnement par **bilan contrefactuel** (que
  deviendrait le solde sans telle filière, toutes choses égales par ailleurs).
- **Critères pour trancher :**
  - **C1 — export :** solde annuel production − consommation > 0 ? Combien d'années sur 13 ?
  - **C2 — suffisance des EnR :** la production EnR seule couvre-t-elle la consommation (couverture EnR ≥ 100 %) ?
  - **C3 — nécessité des EnR :** sans les EnR, la région exporterait-elle encore (production non-EnR − consommation) ?
  - **C4 — rôle du nucléaire :** même question sans le nucléaire.
  - **C5 — dynamique :** d'où vient la hausse de l'export entre 2013 et 2025 (hausse des EnR, variation du nucléaire,
    baisse de la consommation) ?
  - **C6 — pas de 30 min :** part du temps où la région exporte, et part de ces moments où l'export disparaîtrait sans
    les EnR.
- **Règle de verdict :**
  - *Confirmée* si C2 est vrai (les EnR suffisent) ou si, d'après C3, la région n'exporterait plus sans EnR la plupart
    des années.
  - *Réfutée* si la région exporte sans les EnR toutes les années (C3) et n'exporte jamais sans le nucléaire (C4).
  - *Nuancée* entre les deux, en précisant pour quelles années ou quels moments les EnR font la différence.

## 2. Sélection des données

- **Source unique :** éCO2mix régional consolidé/définitif (source 1, décision D-01) : consommation, production par
  filière, échanges physiques, au pas de 30 min.
- **Tables utilisées :** `data/processed/bilan_annuel.csv` (C1 à C5) et la série brute au pas de 30 min recalée en UTC
  par `scripts/preparer_donnees.py` (C6).
- **Parc installé** (source 3) : en contexte seulement (poids des EnR dans les capacités), pas pour le verdict.
- **Définition des EnR :** hydraulique + éolien + solaire + bioénergies (convention du dépôt). Les bioénergies sont
  comptées en entier, ce qui surestime un peu les EnR ; l'hydraulique est sous-estimée d'environ 15 % de 2014 à 2020
  (D-01). Les deux biais vont en sens contraire et restent petits devant les écarts en jeu (à vérifier dans la section 6).
- **Écartée :** la température (source 2), sans rapport avec cette thèse.

## 3. Choix des visualisations

1. **Production empilée par filière et ligne de consommation, 2013-2025** (barres empilées, nucléaire en bas, EnR au-dessus).
   Montre d'un coup d'œil si le nucléaire seul atteint la ligne de consommation, et ce que les EnR ajoutent au-dessus.
2. **Solde des échanges par année** (barres divergentes autour de zéro, export d'un côté, import de l'autre), 2022 mise en
   évidence (année d'import, chute du nucléaire).
3. **Bilans contrefactuels** (graphique en points ou en lignes par année) : solde réel, solde « sans EnR », solde « sans
   nucléaire », autour d'une ligne zéro. C'est la visualisation qui tranche C3 et C4.
4. **Décomposition de la hausse de l'export 2013 → 2025** (cascade) : apport des EnR, du nucléaire, du thermique et de la
   baisse de la consommation (C5).
5. **Heures d'export** (carte de chaleur mois × heure de la journée) : part du temps où la région exporte et part où
   l'export n'existe que grâce aux EnR (C6). Montre l'effet du solaire en journée l'été.

## 4. Pronostic (verdict pressenti, confiance, ce qui ferait changer d'avis)

- **Verdict pressenti : nuancée, plutôt du côté réfutée.** La région exporte presque chaque année, mais l'essentiel de
  sa production est nucléaire (Blayais et Civaux) : sans le nucléaire, elle importerait massivement ; sans les EnR, elle
  exporterait encore la plupart des années. En revanche, les EnR ont fortement augmenté depuis 2013 et pourraient
  expliquer une grande part de la *hausse* récente de l'export.
- **Confiance :** moyenne à forte (environ 70 %). Le pronostic n'est pas aveugle : il s'appuie sur le tri rapide des
  thèses du 2026-12-10 et sur la lecture de `bilan_annuel.csv`.
- **Ce qui ferait changer d'avis :**
  - vers *confirmée* : si, sans EnR, la région importait sur la plupart des années récentes, ou si les EnR expliquaient
    l'essentiel de la hausse de l'export ;
  - vers *réfutée* nette : si, au pas de 30 min, les moments d'export ne dépendaient presque jamais des EnR.

## 5. Choix techniques (stack, librairies)

- **Calculs :** Python 3 + pandas, dans un script reproductible `scripts/analyser_these1.py` qui lit `data/raw/` et
  `data/processed/` (via les fonctions de `scripts/preparer_donnees.py`) et écrit des tables `these1_*.csv` dans
  `data/processed/`. Aucune valeur saisie à la main.
- **Visualisations :** site statique ; proposition : D3.js v7 ou Observable Plot (construit sur D3), qui lit directement
  les CSV de `data/processed/`. **À valider par l'équipe** (choix commun aux cinq thèses).

## 6. Après exécution : pronostic vs résultats

_(à remplir après l'analyse)_

## Modifications du plan

_(aucune pour l'instant)_

## Entrées

### T1-01 — 2026-12-10 15:00 — Énoncé et cadrage

- **Décision :** retenir l'énoncé « La Nouvelle-Aquitaine exporte de l'électricité grâce à ses énergies renouvelables »,
  le découper en deux affirmations (export ; cause = EnR) et trancher par des bilans contrefactuels annuels (sans EnR,
  sans nucléaire), une décomposition de la hausse de l'export et un zoom au pas de 30 min (critères C1 à C6).
- **Alternatives écartées :**
  - *Attribuer l'export aux filières au prorata de leur part dans la production* (si 29 % de la production est
    renouvelable, 29 % de l'export l'est aussi) : écartée, car cette règle donne toujours la même réponse quelle que soit la
    réalité et ne dit rien de la cause.
  - *Ordre de mérite* (considérer que les EnR, à coût marginal nul, sont « produites en premier » et le nucléaire « en
    dernier ») : écartée comme critère principal, car c'est une convention économique, pas une mesure ; gardée comme
    lecture possible dans le récit.
  - *Taux de couverture EnR seul* : insuffisant, il ne teste que C2.
- **Raison :** « grâce à » est une affirmation causale ; le seul moyen honnête de la tester avec des échanges non
  ventilés par filière est de comparer le solde réel à ce qu'il serait sans chaque filière.

### T1-02 — 2026-12-10 15:00 — Période et pas de temps

- **Décision :** 2013-2025 en annuel (toutes les années complètes d'éCO2mix), et la même période au pas de 30 min.
- **Alternatives écartées :** *2018-2025* (période commune aux trois sources) : inutile ici, la thèse ne fait pas appel
  à la température ; elle priverait le récit des années 2013-2017, où les EnR pesaient le moins.
- **Raison :** couvrir toute l'évolution des EnR disponible dans la source unique.

### T1-03 — 2026-12-10 15:00 — Pronostic

- **Décision :** pronostic « nuancée, plutôt réfutée », confiance environ 70 % (détails en section 4), consigné avant
  le calcul des critères C3 à C6.
- **Alternatives écartées :** aucune.
- **Raison :** consigne du journal : le pronostic est écrit avant l'exécution pour pouvoir le comparer au résultat.
