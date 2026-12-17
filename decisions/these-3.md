# Thèse 3 — Plus il fait froid, plus la Nouvelle-Aquitaine consomme d'électricité

Statut : validée par l'équipe (verdict : confirmée sous 15,5 °C, soit 58 % des jours, de justesse, avec une réserve sur
l'été ; volet « été » de C5 révisé en T3-06 puis rétabli selon la règle prévue en T3-07 ; verdict validé par
l'équipe en T3-08 ; énoncé, seuils et verdict validés en D-04)

Chaque entrée est numérotée, horodatée (date et heure) et écrite avant sa mise en œuvre.

## 1. Cadrage (espace, temps, critères pour trancher)

- **Énoncé retenu :** « Plus il fait froid, plus la Nouvelle-Aquitaine consomme d'électricité ». L'énoncé exact n'est
  écrit nulle part dans le dépôt ; cette formulation reprend ce que `SOURCES.md` prévoit pour la thèse 3
  (consommation journalière croisée avec la température) et le chapô du site (« le froid fait grimper la facture »).
  *Confirmé par l'équipe (D-04).*
- **Différence avec la thèse 2 :** la thèse 2 compare deux saisons ; la thèse 3 affirme une **relation** entre deux
  grandeurs mesurées chaque jour : quand la température baisse, la consommation monte. Or l'hiver diffère de l'été par
  bien d'autres choses que la température (durée du jour, vacances, activité). Il faut donc montrer que c'est bien le
  **froid** qui compte, pas seulement la saison.
- **Espace :** région Nouvelle-Aquitaine (code 75). Consommation régionale (éCO2mix) ; température « région » = moyenne
  simple des 12 départements (D-02).
- **Temps :** pas **journalier**, du 01/01/2018 au 31/12/2025 (8 années complètes, période commune aux deux sources,
  D-02). Les jours de 2026 (jusqu'au 31/08) servent seulement de contrôle hors échantillon.
- **Ce que la thèse affirme, et ce qu'elle n'affirme pas :** « plus… plus » demande que la consommation **augmente
  quand la température baisse**, et pas seulement qu'elle soit plus forte en hiver. Elle ne dit rien d'un seuil ; mais
  physiquement, le chauffage ne s'allume que sous une certaine température. On s'attend donc à une relation **en
  coude** : forte sous une **température de bascule T\***, plate (voire inversée, climatisation) au-dessus. Le verdict
  dépend alors de la **part de l'année** où la relation tient.
- **Modèle :** consommation du jour = niveau de base + **g × max(T\* − T, 0)** (chauffage) + **c × max(T − T\_clim, 0)**
  (climatisation) + effet du jour de la semaine + effet des jours fériés, estimé par moindres carrés.
  - **g** = thermosensibilité au froid, en GWh par jour et par degré en moins (et en % de la consommation moyenne) ;
  - **T\*** = température de bascule, cherchée de 10 à 20 °C au pas de 0,5 °C (celle qui explique le mieux les
    données) ; **T\_clim** cherchée de 18 à 26 °C de la même façon ;
  - jours de la semaine et fériés en variables d'ajustement : un dimanche froid consomme moins qu'un lundi doux, il ne
    faut pas que cela brouille la relation.
- **Indicateurs :**
  - **I1 — force du lien :** corrélation de rang (Spearman) entre température et consommation **corrigée du jour de la
    semaine et des fériés**, sur les jours où T < T\*, puis sur tous les jours.
  - **I2 — pente sous la bascule :** g (GWh/jour/°C et %/°C), et T\*.
  - **I3 — stabilité :** g et T\* estimés **année par année** (2018 à 2025).
  - **I4 — le froid ou la saison ?** pente consommation / température **à l'intérieur d'un même mois** (décembre,
    janvier, février, puis tous les mois sous T\*) : à durée du jour et calendrier presque constants, un jour plus froid
    consomme-t-il plus qu'un jour plus doux du même mois ?
  - **I5 — étendue :** part des jours de l'année sous T\* (là où la thèse s'applique), et pente au-dessus de T\_clim
    (l'été, la chaleur fait-elle remonter la consommation ?).
  - **Contexte :** part de la consommation annuelle due au froid (g × Σ max(T\* − T, 0)) ; effet de la température de la
    veille (inertie des bâtiments) ; contrôle sur 2026.
- **Seuils de décision (fixés avant calcul) :**
  - **lien « fort » : |ρ| ≥ 0,70** (I1, sous T\*). Testé de 0,50 à 0,95.
  - **pente « nette » : g ≥ 1 % de la consommation moyenne par °C** (un écart de 10 °C changerait la consommation d'au
    moins 10 %).
  - **étendue : au moins 50 % des jours de l'année sous T\*** (la relation doit décrire l'année « ordinaire », pas
    seulement quelques vagues de froid). Testé de 30 % à 90 %.
  - **pas de retournement marqué l'été : pente de chaleur ≤ 1/3 de g** en valeur absolue. *Remplacé après calcul
    en T3-06, puis rétabli en T3-07 (le critère de remplacement était mal construit).*
