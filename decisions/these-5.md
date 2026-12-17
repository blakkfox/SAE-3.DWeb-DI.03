# Thèse 5 — De 2015 à 2025, la production solaire de la Nouvelle-Aquitaine a fortement augmenté grâce à l'essor de son parc, pas grâce à un meilleur ensoleillement

Statut : à traiter (cadrage et pronostic écrits avant calcul)

Chaque entrée est numérotée, horodatée (date et heure) et écrite avant sa mise en œuvre.

## 1. Cadrage (espace, temps, critères pour trancher)

- **Énoncé retenu :** « De 2015 à 2025, la production solaire de la Nouvelle-Aquitaine a fortement augmenté grâce à
  l'essor de son parc, pas grâce à un meilleur ensoleillement ». L'énoncé exact n'est écrit nulle part dans le dépôt ;
  cette formulation reprend ce que `SOURCES.md` prévoit pour la thèse 5 (production solaire annuelle 2015-2025,
  évolution du parc, facteur de charge « pour séparer l'effet des nouvelles installations de celui de
  l'ensoleillement »). **À confirmer par l'équipe** (T5-01).
- **Ce que la thèse affirme :** deux choses, à vérifier séparément :
  1. **un fait :** la production solaire a **fortement** augmenté de 2015 à 2025 ;
  2. **une cause :** cette hausse vient surtout de **l'augmentation de la puissance installée** (plus de panneaux),
     et non d'une hausse du rendement des installations (années plus ensoleillées, meilleurs panneaux…).
- **Différence avec les autres thèses :** la thèse 4 isolait une cause sur **une année** ; la thèse 5 décompose une
  **tendance** sur dix ans en deux facteurs qui se multiplient.
- **Espace :** région Nouvelle-Aquitaine (code 75), installations raccordées aux réseaux publics.
- **Temps :** **2015 → 2025** (11 années complètes) pour le verdict, comme le prévoit `SOURCES.md` ; 2013-2014 en
  contexte (premières années d'éCO2mix, parc encore petit). 2026 (8 mois) exclue. Pas mensuel en contexte, pour voir
  les années ensoleillées ou non.
- **Décomposition (identité exacte) :** production = parc en service × heures de l'année × facteur de charge (FC).
  Le **parc en service** est le parc **moyen** de l'année (moyenne du 31/12 de N-1 et de N, colonne
  `parc_moyen_solaire_mw`, comme pour les facteurs de charge du reste du projet). Le FC résume tout ce qui n'est pas
  la quantité de panneaux : ensoleillement surtout, mais aussi orientation, vieillissement, pertes, écrêtage,
  autoconsommation non comptée. Sur une période, le rapport des productions se décompose exactement :
  ln(P_fin / P_début) = ln(parc_fin / parc_début) + ln(heures_fin / heures_début) + ln(FC_fin / FC_début).
  **Part due au parc** = ln(rapport des parcs) ÷ ln(rapport des productions) ; part due au FC de même (le terme des
  années bissextiles, au plus 0,3 %, est reporté à part). Le logarithme rend la décomposition indépendante de l'ordre
  des facteurs.
- **Indicateurs :**
  - **I1 — hausse :** rapport de production fin / début et taux de croissance annuel moyen.
  - **I2 — décomposition :** part du parc et part du FC dans la hausse (formule ci-dessus).
  - **I3 — contrefactuels :** production de l'année de fin **à facteur de charge du début** (« même soleil qu'au
    début ») ; production de l'année de fin **à parc du début** (« aucun panneau ajouté »).
  - **I4 — année par année :** même décomposition pour chaque année par rapport à la précédente (2016/2015 … 2025/2024),
    pour voir si une hausse ou une baisse ponctuelle vient du parc ou du soleil ; écart du FC de chaque année à la
    médiane 2015-2025.
  - **I5 — mois par mois (contexte) :** FC mensuel (production du mois ÷ parc interpolé linéairement entre deux
    31 décembre × heures du mois), écart à la médiane du même mois sur 2015-2025 : repère les étés ensoleillés ou
    pluvieux, sans entrer dans le verdict.
  - **I6 — contrôle du parc (contexte et sensibilité) :** à partir de 2020, éCO2mix donne un taux de charge
    (`tch_solaire`) d'où l'on peut déduire la puissance que RTE utilise lui-même (production ÷ taux de charge). On
    la compare au parc de la source 3, révisé en 2022-2024 pour l'autoconsommation (fiche source 3) : si les deux
    divergent, le FC calculé avec la source 3 est biaisé, et le verdict doit tenir avec l'autre mesure.
