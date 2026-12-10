# IAgraphie

Brouillon de la section qui termine le récit de données (charte IA de l'Université de Limoges, section 3).

## Tableau récapitulatif

| Outil (modèle et version) | Nature de l'apport | Prompt principal | Degré (NIA / AIA / GIA) |
|---|---|---|---|
| Claude Code (Claude Opus 5.5, Anthropic) | Rédaction du fichier `CLAUDE.md` et mise en place du journal d'utilisation de l'IA dans `IAGRAPHIE.md` | « Dans le fichier IAgraphie.md, explique l'utilisation de l'IA : fais un résumé de ce qu'on te demande de faire, et écris cette consigne dans un CLAUDE.md pour que tes prochaines utilisations la comprennent. » | GIA _(à valider)_ |

## Journal des utilisations

Résumé, demande par demande, de ce qui a été confié à l'IA.

### 2026-12-07 — Mise en place de l'IAgraphie

- **Demande :** documenter l'utilisation de l'IA dans `IAGRAPHIE.md` en résumant chaque demande, et inscrire cette consigne dans un `CLAUDE.md` pour les sessions suivantes.
- **Ce que l'IA a fait :** création de `CLAUDE.md` (consigne permanente : tenir à jour l'IAgraphie après chaque demande) ; ajout de ce journal et de la première ligne du tableau récapitulatif.
- **Fichiers modifiés :** `CLAUDE.md`, `IAGRAPHIE.md`.
- **Vérification humaine :** relecture du contenu par l'équipe.

### 2026-12-10 — Renommage des branches selon leur contenu

- **Demande :** renommer les branches du dépôt d'après ce qui a été fait dedans.
- **Ce que l'IA a fait :** inventaire des branches et de leurs commits. Copie de `claude/clever-lovelace-uhgurq` vers `iagraphie/verification-fichiers-donnees` et de `claude/great-hamilton-u2tbr9` vers `iagraphie/tri-rapide-theses`. Repérage de deux doublons exacts : `claude/charming-volta-r21ye7` (= `donnees/ajout-donnees-brutes-odre`) et `claude/keen-mayer-fwhhtd` (= `donnees/preparation-tables-visualisations`). La suppression des anciens noms `claude/*` a été refusée à la session : elle reste à faire par l'équipe sur GitHub.
- **Fichiers modifiés :** `IAGRAPHIE.md` (aucun fichier de contenu touché ; seules des branches ont été créées).
- **Vérification humaine :** relecture par l'équipe.

### 2026-12-10 — Vérification des fusions dans `main`

- **Demande :** vérifier que toutes les branches sont bien fusionnées dans `main`.
- **Ce que l'IA a fait :** comparaison de chaque branche distante avec `main`, puis fusion d'essai en local (rien n'a été poussé sur `main`). Seules `donnees/ajout-donnees-brutes-odre`, `donnees/sources-energie-odre` et leur doublon `claude/charming-volta-r21ye7` sont fusionnées. Les autres ne le sont pas : `iagraphie/verification-fichiers-donnees` passerait sans conflit ; `donnees/fichiers-par-source` (conflit dans `SOURCES.md`), `donnees/preparation-tables-visualisations` (conflit dans `scripts/telecharger_donnees.sh`), `iagraphie/tri-rapide-theses` et la branche de session (conflits dans `IAGRAPHIE.md`) demandent une résolution. Les deux branches `donnees/*` reposent encore sur `prod-region-annuelle-filiere`, jeu retiré par la décision D-01.
- **Fichiers modifiés :** `IAGRAPHIE.md`.
- **Vérification humaine :** relecture par l'équipe.

## Citations APA

- Anthropic. (2026). _Claude Code_ (Claude Opus 5.5) [Modèle de langage]. https://claude.com/claude-code
