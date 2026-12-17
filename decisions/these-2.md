# Thèse 2 — La Nouvelle-Aquitaine consomme nettement plus d'électricité en hiver qu'en été

Statut : en revue (verdict : confirmée au seuil 1,25, avec une réserve sur le découpage en semestres ; validé par
l'équipe en T2-07 et justifié par les données ; énoncé et seuil encore à confirmer)

Chaque entrée est numérotée, horodatée (date et heure) et écrite avant sa mise en œuvre.

## 1. Cadrage (espace, temps, critères pour trancher)

- **Énoncé retenu :** « La Nouvelle-Aquitaine consomme nettement plus d'électricité en hiver qu'en été ». L'énoncé
  exact n'est écrit nulle part dans le dépôt ; cette formulation reprend ce que `SOURCES.md` prévoit pour la thèse 2
  (consommation par mois ou par saison). **À confirmer par l'équipe** (T2-01).
- **Espace :** région Nouvelle-Aquitaine (code 75), consommation régionale mesurée par RTE (éCO2mix), tous usages
  confondus (pas de détail par secteur : voir les limites de la source 1).
- **Temps :** 13 couples « été N / hiver N-N+1 », de l'été 2013 / hiver 2013-2014 à l'été 2025 / hiver 2025-2026.
  L'hiver 2012-2013 est exclu (décembre 2012 absent d'éCO2mix).
- **Saisons (définition principale) :** saisons météorologiques. Hiver = décembre, janvier, février ; été = juin,
  juillet, août. Comme les saisons n'ont pas le même nombre de jours (90 ou 91 contre 92), on compare des
  **consommations moyennes par jour** (GWh/jour), pas des totaux.
- **Ce que la thèse affirme :** deux choses :
  1. l'hiver consomme **plus** que l'été (sens de l'écart) ;
  2. l'écart est **net** (taille de l'écart). C'est ce mot qui demande un **seuil** : il faut fixer, avant de
     calculer, à partir de quel rapport hiver / été on dit « nettement ».
- **Seuil principal : S = 1,25**, soit au moins **un quart de plus** en hiver qu'en été. Justification : un écart de
  quelques pour cents pourrait venir d'une année particulière (une canicule, un hiver doux) ; un quart de plus, c'est un
  écart qu'un lecteur perçoit sans calcul sur un graphique, et c'est bien au-dessus des variations d'un été à l'autre.
  Ce choix reste une convention : c'est pourquoi le verdict est testé **pour tous les seuils** de 1,00 à 2,00.
- **Indicateurs :**
  - **I1 (principal) :** rapport consommation moyenne par jour hiver (DJF) / été (JJA), par couple d'années.
  - **I2 :** même rapport avec des semestres (octobre → mars contre avril → septembre), pour voir si le choix des
    mois change la réponse.
  - **I3 :** rapport mois le plus consommateur / mois le moins consommateur de l'année calendaire. *Corrigé en
    T2-06 : sur les douze mois de juin N à mai N+1, pour correspondre au couple été N / hiver N-N+1.*
  - **I4 :** rapport de la **pointe** d'hiver (puissance maximale, MW) à la pointe d'été : la question « nettement
    plus » peut porter sur l'énergie ou sur les besoins du réseau au pire moment.
  - **I5 (pas journalier) :** part des jours d'hiver dont la consommation dépasse S × la moyenne de l'été précédent,
    pour voir si l'écart tient jour par jour et pas seulement en moyenne.
- **Critères pour trancher :**
  - **C1 — sens :** I1 > 1 tous les ans ?
  - **C2 — taille :** I1 ≥ S tous les ans ?
  - **C3 — robustesse au découpage :** I2, I3, I4 ≥ S tous les ans ?
  - **C4 — robustesse au seuil :** jusqu'à quel seuil la thèse reste-t-elle validée chaque année (seuil de bascule
    S\* = plus petit rapport observé) ? La marge S\* − S est-elle confortable (≥ 0,10) ?
  - **C5 — tendance :** l'écart se réduit-il ou grandit-il de 2013 à 2025 ?
