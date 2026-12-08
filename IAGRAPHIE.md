# IAgraphie

Brouillon de la section qui termine le récit de données (charte IA de l'Université de Limoges, section 3).

## Tableau récapitulatif

| Outil (modèle et version) | Nature de l'apport | Prompt principal | Degré (NIA / AIA / GIA) |
|---|---|---|---|
| Claude Code (Claude Opus 5.5, Anthropic) | Rédaction du fichier `CLAUDE.md` et mise en place du journal d'utilisation de l'IA dans `IAGRAPHIE.md` | « Dans le fichier IAgraphie.md, explique l'utilisation de l'IA : fais un résumé de ce qu'on te demande de faire, et écris cette consigne dans un CLAUDE.md pour que tes prochaines utilisations la comprennent. » | GIA _(à valider)_ |
| Claude Code (Claude Opus 5.5, Anthropic) | Préparation de fichiers de données lisibles par source (extrait représentatif d'éCO2mix, retrait des colonnes géographiques), script d'extraction, liens dans les fiches sources, renommage des branches Git | « Pour chacune de vos sources : ayez dans votre repo un fichier de données (ou un extrait représentatif), lisible dans un simple éditeur, et indiquez dans chaque fiche source un lien vers ce fichier. Fais-le dans une nouvelle branche avec un nom normal, et renomme les branches avec des noms compréhensibles. » | AIA _(à valider)_ |

## Journal des utilisations

Résumé, demande par demande, de ce qui a été confié à l'IA.

### 2026-12-07 — Mise en place de l'IAgraphie

- **Demande :** documenter l'utilisation de l'IA dans `IAGRAPHIE.md` en résumant chaque demande, et inscrire cette consigne dans un `CLAUDE.md` pour les sessions suivantes.
- **Ce que l'IA a fait :** création de `CLAUDE.md` (consigne permanente : tenir à jour l'IAgraphie après chaque demande) ; ajout de ce journal et de la première ligne du tableau récapitulatif.
- **Fichiers modifiés :** `CLAUDE.md`, `IAGRAPHIE.md`.
- **Vérification humaine :** relecture du contenu par l'équipe.

### 2026-12-08 — Fichiers de données par source

- **Demande :** suite au mail de l'enseignant (FM), mettre à disposition dans le dépôt un fichier de données pour chaque source (ou un extrait représentatif si la source est trop volumineuse), lisible dans un simple éditeur, et ajouter dans chaque fiche source un lien vers ce fichier ; travailler dans une branche au nom compréhensible et renommer les branches existantes.
- **Ce que l'IA a fait :** script `scripts/extraire_donnees_lisibles.py` qui produit `data/extraits/` à partir de `data/raw/` sans modifier les valeurs : extrait 2022 complet d'éCO2mix (le fichier complet fait 39 Mo), température recopiée en entier, production et parc annuels sans les colonnes `geo_*` (contour GeoJSON de 19 000 caractères par ligne). Ajout d'un `README.md` dans `data/extraits/`, d'une colonne « Fichier lisible » dans le tableau de `SOURCES.md` et d'une rubrique « Fichier de données » dans chaque fiche. Branche `donnees/fichiers-par-source` ; renommage des branches `claude/…` en noms descriptifs.
- **Fichiers modifiés :** `SOURCES.md`, `README.md`, `IAGRAPHIE.md`, `scripts/extraire_donnees_lisibles.py`, `data/extraits/` (README et 4 fichiers CSV).
- **Vérification humaine :** relecture par l'équipe.

## Citations APA

- Anthropic. (2026). _Claude Code_ (Claude Opus 5.5) [Modèle de langage]. https://claude.com/claude-code
