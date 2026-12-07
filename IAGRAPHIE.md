# IAgraphie

Brouillon de la section qui termine le récit de données (charte IA de l'Université de Limoges, section 3).

## Tableau récapitulatif

| Outil (modèle et version) | Nature de l'apport | Prompt principal | Degré (NIA / AIA / GIA) |
|---|---|---|---|
| Claude Code (Claude Opus 5.5, Anthropic) | Rédaction du fichier `CLAUDE.md` et mise en place du journal d'utilisation de l'IA dans `IAGRAPHIE.md` | « Dans le fichier IAgraphie.md, explique l'utilisation de l'IA : fais un résumé de ce qu'on te demande de faire, et écris cette consigne dans un CLAUDE.md pour que tes prochaines utilisations la comprennent. » | GIA _(à valider)_ |
| Claude Code (Claude Opus 5.5, Anthropic) | Script de préparation des données (nettoyage, agrégations, indicateurs calculés, contrôles de cohérence) et dictionnaire des données | « J'ai besoin que tu prennes les données brutes et que tu les processes pour qu'on puisse en faire quelque chose. » | GIA _(à valider)_ |

## Journal des utilisations

Résumé, demande par demande, de ce qui a été confié à l'IA.

### 2026-12-07 — Mise en place de l'IAgraphie

- **Demande :** documenter l'utilisation de l'IA dans `IAGRAPHIE.md` en résumant chaque demande, et inscrire cette consigne dans un `CLAUDE.md` pour les sessions suivantes.
- **Ce que l'IA a fait :** création de `CLAUDE.md` (consigne permanente : tenir à jour l'IAgraphie après chaque demande) ; ajout de ce journal et de la première ligne du tableau récapitulatif.
- **Fichiers modifiés :** `CLAUDE.md`, `IAGRAPHIE.md`.
- **Vérification humaine :** relecture du contenu par l'équipe.

### 2026-12-07 — Préparation des données brutes

- **Demande :** traiter les données brutes pour les rendre exploitables dans les visualisations.
- **Ce que l'IA a fait :** récupération des 8 fichiers bruts ODRÉ (Nouvelle-Aquitaine) et du script de téléchargement depuis la branche où ils avaient été ajoutés ; écriture de `scripts/preparer_donnees.py` (pandas) qui retire les colonnes géographiques, convertit les pas de 30 min éCO2mix en énergie (GWh) agrégée par jour, mois et année, fusionne températures, degrés-jours et facteurs de charge, construit un bilan annuel 2008-2025 (production, parc, consommation, part EnR, taux de couverture, solde exportateur, facteurs de charge), un format long par filière, des profils horaires moyens et le contour GeoJSON ; contrôles de cohérence (bilan production + échanges = consommation, écart avec les bilans RTE < 1,5 %) ; rédaction d'un dictionnaire des données.
- **Fichiers modifiés :** `data/raw/*.csv`, `scripts/telecharger_donnees.sh`, `scripts/preparer_donnees.py`, `data/processed/*` (7 fichiers + `README.md`), `IAGRAPHIE.md`.
- **Vérification humaine :** relecture par l'équipe.

## Citations APA

- Anthropic. (2026). _Claude Code_ (Claude Opus 5.5) [Modèle de langage]. https://claude.com/claude-code
