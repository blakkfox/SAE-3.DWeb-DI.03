# Thèse 1 — La Nouvelle-Aquitaine exporte de l'électricité grâce à ses énergies renouvelables

Statut : validée par l'équipe (verdict : nuancée ; énoncé, seuils et verdict validés en D-04)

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
  les CSV de `data/processed/`. *Choix commun aux cinq thèses, fixé en D-03 (validé en D-04).*

## 6. Après exécution : pronostic vs résultats

Calculs : `python3 scripts/analyser_these1.py` → `data/processed/these1_*.csv`. Solde = production − consommation
(> 0 : export). Les chiffres ci-dessous sont en TWh (1 TWh = 1 000 GWh), années 2013-2025.

| Année | Solde réel | Sans EnR | Sans nucléaire | EnR / conso | Nucléaire / conso |
|---|---|---|---|---|---|
| 2013 | +5,2 | −2,0 | −36,7 | 16 % | 94 % |
| 2014 | +8,1 | +0,8 | −34,4 | 17 % | 101 % |
| 2015 | +5,2 | −2,0 | −35,1 | 17 % | 94 % |
| 2016 | +7,8 | −0,7 | −34,3 | 20 % | 96 % |
| 2017 | +10,4 | +2,2 | −34,8 | 19 % | 102 % |
| 2018 | +13,0 | +2,9 | −32,7 | 23 % | 104 % |
| 2019 | +14,9 | +4,9 | −32,3 | 23 % | 109 % |
| 2020 | +8,4 | −2,6 | −29,8 | 27 % | 92 % |
| 2021 | +6,6 | −6,3 | −30,1 | 29 % | 84 % |
| 2022 | **−6,3** | −18,6 | −28,1 | 30 % | 53 % |
| 2023 | +11,9 | −3,0 | −25,2 | 37 % | 91 % |
| 2024 | +14,9 | −1,5 | −23,8 | 40 % | 95 % |
| 2025 | +17,7 | +0,6 | −23,7 | 41 % | 100 % |

- **C1 — export : vrai.** La région exporte 12 années sur 13 (de 5 à 18 TWh par an). Seule exception : 2022, où elle
  importe 6,3 TWh à cause de la chute du nucléaire (parc inchangé, donc des arrêts de réacteurs ; leur
  cause, la corrosion sous contrainte, est un contexte extérieur à nos données, à sourcer : voir T1-06), alors que les EnR, elles,
  étaient au niveau habituel.
- **C2 — les EnR suffisent-elles ? Non.** Elles couvrent 16 % (2013) à 41 % (2025) de la consommation. Au pas de 30 min,
  elles ne la couvrent jamais avant 2023, puis 0,2 % à 1,9 % du temps (2023-2025).
- **C3 — sans EnR ? La région importerait 8 années sur 13** (2013, 2015, 2016, 2020 à 2024), dont toutes les années de
  2020 à 2024. Elle exporterait encore en 2014, 2017-2019 et, de justesse, en 2025 (+0,6 TWh).
- **C4 — sans nucléaire ? La région importerait toutes les années**, de 24 à 37 TWh, soit 58 % à 82 % de sa consommation.
  Le nucléaire seul couvre 84 % à 109 % de la consommation (hors 2022).
- **C5 — d'où vient la hausse de l'export (+12,4 TWh entre 2013 et 2025) ?** Solaire +6,7 TWh, éolien +3,4 TWh,
  bioénergies +0,4 TWh, baisse de la consommation +3,4 TWh ; en sens inverse, hydraulique −0,6 TWh (année sèche en 2025),
  nucléaire −0,5 TWh, thermique −0,3 TWh. **Les EnR expliquent l'essentiel de la hausse ; le nucléaire n'y contribue pas.**
- **C6 — pas de 30 min :** la région exporte 66 % à 96 % du temps (21,6 % en 2022). Parmi ces moments, la part où
  l'export disparaîtrait sans les EnR va de 23 % (2019) à 66 % (2021), autour de 40-48 % en 2023-2025. Elle dépend
  fortement de l'heure : en été 2023-2025, entre 12 h et 15 h, l'export dépend des EnR (surtout du solaire) environ
  80 % du temps, contre 12-16 % vers 4-5 h du matin. Sans le nucléaire, la région n'exporte presque jamais (au plus 2 %
  du temps, en 2025).