- **Critères pour trancher :**
  - **C1 — lien :** I1 ≤ −0,70 sous T\* ?
  - **C2 — pente :** g ≥ 1 %/°C ?
  - **C3 — stabilité :** g > 0 et ≥ 1 %/°C **chaque année** 2018-2025 ?
  - **C4 — effet propre du froid :** pente intra-mois positive (plus froid → plus de consommation) en décembre, janvier et
    février, sur l'ensemble des années **et** pour chaque hiver ?
  - **C5 — étendue :** ≥ 50 % des jours sous T\*, et pente de chaleur ≤ g / 3 ? *(volet été modifié en T3-06,
    rétabli en T3-07)*
- **Règle de verdict :**
  - *Confirmée* si C1 à C5 sont vrais.
  - *Réfutée* si le lien est faible ou de mauvais sens : I1 > −0,30 sous T\*, ou g ≤ 0.
  - *Nuancée* entre les deux : lien réel mais limité à une partie de l'année, instable d'une année sur l'autre, ou qui
    disparaît à saison égale (C4).

## 2. Sélection des données

- **Source :** `data/processed/eco2mix_journalier.csv` (consommation journalière recalée sur le jour calendaire de Paris,
  `tmoy` = moyenne des 12 départements, jointure faite par `scripts/preparer_donnees.py`). Jours complets seulement
  (`jour_complet`), 2018-2025 : 2 922 jours attendus.
- **Température :** `tmoy` (moyenne de `tmin` et `tmax` des départements). `tmin` et la température de la veille sont
  testées comme variantes.
- **Jours fériés :** calculés dans le script (fêtes fixes et mobiles, Pâques par `dateutil.easter`), pas de source
  supplémentaire. Les vacances scolaires ne sont pas modélisées (limite signalée).
