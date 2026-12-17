# Site — récit de données

Site statique (HTML, CSS, JavaScript sans compilation) qui présente les cinq thèses et leurs graphiques.

## Lancer le site en local

### Avec VS Code (le plus simple)

1. Installer l'extension **Live Server** (Ritwick Dey), une seule fois.
2. Dans VS Code, ouvrir le dossier du dépôt (*Fichier → Ouvrir le dossier…*).
3. Dans l'explorateur, faire un clic droit sur `site/index.html` → **Open with Live Server**
   (ou cliquer sur **Go Live** en bas à droite : la page d'accueil redirige vers `site/`).

Le navigateur s'ouvre sur le site et se recharge à chaque enregistrement d'un fichier.

### En ligne de commande

Les données sont lues avec `fetch` : le site doit être servi par un serveur web, pas ouvert en double-cliquant
sur `index.html`. Depuis la **racine du dépôt** (le dossier qui contient `README.md` et `site/`) :

```bash
python3 -m http.server 8000
```

Puis ouvrir <http://localhost:8000> : la page d'accueil du dépôt redirige vers <http://localhost:8000/site/>.

Sous Windows, remplacer `python3` par `python` (ou `py`). Si le terminal est déjà dans `site/`, la même commande
marche aussi : ouvrir alors directement <http://localhost:8000>.

En cas de page 404 :
- vérifier que le dossier `site/` existe en local (`git pull` sur `main`) ;
- ne pas ajouter `--directory site` si le terminal est déjà dans `site/` ;
- avec `--directory site`, ouvrir <http://localhost:8000> et non `/site/`.

En ligne, le dossier `site/` peut être publié tel quel (GitHub Pages, Netlify, serveur de l'IUT…).

## Arborescence

```
site/
├── index.html          le récit : une <section> par thèse, une <figure> par graphique
├── css/style.css       mise en page + couleurs (variables CSS, clair et sombre)
├── js/
│   ├── main.js         point d'entrée : lance chaque thèse
│   ├── commun.js       formats français, couleurs, infobulle, tableaux de données, légendes
│   ├── these1.js       graphiques de la thèse 1
│   ├── these2.js       graphiques de la thèse 2
│   ├── these3.js       graphiques de la thèse 3
│   ├── these4.js       graphiques de la thèse 4
│   └── these5.js       graphiques de la thèse 5
├── data/               copie des tables de data/processed/ utilisées par le site
└── vendor/             D3 v7.9.2 et Observable Plot v0.6.19 (copies locales, licence ISC)
```

`site/data/` est une **copie** : ne pas modifier ces fichiers à la main. Après avoir relancé les scripts de
préparation ou d'analyse :

```bash
python3 scripts/copier_donnees_site.py
```

## Graphiques et exigences techniques

| Figure | Outil | Interaction qui sert la démonstration |
|---|---|---|
| 1.1 Production par filière et consommation | **D3 sur mesure** | retirer des filières (cases à cocher, raccourcis « sans EnR » / « sans nucléaire ») : la région exporterait-elle encore ? ; survol détaillé |
| 1.2 Soldes réel / sans EnR / sans nucléaire | Observable Plot | survol détaillé |
| 2.1 Saisonnalité mois par mois | Observable Plot | survol détaillé |
| 2.2 Écart hiver / été (en %) et seuil | **D3 sur mesure** | **curseur de seuil** (clavier ou glisser la ligne), choix de la comparaison, **vue liée** : compteur d'années et bande « la thèse tient toutes / certaines / aucune année(s) » selon le seuil |
| 2.3 Distribution des jours d'hiver et d'été | Observable Plot | survol détaillé |
| 3.1 Température × consommation, un point par jour | **D3 sur mesure** | **curseur de la température de bascule** (clavier ou glisser la ligne) : le modèle, la couleur des points et la **vue liée** (part des jours concernés, pente, qualité de l'ajustement, bande des verdicts selon la bascule) suivent ; choix d'une année à mettre en avant, ou des jours de contrôle 2026 ; bandes de 2 °C atteignables au clavier |
| 3.2 Pente à l'intérieur de chaque mois | Observable Plot | survol détaillé |
| 3.3 Effet du froid et de la chaleur, année par année | Observable Plot | survol détaillé |
| 4.1 Cascade du solde, d'une année normale à 2022 | **D3 sur mesure** | **choix de l'année « normale »** (médiane, 2021, 2019, avant, après, minimums, année fictive la plus défavorable) : la cascade se recalcule ; bouton **« Et si le nucléaire avait produit normalement ? »** ; **vue liée** : part de la bascule due au nucléaire pour chaque référence face au seuil de 2/3 ; marches atteignables au clavier |
| 4.2 Nucléaire mois par mois, 2021-2023 face aux autres années | Observable Plot | survol détaillé |
| 4.3 Solde mensuel 2020-2024 | Observable Plot | survol détaillé |
| 5.1 Production, parc et facteur de charge en indice | **D3 sur mesure** | **choix des années de départ et d'arrivée** : les indices et le panneau de décomposition (part de la hausse due au parc / au facteur de charge) se recalculent ; années atteignables au clavier ; survol détaillé |
| 5.2 Production solaire réelle et production à ensoleillement apparent ordinaire | Observable Plot | survol détaillé |
| 5.3 Écart mensuel du facteur de charge | Observable Plot | survol détaillé |

**Honnêteté graphique.** Axes à partir de zéro pour les quantités (TWh, GWh, nombre de jours). L'écart
hiver / été de la figure 2.2 est exprimé en « % de plus en hiver », ce qui permet aussi un axe à partir de 0. Échelle
verticale fixe dans la figure 1.1 quand on retire des filières ; même axe
horizontal pour les deux saisons dans la figure 2.3 ; même axe vertical pour les quatre indicateurs dans la figure 2.2 ; axes fixes (−4 à 32 °C, 0 à 230 GWh) dans la figure 3.1 quel que soit le réglage ; même échelle verticale pour toutes les références et pour le « et si » dans la figure 4.1. Échelle logarithmique dans la
figure 5.1 (indices de croissance : un doublement fait toujours la même hauteur), annoncée dans le sous-titre. Chaque figure indique son unité, sa source et sa période.

**Accessibilité.**
- Palette des filières validée pour le daltonisme (deutéranopie, protanopie, tritanopie), en clair et en sombre
  (écart minimal entre couleurs voisines : ΔE 11,8 en clair, 10,1 en sombre). En mode clair, quatre couleurs ont un
  contraste inférieur à 3:1 avec le fond : légende, infobulles et tableaux compensent. Aucune information ne repose
  sur la couleur seule (▲ / ▼ + texte pour export / import, points pleins / creux pour le seuil, formes différentes
  dans la figure 1.2).
- Clavier : lien d'évitement, sommaire, commandes natives (cases, listes, curseur), et barres / points des
  graphiques D3 atteignables avec Tab (l'infobulle s'affiche au focus).
- Alternative textuelle : chaque figure a une phrase « Lecture », un `aria-label` / une description et un tableau de
  données dépliable. Les résumés qui changent avec les commandes sont annoncés (`aria-live`).

## Mettre à jour la section IAgraphie

La section IAgraphie qui termine le récit est une **copie** du tableau récapitulatif et des citations APA de
`IAGRAPHIE.md`. Après chaque modification de `IAGRAPHIE.md` :

```bash
python3 scripts/iagraphie_vers_site.py
```

Le script remplace ce qui se trouve entre les marqueurs `<!-- IAGRAPHIE:debut -->` et `<!-- IAGRAPHIE:fin -->` de
`index.html` : ne pas modifier cette partie à la main.

## Modifier une thèse ou ajouter une figure

1. Ajouter les tables utilisées dans la liste de `scripts/copier_donnees_site.py`, puis lancer le script.
2. Dans `index.html`, copier la structure d'une `<figure>` existante (titre, sous-titre avec unité,
   `data-role="graphique"`, lecture, source, tableau).
3. Le code des graphiques d'une thèse est dans `js/theseN.js` (fonction `initTheseN()`, appelée par `js/main.js`).
4. Utiliser les couleurs de `css/style.css` (`couleur("--serie-1")`…) : ne pas écrire de code couleur dans le JS.
