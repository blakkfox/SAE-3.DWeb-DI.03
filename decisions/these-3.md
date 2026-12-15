# Thèse 3 — Plus il fait froid, plus la Nouvelle-Aquitaine consomme d'électricité

Statut : à traiter (cadrage et pronostic écrits avant calcul)

Chaque entrée est numérotée, horodatée (date et heure) et écrite avant sa mise en œuvre.

## 1. Cadrage (espace, temps, critères pour trancher)

- **Énoncé retenu :** « Plus il fait froid, plus la Nouvelle-Aquitaine consomme d'électricité ». L'énoncé exact n'est
  écrit nulle part dans le dépôt ; cette formulation reprend ce que `SOURCES.md` prévoit pour la thèse 3
  (consommation journalière croisée avec la température) et le chapô du site (« le froid fait grimper la facture »).
  **À confirmer par l'équipe** (T3-01).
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
  - **pas de retournement marqué l'été : pente de chaleur ≤ 1/3 de g** en valeur absolue.
- **Critères pour trancher :**
  - **C1 — lien :** I1 ≤ −0,70 sous T\* ?
  - **C2 — pente :** g ≥ 1 %/°C ?
  - **C3 — stabilité :** g > 0 et ≥ 1 %/°C **chaque année** 2018-2025 ?
  - **C4 — effet propre du froid :** pente intra-mois positive (plus froid → plus de consommation) en décembre, janvier et
    février, sur l'ensemble des années **et** pour chaque hiver ?
  - **C5 — étendue :** ≥ 50 % des jours sous T\*, et pente de chaleur ≤ g / 3 ?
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

_(à remplir après exécution du script)_

## Modifications du plan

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