- **Variantes de bornes (le verdict doit tenir pour chacune) :** 2015 → 2025 (principale) ; moyennes 2015-2016 →
  2024-2025 (atténue une année de début ou de fin exceptionnelle) ; 2016 → 2024 ; 2015 → 2024 ; 2013 → 2025 (toute la
  série).
- **Seuils de décision (fixés avant calcul) :**
  - **hausse « forte » :** production **au moins doublée** (rapport ≥ 2). Testé de 1,5 à 5.
  - **parc « moteur » :** part du parc dans la hausse **≥ 2/3**, comme le seuil de cause principale de la thèse 4.
    Testé de 50 % à 150 %.
  - **pas grâce au soleil :** le FC de fin n'est pas plus de **10 % au-dessus** du FC de début (en dessous, la
    variation est de l'ordre de l'écart entre deux années ordinaires). Testé de 0 à 25 %.
- **Critères pour trancher :**
  - **C1 — forte hausse :** rapport de production ≥ 2, pour chaque variante de bornes ?
  - **C2 — le parc est le moteur :** part du parc ≥ 2/3, pour chaque variante ?
  - **C3 — le parc suffit :** à facteur de charge du début, la production de fin aurait quand même au moins doublé ?
  - **C4 — pas grâce au soleil :** FC de fin ≤ FC de début + 10 %, pour chaque variante ?
  - **Contexte (n'entre pas dans le verdict) :** décomposition année par année (I4), anomalies mensuelles (I5),
    contrôle du parc (I6), sauf si I6 montre que le parc de la source 3 change le verdict (alors : nuancée, voir
    règle).
- **Règle de verdict :**
  - *Confirmée* si C1 à C4 sont vrais pour toutes les variantes, et que le verdict tient avec la puissance déduite
    d'éCO2mix sur la période où elle existe (I6).
  - *Réfutée* si la production n'a pas augmenté d'au moins 50 % (rapport < 1,5), ou si le parc explique **moins d'un
    tiers** de la hausse (le soleil ou le rendement en explique alors l'essentiel).
  - *Nuancée* entre les deux : par exemple hausse forte avec une seule variante, part du parc entre 1/3 et 2/3, ou
    FC en nette hausse à côté d'un parc qui progresse.
- **Ce que la thèse n'affirme pas, et que nous ne trancherons pas :** *pourquoi* le parc a grandi (tarifs d'achat,
  appels d'offres, baisse du prix des panneaux…), ni l'ensoleillement mesuré : nos sources n'ont pas de donnée
  d'irradiation. Le FC est donc un **ensoleillement apparent**, qui mêle météo et caractéristiques du parc ; le récit le
  dira.

## 2. Sélection des données

- **Production :** éCO2mix (source 1), seule source pour l'électricité (D-01) : `prod_solaire_gwh` de
  `data/processed/bilan_annuel.csv` (sommes des demi-heures), `solaire_gwh` de `eco2mix_mensuel.csv` (mois complets).
- **Parc :** source 3 : `parc_solaire_mw` (31/12) et `parc_moyen_solaire_mw` de `bilan_annuel.csv` ; parc 2012 et
  2013 pour les moyennes du début de série.
- **Contrôle du parc (I6) :** fichier brut éCO2mix au pas de 30 min (via `charger_eco2mix()` de
  `preparer_donnees.py`), colonnes `solaire` et `tch_solaire`, 2020-2025.
- **Limites connues :**
  - le **solaire 2022-2024 d'éCO2mix** n'intègre pas la révision de RTE sur l'autoconsommation (≈ −2 % en 2022, D-01),
    alors que le **parc** de la source 3, lui, a été révisé à la hausse pour ces années : le FC calculé de 2022 à 2024
    risque d'être un peu sous-estimé, ce qui jouerait **contre** la part du soleil, donc **pour** la thèse. I6 sert à
    mesurer ce biais ;
  - une partie de l'autoconsommation n'est jamais vue par le réseau : production et parc ne couvrent pas exactement
    le même périmètre.

## 3. Choix des visualisations

1. **Parc ou soleil ? (D3 sur mesure)** : trois courbes en indice (base 100 l'année de départ) : production, parc en
   service, facteur de charge. **Interaction :** choix de l'année de départ et de l'année d'arrivée (2013 à 2025) ; un
   panneau lié affiche la décomposition de la hausse (part du parc, part du FC) sous forme de barre, face au seuil de
   2/3, et le verdict des critères C1, C2 et C4 pour ce choix. Points atteignables au clavier.
2. **Production réelle et production « à soleil constant » (Observable Plot)** : barres de production annuelle,
   2013-2025, et marque de la production qu'aurait donnée le parc de l'année avec un FC médian : l'écart entre les deux
   est l'effet de l'ensoleillement de l'année, petit face à la croissance.
3. **Ensoleillement apparent mois par mois (Observable Plot)** : écart du FC de chaque mois à la médiane du même mois,
   2015-2025 ; montre des années plus ou moins ensoleillées, sans tendance.

## 4. Pronostic (verdict pressenti, confiance, ce qui ferait changer d'avis)

- **Pronostic non aveugle :** la production (≈ 1,8 TWh en 2015, ≈ 7,5 TWh en 2025) et le parc au 31/12 (1 594 MW en
  2015, 6 782 MW en 2025) ont déjà été vus dans `bilan_annuel.csv` et la fiche source 3. Ce qui n'est pas encore
  calculé : la décomposition par variante, les contrefactuels, la décomposition année par année, le FC mensuel et le
  contrôle du parc par éCO2mix.
- **Verdict pressenti : confirmée.** Production multipliée par environ 4 ; parc en service multiplié par un peu plus,
  donc part du parc **supérieure à 100 %** et FC en **légère baisse** (de l'ordre de −5 à −10 %).
- **Confiance :** élevée (environ 85 %).
- **Réserve attendue :** la baisse du FC est en partie un **effet de mesure** (parc révisé pour l'autoconsommation, pas
  la production ; installations récentes comptées en fin d'année) ; I6 devrait le montrer. Les années pluvieuses
  (2024 ?) devraient ressortir dans la décomposition année par année.
- **Ce qui ferait changer d'avis :**
  - vers *nuancée* : un FC en hausse de plus de 10 % sur l'une des variantes, ou une part du parc sous 2/3 ;
  - vers *réfutée* : très improbable vu les ordres de grandeur (il faudrait un parc à peu près stable).

## 5. Choix techniques (stack, librairies)

- **Calculs :** Python 3 + pandas, script reproductible `scripts/analyser_these5.py` qui lit `data/processed/` (et le
  brut éCO2mix pour I6) et écrit des tables `these5_*.csv`. Seuils et variantes de bornes en constantes en tête du
  script ; un contrôle vérifie que chaque décomposition redonne exactement le rapport de production.
- **Visualisations :** socle du site (D-03) : la figure 5.1 en **D3** sur mesure (indices avec choix des bornes et
  panneau de décomposition), les autres en **Observable Plot**. Couleur du solaire : celle de la palette commune
  (`--serie-4`).

## 6. Après exécution : pronostic vs résultats

_(à remplir après calcul)_

## Modifications du plan

_(aucune pour l'instant)_

## Entrées

### T5-01 — 2026-12-17 10:00 — Énoncé, décomposition parc × facteur de charge et seuils

- **Décision :** retenir l'énoncé « De 2015 à 2025, la production solaire de la Nouvelle-Aquitaine a fortement augmenté
  grâce à l'essor de son parc, pas grâce à un meilleur ensoleillement » (à confirmer par l'équipe) ; décomposer le
  rapport de production en rapport de parc en service × rapport de facteur de charge (logarithmes) ; trancher avec les
  seuils de la section 1 (production au moins doublée, part du parc ≥ 2/3, FC pas plus de 10 % au-dessus du début),
  pour cinq variantes de bornes, chaque seuil testé sur une plage.
- **Alternatives écartées :**
  - *Décomposition additive (Δ production = Δ parc × FC + parc × Δ FC + terme croisé)* : écartée, le terme croisé est
    gros quand le parc quadruple et il faut le répartir arbitrairement ; les logarithmes donnent une répartition
    exacte et symétrique.
  - *Parc au 31/12 au lieu du parc moyen* : écarté, il compte une installation de décembre pour toute l'année et
    surestime le parc en service d'une année de forte croissance (fiche source 3).
  - *Comparer à un ensoleillement mesuré (Météo-France)* : écarté, source supplémentaire hors du paquet ; le FC en
    tient lieu, avec la limite dite dans le récit.
  - *Régression de la production sur le parc* : écartée, elle dit que les deux montent ensemble, pas quelle part de la
    hausse revient à chacun.
  - *Énoncé sans cause (« la production solaire a fortement augmenté »)* : écarté, trop facile à confirmer.
- **Raison :** « grâce à » se teste en séparant ce qui vient de la quantité de panneaux de ce qui vient de leur
  rendement, avec une identité exacte, et en montrant que le résultat ne dépend pas des années choisies comme bornes.

### T5-02 — 2026-12-17 10:00 — Pronostic

- **Décision :** pronostic « confirmée », confiance environ 85 %, part du parc supérieure à 100 % et FC en légère
  baisse ; consigné avant le calcul, en signalant ce qui était déjà connu (production et parc annuels).
- **Alternatives écartées :** aucune.
- **Raison :** consigne du journal : le pronostic est écrit avant l'exécution pour pouvoir le comparer au résultat.