- **Sensibilité :** compter seulement la moitié des bioénergies comme renouvelable (part déchets inconnue) ajoute
  environ 0,75 TWh au solde « sans EnR » : 2016 passerait à l'équilibre, les autres années ne changent pas de signe. La
  sous-estimation de l'hydraulique de 2014 à 2020 (D-01) n'affecte pas le solde « sans EnR ». Les conclusions tiennent.

**Lecture :** le nucléaire est **nécessaire chaque année** (sans lui, aucune exportation) et suffit certaines années ;
les EnR ne **suffisent jamais**, mais elles sont **nécessaires la plupart des années**, de plus en plus souvent, et elles
font toute la croissance de l'export depuis 2013. Le nucléaire couvre à peu près la consommation régionale ; les EnR
produisent l'excédent qui part vers les voisins.

**Verdict : nuancée** (validé par l'équipe, D-04). « La Nouvelle-Aquitaine exporte grâce à son nucléaire *et* à ses renouvelables : le
nucléaire couvre ses propres besoins, les EnR font l'excédent. » L'énoncé est faux s'il veut dire que les EnR suffiraient
à rendre la région exportatrice ; il est juste s'il veut dire que, sans elles, l'export disparaîtrait la plupart des
années.

**Pronostic vs résultat :** pronostic « nuancée, plutôt réfutée » (70 %). Le verdict reste « nuancée », mais il penche
de l'autre côté : je pensais que la région exporterait encore sans les EnR la plupart des années, c'est l'inverse
(8 années d'import sur 13). Raison de l'erreur : j'avais regardé le poids du nucléaire dans la *production* (70-85 %)
au lieu de le comparer à la *consommation* (souvent un peu moins de 100 %). Le rôle des EnR dans la hausse de l'export
(C5) était, lui, anticipé.

## Modifications du plan

- **T1-05** : la règle de verdict de la section 1 ne prévoyait pas le cas où **les deux filières sont nécessaires**.
  Appliquée à la lettre, C3 donnerait « confirmée » ; le verdict proposé est « nuancée » pour tenir compte de C2 et C4.

## Justification des seuils par nos données (ajoutée après calcul)

Relecture du 2026-12-17 : chaque seuil ou convention est rapporté à une grandeur mesurée dans nos données
(`python3 scripts/justifier_seuils.py` → `data/processed/justification_seuils.csv`). **Aucun seuil n'est changé.**

- **« La plupart des années » (règle de verdict, C3)** : non chiffré dans la règle. Lecture retenue : majorité stricte,
  soit **au moins 7 années sur 13**. Observé : 8 années sur 13 d'import sans EnR.
- **Bioénergies comptées à moitié (sensibilité)** : le chiffre de 50 % n'a pas de source dans nos données (éCO2mix ne
  sépare pas les déchets) ; c'est une borne d'essai. On a donc calculé, pour chaque année d'import « sans EnR », quelle
  part des bioénergies il faudrait compter comme non renouvelable pour que l'année repasse à l'export : **2016 dès
  52 %**, **2024 à 96 %**, toutes les autres au-delà de 100 % (impossible). Donc : jusqu'à 52 %, 8 années sur 13 ; de
  52 à 96 %, 7 sur 13 ; seulement si presque toutes les bioénergies étaient non renouvelables, 6 sur 13 (plus « la
  plupart »). Le biogaz et la biomasse étant renouvelables par nature, ce dernier cas est irréaliste : la conclusion
  « nécessaires la plupart des années » ne dépend pas du choix de 50 %.
- **Verdict « nuancée » alors que C3 donne « confirmée » (T1-05)** : justifié par deux mesures (T1-08). (1) Les
  7 années d'import « sans EnR » hors 2022 ont un manque de 0,7 à 6,3 TWh, soit **14 % à 59 %** de ce que le même parc
  nucléaire (6 630 MW, inchangé) a produit de plus en 2019 (47,3 TWh) : **7 sur 7** tiennent dans cette marge. Les EnR
  ne sont donc « nécessaires » qu'à nucléaire figé au niveau de l'année. (2) À l'inverse, pour combler le manque « sans
  nucléaire », il faudrait multiplier la production EnR de l'année **au moins par 2,4** (2025), bien plus encore les
  années précédentes. Les deux filières sont nécessaires dans le bilan, mais pas au même degré : dire « grâce aux EnR »
  sans nuance tromperait le lecteur.
- **Bornes de cet argument (T1-09).** Le niveau de 2019 est un **plafond observé**, rarement atteint : le nucléaire
  n'arrive à 95 % de ce niveau que **3 années sur 12** (hors 2022). La marge dit donc que les EnR ne sont pas
  nécessaires *à coup sûr*, pas qu'elles sont inutiles : c'est précisément le cas « nuancée », ni « confirmée » (EnR
  nécessaires) ni « réfutée » (export assuré sans elles). **2022 est hors champ** : l'argument suppose des réacteurs
  disponibles, ce qu'ils n'étaient pas (thèse 4). Appliqué quand même, son manque (18,6 TWh) tiendrait dans la marge
  (73 %) : c'est pourquoi on ne peut pas en tirer « la région exporterait toujours sans EnR ».
- **Cause de la chute du nucléaire en 2022 (« corrosion sous contrainte »)** : ce n'est pas un résultat de nos
  données, qui ne donnent que la production. La mention est retirée de la phrase de lecture de la figure 1.1 ; elle ne
  pourra revenir qu'avec une source officielle (ASN, EDF), comme le prévoit le journal de la thèse 4.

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

### T1-04 — 2026-12-10 15:05 — Exécution des calculs

- **Décision :** script `scripts/analyser_these1.py`, qui réutilise le chargement d'éCO2mix de
  `scripts/preparer_donnees.py` (recalage UTC compris) et écrit quatre tables : `these1_bilans_annuels.csv` (C1-C4),
  `these1_decomposition.csv` (C5), `these1_pas30_annuel.csv` et `these1_mois_heure.csv` (C6). Au pas de 30 min,
  « export grâce aux EnR » = la région exporte, et n'exporterait plus si l'on retirait la production EnR de ce pas.
- **Alternatives écartées :** utiliser `ech_physiques` comme solde : écartée pour garder la même définition que les
  contrefactuels (production − consommation) ; l'écart entre les deux est de 0,11 % par an au plus.
- **Raison :** reproductibilité, une seule définition du solde à toutes les échelles.

### T1-05 — 2026-12-10 15:10 — Verdict proposé : nuancée (modification de la règle)

- **Décision :** proposer le verdict « nuancée » : le nucléaire est nécessaire chaque année, les EnR ne suffisent jamais
  mais sont nécessaires 8 années sur 13 et font toute la hausse de l'export depuis 2013. **À valider par l'équipe.**
- **Alternatives écartées :**
  - *Confirmée*, en appliquant à la lettre le critère C3 de la règle (sans EnR, import la plupart des années) : écartée,
    car C2 et C4 montrent que les EnR ne produisent qu'une partie de ce qu'il faut ; dire « grâce aux EnR » sans parler
    du nucléaire tromperait le lecteur.
  - *Réfutée* : écartée, car la région importerait la plupart des années sans les EnR.
- **Raison :** la règle écrite en T1-01 était incomplète (elle ne traitait pas le cas où chaque filière est nécessaire
  et aucune ne suffit) ; ce changement est signalé dans « Modifications du plan » plutôt que caché.

### T1-06 — 2026-12-17 16:00 — Justification des seuils par nos données

- **Décision :** chiffrer « la plupart des années » (au moins 7 sur 13), situer la sensibilité des bioénergies par le
  point de bascule de chaque année, et retirer du site la cause « corrosion sous contrainte », non mesurée par nos
  sources. Seuils et verdict inchangés.
- **Alternatives écartées :** *chercher une source sur la part non renouvelable des bioénergies* : inutile, le point de
  bascule montre que le verdict ne dépend pas de cette part ; *changer la règle* : écarté, elle est déjà écrite.
- **Raison :** aucun chiffre du récit ne doit reposer sur une convention sans repère ni sur un fait extérieur non sourcé.

### T1-07 — 2026-12-17 18:00 — Lecture du verdict sans ordre de mérite ; limites des contrefactuels

- **Décision :** à la suite de l'audit des thèses, retirer du site la lecture « le nucléaire couvre la consommation, les
  EnR font l'excédent » : elle suppose que le nucléaire est « produit en premier », c'est-à-dire l'ordre de mérite
  écarté en T1-01. Le résumé du site dit désormais : sans le nucléaire, import toutes les années ; sans les EnR, import
  la plupart des années ; l'export tient aux deux filières ensemble. Ajouter sur le site deux limites : (1) les bilans
  « sans une filière » supposent que les autres filières ne changent pas, alors que le nucléaire module sa production,
  ce qui grossit le rôle de la filière retirée ; (2) trois années « sans EnR » sont à moins de 1 TWh de l'équilibre
  (2014 : +0,8 ; 2016 : −0,7 ; 2025 : +0,6), donc « 8 années sur 13 » est un ordre de grandeur. Verdict inchangé
  (nuancée).
- **Alternatives écartées :** *modéliser la réaction du nucléaire* : écarté, nos sources ne disent pas de combien il
  aurait pu monter (disponibilité des réacteurs inconnue) ; la limite est dite plutôt que chiffrée au hasard.
- **Raison :** la phrase de verdict doit suivre la méthode retenue, et le récit doit dire ce que le contrefactuel suppose.

### T1-08 — 2026-12-17 19:30 — Verdict « nuancée » gardé par l'équipe, justifié par les données

- **Décision :** l'équipe garde « nuancée » (T1-05). Pour que l'écart avec la lettre de C3 repose sur une mesure, deux
  repères sont calculés par `scripts/justifier_seuils.py` (lignes « verdict nuancée ») : (1) pour chaque année
  d'import « sans EnR » hors 2022, le manque rapporté à la production nucléaire supplémentaire que le **même parc** a
  réellement atteinte (meilleure année hors 2022 : 2019, 47,3 TWh) : 14 % à 59 %, 7 années sur 7 couvertes ; (2) le
  facteur par lequel il faudrait multiplier les EnR pour remplacer le nucléaire : au moins 2,4. Le site reprend ces
  deux chiffres dans le résumé de la thèse.
- **Alternatives écartées :** *prendre la puissance installée à 100 % comme plafond du nucléaire* : écarté, aucun parc
  ne tourne toute l'année à pleine puissance (arrêts pour rechargement) ; le niveau de 2019 a été réellement produit,
  c'est un plafond observé. *Confirmée* (lettre de C3) : écartée par l'équipe.
- **Limite :** le niveau de 2019 n'est pas atteignable chaque année (calendrier des arrêts, visites décennales) ; la
  marge est un ordre de grandeur, pas une prévision. La conclusion n'en dépend pas : même la marge la plus serrée
  (2021, 59 %) laisse de la place.
- **Raison :** justifier le verdict par des grandeurs calculées sur nos données.

### T1-09 — 2026-12-17 20:00 — Bornes de l'argument de la marge du nucléaire

- **Décision :** à la suite du second audit, borner l'argument de T1-08, qui, appliqué sans limite, couvrait aussi 2022
  (manque de 18,6 TWh pour une marge de 25,4 TWh, 73 %) et aurait conduit à « la région exporterait toujours sans
  EnR », c'est-à-dire vers « réfutée ». Deux repères ajoutés (`scripts/justifier_seuils.py`) : 2022 calculée mais
  déclarée hors champ (réacteurs indisponibles, thèse 4) ; nombre d'années où le nucléaire atteint 95 % du niveau de
  2019 : 3 sur 12. Le site dit désormais que ce niveau est un plafond rarement atteint.
- **Alternatives écartées :** *retirer l'argument* : écarté, il reste le meilleur repère mesuré de l'asymétrie entre
  les deux filières ; *choisir un plafond plus bas (médiane)* : écarté, la médiane (41,7 TWh) serait un nouveau seuil
  choisi après calcul ; on montre plutôt à quelle fréquence le plafond observé est atteint.
- **Raison :** un argument qui justifie « nuancée » ne doit pas, poussé au bout, conduire à un autre verdict sans
  que ses limites soient écrites.