- **Consommation brute, non corrigée du climat :** c'est précisément ce que l'on veut expliquer.
- **Hors champ :** le détail par département de la consommation (absent d'éCO2mix) ; la thèse est testée à l'échelle
  régionale.

## 3. Choix des visualisations

1. **Nuage de points température × consommation** (2 922 jours, un point par jour, couleur par saison) avec la courbe
   du modèle en coude et la bascule T\* marquée. C'est la figure de la thèse : on voit la pente sous T\* et le plateau
   au-dessus. **Interaction (D3 sur mesure) :** un curseur déplace la température de bascule ; la droite se recalcule,
   la part des jours concernés et la qualité de l'ajustement s'affichent ; un choix d'année isole un hiver.
2. **Pente à saison égale** (petits multiples ou barres) : pente consommation / température à l'intérieur de chaque
   mois. Répond à l'objection « c'est juste l'hiver ».
3. **Thermosensibilité année par année** (points avec barre d'incertitude) : g et T\* de 2018 à 2025.
4. **Calendrier ou double courbe** consommation et température jour par jour sur un hiver (contexte, vagues de froid).

## 4. Pronostic (verdict pressenti, confiance, ce qui ferait changer d'avis)

- **Verdict pressenti : confirmée, avec la limite de l'été.** Le chauffage électrique est répandu dans la région ;
  on s'attend à une relation nette sous une bascule d'environ **15 °C**, avec une pente de l'ordre de **4 à 5 GWh par
  jour et par degré** (environ **3 %** de la consommation moyenne par °C), une corrélation sous la bascule autour de
  **−0,85**, et un peu plus de la moitié des jours de l'année (≈ 55 %) sous la bascule. Au-dessus, une consommation
  presque plate, avec une légère remontée lors des canicules (pente de chaleur ≈ 1 GWh/°C, bien sous g / 3).
- **Confiance :** moyenne (environ 65 %). Le pronostic n'est pas aveugle : le tri rapide du 2026-12-10 avait calculé une
  corrélation consommation / température journalière (forte, négative). Ce qui n'est pas connu : la bascule, la pente,
  sa stabilité, et surtout ce qui reste du lien **à saison égale**.
- **Ce qui ferait changer d'avis :**
  - vers *nuancée* : une bascule basse (≈ 12 °C ou moins), donc moins de la moitié des jours concernés ; une pente
    intra-mois faible ou nulle (la saison expliquerait l'essentiel) ; une remontée estivale marquée ;
  - vers *réfutée* : une pente nulle à saison égale et une corrélation faible sous la bascule (très improbable).

## 5. Choix techniques (stack, librairies)

- **Calculs :** Python 3 + pandas + numpy (moindres carrés par `numpy.linalg.lstsq`, pas de bibliothèque de
  statistiques supplémentaire), script reproductible `scripts/analyser_these3.py` qui lit `data/processed/` et écrit des
  tables `these3_*.csv`. Seuils de décision en constantes en tête du script.
- **Visualisations :** socle du site (D-03) : la figure 3.1 en **D3** sur mesure (curseur de bascule), les autres en
  **Observable Plot**.

## 6. Après exécution : pronostic vs résultats

Calculs : `python3 scripts/analyser_these3.py` → `data/processed/these3_*.csv`. 2 922 jours (2018-2025), température
moyenne des 12 départements. Consommation moyenne : 115,4 GWh/jour.

**Modèle retenu (meilleur ajustement sur la grille) :** bascule **T\* = 15,5 °C**, seuil de climatisation
**T\_clim = 20,5 °C**. Il explique **89 %** des variations de la consommation jour par jour (R² = 0,888 ; erreur type
8,1 GWh/jour, 7 %).

| | Valeur | Seuil | Critère |
|---|---|---|---|
| Pente au froid g (sous 15,5 °C) | **+5,7 GWh/jour par degré en moins** (≈ **5,0 %/°C**) | ≥ 1 %/°C | C2 ✔ |
| Corrélation de rang sous T\* (conso corrigée) | **−0,89** | ≤ −0,70 | C1 ✔ |
| g année par année | 5,3 à 6,0 GWh/j/°C (4,7 à 5,2 %/°C) | ≥ 1 %/°C chaque année | C3 ✔ |
| Pente à l'intérieur d'un même mois (déc., janv., févr.) | +4,1 à +4,8 GWh/j/°C ; chaque hiver de 2018-2019 à 2024-2025 : +3,6 à +5,3 | > 0 | C4 ✔ |
| Jours sous T\* | **58 %** de l'année | ≥ 50 % | C5 ✔ |
| Pente de chaleur c (au-dessus de 20,5 °C) | +1,7 GWh/j/°C (intervalle robuste 1,4 à 1,9), soit **0,29 × g** (0,25 à 0,33) | ≤ g / 3 | C5 ✔ de justesse |
| Effet moyen de la chaleur sur les jours au-dessus de 20,5 °C (information) | +4,2 GWh/jour | — | — |

Intervalles « robustes » (T3-07) : bootstrap par blocs d'une semaine (1 000 tirages de semaines entières, avec remise),
qui respecte le fait que les jours voisins se ressemblent. g : 5,56 à 5,88 GWh/j/°C ; c : 1,40 à 1,90 GWh/j/°C.

Pour comparaison : corrélation sur **tous** les jours −0,79 (corrigée) et −0,77 (brute) ; effet des jours : samedi
−8 GWh, dimanche −12 GWh, férié −11 GWh par rapport à un lundi.

**Année par année** (`these3_annees.csv`, T\* et T\_clim communs) :

| Année | T moy. (°C) | g (GWh/j/°C) | g (%/°C) | c (GWh/j/°C) | c / g (intervalle robuste) | Effet moyen de la chaleur (GWh/j) | Jours sous T\* | T\* propre à l'année | Conso due au froid |
|---|---|---|---|---|---|---|---|---|---|
| 2018 | 14,0 | 5,73 | 4,8 | 1,60 | 0,28 (0,14-0,38) | 3,7 | 56 % | 16,5 | 16,8 % |
| 2019 | 13,9 | 6,01 | 5,1 | 1,71 | 0,28 (0,16-0,35) | 4,6 | 61 % | 16,0 | 17,4 % |
| 2020 | 14,3 | 5,78 | 5,1 | 1,45 | 0,25 (0,14-0,38) | 3,6 | 58 % | 16,0 | 15,1 % |
| 2021 | 13,1 | 5,99 | 5,0 | 1,67 | 0,28 (0,09-0,43) | 3,3 | 62 % | 15,0 | **19,2 %** |
| 2022 | 14,8 | 5,88 | 5,2 | 1,70 | 0,29 (0,17-0,39) | 4,8 | 55 % | 16,0 | 16,3 % |
| 2023 | 14,6 | **5,30** | 4,7 | 1,34 | 0,25 (0,09-0,34) | 3,0 | 55 % | 15,0 | 15,2 % |
| 2024 | 14,0 | 5,33 | 4,8 | **2,13** | **0,40** (0,22-0,50) | 4,9 | 59 % | 15,5 | **14,6 %** |
| 2025 | 14,4 | 5,55 | 4,9 | 2,04 | **0,37** (0,28-0,46) | **6,3** | 60 % | 16,0 | 15,4 % |

**Pente à l'intérieur de chaque mois** (`these3_mois.csv`, GWh de plus par degré en moins, moyenne 2018-2025) :
janvier 4,8 · février 4,5 · mars 4,1 · avril 2,8 · mai 1,2 · **juin −0,9 · juillet −1,4 · août −1,2** · septembre −0,1 ·
octobre 1,8 · novembre 4,0 · décembre 4,1.

- **C1 — lien : vrai.** Sous 15,5 °C, la consommation suit la température presque jour pour jour (ρ = −0,89).
- **C2 — pente : vrai, largement.** Chaque degré en moins sous 15,5 °C ajoute environ **5,7 GWh** par jour, soit 5 % de
  la consommation moyenne : entre un jour à 12 °C et un jour à 2 °C, la région consomme environ **57 GWh de plus**,
  la moitié d'une journée moyenne.
- **C3 — stabilité : vrai.** g varie peu (5,3 à 6,0) ; la bascule propre à chaque année reste entre 15 et 16,5 °C.
  La pente baisse un peu depuis 2023 (5,3-5,5 contre 5,7-6,0 avant), comme la consommation d'hiver dans la thèse 2.
- **C4 — le froid, pas seulement la saison : vrai.** À l'intérieur d'un même mois d'hiver, un jour plus froid consomme
  plus qu'un jour plus doux, chaque hiver sans exception. La pente à mois égal (4,2 GWh/°C sous T\*) est un peu plus
  faible que g (5,7) : environ **un quart** de la pente apparente vient de ce qui accompagne le froid au fil des saisons
  (nuits plus longues, éclairage, calendrier), le reste est l'effet du froid lui-même.
- **C5 — étendue : vrai, de justesse.** La relation décrit **58 %** des jours (de mi-octobre à mi-mai environ). L'été,
  elle s'**inverse** : au-dessus de 20,5 °C (18 % des jours), la chaleur fait remonter la consommation de 1,7 GWh par
  degré (climatisation, hypothèse probable : nos sources ne détaillent pas les usages). Cette remontée est **réelle** :
  son intervalle robuste (1,4 à 1,9 GWh/°C) est loin de zéro, chaque année. Elle vaut **0,29 × g**, sous la limite
  de 1/3 fixée avant calcul, mais l'intervalle (0,25 à 0,33) touche la limite ; elle la dépasse en 2024 (0,40) et en
  2025 (0,37). En moyenne sur les jours chauds, la chaleur ajoute 4,2 GWh/jour (6,3 en 2025).
- **Contexte :** la part de la consommation annuelle due au froid va de **15 % à 19 %** (2021, année la plus froide) ;
  la température **lissée sur deux jours** (jour + veille) explique encore mieux la consommation (R² = 0,913 contre
  0,888) : les bâtiments réagissent avec un peu de retard. Avec `tmin` au lieu de `tmoy`, la relation est moins nette
  (R² = 0,75). **Contrôle 2026** (janvier-août, jours non utilisés pour l'ajustement) : le modèle se trompe de 5,7 GWh
  par jour en moyenne (5 %), sans biais (−0,1 GWh/j).

### Sensibilité aux seuils : la thèse tient-elle si on les bouge ?

**Bascule T\*** (`these3_bascules.csv`, si l'on imposait T\* au lieu de la laisser aux données) :

| T\* imposée | g (%/°C) | R² | ρ sous T\* | Jours sous T\* | c / g | Effet moyen de la chaleur / erreur type | Verdict |
|---|---|---|---|---|---|---|---|
| 12,0 °C | 6,6 | 0,81 | −0,81 | 39 % | 0,09 | < 0 | nuancée (étendue) |
| 13,0 °C | 6,1 | 0,85 | −0,84 | 45 % | 0,26 | 0,38 | nuancée (étendue) |
| **14,0 à 16,5 °C** | 4,7 à 5,6 | 0,87 à 0,89 | −0,86 à −0,90 | 50 à 63 % | 0,25 à 0,29 | 0,39 à 0,64 | **confirmée** |
| 17,0 à 20,0 °C | 3,7 à 4,6 | 0,83 à 0,88 | −0,91 à −0,92 | 65 à 80 % | 0,34 à 0,93 | 0,75 à 1,02 | nuancée (été) |

- La bascule la mieux ajustée (15,5 °C) est au cœur de la plage où le verdict tient, et l'ajustement y est le meilleur
  (R² = 0,89). En dessous de 14 °C, la relation couvre moins de la moitié des jours.
- **Effet du retour à la règle prévue (T3-07) :** les bascules de 17 à 19 °C, que le critère de T3-06 laissait
  « confirmée », redeviennent « nuancée ». Le verdict ne tient donc que pour une bascule de 14 à 16,5 °C.
- **La bascule est choisie par les données** (meilleur ajustement), puis la corrélation est mesurée sous cette bascule :
  le choix pourrait flatter ρ. Le tableau montre que non : pour toute bascule imposée de 13 à 20 °C, ρ reste entre
  −0,84 et −0,92, au-delà du seuil de 0,70.
- La base conventionnelle des degrés-jours (18 °C) est **trop haute** pour la région : avec elle, le modèle s'ajuste
  moins bien.

**Seuils de décision** (`these3_sensibilite_seuils.csv`) : le verdict reste « confirmée » pour un seuil de corrélation
de **0,50 à 0,85** (observé : 0,89) et un seuil d'étendue de **30 % à 55 %** (observé : 58 %). Il devient « nuancée »
si l'on exige une corrélation d'au moins 0,90 ou que la relation couvre au moins 60 % des jours.

**Lecture :** sous 15,5 °C, c'est-à-dire un peu plus de la moitié de l'année, **chaque degré en moins ajoute environ
5 % à la consommation de la journée**, chaque année, et même à l'intérieur d'un même mois : c'est bien le froid qui fait
consommer, pas seulement l'hiver. Au-dessus de 20,5 °C, la relation s'inverse (climatisation probable) : la remontée
est réelle, et elle grandit en 2024-2025.

**Verdict : confirmée**, de justesse, avec une réserve : la thèse décrit la moitié froide de l'année ; l'été,
plus il fait chaud, plus la région consomme. La règle fixée avant calcul est remplie sur 2018-2025 (0,29 pour une
limite de 1/3), mais son intervalle touche la limite et elle est dépassée en 2024 et 2025. **Lecture « nuancée »
défendable** : la relation n'est vraie que sur 58 % des jours et s'inverse l'été. **Validé par l'équipe** (T3-08).

**Pronostic vs résultat :** pronostic « confirmée, avec la limite de l'été » (65 %), bascule vers 15 °C, pente de 4 à
5 GWh/j/°C (≈ 3 %/°C), environ 55 % des jours sous la bascule : **conforme sur le verdict, la bascule (15,5 °C) et
l'étendue (58 %)**. **Sous-estimé :** la pente (5,7 GWh/j/°C, 5 %/°C, au lieu de 3 %/°C) et la remontée estivale
(0,29 × g au lieu d'environ 0,2, et plus de 1/3 en 2024-2025). Pas anticipé : un quart de la pente apparente relève de
la saison plutôt que du froid lui-même.

## Modifications du plan

- **T3-04** : aucun changement de règle. Le critère C5 a été appliqué, comme prévu, au modèle des huit années
  ensemble ; le fait qu'il soit dépassé en 2024 et 2025 prises seules n'était pas prévu par la règle : il est signalé
  comme réserve plutôt que de changer le verdict après coup.
- **T3-06** *(annulée en T3-07)* : à la demande de l'équipe, le volet « été » de C5 est **révisé après calcul**. La limite « pente de chaleur
  ≤ g / 3 » n'avait aucun repère dans nos données ; elle est remplacée par « effet moyen de la chaleur sur les jours
  au-dessus de T\_clim ≤ erreur type du modèle ». Le verdict du modèle principal ne change pas (confirmée avec l'une ou
  l'autre règle) ; la réserve est reformulée. La règle prévue reste affichée à côté (tableaux ci-dessus) pour que le
  changement soit visible.
- **T3-07** : la révision T3-06 est **annulée** et la règle prévue en T3-01 (pente de chaleur ≤ g / 3) est rétablie,
  parce que le critère de T3-06 était mal construit (voir l'entrée). Les intervalles « à 95 % » de g, désormais
  calculés par bootstrap par semaines, remplacent ceux qui supposaient des jours indépendants.

## Justification des seuils par nos données (ajoutée après calcul)

Relecture du 2026-12-17 (`python3 scripts/justifier_seuils.py` → `data/processed/justification_seuils.csv`). **Aucun
seuil n'est changé.**

- **|ρ| ≥ 0,70 (lien « fort »).** Convention de lecture courante : 0,70 à 0,89 = corrélation « forte », 0,10 à 0,39 =
  « faible » (Schober, Boer et Schwarte, 2018) ; notre seuil « réfutée » (0,30) est dans la zone faible. Repère dans nos
  données : sur le plateau (15,5 à 20,5 °C), où ni chauffage ni climatisation ne jouent, ρ = **−0,01** (aucun lien) ;
  sous T\*, ρ = −0,89, et encore **−0,84 à l'intérieur d'un même mois**. Le seuil sépare donc nettement « pas de lien »
  de ce qu'on observe.
- **g ≥ 1 %/°C (pente « nette »).** Repère : la pente du plateau, sans chauffage, est de **−0,17 %/°C**. Le seuil
  vaut environ six fois cette pente « nulle » ; c'est une borne basse (observé : 5 %/°C).
- **50 % des jours sous T\*.** Pas de repère mesurable : c'est la définition de « la majorité de l'année ». Le
  verdict est testé de 30 à 90 % (section 6).
- **Pente de chaleur ≤ g / 3** *(remplacée en T3-06, rétablie en T3-07)*. **Convention sans repère dans nos sources** : rien ne dit à partir de quand une remontée
  estivale est « marquée ». Lecture en énergie, pour en mesurer la portée : sur 2018-2025, la consommation due à la
  chaleur vaut **4 %** de celle due au froid, soit **0,65 %** de la consommation totale. La réserve de l'été (rapport
  au-dessus de 1/3 en 2024-2025) porte donc sur une pente, pas sur une quantité d'énergie importante.
- **Interprétations non mesurées :** « climatisation » pour la remontée estivale, et « nuits plus longues, éclairage,
  calendrier » pour le quart de la pente attribué à la saison, sont des **hypothèses** : nos sources ne détaillent pas
  les usages de l'électricité. Le récit les présente comme des explications probables.

Référence : Schober, P., Boer, C., & Schwarte, L. A. (2018). Correlation coefficients: Appropriate use and
interpretation. *Anesthesia & Analgesia, 126*(5), 1763-1768. https://doi.org/10.1213/ANE.0000000000002864

## Entrées

### T3-01 — 2026-12-15 10:30 — Énoncé, modèle en coude et seuils

- **Décision :** retenir l'énoncé « Plus il fait froid, plus la Nouvelle-Aquitaine consomme d'électricité » (à
  confirmer par l'équipe), le tester au pas journalier sur 2018-2025 avec un modèle en coude (bascule T\* cherchée dans
  les données), corrigé du jour de la semaine et des fériés, et trancher avec les seuils de la section 1 (|ρ| ≥ 0,70,
  g ≥ 1 %/°C, ≥ 50 % des jours sous T\*, pente de chaleur ≤ g / 3), chacun testé sur une plage.
- **Alternatives écartées :**
  - *Corrélation simple sur tous les jours* : écartée comme critère principal ; elle mélange la partie « chauffage »
    et la partie « été » d'une relation qui n'est pas une droite, et elle confond l'effet du froid avec celui de la
    saison (durée du jour, vacances).
  - *Comparer des moyennes mensuelles* (12 × 8 points) : écartée, trop peu de points et la saison y est entièrement
    confondue avec la température ; gardée en illustration.
  - *Degrés-jours base 18 °C (DJU) déjà calculés* : écartée comme modèle unique, la base 18 °C est une convention du
    bâtiment ; chercher T\* dans les données permet de vérifier si elle convient à la région (la valeur trouvée sera
    comparée à 18 °C).
  - *Fixer T\* à la main* : écartée, ce serait choisir le seuil ; il est estimé, puis le verdict est testé pour toutes
    les bascules de 10 à 20 °C.
- **Raison :** « plus… plus » est une affirmation sur une pente ; il faut la mesurer là où elle existe, dire sur quelle
  part de l'année, et vérifier qu'elle tient à saison égale.

### T3-02 — 2026-12-15 10:30 — Pronostic

- **Décision :** pronostic « confirmée, avec la limite de l'été », confiance environ 65 %, bascule attendue vers 15 °C,
  pente de 4 à 5 GWh/jour/°C (≈ 3 %/°C), environ 55 % des jours sous la bascule (détails en section 4), consigné avant
  le calcul.
- **Alternatives écartées :** aucune.
- **Raison :** consigne du journal : le pronostic est écrit avant l'exécution pour pouvoir le comparer au résultat.

### T3-03 — 2026-12-15 11:00 — Exécution des calculs

- **Décision :** script `scripts/analyser_these3.py` qui lit `eco2mix_journalier.csv` (jours complets 2018-2025, et
  2026 pour le contrôle), ajuste le modèle en coude (jours de la semaine et fériés en variables d'ajustement) et écrit
  `these3_jours.csv` (nuage de points, consommation corrigée, valeur du modèle), `these3_bascules.csv` (tout le modèle
  pour chaque T\* de 10 à 20 °C), `these3_annees.csv`, `these3_mois.csv` et `these3_sensibilite_seuils.csv`.
- **Alternatives écartées :** *bibliothèque statistique (statsmodels, scipy)* : écartée, `numpy.linalg.lstsq` suffit
  et évite une dépendance ; *intervalles de confiance « robustes »* : non calculés *(ajoutés en T3-07)* ; les intervalles à 95 % de
  `these3_annees.csv` supposent des erreurs indépendantes d'un jour à l'autre, ce qui est faux (vagues de froid) : ils
  sont **trop étroits** et servent seulement d'ordre de grandeur.
- **Raison :** reproductibilité ; le site lit directement les coefficients de chaque bascule, sans refaire de
  régression dans le navigateur.

### T3-04 — 2026-12-15 11:15 — Verdict proposé : confirmée, avec la réserve de l'été

- **Décision :** proposer « confirmée » : les cinq critères sont vrais (ρ = −0,89, g = 5,0 %/°C, g ≥ 4,7 %/°C chaque
  année, pente positive à mois égal chaque hiver, 58 % des jours sous T\*, chaleur = 0,29 × g). Signaler que le verdict
  tient pour une bascule de 14 à 16,5 °C et pour un seuil d'étendue jusqu'à 55 %, et que la remontée estivale dépasse
  g / 3 en 2024 et 2025. **À valider par l'équipe.**
- **Alternatives écartées :**
  - *Nuancée*, parce que la relation s'inverse l'été : écartée comme verdict principal, la règle fixée avant calcul
    acceptait une remontée estivale jusqu'à g / 3, et la thèse parle du froid ; gardée comme lecture possible dans le
    récit (« plus il fait chaud, plus on consomme aussi, un peu »).
  - *Appliquer C5 année par année* : écartée, ce serait changer la règle après avoir vu les résultats ; montré à côté.
- **Raison :** suivre la règle écrite en T3-01 et rendre visibles les deux points où le verdict est le plus fragile
  (étendue de 58 % pour un seuil de 50 %, rapport chaleur / froid de 0,29 pour une limite de 0,33).

### T3-05 — 2026-12-17 16:00 — Justification des seuils par nos données

- **Décision :** situer |ρ| ≥ 0,70 et g ≥ 1 %/°C par rapport au plateau sans chauffage (ρ = −0,01 ; pente −0,17 %/°C),
  citer une convention publiée pour l'échelle des corrélations, reconnaître que le seuil g / 3 est une convention et en
  donner la portée en énergie (4 % de l'énergie due au froid). Seuils et verdict inchangés.
- **Alternatives écartées :** *changer g / 3 pour une limite « mieux justifiée »* : écarté, ce serait changer la règle
  après calcul.
- **Raison :** distinguer ce qui est mesuré, ce qui est une convention, et ce qui est une hypothèse.

### T3-06 — 2026-12-17 17:00 — Volet « été » de C5 : la chaleur comparée au bruit du modèle *(annulée en T3-07)*

- **Décision :** à la demande de l'équipe (« revoir ce seuil »), remplacer la limite « pente de chaleur ≤ g / 3 » par :
  **l'effet moyen de la chaleur, sur les jours au-dessus de T\_clim, ne dépasse pas l'erreur type du modèle** (sur
  2018-2025 : 4,2 GWh/jour contre 8,1). Au-delà, la remontée estivale se verrait au-dessus des écarts ordinaires d'un
  jour à l'autre que le modèle n'explique pas : elle serait « marquée ». Même logique que l'import de la thèse 4
  (comparé au bruit de mesure). Le changement est fait **après calcul** ; il est signalé dans « Modifications du
  plan » et la règle prévue reste montrée à côté.
- **Alternatives écartées :**
  - *Garder g / 3* : écarté à la demande de l'équipe, faute de repère dans nos données.
  - *Comparer des pentes (par degré)* : écarté, une pente ne dit pas combien la chaleur pèse : il y a 18 % de jours
    au-dessus de 20,5 °C, qui le dépassent en moyenne de 2,5 °C, contre 58 % de jours sous 15,5 °C ; il faut comparer des
    effets en GWh, pas des pentes.
  - *Limite en énergie (chaleur ≤ x % de l'énergie due au froid)* : écartée, il faudrait encore choisir x sans repère.
  - *Effet de la chaleur sur le jour le plus chaud ≤ bruit* : écarté, un seul jour extrême suffirait à faire basculer
    le critère (dépassé chaque année : 8 à 17,5 GWh).
- **Conséquences :** verdict du modèle principal inchangé (confirmée) ; année par année, l'effet moyen reste sous le
  bruit, mais atteint 89 % en 2025 ; les bascules de 17 à 19 °C passent de « nuancée » à « confirmée » (règle moins
  sévère pour les bascules hautes, signalé). Script, tables `these3_*`, figure 3.1 (note du panneau), figure 3.3
  (repère de la limite) et textes du site mis à jour.
- **Raison :** fonder la limite sur une grandeur mesurée par notre propre modèle plutôt que sur une fraction choisie.

### T3-07 — 2026-12-17 18:00 — Retour à la règle prévue pour l'été ; intervalles robustes

- **Décision :** à la suite de l'audit des thèses, **annuler T3-06** et rétablir le volet « été » de C5 écrit avant
  calcul (pente de chaleur ≤ g / 3). Le critère de T3-06 comparait l'**effet moyen** de la chaleur, calculé sur environ
  500 jours chauds, à l'**erreur d'un seul jour** (8,1 GWh). Une moyenne sur 500 jours est bien plus précise qu'un jour
  isolé : dire que la remontée « reste dans le bruit » était donc trompeur. Ajouter les intervalles « robustes » de g, de
  c et de c / g, obtenus par bootstrap par blocs d'une semaine (1 000 tirages), qui remplacent les intervalles
  « trop étroits » de T3-03.
- **Alternatives écartées :**
  - *Garder T3-06* : écarté, l'erreur de raisonnement est réelle.
  - *Corriger T3-06 en comparant l'effet moyen à sa propre incertitude* : écarté, la remontée serait alors
    « marquée » dès qu'elle est mesurable (intervalle de c : 1,4 à 1,9) ; c'est un test de présence, pas de taille,
    le même piège que le « seuil statistique » écarté pour la thèse 2 (T2-01).
  - *Inventer un troisième critère* : écarté, ce serait un nouveau changement de règle après calcul. Revenir à la
    règle écrite avant calcul est le seul choix qui n'ajoute pas d'arbitraire.
- **Conséquences :** verdict du modèle principal inchangé (confirmée), mais **de justesse** : c / g = 0,29, intervalle
  0,25 à 0,33 ; dépassé en 2024 (0,40) et 2025 (0,37). Les bascules de 17 à 19 °C redeviennent « nuancée » ; le verdict
  tient de 14 à 16,5 °C. La remontée estivale est établie comme réelle (intervalle loin de zéro chaque année). Script,
  tables `these3_*`, `justification_seuils.csv`, figure 3.1 (note du panneau), figure 3.3 (trait de la limite g / 3,
  intervalles robustes pour le froid et la chaleur) et textes du site mis à jour ; « climatisation » y est présentée
  comme une explication probable.
- **Raison :** suivre la règle écrite avant calcul, et ne pas présenter comme « du bruit » un effet bien mesuré.

### T3-08 — 2026-12-17 18:30 — Verdict validé par l'équipe : confirmée

- **Décision :** l'équipe garde le verdict « confirmée » (de justesse, avec la réserve de l'été), tel que le donne la
  règle écrite avant calcul (T3-01, rétablie en T3-07). L'énoncé reste à confirmer.
- **Alternatives écartées :** *nuancée* (relation vraie sur 58 % des jours seulement, inversée l'été, règle passée de
  justesse) : écartée, ce serait changer le verdict après avoir vu les résultats ; la réserve reste affichée dans le
  récit.
- **Raison :** rester fidèle à la règle fixée avant calcul.
