# SAÉ 3.DWeb-DI.03 — Visualisations de données pour le web

BUT2 MMI · parcours DWDI · 2026-2027

Récit de données interactif : 5 thèses sur un territoire, chacune confirmée, réfutée ou nuancée, données à l'appui.

## Équipe

- Matthias Accini
- Thomas Bellevert

**Paquet de thèses :** _(Eau et climat / Énergie / Mobilités et territoire)_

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
├── scripts/              scripts de préparation (reproductibles)
└── site/                 récit de données (site statique, voir site/README.md)
```

## Liens

- Récit en ligne : _(à venir)_
- Voir le site en local : dans VS Code, clic droit sur `site/index.html` → *Open with Live Server* ; ou, depuis la racine du dépôt, `python3 -m http.server 8000`, puis <http://localhost:8000> (redirige vers `site/` ; détails dans [`site/README.md`](site/README.md))
