# Thèse 4 — En 2022, la Nouvelle-Aquitaine a dû importer de l'électricité à cause de la chute de son nucléaire

Statut : validée par l'équipe (verdict : confirmée, la crise débordant de l'année civile ; énoncé, seuils et verdict
validés en D-04)

Chaque entrée est numérotée, horodatée (date et heure) et écrite avant sa mise en œuvre.

## 1. Cadrage (espace, temps, critères pour trancher)

- **Énoncé retenu :** « En 2022, la Nouvelle-Aquitaine a dû importer de l'électricité à cause de la chute de sa
  production nucléaire ». L'énoncé exact n'est écrit nulle part dans le dépôt ; cette formulation reprend ce que
  `SOURCES.md` prévoit pour la thèse 4 (production totale et par filière, 2022 comparée à 2013-2025 ; parc nucléaire
  constant à mettre en regard de la production de 2022). *Confirmé par l'équipe (D-04).*
- **Ce que la thèse affirme :** trois choses, qu'il faut vérifier séparément :
  1. **un fait :** en 2022, la région a importé (consommé plus qu'elle n'a produit) ;
  2. **une anomalie :** sa production nucléaire a chuté cette année-là, nettement plus que les variations habituelles ;
  3. **un lien de cause :** c'est **cette chute** qui a fait passer la région de l'export à l'import, et non autre
     chose (sécheresse et hydraulique en baisse, consommation, autres filières).
- **Différence avec la thèse 1 :** la thèse 1 demandait *pourquoi la région exporte en général* (rôle des EnR et du
  nucléaire sur 13 ans) ; la thèse 4 porte sur **une année** et sur **une cause** : elle demande ce qui a changé en
  2022 par rapport à une année normale.
- **Espace :** région Nouvelle-Aquitaine (code 75). La source ne détaille pas les centrales : la production nucléaire
  régionale est celle des deux sites de la région (Blayais et Civaux), sans pouvoir les séparer.
