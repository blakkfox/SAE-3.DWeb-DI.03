# IAgraphie

Brouillon de la section qui termine le récit de données (charte IA de l'Université de Limoges, section 3).

## Tableau récapitulatif

| Outil (modèle et version) | Nature de l'apport | Prompt principal | Degré (NIA / AIA / GIA) |
|---|---|---|---|
| Claude Code (Claude Opus 5.5, Anthropic) | Rédaction du fichier `CLAUDE.md` et mise en place du journal d'utilisation de l'IA dans `IAGRAPHIE.md` | « Dans le fichier IAgraphie.md, explique l'utilisation de l'IA : fais un résumé de ce qu'on te demande de faire, et écris cette consigne dans un CLAUDE.md pour que tes prochaines utilisations la comprennent. » | GIA _(à valider)_ |
| Claude Code (Claude Opus 5.5, Anthropic) | Exploration rapide des données et verdict pressenti sur les cinq thèses | « Tu peux me dire déjà très rapidement lesquelles sont dans quel état » | AIA _(à valider)_ |

## Journal des utilisations

Résumé, demande par demande, de ce qui a été confié à l'IA.

### 2026-12-07 — Mise en place de l'IAgraphie

- **Demande :** documenter l'utilisation de l'IA dans `IAGRAPHIE.md` en résumant chaque demande, et inscrire cette consigne dans un `CLAUDE.md` pour les sessions suivantes.
- **Ce que l'IA a fait :** création de `CLAUDE.md` (consigne permanente : tenir à jour l'IAgraphie après chaque demande) ; ajout de ce journal et de la première ligne du tableau récapitulatif.
- **Fichiers modifiés :** `CLAUDE.md`, `IAGRAPHIE.md`.
- **Vérification humaine :** relecture du contenu par l'équipe.

### 2026-12-09 — Vérification de la disponibilité des fichiers de données

- **Demande :** vérifier que chaque source a bien un fichier de données dans le dépôt (ou un extrait représentatif si la source est trop volumineuse), dans un format lisible dans un simple éditeur.
- **Ce que l'IA a fait :** contrôle des trois sources de `SOURCES.md` : présence et suivi git des fichiers dans `data/raw/`, format (CSV texte UTF-8, séparateur `;`), structure (même nombre de colonnes sur toutes les lignes), empreintes SHA-256 identiques à celles des fiches sources. Signalement de deux points de confort de lecture (taille du fichier éCO2mix, colonne de géométrie très longue dans le fichier du parc). Aucune donnée modifiée.
- **Fichiers modifiés :** `IAGRAPHIE.md`.
- **Vérification humaine :** relecture par l'équipe.

### 2026-12-10 — Premier tri rapide des cinq thèses

- **Demande :** dire très rapidement, pour chacune des cinq thèses, si elle semble vraie, fausse ou à nuancer.
- **Ce que l'IA a fait :** calcul exploratoire rapide sur les données brutes (totaux annuels éCO2mix, rapport hiver/été, corrélation consommation–température journalière) et verdict pressenti par thèse. Rien n'a été écrit dans les journaux de décision : ce tri ne remplace pas le cadrage de chaque thèse.
- **Fichiers modifiés :** `IAGRAPHIE.md`.
- **Vérification humaine :** relecture par l'équipe.

## Citations APA

- Anthropic. (2026). _Claude Code_ (Claude Opus 5.5) [Modèle de langage]. https://claude.com/claude-code
