# Thèse 2 — La Nouvelle-Aquitaine consomme nettement plus d'électricité en hiver qu'en été

Statut : en revue (cadrage et pronostic écrits, analyse à faire)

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
  - **I3 :** rapport mois le plus consommateur / mois le moins consommateur de l'année calendaire.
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

_(à remplir après le calcul)_

## Modifications du plan

_(aucune pour l'instant)_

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