- **Temps :** année **2022**, comparée aux **12 autres années complètes** d'éCO2mix (2013-2021 et 2023-2025). Pas de
  temps annuel pour le verdict ; mensuel et 30 min pour situer la crise dans le temps (a-t-elle commencé et fini avec
  l'année civile ?).
- **Convention :** solde = production totale − consommation (> 0 : la région exporte), comme pour la thèse 1.
- **« Année normale » (référence) :** la **médiane des 12 autres années**, pour chaque grandeur (production de chaque
  filière, consommation). La médiane plutôt que la moyenne : 2020 (covid) et 2021 sont aussi des années de nucléaire
  plutôt bas, et une moyenne serait tirée par ces années. **Références de contrôle** (le verdict doit tenir pour
  chacune) : 2021 (l'année d'avant), 2019 (avant le covid), moyenne 2013-2021 (tout l'avant), moyenne 2023-2025 (tout
  l'après), et la référence la plus défavorable à la thèse : **pour chaque filière, la plus faible des 12 autres
  années**.
- **Indicateurs :**
  - **I1 — import :** solde 2022 (GWh et % de la consommation) ; rang de 2022 parmi les 13 années ; part du temps en
    import au pas de 30 min.
  - **I2 — chute du nucléaire :** production nucléaire 2022, écart à la médiane des autres années (%), écart à la plus
    faible des autres années ; facteur de charge ; parc installé 2021 et 2022 (une fermeture ou un arrêt ?).
  - **I3 — décomposition :** écart de solde entre la référence et 2022 réparti entre les filières et la consommation
    (la somme des parts redonne l'écart exactement). Part due au nucléaire = Δ nucléaire ÷ Δ solde.
  - **I4 — contrefactuels :**
    - *nécessité* : solde 2022 si le nucléaire avait produit **au niveau de référence**, tout le reste de 2022 inchangé
      (sécheresse, consommation…). Si la région exporte alors, la chute du nucléaire est **nécessaire** à l'import ;
    - *suffisance* : solde d'une année de référence où **seul le nucléaire** aurait été celui de 2022. Si la région
      importe alors, la chute du nucléaire **suffit** à expliquer l'import ;
    - *les autres causes seules* : solde 2022 avec le nucléaire de référence mais chacune des autres variations de 2022
      appliquée (hydraulique de la sécheresse, consommation…), pour voir si l'une d'elles aurait pu faire importer.
  - **I5 — calendrier :** production nucléaire et solde mois par mois de 2020 à 2024, comparés à la plage des autres
    années ; mois en import ; corrélation, sur les 156 mois 2013-2025, entre l'écart du nucléaire à la normale du mois et
    l'écart du solde à la normale du mois.
- **Seuils de décision (fixés avant calcul) :**
  - **import réel :** solde 2022 < 0 **et** import d'au moins **1 % de la consommation** (en dessous, ce serait
    l'épaisseur du trait : écart production / consommation / échanges ≈ 0,1 %).
  - **chute « exceptionnelle » :** production nucléaire 2022 **au moins 25 % sous la médiane** des autres années **et**
    sous la plus faible d'entre elles. Testé de 10 % à 60 %.
  - **cause « principale » :** le nucléaire explique **au moins 2/3** de l'écart de solde entre la référence et 2022
    (décomposition I3). Testé de 50 % à 150 %.
- **Critères pour trancher :**
  - **C1 — import :** la région a-t-elle importé en 2022 (≥ 1 % de la consommation) ?
  - **C2 — chute exceptionnelle :** nucléaire 2022 ≤ médiane − 25 % et < minimum des autres années ?
  - **C3 — nécessité :** avec le nucléaire de référence (médiane), la région aurait-elle exporté en 2022 ? **Et** avec
    le nucléaire le plus faible des autres années ?
  - **C4 — cause principale :** part du nucléaire dans l'écart de solde ≥ 2/3, pour la référence médiane **et** pour
    chaque référence de contrôle ?
  - **C5 — pas d'autre cause suffisante :** aucune autre variation de 2022, prise seule avec le nucléaire de référence,
    ne fait importer la région ?
  - **Contexte (n'entre pas dans le verdict) :** parc nucléaire inchangé (arrêts, pas fermeture) ; calendrier de la
    crise (I5) ; suffisance (I4).
- **Règle de verdict :**
  - *Confirmée* si C1 à C5 sont vrais.
  - *Réfutée* si la région n'a pas importé en 2022 (C1 faux), si le nucléaire n'a pas chuté (écart à la médiane plus
    faible que 10 %), ou si la région aurait **quand même importé** avec un nucléaire normal (C3 faux pour la médiane).
  - *Nuancée* entre les deux : par exemple le nucléaire n'explique qu'une partie de l'écart (entre 1/3 et 2/3), une autre
    cause aurait suffi à elle seule, ou le verdict dépend de la référence choisie.
- **Ce que la thèse n'affirme pas, et que nous ne trancherons pas :** *pourquoi* les réacteurs ont moins produit. Les
  données ne donnent que la production régionale, sans motif d'arrêt. Le contexte connu (arrêts pour contrôle de
  corrosion sous contrainte, à partir de la fin de 2021, Civaux étant l'un des premiers sites concernés) sera cité
  avec une source officielle (ASN, EDF) s'il est utilisé dans le récit, et jamais présenté comme un résultat des données.

## 2. Sélection des données

- **Source :** éCO2mix (source 1), seule source pour l'électricité (D-01) : `data/processed/bilan_annuel.csv`
  (production par filière, consommation, échanges, 2013-2025), `eco2mix_mensuel.csv` (mois complets) et le fichier
  brut au pas de 30 min (via `charger_eco2mix()` de `preparer_donnees.py`, changements d'heure recalés) pour la part
  du temps en import.
- **Parc :** source 3 (`parc_nucleaire_mw`, `parc_moyen_nucleaire_mw` dans `bilan_annuel.csv`) pour vérifier qu'aucun
  réacteur n'a fermé et calculer le facteur de charge.
- **Années :** 2013-2025 complètes ; 2026 (8 mois, données consolidées) exclue.
- **Limites connues (D-01) :** l'hydraulique d'éCO2mix est environ 15 % plus basse que le bilan officiel de 2014 à 2020,
  ce qui touche la référence de l'hydraulique (pas celle du nucléaire, qui concorde à 1-2 % près). Le solaire 2022
  n'intègre pas la révision de RTE (−2 %, soit environ 0,1 TWh) : sans effet sur le verdict.

## 3. Choix des visualisations

1. **Cascade du solde (D3 sur mesure)** : de la référence (solde d'une année normale, à gauche) au solde de 2022 (à
   droite), une marche par filière et une pour la consommation, vers le bas ce qui a creusé le solde, vers le haut ce
   qui l'a amélioré ; la ligne zéro sépare export et import. **Interaction :** choix de la référence (médiane, 2021,
   2019, avant, après, la plus défavorable), la cascade se recalcule et la part due au nucléaire s'affiche ; un
   bouton « Et si le nucléaire avait produit normalement ? » remet la marche du nucléaire à zéro et montre où aurait fini
   le solde. Marches atteignables au clavier.
2. **Production nucléaire mois par mois (Observable Plot)** : 2022 (et 2021, 2023) face à la plage min-max et à la
   médiane des autres années, mois par mois. Montre que la chute est continue toute l'année et qu'elle déborde de
   l'année civile.
3. **Solde mensuel de 2020 à 2024 (Observable Plot)** : barres vers le haut (export) ou vers le bas (import), pour
   situer la période d'import dans le temps.

Pas de nouvelle figure annuelle de la production par filière : la figure 1.1 de la thèse 1 la donne déjà, et le récit y
renverra.

## 4. Pronostic (verdict pressenti, confiance, ce qui ferait changer d'avis)

- **Pronostic non aveugle :** la thèse 1 a déjà montré que 2022 est **la seule année d'import** sur 13 et le tableau
  de `bilan_annuel.csv` (nucléaire 2022 ≈ 22 TWh contre 37 à 47 TWh les autres années) a été vu. Ce qui n'est pas
  encore calculé : la décomposition de l'écart, les contrefactuels, la sensibilité à la référence, et le calendrier
  mois par mois.
- **Verdict pressenti : confirmée.** On s'attend à ce que le nucléaire explique **plus que la totalité** de l'écart de
  solde (part > 100 %), parce que la consommation a baissé en 2022 (sobriété, prix) et que le solaire a progressé, ce
  qui a amorti la chute ; l'hydraulique (sécheresse de 2022) devrait creuser l'écart, mais d'environ 1 TWh seulement,
  loin des 15 à 20 TWh du nucléaire. Avec un nucléaire normal, la région aurait exporté largement (≈ +8 à +15 TWh).
- **Confiance :** élevée (environ 85 %).
- **Réserve attendue :** la crise ne coïncide sans doute pas avec l'année civile : le nucléaire était déjà bas fin 2021
  et le restait début 2023 ; des mois d'import hors de 2022 sont probables. Ce serait une précision du récit, pas un
  changement de verdict (la thèse parle de l'année 2022).
- **Ce qui ferait changer d'avis :**
  - vers *nuancée* : une part du nucléaire inférieure à 2/3 pour l'une des références (par exemple si la consommation
    ou l'hydraulique avaient beaucoup plus pesé que prévu), ou une autre cause qui, seule, aurait fait importer ;
  - vers *réfutée* : un import qui persisterait avec un nucléaire normal (très improbable vu les ordres de grandeur).

## 5. Choix techniques (stack, librairies)

- **Calculs :** Python 3 + pandas, script reproductible `scripts/analyser_these4.py` qui lit `data/processed/` (et le
  brut éCO2mix pour le pas de 30 min) et écrit des tables `these4_*.csv`. Seuils de décision et liste des références en
  constantes en tête du script ; un contrôle vérifie que chaque décomposition redonne exactement l'écart de solde.
- **Visualisations :** socle du site (D-03) : la figure 4.1 en **D3** sur mesure (cascade avec choix de la référence),
  les autres en **Observable Plot**. Couleurs des filières : palette commune (validée pour le daltonisme).

## 6. Après exécution : pronostic vs résultats

Calculs : `python3 scripts/analyser_these4.py` → `data/processed/these4_*.csv`. 13 années complètes (2013-2025),
2022 comparée aux 12 autres.

**I1-I2 — le fait et l'anomalie** (`these4_annees.csv`) :

| | 2022 | Autres années |
|---|---|---|
| Solde (production − consommation) | **−6,3 TWh** (import de **15 %** de la consommation) | +5,2 à +17,7 TWh (export chaque année) |
| Part du temps en import (pas de 30 min) | **78 %** | 4 à 34 % |
| Production nucléaire | **21,9 TWh** | 36,7 (2021) à 47,3 TWh (2019), médiane 41,7 |
| Écart à la médiane | **−47,5 %** | −12 % à +14 % |
| Facteur de charge du nucléaire | **37,6 %** | 63 à 81 % |
| Parc nucléaire installé | 6 630 MW | 6 630 MW chaque année |

**I3-I4 — décomposition et contrefactuels** (`these4_contrefactuels.csv`, TWh ; « part » = effet du nucléaire ÷ écart
de solde) :

| Référence | Solde de départ | Écart en 2022 | dont nucléaire | Part du nucléaire | 2022 avec nucléaire normal | Départ avec le nucléaire de 2022 | Pire autre cause seule |
|---|---|---|---|---|---|---|---|
| **Médiane des 12 autres années** | +9,8 | −16,0 | −19,8 | **123 %** | **+13,5** | −10,0 | hydraulique : +8,9 |
| 2021 | +6,6 | −12,8 | −14,8 | 116 % | +8,5 | −8,3 | hydraulique : +4,9 |
| 2019 | +14,9 | −21,2 | −25,4 | 120 % | +19,2 | −10,5 | hydraulique : +14,8 |
| Moyenne 2013-2021 | +8,9 | −15,1 | −20,4 | 135 % | +14,1 | −11,5 | hydraulique : +8,2 |
| Moyenne 2023-2025 | +14,8 | −21,1 | −17,2 | **82 %** | +10,9 | −2,4 | solaire : +13,2 |
| Chaque grandeur à son plus bas | +1,9 | −8,2 | −14,8 | 181 % | +8,5 | −12,9 | consommation : +1,3 |
| *Année fictive la plus défavorable (T4-04)* | +15,9 | −22,2 | −14,8 | *67 %* | +8,5 | *+1,1* | solaire : +13,1 |

Cascade de la référence principale (médiane) : départ +9,8 ; nucléaire **−19,8** ; thermique +0,2 ; hydraulique
**−0,8** (sécheresse) ; éolien +1,1 ; solaire +1,6 ; bioénergies +0,0 ; consommation plus basse +1,8 ; arrivée −6,3.
Par rapport à 2021, la sécheresse pèse davantage (hydraulique −1,6) mais la baisse de la consommation (+2,4) la
compense.

**I5 — calendrier** (`these4_mois.csv`) : en 2022, le nucléaire est sous la médiane des autres années **chaque mois**,
et sous la plus faible d'entre elles **9 mois sur 12** (au plus bas en août : 0,76 TWh, le quart d'un mois d'août
normal). La région importe **11 mois sur 12** en 2022 (seul mai est à l'équilibre, +0,1 TWh), mais aussi en
**novembre-décembre 2021** et de **janvier à mars 2023** : de novembre 2021 à mars 2023, 16 mois d'import sur 17,
exactement pendant la chute du nucléaire. Sur les 156 mois, l'écart du nucléaire à la normale du mois et l'écart du
solde à la normale du mois sont corrélés à **0,83**. Ailleurs, les mois d'import sont rares et isolés (quatre mois de
l'été 2020, une dizaine de mois épars de 2013 à 2017).

- **C1 — import : vrai.** −6,3 TWh, 15 % de la consommation (seuil : 1 %) ; seule année d'import sur 13.
- **C2 — chute exceptionnelle : vrai.** −47,5 % par rapport à la médiane (seuil : −25 %), et 15 TWh sous la plus
  faible des autres années ; aucun réacteur n'a fermé (parc constant) : c'est une **indisponibilité**.
- **C3 — nécessité : vrai.** Avec le nucléaire médian, la région aurait **exporté 13,5 TWh** en 2022 ; avec le plus
  faible nucléaire des autres années (2021), encore **8,5 TWh**.
- **C4 — cause principale : vrai pour les six références prévues** (82 % à 181 %, seuil 2/3). Pour cinq d'entre elles,
  la part dépasse 100 % : les autres changements de 2022 ont **amorti** la chute. Seule la moyenne 2023-2025 donne
  82 %, parce que le solaire et l'éolien y sont plus forts qu'en 2022 (croissance du parc, pas une cause de l'import).
- **C5 — pas d'autre cause suffisante : vrai.** Prise seule, aucune autre variation de 2022 n'aurait fait importer la
  région ; la plus forte, la sécheresse (hydraulique), laisse un export de 8,9 TWh avec la référence médiane.
- **Contexte :** la chute du nucléaire **suffit** aussi à elle seule à faire importer une année normale (−10,0 TWh avec
  la médiane), pour toutes les références réelles.

### Sensibilité aux seuils (`these4_sensibilite.csv`)

- **Seuil de chute :** le verdict reste « confirmée » de **10 % à 45 %** (observé : 47,5 %) ; il devient « nuancée »
  si l'on exige une chute d'au moins 50 %.
- **Seuil de part du nucléaire :** « confirmée » de **50 % à 80 %** (la part la plus faible des références prévues est
  82 %) ; « nuancée » au-delà. Si l'on ajoute l'année fictive la plus défavorable (T4-04), la limite descend à
  **65 %** : avec elle, la part est de 67 %, juste au-dessus du seuil de 2/3.

**Lecture :** en 2022, la région a importé 6,3 TWh alors qu'elle exporte toutes les autres années. Son nucléaire a
produit presque moitié moins qu'une année normale, sans qu'un réacteur ferme. Cette chute explique **plus que toute**
la bascule : sans elle, la région aurait exporté, sécheresse comprise ; les autres changements de 2022 (solaire,
éolien, consommation en baisse) ont même limité l'import.

**Verdict : confirmée**, avec une précision de calendrier : la période d'import (novembre 2021 – mars 2023)
déborde de l'année civile 2022, comme la chute du nucléaire. **Validé par l'équipe** (T4-05, D-04).

**Pronostic vs résultat :** pronostic « confirmée » (85 %), part du nucléaire > 100 %, hydraulique ≈ −1 TWh, export
d'environ +8 à +15 TWh avec un nucléaire normal, crise débordant de 2022 : **conforme** sur tous ces points (123 %,
−0,8 à −1,6 TWh, +8,5 à +19,2 TWh, novembre 2021 – mars 2023). **Pas anticipé :** avec la référence « après »
(2023-2025), la part tombe à 82 % : la croissance du solaire et de l'éolien rend 2022 « en retard » sur les années
suivantes, ce qui n'a rien à voir avec l'import ; et la réserve la plus sévère (année fictive) passe le seuil de très
peu (67 %).

## Modifications du plan

- **T4-04** : la référence « la plus défavorable » écrite en T4-01 (chaque grandeur à son plus bas des autres années)
  avait d'abord été codée autrement (nucléaire au plus bas, autres filières au plus haut) ; elle a été remise
  conforme au plan. La variante plus sévère est **gardée en plus**, comme test extrême affiché sur le site, mais
  **hors règle de verdict**, puisqu'elle a été ajoutée après avoir vu les résultats. Elle ne change pas le verdict au
  seuil de 2/3.

## Justification des seuils par nos données (ajoutée après calcul)

Relecture du 2026-12-17 (`python3 scripts/justifier_seuils.py` → `data/processed/justification_seuils.csv`). **Aucun
seuil n'est changé.**

- **Import ≥ 1 % de la consommation.** Déjà appuyé sur une mesure : l'écart entre le solde (production −
  consommation) et les échanges mesurés ne dépasse pas **0,11 %** de la consommation ; le seuil vaut environ dix fois
  ce bruit.
- **Chute ≥ 25 % sous la médiane.** Repère : chacune des 12 autres années, comparée à la médiane des 11 autres, s'en
  écarte de **−12,5 % à +14,3 %** (écart type 8,8 %). Le seuil vaut donc environ **deux fois le plus grand écart
  ordinaire** (près de trois écarts types). Le seuil « réfutée » (moins de 10 %) est, lui, à l'intérieur de la variation
  ordinaire.
- **Part du nucléaire ≥ 2/3.** Repère logique plutôt que mesuré : si le nucléaire explique au moins 2/3 de l'écart,
  toutes les autres causes réunies en expliquent au plus 1/3, c'est-à-dire que le nucléaire pèse **au moins deux fois
  plus que tout le reste**. C'est le sens retenu pour « cause principale » (même seuil dans la thèse 5).
- **« Sécheresse » de 2022.** Nos données ne contiennent pas de mesure de pluie. Ce qu'elles montrent : l'hydraulique de
  2022 est **21 % sous la médiane** des 12 autres années, **3e plus basse sur 13**. Le site donne désormais ce chiffre ;
  le mot « sécheresse » reste un contexte extérieur.

## Entrées

### T4-01 — 2026-12-16 14:30 — Énoncé, référence « année normale » et seuils

- **Décision :** retenir l'énoncé « En 2022, la Nouvelle-Aquitaine a dû importer de l'électricité à cause de la chute
  de sa production nucléaire » (à confirmer par l'équipe) ; comparer 2022 à la **médiane des 12 autres années**, avec
  cinq références de contrôle dont la plus défavorable à la thèse ; trancher avec les seuils de la section 1 (import
  ≥ 1 % de la consommation, nucléaire ≥ 25 % sous la médiane et sous le minimum, part du nucléaire dans l'écart
  ≥ 2/3), chacun testé sur une plage.
- **Alternatives écartées :**
  - *Comparer 2022 à 2021 seulement* : écartée comme référence principale ; le nucléaire de 2021 était déjà bas (fin
    d'année en crise), ce qui sous-estimerait la chute. Gardée comme contrôle.
  - *Moyenne des autres années* : écartée comme référence principale, sensible aux années atypiques (2020, 2021) ;
    gardée comme contrôle (avant / après).
  - *Mesurer la cause par la seule corrélation mensuelle nucléaire / solde* : écartée comme critère, une corrélation
    ne dit pas si la chute suffit ou est nécessaire ; gardée en contexte (I5).
  - *Énoncé sans cause (« En 2022, la région a importé »)* : écarté, trop facile à confirmer ; la partie intéressante
    est le « à cause de ».
- **Raison :** « à cause de » se teste en séparant le fait (import), l'anomalie (chute) et la cause (nécessité,
  poids dans l'écart, absence d'autre cause suffisante), et en montrant que le résultat ne dépend pas de l'année prise
  comme « normale ».

### T4-02 — 2026-12-16 14:30 — Pronostic

- **Décision :** pronostic « confirmée », confiance environ 85 %, nucléaire expliquant plus de 100 % de l'écart de
  solde, réserve attendue sur le calendrier (crise débordant de 2022) ; consigné avant le calcul, en signalant ce qui
  était déjà connu (thèse 1).
- **Alternatives écartées :** aucune.
- **Raison :** consigne du journal : le pronostic est écrit avant l'exécution pour pouvoir le comparer au résultat.

### T4-03 — 2026-12-16 15:00 — Exécution des calculs

- **Décision :** script `scripts/analyser_these4.py` qui lit `bilan_annuel.csv`, `eco2mix_mensuel.csv` et
  `these1_pas30_annuel.csv` (part du temps en export au pas de 30 min, déjà calculée pour la thèse 1) et écrit
  `these4_annees.csv`, `these4_references.csv` (cascades), `these4_contrefactuels.csv`, `these4_mois.csv` et
  `these4_sensibilite.csv`. Un contrôle vérifie que chaque cascade redonne exactement l'écart de solde.
- **Alternatives écartées :** *recalculer le pas de 30 min dans ce script* : écartée, la même grandeur existe déjà
  (thèse 1) ; la relire évite deux calculs qui pourraient diverger.
- **Raison :** reproductibilité ; le site lit directement les cascades de chaque référence.

### T4-04 — 2026-12-16 15:10 — Référence « la plus défavorable » : conforme au plan, variante sévère hors verdict

- **Décision :** appliquer la référence prévue en T4-01 (chaque grandeur à son plus bas des 12 autres années) dans la
  règle de verdict ; garder la variante plus sévère (nucléaire au plus bas, autres filières au plus haut,
  consommation au plus bas) comme test extrême, montré dans la figure 4.1 et dans la sensibilité, sans qu'elle entre
  dans la règle.
- **Alternatives écartées :** *remplacer la référence prévue par la variante sévère* : écartée, ce serait changer la
  règle après calcul ; *supprimer la variante* : écartée, elle montre honnêtement où le verdict est le plus fragile.
- **Raison :** suivre la règle écrite avant calcul, tout en rendant visible le test le plus dur.

### T4-05 — 2026-12-16 15:20 — Verdict proposé : confirmée, crise débordant de 2022

- **Décision :** proposer « confirmée » : C1 à C5 sont vrais (import de 15 %, nucléaire −47,5 %, export de +13,5 TWh
  avec un nucléaire normal, part du nucléaire de 82 % à 181 % selon la référence, aucune autre cause suffisante).
  Signaler que la crise va de novembre 2021 à mars 2023, que la part la plus faible (82 %) vient de la référence
  2023-2025, et que le test extrême donne 67 %. **À valider par l'équipe.**
- **Alternatives écartées :** *nuancée, parce que la crise ne suit pas l'année civile* : écartée, la thèse porte sur
  l'année 2022 et elle y est vraie 11 mois sur 12 ; le débordement est une précision du récit.
- **Raison :** suivre la règle écrite en T4-01.

### T4-06 — 2026-12-17 16:00 — Justification des seuils par nos données

- **Décision :** justifier le seuil de chute (25 %) par la variation ordinaire du nucléaire (au plus 14 % d'écart à la
  médiane), le seuil de 2/3 par sa lecture « au moins deux fois plus que tout le reste », et appuyer le mot
  « sécheresse » sur la baisse mesurée de l'hydraulique (−21 %, 3e plus basse). Seuils et verdict inchangés.
- **Alternatives écartées :** *ajouter une source météo pour la sécheresse* : écarté, hors du paquet de sources ; la
  baisse de l'hydraulique suffit pour le raisonnement.
- **Raison :** chaque seuil est comparé à une grandeur mesurée ou à une définition explicite.

### T4-07 — 2026-12-17 18:00 — Textes du site alignés sur les résultats

- **Décision :** à la suite de l'audit des thèses, corriger deux phrases du site : (1) « quelle que soit l'année prise
  comme normale, sa part reste au-dessus de 80 % » contredisait la figure 4.1, qui propose l'année fictive à 67 % ; la
  phrase précise désormais « année réelle » et cite le 67 % ; (2) « sécheresse » était écrit comme un fait mesuré : le
  site parle de « baisse de l'hydraulique » (mesurée, −21 %) et présente la sécheresse comme sa cause probable, non
  mesurée par nos données. Verdict inchangé.
- **Alternatives écartées :** *retirer l'année fictive de la figure* : écarté (T4-04), elle montre où le verdict est le
  plus fragile.
- **Raison :** le texte ne doit pas contredire la figure qu'il commente, ni présenter un contexte extérieur comme un
  résultat.