- **Règle de verdict :**
  - *Confirmée* si C1 et C2 sont vrais tous les ans, que C3 ne contredit pas C2 et que la marge de C4 est d'au moins
    0,10 (un seuil un peu plus exigeant ne renverserait pas le verdict).
  - *Réfutée* si C1 est faux (l'été consomme autant ou plus) ou si I1 < S la plupart des années.
  - *Nuancée* entre les deux : écart net certaines années seulement, ou verdict qui bascule dès qu'on bouge un peu le
    seuil ou la définition des saisons.

## 2. Sélection des données

- **Source :** éCO2mix régional (source 1, D-01), consommation au pas de 30 min recalée en UTC puis en jours de Paris
  par `scripts/preparer_donnees.py` (changements d'heure corrigés). Tables : `data/processed/eco2mix_journalier.csv`
  (I1, I2, I5) et `data/processed/eco2mix_mensuel.csv` (I3, I4 via la pointe mensuelle).
- **Jours retenus :** jours complets seulement (`jour_complet`).
- **Température (source 2) :** en contexte seulement (écart de température moyen hiver / été, 2018-2025), pas pour le
  verdict. Expliquer *pourquoi* l'hiver consomme plus relève de la thèse 3.
- **Consommation brute, non corrigée du climat :** c'est voulu, la thèse parle de ce qui est réellement consommé.

## 3. Choix des visualisations

1. **Saisonnalité mois par mois** (une ligne par année 2013-2025, en gris, et la moyenne en couleur) : la forme en
   « U » de la consommation, creux en été, sommet en janvier. Lecture immédiate de la thèse.
2. **Rapport hiver / été par année** (points reliés), avec une **ligne horizontale au seuil S = 1,25** et une bande
   grisée pour les seuils « raisonnables » (1,10 à 1,50). Montre la marge et la tendance (C2, C5).
3. **Courbe de sensibilité au seuil** : en abscisse le seuil (1,00 → 2,00), en ordonnée le nombre d'années (sur 13)
   où la thèse est validée, une courbe par indicateur. Le « seuil de bascule » se lit là où la courbe décroche (C4).
   Version interactive possible : un curseur qui déplace le seuil et colore les années validées.
4. **Distribution des jours** (deux histogrammes superposés, jours d'hiver et jours d'été) : les deux saisons se
   chevauchent-elles ? (I5)

## 4. Pronostic (verdict pressenti, confiance, ce qui ferait changer d'avis)

- **Verdict pressenti : confirmée.** Chauffage électrique et éclairage pèsent lourd en hiver, et la climatisation reste
  limitée dans la région. Le tri rapide du 2026-12-10 donnait un rapport hiver / été d'environ 1,5. Je m'attends à un
  rapport compris entre 1,4 et 1,6 selon les années, donc au-dessus de S = 1,25 tous les ans, et à une tendance à la
  baisse (hivers plus doux, étés plus chauds).
- **Confiance :** forte (environ 85 %) pour le verdict au seuil 1,25. Le pronostic n'est pas aveugle : le rapport moyen
  était connu avant ce cadrage (tri rapide) ; ce qui ne l'était pas, c'est la variation d'une année à l'autre, les
  autres découpages et le comportement jour par jour.
- **Ce qui ferait changer d'avis :**
  - vers *nuancée* : un rapport qui descend près de 1,25 certaines années (hiver très doux), ou un indicateur (I2 à I4)
    qui passe sous le seuil ;
  - vers *réfutée* : un été qui consomme autant que l'hiver (peu probable sans climatisation massive).
- **Seuil :** je m'attends à ce que la thèse tienne jusqu'à un seuil d'environ 1,4 chaque année, et qu'au-delà de 1,5
  elle ne tienne plus que certaines années.

## 5. Choix techniques (stack, librairies)

- **Calculs :** Python 3 + pandas, script reproductible `scripts/analyser_these2.py` qui lit `data/processed/` et écrit
  des tables `these2_*.csv` dans `data/processed/`. Aucune valeur saisie à la main. Le seuil principal est une
  constante en tête du script, pour pouvoir la changer et relancer.
- **Visualisations :** même choix que la thèse 1 (D3.js v7 ou Observable Plot, **à valider par l'équipe**). La courbe
  de sensibilité se prête à un curseur interactif.

## 6. Après exécution : pronostic vs résultats

Calculs : `python3 scripts/analyser_these2.py` → `data/processed/these2_*.csv` (un autre seuil principal se teste avec
`python3 scripts/analyser_these2.py 1.4`). Consommation en GWh **par jour**, moyenne de la saison. « 2013 » = été 2013
et hiver 2013-2014.

| Couple | Hiver (GWh/j) | Été (GWh/j) | I1 hiver / été | I2 semestres | I3 mois max / min | I4 pointes | Jours d'hiver ≥ 1,25 × été |
|---|---|---|---|---|---|---|---|
| 2013 | 148,6 | 99,9 | 1,49 | 1,30 | 1,56 | 1,49 | 99 % |
| 2014 | 155,5 | 97,1 | **1,60** | 1,37 | 1,73 | 1,63 | 100 % |
| 2015 | 141,5 | 99,7 | 1,42 | 1,33 | 1,54 | 1,43 | 86 % |
| 2016 | 155,2 | 100,0 | 1,55 | 1,35 | 1,79 | 1,65 | 98 % |
| 2017 | 156,1 | 99,8 | 1,56 | 1,40 | 1,71 | 1,68 | 98 % |
| 2018 | 149,3 | 100,7 | 1,48 | 1,33 | 1,71 | 1,57 | 89 % |
| 2019 | 141,3 | 100,1 | **1,41** | 1,28 | 1,64 | **1,40** | 90 % |
| 2020 | 151,8 | 98,4 | 1,54 | 1,42 | 1,78 | 1,68 | 94 % |
| 2021 | 151,8 | 97,6 | 1,56 | 1,36 | 1,72 | 1,66 | 94 % |
| 2022 | 139,9 | 98,8 | 1,42 | **1,24** | 1,61 | 1,50 | **71 %** |
| 2023 | 138,4 | 97,2 | 1,42 | 1,28 | 1,57 | 1,47 | 86 % |
| 2024 | 143,0 | 96,4 | 1,48 | 1,31 | 1,69 | 1,59 | 92 % |
| 2025 | 142,0 | 100,0 | 1,42 | 1,30 | 1,63 | 1,62 | 86 % |

- **C1 — sens : vrai.** L'hiver consomme plus que l'été tous les ans, sans exception, et sur les quatre indicateurs.
  Mois par mois (moyenne 2013-2025), la courbe a une forme en « U » : 154 GWh/jour en janvier, 97 à 102 GWh/jour de mai
  à septembre. Le mois le plus consommateur est toujours décembre, janvier ou février ; le moins consommateur est entre
  mai et octobre.
- **C2 — taille, au seuil 1,25 : vrai.** Le rapport hiver / été (I1) va de **1,41** (2019) à **1,60** (2014), médiane
  1,48 : l'hiver consomme **41 % à 60 % de plus** que l'été, 13 années sur 13. Jour par jour, 71 % (2022) à 100 % des
  jours d'hiver dépassent 1,25 fois la moyenne de l'été ; les deux saisons ne se chevauchent presque pas (au plus 16 %
  des jours d'hiver, en 2022, consomment moins que le jour d'été le plus chargé).
- **C3 — robustesse au découpage : vrai, sauf une année en semestres.** La pointe (I4 : 1,40 à 1,68) et le rapport mois
  max / mois min (I3 : 1,54 à 1,79 ; douze mois de juin à mai, T2-06) dépassent 1,25 tous les ans. Le découpage en semestres (I2 : 1,24 à 1,42) donne des
  rapports plus faibles, car il mêle à l'« hiver » octobre et mars, et à l'« été » avril et septembre : il passe
  **sous 1,25 une seule fois, en 2022 (1,238)**, de 0,012.
- **C4 — robustesse au seuil :** voir le paragraphe suivant. Marge de l'indicateur principal : S\* − S = 1,41 − 1,25 =
  **0,16**, au-dessus des 0,10 exigés.
- **C5 — tendance : baisse possible, non établie.** I1 perd environ 0,07 par décennie, mais l'intervalle à 95 % va
  de −0,18 à +0,03 (13 années, T2-06) : il contient zéro, on ne peut donc pas affirmer que l'écart se réduit. Si
  baisse il y a, ce n'est pas l'été qui monte (96 à 101 GWh/jour, presque constant) mais l'hiver qui baisse et varie (138 à 156 GWh/jour) :
  le rapport suit surtout la consommation d'hiver (corrélation 0,92) et la douceur de l'hiver (−0,59 avec la température
  moyenne de l'hiver, 2018-2025, 8 points seulement). L'hiver 2022-2023, le plus bas, est aussi celui de la crise de
  l'énergie (prix élevés, plan de sobriété) ; ce lien est une hypothèse, la source ne permet pas de le prouver.
- **Contexte température (source 2, 2018-2025) :** l'été est en moyenne 12 à 15 °C plus chaud que l'hiver.

### Sensibilité au seuil (C4) : la thèse tient-elle si on bouge le seuil ?

Nombre d'années (sur 13) où le rapport atteint le seuil (`these2_sensibilite_seuil.csv`, pas de 0,01) :

| Seuil | I1 hiver / été | I2 semestres | I3 mois max / min | I4 pointes | Jours d'hiver au-dessus | Verdict (I1) | Verdict (I1 à I4) |
|---|---|---|---|---|---|---|---|
| 1,10 | 13 | 13 | 13 | 13 | 99 % | confirmée | confirmée |
| 1,15 | 13 | 13 | 13 | 13 | 98 % | confirmée | nuancée |
| 1,20 | 13 | 13 | 13 | 13 | 95 % | confirmée | nuancée |
| **1,25** | **13** | **12** | **13** | **13** | **91 %** | **confirmée** | **nuancée** |
| 1,30 | 13 | 10 | 13 | 13 | 85 % | confirmée | nuancée |
| 1,35 | 13 | 4 | 13 | 13 | 76 % | nuancée | nuancée |
| 1,40 | 13 | 1 | 13 | 12 | 66 % | nuancée | nuancée |
| 1,45 | 8 | 0 | 13 | 11 | 56 % | nuancée | nuancée |
| 1,50 | 5 | 0 | 13 | 9 | 45 % | réfutée | réfutée |
| 1,60 | 1 | 0 | 11 | 6 | 26 % | réfutée | réfutée |
| 1,70 | 0 | 0 | 6 | 0 | 13 % | réfutée | réfutée |

Les colonnes « Verdict » appliquent la règle de la section 1, marge de 0,10 comprise (« confirmée » exige que chaque
indicateur dépasse seuil + 0,10 toutes les années).

- **Indicateur principal (I1) :** validé **toutes les années jusqu'à 1,41**, la majorité des années jusqu'à 1,48,
  au moins une année jusqu'à 1,60, jamais au-delà. Avec la marge, le verdict est « confirmée » pour tout seuil
  **jusqu'à 1,31**, « nuancée » de 1,32 à 1,48, « réfutée » à partir de 1,49.
- **Bouger un peu le seuil autour de 1,25** (de 1,15 à 1,35) **ne change pas le verdict de l'indicateur principal** :
  13 années sur 13 au-dessus. Le verdict ne bascule qu'à partir d'environ 1,32 (marge perdue) et devient défavorable
  vers 1,45-1,50, c'est-à-dire si l'on exige que l'hiver consomme **moitié plus** que l'été.
- **En exigeant les quatre indicateurs**, le verdict est plus fragile : « confirmée » seulement jusqu'à 1,13, à cause
  des semestres (I2), qui diluent l'hiver et l'été avec des mois d'intersaison. La pointe (I4) tient jusqu'à 1,39 et le
  rapport mois max / min (I3) jusqu'à 1,53.

**Lecture :** l'hiver consomme environ **une fois et demie** l'électricité de l'été (41 % à 60 % de plus selon
l'année), tous les ans depuis 2013, en énergie comme en pointe. Sur l'indicateur principal, le résultat est solide pour
tout seuil raisonnable de « nettement » (jusqu'à +30 % environ) ; il ne le serait plus si « nettement » voulait dire
« moitié plus ». Le découpage en semestres le fragilise une année (2022). L'écart semble se resserrer, mais sur 13
années cette baisse n'est pas établie (T2-06).

**Verdict : confirmée** (au seuil 1,25 retenu avant calcul), avec une réserve : avec des semestres au lieu des saisons
météorologiques, l'écart passe juste sous le seuil en 2022 (1,238). Ce point ne contredit pas C2, d'après les données
(T2-07) : I2 de 2022 n'est pas distinguable du seuil (intervalle 1,13 à 1,34), alors que I1 reste au-dessus de 1,31
chaque année même au bas de son intervalle ; et le découpage en semestres range octobre, mois de consommation
presque estivale, dans l'« hiver ». **Validé par l'équipe** (T2-07).

**Pronostic vs résultat :** pronostic « confirmée » (85 %), rapport attendu entre 1,4 et 1,6, thèse valide chaque année
jusqu'à 1,4 environ : **conforme** pour l'indicateur principal (1,41 à 1,60, valide chaque année jusqu'à 1,41). Pas
anticipé : la fragilité du découpage en semestres, et le fait que la variation du rapport vienne presque entièrement de
l'hiver, l'été restant stable à ± 2 %.

## Modifications du plan

- **T2-04** : la règle de la section 1 demandait que I2, I3 et I4 « ne contredisent pas » C2, sans dire si un écart d'un
  indicateur une seule année suffit à contredire. Le verdict proposé est « confirmée » en s'appuyant sur l'indicateur
  principal ; la lecture stricte (« nuancée ») est donnée à côté, pour que l'équipe tranche. L'équipe a tranché pour « confirmée »
  (T2-07), justifié par les intervalles de I1 et I2 et par la position des mois d'intersaison.
- **T2-06** : le verdict proposé revient à la règle telle qu'écrite (« nuancée »), *point annulé par l'équipe en
  T2-07* ; I3 est recalculé sur les douze mois
  de juin à mai, pour correspondre au couple été / hiver ; la tendance (C5) reçoit un intervalle à 95 %.

## Justification des seuils par nos données (ajoutée après calcul)

Relecture du 2026-12-17 (`python3 scripts/justifier_seuils.py` → `data/processed/justification_seuils.csv`). **Aucun
seuil n'est changé.**

- **S = 1,25.** La justification d'origine (« un écart qu'un lecteur perçoit sans calcul ») ne s'appuyait sur aucune
  mesure. Repère tiré des données : l'écart qu'on observe **sans** opposer hiver et été. Entre l'hiver le plus
  consommateur et le moins consommateur de 2013-2025, le rapport est de **1,13** ; entre deux étés, **1,04** ; entre
  printemps et automne d'une même année, **1,14** au plus. Un écart de 13-14 % peut donc venir d'une simple différence
  d'année ou d'intersaison ; **1,25 est presque le double** de cet écart « ordinaire ». « Nettement » veut dire : au-delà
  de ce que produisent les différences ordinaires.
- **Marge 0,10** (pour « confirmée »). Repère : l'écart type du rapport hiver / été d'une année à l'autre est de
  **0,07** ; la marge vaut donc environ 1,5 écart type, ce qui protège contre une année ordinaire, mais pas contre la plus
  forte variation observée entre deux années consécutives (**0,18**). Observé : marge de 0,16.
- **Site corrigé :** la conclusion disait que le verdict ne changeait pas « entre +15 % et +35 % ». D'après
  `these2_sensibilite_seuil.csv`, avec la marge de la règle, le verdict reste « confirmée » **jusqu'à +31 %** et devient
  « nuancée » dès +32 % (13 années restent au-dessus du seuil jusqu'à +41 %, mais sans la marge). Le texte est corrigé.
- **Hypothèse non mesurée (déjà signalée) :** le lien entre l'hiver 2022-2023 et la crise de l'énergie (prix, sobriété)
  reste une hypothèse, nos sources ne le prouvent pas.

## Entrées

### T2-01 — 2026-12-12 22:30 — Énoncé, saisons et seuil

- **Décision :** retenir l'énoncé « La Nouvelle-Aquitaine consomme nettement plus d'électricité en hiver qu'en été »
  (à confirmer par l'équipe), comparer des consommations moyennes par jour en saisons météorologiques (DJF / JJA), et
  traduire « nettement » par un seuil **S = 1,25** sur le rapport hiver / été, testé ensuite de 1,00 à 2,00.
- **Alternatives écartées :**
  - *Comparer des totaux de saison* : écartée, l'hiver compte 90 ou 91 jours et l'été 92, ce qui biaise le rapport
    d'environ 2 % en faveur de l'été.
  - *Ne pas fixer de seuil* (« plus » suffit) : écartée, « nettement » fait partie de l'énoncé ; sans seuil, la thèse
    serait vraie dès 1 % d'écart.
  - *Seuil statistique* (test de différence de moyennes) : écartée comme critère principal ; avec 90 jours par saison,
    un écart minuscule serait déjà « significatif », ce qui ne dit pas qu'il est net.
  - *Fixer le seuil après avoir vu les rapports par année* : écartée, ce serait choisir le seuil pour obtenir le
    verdict ; d'où le balayage complet des seuils.
- **Raison :** la thèse porte sur la taille de l'écart ; un seuil explicite et un test de sensibilité rendent le verdict
  discutable de façon honnête.

### T2-02 — 2026-12-12 22:30 — Pronostic

- **Décision :** pronostic « confirmée », confiance environ 85 %, thèse attendue valide chaque année jusqu'à un seuil
  d'environ 1,4 (détails en section 4), consigné avant le calcul des indicateurs.
- **Alternatives écartées :** aucune.
- **Raison :** consigne du journal : le pronostic est écrit avant l'exécution pour pouvoir le comparer au résultat.

### T2-03 — 2026-12-12 22:45 — Exécution des calculs

- **Décision :** script `scripts/analyser_these2.py` qui lit `eco2mix_journalier.csv` (jours complets, recalés sur
  l'heure de Paris) et écrit `these2_saisons.csv` (I1 à I5 par couple d'années), `these2_sensibilite_seuil.csv`
  (seuils de 1,00 à 2,00 au pas de 0,01, verdict pour chacun), `these2_mois_moyen.csv` et `these2_jours.csv`
  (visualisations). Le seuil principal est une constante du script, et peut être passé en argument.
- **Alternatives écartées :** *calculer les rapports sur les totaux mensuels de `eco2mix_mensuel.csv`* : écartée pour I1
  et I2, une moyenne par jour évite l'effet du nombre de jours ; *pointe sur le pas de 30 min brut* : inutile, la pointe
  journalière d'`eco2mix_journalier.csv` en est déjà le maximum.
- **Raison :** reproductibilité ; tester d'autres seuils sans réécrire le calcul.

### T2-04 — 2026-12-12 22:50 — Verdict proposé : confirmée, avec réserve *(confirmée par l'équipe en T2-07)*

- **Décision :** proposer « confirmée » au seuil 1,25 : l'indicateur principal dépasse le seuil 13 années sur 13, avec
  une marge de 0,16 (valide chaque année jusqu'à 1,41), et la pointe comme le rapport mois max / min confirment. Signaler
  que le découpage en semestres passe sous le seuil en 2022 (1,238). **À valider par l'équipe.**
- **Alternatives écartées :**
  - *Nuancée*, en appliquant la règle à la lettre aux quatre indicateurs : écartée comme verdict principal, car le
    semestre n'est pas la définition de l'hiver et de l'été retenue dans l'énoncé (saisons météorologiques) ; il dilue
    les deux saisons avec des mois d'intersaison, et l'écart au seuil (0,012) est très inférieur à la variation d'une
    année à l'autre. Gardée comme lecture possible dans le récit.
  - *Changer de seuil après coup* (par exemple 1,20, où tout passe) : écartée, ce serait ajuster le seuil au résultat ;
    la table de sensibilité montre tous les seuils à la place.
- **Raison :** la règle écrite en T2-01 ne précisait pas le poids des indicateurs secondaires ; le choix est signalé
  dans « Modifications du plan » plutôt que caché.

### T2-05 — 2026-12-17 16:00 — Justification des seuils par nos données

- **Décision :** justifier S = 1,25 par l'écart observé entre deux saisons comparables (1,13-1,14 au plus) et la marge de
  0,10 par la variation du rapport d'une année à l'autre (écart type 0,07) ; corriger la conclusion du site (+31 % au
  lieu de +35 %). Seuils et verdict inchangés.
- **Alternatives écartées :** *déduire le seuil d'un test statistique* : déjà écarté en T2-01 ; *changer S après coup* :
  écarté.
- **Raison :** remplacer un argument de perception par un repère mesuré, et aligner le texte du site sur la règle.

### T2-06 — 2026-12-17 19:00 — Retour à la règle écrite ; I3 aligné sur les couples ; incertitude de la tendance

- **Décision :** à la suite de l'audit des thèses, et par cohérence avec le choix de l'équipe pour la thèse 3 (T3-08 :
  suivre la règle fixée avant calcul) :
  1. *(annulé en T2-07 : l'équipe garde « confirmée »)* **verdict proposé : nuancée.** La règle de T2-01 demande que C3 (I2, I3 et I4 ≥ S tous les ans) « ne contredise
     pas » C2. C3 est faux (I2 = 1,238 en 2022) : lu tel qu'il est écrit, il contredit C2. T2-04 avait choisi
     « confirmée » en donnant après coup moins de poids à I2 ; ce choix est annulé. La lecture « confirmée » (I1 seul)
     reste montrée sur le site ;
  2. **I3 sur les douze mois de juin N à mai N+1** au lieu de l'année civile : l'année civile N mêlait l'hiver N-1-N et
     l'hiver N-N+1, et ne correspondait pas au couple comparé par les autres indicateurs. Résultat : 1,54 à 1,79 (au
     lieu de 1,53 à 1,80), toujours au-dessus de 1,25 ; verdict inchangé par ce point ;
  3. **intervalle à 95 % de la tendance** (droite des moindres carrés, loi de Student à 11 degrés de liberté) : I1
     −0,074 par décennie [−0,178 ; +0,030] ; consommation d'hiver −9,2 GWh/j par décennie [−18,4 ; +0,1] ; d'été −1,3
     [−3,5 ; +1,0]. La baisse de l'écart n'est **pas établie** : le site ne dit plus que « l'écart diminue ».
- **Alternatives écartées :**
  - *Garder « confirmée »* : écarté, cela revient à juger après calcul qu'un indicateur prévu compte moins.
  - *Retirer I2 des indicateurs* : écarté, même raison.
  - *Tendance par bootstrap* : écarté, 13 points ne suffisent pas à un tirage fiable ; l'intervalle de Student est
    donné comme ordre de grandeur (il suppose des années indépendantes).
- **Conséquences :** verdict affiché « nuancée » sur le site, avec la lecture « confirmée » (I1 seul) dans le texte et
  dans le résumé interactif de la figure 2.2 ; explication de I3 et conclusion mises à jour.
- **Raison :** même principe que pour la thèse 3 : la règle écrite avant calcul tranche, et ce qui n'est pas mesuré
  avec assez de précision n'est pas affirmé.

### T2-07 — 2026-12-17 19:30 — Verdict « confirmée » gardé par l'équipe, justifié par les données

- **Décision :** l'équipe garde le verdict « confirmée » (T2-04) ; le point 1 de T2-06 est annulé, ses points 2
  (I3 sur juin-mai) et 3 (intervalle de la tendance) sont gardés. Pour que « I2 ne contredit pas C2 » ne repose pas
  sur un jugement, trois mesures sont ajoutées (`scripts/analyser_these2.py`, colonnes `*_ic95_*` de
  `these2_saisons.csv` ; `scripts/justifier_seuils.py`, lignes « verdict confirmée (C3) ») :
  1. **intervalle à 95 % de I1 et I2**, par bootstrap de semaines entières (2 000 tirages) : il dit de combien le
     rapport aurait pu changer si la saison avait compté d'autres semaines du même genre. **I1** : la borne basse ne
     descend jamais sous **1,31** ; aucune année n'a un intervalle qui contient 1,25. **I2 de 2022** : 1,238, intervalle
     **1,13 à 1,34**, qui contient 1,25 ; six années sur treize ont un intervalle de I2 qui contient 1,25. L'écart de
     0,012 sous le seuil est donc indiscernable du hasard des semaines, alors que l'indicateur principal est au-dessus
     du seuil sans ambiguïté ;
  2. **position des mois que les semestres ajoutent**, entre le niveau de l'été (0) et celui de l'hiver (1), moyenne
     2013-2025 : **octobre 0,10** et septembre −0,03 (niveau d'été), avril 0,21, mars 0,61. Le « semestre d'hiver »
     contient donc octobre, qui consomme comme un mois d'été : I2 ne mesure pas l'« hiver » de l'énoncé ;
  3. rappel : I3 (1,54 à 1,79) et I4 (1,40 à 1,68) dépassent le seuil chaque année.
- **Alternatives écartées :** *nuancée* (T2-06) : écartée par l'équipe ; les mesures ci-dessus montrent que le seul
  écart de C3 n'est pas un résultat distinguable.
- **Raison :** justifier le verdict par des grandeurs calculées sur nos données plutôt que par un jugement après coup.
