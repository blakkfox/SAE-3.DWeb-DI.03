# SAÉ 3.DWeb-DI.03 — Visualisations de données pour le web

BUT2 MMI · parcours DWDI · 2026-2027

Récit de données interactif : 5 thèses sur un territoire, chacune confirmée, réfutée ou nuancée, données à l'appui.

## Équipe

- Matthias Accini
- Thomas Bellevert

**Paquet de thèses :** Énergie (électricité en Nouvelle-Aquitaine)

## Arborescence

```
.
├── README.md
├── SOURCES.md            fiches sources (avant la revue de fin de J2)
├── BILAN.md              bilan de prédiction (1 page)
├── IAGRAPHIE.md          brouillon de l'IAgraphie (reprise en fin de récit)
├── decisions/            journaux de décisions
│   ├── DECISIONS.md      index + décisions communes
│   └── these-1.md … these-5.md
├── data/
│   ├── raw/              fichiers bruts téléchargés
│   ├── extraits/         une version lisible par source (liée depuis SOURCES.md)
│   └── processed/        données utilisées par les visualisations
├── requirements.txt      bibliothèques Python des scripts
├── scripts/              scripts de préparation (reproductibles)
└── site/                 récit de données (site statique, voir site/README.md)
```

## Reproduire les données

Depuis la racine du dépôt (Python 3, bibliothèques listées dans `requirements.txt`) :

```bash
python3 -m pip install -r requirements.txt
bash scripts/telecharger_donnees.sh      # fichiers bruts ODRÉ → data/raw/ (facultatif : ils sont déjà dans le dépôt)
python3 scripts/preparer_donnees.py      # data/raw/ → tables communes de data/processed/
python3 scripts/analyser_these1.py       # puis these2, these3, these4 (après these1) et these5
python3 scripts/analyser_these2.py
python3 scripts/analyser_these3.py
python3 scripts/analyser_these4.py
python3 scripts/analyser_these5.py
python3 scripts/justifier_seuils.py      # repères mesurés qui justifient les seuils
python3 scripts/copier_donnees_site.py   # data/processed/ → site/data/
python3 scripts/iagraphie_vers_site.py   # IAGRAPHIE.md → section IAgraphie du site
```

Attention : relancer `telecharger_donnees.sh` récupère la version du jour des données RTE, qui peut avoir été révisée ;
les fichiers bruts du dépôt sont ceux des dates indiquées dans `SOURCES.md` (avec leur empreinte SHA-256).

## Liens

- Récit en ligne : <https://blakkfox.github.io/SAE-3.DWeb-DI.03/> (site hébergé sur GitHub Pages)
- Voir le site en local : dans VS Code, clic droit sur `site/index.html` → *Open with Live Server* ; ou, depuis la racine du dépôt, `python3 -m http.server 8000`, puis <http://localhost:8000> (redirige vers `site/` ; détails dans [`site/README.md`](site/README.md))
