# IAgraphie

Brouillon de la section qui termine le récit de données (charte IA de l'Université de Limoges, section 3).

## Tableau récapitulatif

| Outil (modèle et version) | Nature de l'apport | Prompt principal | Degré (NIA / AIA / GIA) |
|---|---|---|---|
| Claude Code (Claude Opus 5.5, Anthropic) | Rédaction du fichier `CLAUDE.md` et mise en place du journal d'utilisation de l'IA dans `IAGRAPHIE.md` | « Dans le fichier IAgraphie.md, explique l'utilisation de l'IA : fais un résumé de ce qu'on te demande de faire, et écris cette consigne dans un CLAUDE.md pour que tes prochaines utilisations la comprennent. » | GIA _(à valider)_ |
| Claude Code (Claude Opus 5.5, Anthropic) | Exploration rapide des données et verdict pressenti sur les cinq thèses | « Tu peux me dire déjà très rapidement lesquelles sont dans quel état » | AIA _(à valider)_ |
| Claude Code (Claude Opus 5.5, Anthropic) | Préparation de fichiers de données lisibles par source (extrait représentatif d'éCO2mix, retrait des colonnes géographiques), script d'extraction, liens dans les fiches sources, renommage des branches Git | « Pour chacune de vos sources : ayez dans votre repo un fichier de données (ou un extrait représentatif), lisible dans un simple éditeur, et indiquez dans chaque fiche source un lien vers ce fichier. Fais-le dans une nouvelle branche avec un nom normal, et renomme les branches avec des noms compréhensibles. » | AIA _(à valider)_ |
| Claude Code (Claude Opus 5.5, Anthropic) | Script de préparation des données (nettoyage, agrégations, indicateurs calculés, contrôles de cohérence) et dictionnaire des données | « J'ai besoin que tu prennes les données brutes et que tu les processes pour qu'on puisse en faire quelque chose. » | GIA _(à valider)_ |
| Claude Code (Claude Opus 5.5, Anthropic) | Recherche et remplacement d'une source de données (température régionale → départementale), adaptation des scripts, de la fiche source et des tables préparées | « La source n°2 sur la météo fait une moyenne sur la Nouvelle-Aquitaine entière. Est-ce que tu pourrais me la remplacer par une qui a des moyennes par département ? » | AIA _(à valider)_ |
| Claude Code (Claude Opus 5.5, Anthropic) | Contrôle de l'alignement temporel des sources (changements d'heure, période commune, parc moyen) et correction du script de préparation | « Thomas a ajouté un nouveau type de donnée, tu peux les process et vérifie bien la temporalité par rapport aux autres données, fais en sorte que tout soit nickel pour les utiliser plus tard » | AIA _(à valider)_ |
| Claude Code (Claude Opus 5.5, Anthropic) | Analyse d'une thèse : cadrage et critères de verdict, pronostic, script de calcul (bilans contrefactuels, décomposition, pas de 30 min), verdict proposé dans le journal de décisions | « Ok maintenant les données sont normalement toutes processed. On va commencer à répondre aux thèses proposées. Commençons par la thèse 1 » | GIA _(à valider)_ |
| Claude Code (Claude Opus 5.5, Anthropic) | Analyse d'une thèse avec seuil de décision : choix et justification du seuil, indicateurs, test de sensibilité du verdict au seuil, verdict proposé | « Peux-tu nous faire la deuxième thèse ? Pense au facteur de seuil pour valider ou non la thèse. Si on bouge un peu ce seuil, est-ce que la thèse est toujours validée ou non ? » | GIA _(à valider)_ |
| Claude Code (Claude Opus 5.5, Anthropic) | Construction du socle du site (structure HTML, styles, chargement des données, composants communs) et des visualisations des thèses 1 et 2 (deux en D3 sur mesure avec interactions, quatre en Observable Plot), selon les exigences techniques du sujet | « On va commencer à construire le site où on va y mettre les thèses avec les graphiques qui leur correspondent. Déjà construis la base utilisable du site, dans un dossier /site. » puis les exigences techniques (visualisations sur mesure, interaction, honnêteté graphique, accessibilité) | GIA _(à valider)_ |
| Claude Code (Claude Opus 5.5, Anthropic) | Navigation du site par onglets (une thèse affichée à la fois) et refonte visuelle (en-tête, menu, cartes, mise en forme) | « Quand on arrive sur le site on est bien sur thèse 1, par contre quand on clique sur thèse 2 dans le menu ça enlève la thèse 1 et fais apparaitre l'autre. Et de plus bien que le site soit majoritairement informatif on aimerait qu'il soit un peu plus joli » | AIA _(à valider)_ |
| Claude Code (Claude Opus 5.5, Anthropic) | Analyse d'une thèse de relation entre deux grandeurs : proposition d'énoncé, modèle statistique en coude (température de bascule estimée, correction du jour de la semaine et des fériés), test « à saison égale », sensibilité du verdict aux seuils, verdict proposé, puis section du site (nuage de points D3 avec curseur de bascule et deux figures Plot) | « fait la thèse 3 » | GIA _(à valider)_ |
| Claude Code (Claude Opus 5.5, Anthropic) | Analyse d'une thèse causale sur une année : proposition d'énoncé, comparaison à plusieurs « années normales » (dont la plus défavorable), décomposition du solde et contrefactuels (nécessité, suffisance, autres causes), calendrier mensuel, sensibilité aux seuils, verdict proposé, puis section du site (cascade D3 avec choix de la référence et « et si », deux figures Plot) | « Ok on passe à la thèse 4 » | GIA _(à valider)_ |
| Claude Code (Claude Opus 5.5, Anthropic) | Analyse d'une thèse de tendance : proposition d'énoncé, décomposition exacte de la hausse (parc × facteur de charge, en logarithmes), variantes de bornes, contrefactuels, contrôle du parc par une deuxième mesure (taux de charge éCO2mix), sensibilité aux seuils, verdict proposé, puis section du site (indices D3 avec choix des années et panneau de décomposition, deux figures Plot) | « fais la thèse 5 » | GIA _(à valider)_ |
| Claude Code (Claude Opus 5.5, Anthropic) | Audit critique des thèses (cohérence des règles de verdict, critères statistiques, affirmations du site), corrections et justification chiffrée des verdicts (intervalles par bootstrap, repères mesurés) | « fait un audit de nos thèses et dis moi ce qui ne va pas » ; « garde les verdicts qu'on a déjà, cependant utilise les données et tout pour tout justifier » | AIA _(à valider)_ |
| Claude Code (Claude Opus 5.5, Anthropic) | Contrôle du dépôt point par point face au sujet (livrables, journaux, historique Git, reproductibilité, site sur ordinateur et mobile), puis mise en conformité : section IAgraphie du site générée par script, correctif d'affichage mobile, faits tirés des journaux pour le bilan, documentation de la chaîne de scripts ; regroupement dans l'IAgraphie de tout ce qui relève de l'IA | « voici le sujet regarde si on est tout nickel et dis moi ce qui ne va pas » ; « Corriger ces points » ; « pour IAgraphie regarde tous les fichiers et tout ce qui touche à ce que fait l'IA tu mets dedans » | AIA _(à valider)_ |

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

### 2026-12-08 — Fichiers de données par source

- **Demande :** suite au mail de l'enseignant (FM), mettre à disposition dans le dépôt un fichier de données pour chaque source (ou un extrait représentatif si la source est trop volumineuse), lisible dans un simple éditeur, et ajouter dans chaque fiche source un lien vers ce fichier ; travailler dans une branche au nom compréhensible et renommer les branches existantes.
- **Ce que l'IA a fait :** script `scripts/extraire_donnees_lisibles.py` qui produit `data/extraits/` à partir de `data/raw/` sans modifier les valeurs : extrait 2022 complet d'éCO2mix (le fichier complet fait 39 Mo), température recopiée en entier, production et parc annuels sans les colonnes `geo_*` (contour GeoJSON de 19 000 caractères par ligne). Ajout d'un `README.md` dans `data/extraits/`, d'une colonne « Fichier lisible » dans le tableau de `SOURCES.md` et d'une rubrique « Fichier de données » dans chaque fiche. Branche `donnees/fichiers-par-source` ; renommage des branches `claude/…` en noms descriptifs.
- **Fichiers modifiés :** `SOURCES.md`, `README.md`, `IAGRAPHIE.md`, `scripts/extraire_donnees_lisibles.py`, `data/extraits/` (README et 3 fichiers CSV).
- **Vérification humaine :** relecture par l'équipe.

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

### 2026-12-10 — Fusion de toutes les branches dans `main`

- **Demande :** fusionner dans `main` toutes les branches qui ne l'étaient pas.
- **Ce que l'IA a fait :** fusion de `iagraphie/verification-fichiers-donnees`, `iagraphie/tri-rapide-theses` et de la branche de session (conflits du journal résolus en gardant toutes les entrées par ordre de date). Fusion de `donnees/fichiers-par-source` en gardant les fiches détaillées de `main` et en y ajoutant la rubrique « Fichier de données » ; l'extrait de `prod-region-annuelle-filiere` (jeu écarté par D-01) est retiré du script, de `data/extraits/` et de son README. Fusion de `donnees/preparation-tables-visualisations` adaptée à D-01 : les 5 fichiers bruts écartés ne sont pas repris, `scripts/telecharger_donnees.sh` reste celui de `main`, et `scripts/preparer_donnees.py` calcule désormais le bilan annuel à partir des sommes éCO2mix (2013 → 2025) et du parc installé, sans facteurs de charge mensuels ODRÉ ; le contour GeoJSON est pris dans le fichier du parc. Tables de `data/processed/` régénérées (contrôle : production − consommation = −échanges à 0,11 % près) et README mis à jour, notamment sur les bioénergies comptées en entier dans les EnR.
- **Fichiers modifiés :** `IAGRAPHIE.md`, `SOURCES.md`, `scripts/extraire_donnees_lisibles.py`, `scripts/preparer_donnees.py`, `data/extraits/` (README et 3 fichiers CSV), `data/processed/` (7 fichiers et README).
- **Vérification humaine :** relecture par l'équipe, en particulier le nouveau calcul de `bilan_annuel.csv`.

### 2026-12-10 — Température départementale au lieu de régionale (source 2)

- **Demande :** remplacer la source 2 (température quotidienne, une seule moyenne pour toute la Nouvelle-Aquitaine) par une source donnant des moyennes par département.
- **Ce que l'IA a fait :** choix du jeu ODRÉ `temperature-quotidienne-departementale` (même producteur, Weathernews France), téléchargé pour les 12 départements de la région ; contrôle du fichier (2018 → 2026, aucun jour manquant, cohérence `tmin` / `tmax` / `tmoy`, écarts entre départements). Adaptation de `scripts/telecharger_donnees.sh` (filtre par départements), de `scripts/extraire_donnees_lisibles.py` et de `scripts/preparer_donnees.py` : la température « région » de la jointure avec éCO2mix devient la moyenne simple des 12 départements, et une nouvelle table `temperature_departements_mensuelle.csv` garde les valeurs par département. Réécriture de la fiche source 2, ajout de la décision D-02, mise à jour des README de données. Point signalé : la série commence en 2018 (et non 2016), la thèse 3 porte donc sur 2018-2025 ; la pondération de la moyenne (simple ou par population) reste à valider.
- **Fichiers modifiés :** `SOURCES.md`, `decisions/DECISIONS.md`, `IAGRAPHIE.md`, `scripts/telecharger_donnees.sh`, `scripts/extraire_donnees_lisibles.py`, `scripts/preparer_donnees.py`, `data/raw/` (fichier de température remplacé), `data/extraits/` (fichier de température remplacé, README), `data/processed/` (`eco2mix_journalier.csv`, `eco2mix_mensuel.csv`, nouveau `temperature_departements_mensuelle.csv`, README).
- **Vérification humaine :** relecture par l'équipe, en particulier le choix de la moyenne non pondérée (D-02).

### 2026-12-10 — Fusion de la température départementale dans `main`

- **Demande :** fusionner dans `main` la branche contenant le remplacement de la source 2.
- **Ce que l'IA a fait :** vérification que `main` n'avait pas reçu de nouveaux commits, puis fusion de `claude/vigilant-bell-bh7k15` dans `main` sans conflit et envoi sur GitHub.
- **Fichiers modifiés :** `IAGRAPHIE.md`.
- **Vérification humaine :** relecture par l'équipe.

### 2026-12-10 — Vérification de la présence des données sur GitHub

- **Demande :** un équipier ne voit pas les données sur GitHub ; vérifier si c'est normal.
- **Ce que l'IA a fait :** contrôle sur GitHub (branche `main`, branche par défaut) : les fichiers de `data/raw/`, `data/extraits/` et `data/processed/` sont bien présents, y compris la nouvelle température départementale. Causes probables côté équipier : dépôt local non mis à jour (`git pull`), autre branche consultée, ou aperçu GitHub indisponible pour le fichier éCO2mix de 40 Mo. Aucune donnée modifiée.
- **Fichiers modifiés :** `IAGRAPHIE.md`.
- **Vérification humaine :** relecture par l'équipe.

### 2026-12-10 — Traitement de la température départementale et contrôle de la temporalité

- **Demande :** traiter le nouveau type de donnée (température par département) et vérifier sa temporalité par rapport aux autres sources, pour que tout soit prêt à l'usage.
- **Ce que l'IA a fait :** d'abord, recherche sur GitHub d'un éventuel autre jeu ajouté par Thomas (branches, pull requests, forks) : aucun ; le nouveau type de donnée est donc la température départementale déjà présente dans `main`. Contrôle de ce fichier : 12 départements chaque jour, aucun jour manquant ni doublon, du 01/01/2018 au 30/11/2026. Contrôle d'éCO2mix : RTE force 48 demi-heures par jour local, donc une heure est **dupliquée** au passage à l'heure d'été et une heure **manque** au passage à l'heure d'hiver. Les totaux de ces 27 jours étaient faux d'environ 4 %. `scripts/preparer_donnees.py` recale maintenant la série sur l'horodatage UTC (doublons retirés, heure manquante interpolée), puis la reconvertit en heure de Paris : ces jours comptent 46 ou 50 demi-heures, et un jour éCO2mix correspond au même jour calendaire que la température. Ajouts : colonnes `jour_complet`, `mois_complet`, `nb_pas_interpoles` ; `annee_complete` calculé d'après le nombre exact de demi-heures ; dans `bilan_annuel.csv`, climat de l'année (`tmoy`, DJU, 2018 → 2025 seulement) et parc moyen de l'année (31/12 de N-1 et de N), utilisé désormais pour les facteurs de charge, comme le recommandait la fiche source 3. Le script vérifie l'alignement à chaque exécution (période commune électricité × température : 2018 → 2025). Tables régénérées. Effet : totaux annuels inchangés à 0,005 % près ; facteurs de charge en hausse, par exemple solaire 2025 : 12,6 → 13,8 %. Documentation : README des données (tableau de couverture temporelle) et fiches sources 1, 2 et 3.
- **Fichiers modifiés :** `scripts/preparer_donnees.py`, `data/processed/` (`bilan_annuel.csv`, `production_annuelle_long.csv`, `eco2mix_journalier.csv`, `eco2mix_mensuel.csv`, `eco2mix_annuel.csv`, `profil_horaire.csv`, `README.md`), `SOURCES.md`, `IAGRAPHIE.md`.
- **Vérification humaine :** relecture par l'équipe, en particulier le passage au parc moyen pour les facteurs de charge et la fenêtre de mesure de `date_obs` (non documentée par le producteur).

### 2026-12-10 — Fusion du contrôle de la temporalité dans `main`

- **Demande :** fusionner dans `main` la branche du contrôle de la temporalité.
- **Ce que l'IA a fait :** fusion de `claude/bold-noether-aa0pfs` dans `main` (aucun conflit, `main` n'avait pas bougé depuis), puis relance de `scripts/preparer_donnees.py` pour vérifier que les tables fusionnées sont identiques à celles que produit le script et que les contrôles temporels passent.
- **Fichiers modifiés :** `IAGRAPHIE.md` (fusion : voir l'entrée précédente).
- **Vérification humaine :** relecture par l'équipe.

### 2026-12-10 — Fusion de la note « présence des données sur GitHub » dans `main`

- **Demande :** ajouter aussi dans `main` la note IAgraphie laissée par une autre session sur `claude/vigilant-bell-bh7k15`.
- **Ce que l'IA a fait :** fusion de cette branche dans `main` ; conflit dans `IAGRAPHIE.md` résolu en gardant toutes les entrées, par ordre chronologique. Aucun autre fichier touché.
- **Fichiers modifiés :** `IAGRAPHIE.md`.
- **Vérification humaine :** relecture par l'équipe.

### 2026-12-10 — Suppression des branches `claude/*` déjà fusionnées

- **Demande :** supprimer les branches `claude/*` déjà fusionnées dans `main`.
- **Ce que l'IA a fait :** contrôle que les 7 branches `claude/*` du dépôt sont entièrement contenues dans `main` (`charming-volta-r21ye7`, `clever-lovelace-uhgurq`, `cool-galileo-iwv1qd`, `great-hamilton-u2tbr9`, `keen-mayer-fwhhtd`, `vigilant-bell-bh7k15` et la branche de session `bold-noether-aa0pfs`) : c'est le cas, aucun travail ne serait perdu. La suppression a été refusée à la session, par git (erreur 403) puis par ses permissions : elle reste à faire par l'équipe sur GitHub.
- **Fichiers modifiés :** `IAGRAPHIE.md`.
- **Vérification humaine :** relecture par l'équipe.

### 2026-12-10 — Thèse 1 : export d'électricité et EnR

- **Demande :** commencer à répondre aux thèses, en commençant par la thèse 1 (« La Nouvelle-Aquitaine exporte de l'électricité grâce à ses énergies renouvelables », formulation confirmée par l'utilisateur, l'énoncé n'étant pas écrit dans le dépôt).
- **Ce que l'IA a fait :** rédaction dans `decisions/these-1.md`, avant tout calcul, du cadrage, des critères de verdict (C1 à C6 : export, suffisance et nécessité des EnR, rôle du nucléaire, origine de la hausse de l'export, pas de 30 min), du choix des données et des visualisations, et du pronostic (commit séparé). Écriture de `scripts/analyser_these1.py` (bilans contrefactuels « sans EnR » / « sans nucléaire », décomposition 2013 → 2025, parts de temps en export au pas de 30 min) qui produit quatre tables `these1_*.csv`. Résultat : la région exporte 12 années sur 13 ; sans nucléaire elle importerait toujours, sans EnR elle importerait 8 années sur 13 ; les EnR font toute la hausse de l'export. Verdict proposé « nuancée », avec une modification de la règle de verdict signalée (T1-05). Mise à jour du bilan de prédiction et du README des données.
- **Fichiers modifiés :** `decisions/these-1.md`, `scripts/analyser_these1.py`, `data/processed/these1_bilans_annuels.csv`, `data/processed/these1_decomposition.csv`, `data/processed/these1_pas30_annuel.csv`, `data/processed/these1_mois_heure.csv`, `data/processed/README.md`, `BILAN.md`, `IAGRAPHIE.md`.
- **Vérification humaine :** relecture par l'équipe, en particulier le verdict (T1-05), la méthode contrefactuelle et le choix de la librairie de visualisation.

### 2026-12-11 — Fusion de la thèse 1 dans `main`

- **Demande :** fusionner dans `main` le travail sur la thèse 1.
- **Ce que l'IA a fait :** fusion de `claude/amazing-maxwell-pyfc2p` dans `main` ; un seul conflit, dans `IAGRAPHIE.md`, résolu en gardant toutes les entrées par ordre chronologique. Relance de `scripts/analyser_these1.py` pour vérifier que les tables `these1_*.csv` fusionnées sont identiques à celles que produit le script.
- **Fichiers modifiés :** `IAGRAPHIE.md` (fusion : voir l'entrée « Thèse 1 : export d'électricité et EnR »).
- **Vérification humaine :** relecture par l'équipe.

### 2026-12-12 — Thèse 2 : consommation d'hiver et d'été, seuil de décision

- **Demande :** traiter la thèse 2 en pensant au seuil qui permet de valider ou non la thèse, et dire si elle reste validée quand on bouge un peu ce seuil.
- **Ce que l'IA a fait :** l'énoncé n'étant pas écrit dans le dépôt, formulation proposée d'après `SOURCES.md` : « La Nouvelle-Aquitaine consomme nettement plus d'électricité en hiver qu'en été » (à confirmer). Rédaction dans `decisions/these-2.md`, avant calcul (commit séparé), du cadrage : saisons météorologiques, comparaison de consommations moyennes par jour, seuil principal S = 1,25 pour « nettement », marge de 0,10, quatre indicateurs (saisons, semestres, mois max / min, pointes) et une mesure jour par jour, règle de verdict et pronostic. Écriture de `scripts/analyser_these2.py`, qui produit quatre tables `these2_*.csv`, dont un balayage des seuils de 1,00 à 2,00. Résultat : l'hiver consomme 41 % à 60 % de plus que l'été, 13 années sur 13 ; l'indicateur principal reste validé chaque année jusqu'au seuil 1,41 ; le verdict ne change pas entre 1,15 et 1,35 et devient défavorable vers 1,45-1,50. Réserve : en semestres, le rapport tombe à 1,24 en 2022. Verdict proposé « confirmée », avec la lecture stricte (« nuancée ») signalée (T2-04). Mise à jour du bilan de prédiction et du README des données.
- **Fichiers modifiés :** `decisions/these-2.md`, `scripts/analyser_these2.py`, `data/processed/these2_saisons.csv`, `data/processed/these2_sensibilite_seuil.csv`, `data/processed/these2_mois_moyen.csv`, `data/processed/these2_jours.csv`, `data/processed/README.md`, `BILAN.md`, `IAGRAPHIE.md`.
- **Vérification humaine :** relecture par l'équipe, en particulier l'énoncé retenu, le choix du seuil 1,25 et le verdict (T2-04).

### 2026-12-14 — Fusion de la thèse 2 dans `main`

- **Demande :** fusionner dans `main` le travail sur la thèse 2.
- **Ce que l'IA a fait :** vérification que `main` n'avait pas reçu de nouveaux commits depuis la thèse 1 et relance de `scripts/analyser_these2.py` (tables `these2_*.csv` identiques à celles du dépôt), puis fusion de `claude/great-babbage-m8c86v` dans `main`, sans conflit, et envoi sur GitHub.
- **Fichiers modifiés :** `IAGRAPHIE.md` (fusion : voir l'entrée « Thèse 2 : consommation d'hiver et d'été, seuil de décision »).
- **Vérification humaine :** relecture par l'équipe.

### 2026-12-14 — Socle du site et graphiques des thèses 1 et 2

- **Demande :** construire la base utilisable du site qui présentera les thèses et leurs graphiques, dans un dossier `site/`, en respectant les exigences techniques du sujet (au moins deux visualisations sur mesure en D3 / SVG, au moins une interaction qui sert la démonstration, honnêteté graphique, accessibilité : palette lisible par les daltoniens, clavier, alternative textuelle).
- **Ce que l'IA a fait :** site statique sans compilation : `index.html` (en-tête, sommaire, une section par thèse, méthode et sources, emplacement de l'IAgraphie), `css/style.css` (mise en page, mode clair et sombre, couleurs en variables), `js/commun.js` (formats français, chargement des CSV, infobulle, tableaux de données, légendes), `js/these1.js`, `js/these2.js`, `js/main.js`. Six figures : **1.1 en D3** (production empilée par filière et consommation ; cases à cocher pour retirer des filières et voir si la région exporterait encore, échelle fixe), 1.2 en Plot (soldes réel / sans EnR / sans nucléaire), 1.3 en Plot (carte de chaleur mois × heure avec choix de l'année et de l'indicateur), 2.1 en Plot (saisonnalité), **2.2 en D3** (rapport hiver / été avec curseur de seuil, ligne de seuil déplaçable, choix de l'indicateur et courbe de sensibilité liée ; affiche le verdict de la règle fixée avant calcul), 2.3 en Plot (distribution des jours d'hiver et d'été). Chaque figure a unité, source, période, phrase de lecture, description pour lecteur d'écran et tableau de données ; barres et points D3 atteignables au clavier. Palette des filières passée au validateur de daltonisme (clair et sombre). D3 v7.9.2 et Observable Plot v0.6.19 copiés dans `site/vendor/` ; script `scripts/copier_donnees_site.py` qui recopie les tables utilisées dans `site/data/`. Vérification dans Chromium (ordinateur, mobile, mode sombre) : aucune erreur, chiffres affichés identiques à ceux des journaux de décisions. Thèses 3 à 5 : emplacements prêts, énoncés à venir. Décision D-03 (socle technique) proposée.
- **Fichiers modifiés :** `site/` (`index.html`, `README.md`, `css/style.css`, `js/main.js`, `js/commun.js`, `js/these1.js`, `js/these2.js`, `data/` (7 CSV copiés), `vendor/` (D3, Plot, licences) ; `site/.gitkeep` supprimé), `scripts/copier_donnees_site.py`, `decisions/DECISIONS.md`, `README.md`, `IAGRAPHIE.md`.
- **Vérification humaine :** relecture par l'équipe, en particulier le choix D3 + Observable Plot (D-03), les textes du récit (titre, chapô, phrases de lecture) et les énoncés des thèses 1 et 2 encore à confirmer.

### 2026-12-14 — Thèse 2 : graphique du seuil rendu plus lisible

- **Demande :** l'utilisateur ne comprenait pas le graphique n° 2 de la thèse 2 (rapport hiver / été et seuil).
- **Ce que l'IA a fait :** diagnostic des obstacles à la lecture : rapport sans unité (1,45), quatre « indicateurs » au nom technique, courbe de sensibilité en escalier difficile à interpréter. Refonte de la figure 2.2 (toujours en D3, mêmes données) : écart exprimé en **% de plus en hiver** (1,45 → +45 %), ce qui permet un axe à partir de 0 ; une barre par année, pleine si l'année dépasse le seuil, vide sinon ; curseur « “nettement plus” = au moins +X % » ; à la place de la courbe en escalier, un compteur « X / 13 années » et une bande des seuils de 0 à +100 % qui montre où la thèse tient toutes les années, certaines ou aucune, avec un repère sur le seuil choisi ; menu des comparaisons reformulé en langage courant. Titre, sous-titre, phrase de lecture, résumé de la thèse et tableau de données repassés en pourcentages. Vérification dans Chromium (ordinateur et mobile, clavier) : chiffres identiques à ceux du journal de la thèse 2 (8 années sur 13 au seuil +45 %, verdict « nuancée »).
- **Fichiers modifiés :** `site/index.html`, `site/js/these2.js`, `site/css/style.css`, `site/README.md`, `IAGRAPHIE.md`.
- **Vérification humaine :** relecture par l'équipe ; tester la compréhension du graphique auprès d'une personne extérieure au projet.

### 2026-12-14 — Site : une thèse à la fois et habillage visuel

- **Demande :** à l'arrivée, n'afficher que la thèse 1 ; un clic sur une thèse du menu doit remplacer la thèse affichée au lieu de faire défiler la page ; rendre le site plus joli tout en restant informatif.
- **Ce que l'IA a fait :** navigation par onglets dans `main.js` (une seule section visible, pilotée par l'ancre de l'adresse pour garder les liens partageables et le bouton « Précédent » du navigateur ; focus placé sur le titre pour les lecteurs d'écran ; sans JavaScript, tout reste affiché), liens « Précédent / Suivant » en bas de chaque section ; refonte du style : en-tête en dégradé bleu avec chiffres clés, menu en pastilles numérotées avec onglet actif, figures en cartes ombrées, verdicts et encadrés « En résumé » mis en valeur, apparition douce (désactivée si l'utilisateur limite les animations), pied de page assorti. Couleurs des graphiques inchangées (palette vérifiée pour le daltonisme). Vérifié dans un navigateur : les graphiques de la thèse 2 se redessinent à la bonne largeur quand on l'affiche.
- **Fichiers modifiés :** `site/index.html`, `site/js/main.js`, `site/css/style.css`, `IAGRAPHIE.md`.
- **Vérification humaine :** relecture par l'équipe.

### 2026-12-14 — Thèse 2 : explication des façons de comparer

- **Demande :** l'utilisateur ne comprenait pas les « comparaisons » proposées dans le graphique du seuil de la thèse 2.
- **Ce que l'IA a fait :** explication des quatre comparaisons (hiver contre été, 6 mois froids contre 6 mois chauds, mois le plus contre le moins consommateur, pic d'hiver contre pic d'été) et de leur raison d'être (vérifier que le verdict ne dépend pas du découpage de l'année). Dans la figure 2.2 : menu renommé « Façon de comparer » avec des libellés en langage courant, phrase « Pourquoi plusieurs façons ? », et texte qui explique la comparaison choisie avec son résultat de 2013 à 2025 (calculé à partir des données) ; phrase de lecture précisée.
- **Fichiers modifiés :** `site/index.html`, `site/js/these2.js`, `site/css/style.css`, `IAGRAPHIE.md`.
- **Vérification humaine :** relecture par l'équipe.

### 2026-12-15 — Thèse 3 : froid et consommation d'électricité

- **Demande :** « fait la thèse 3 ».
- **Ce que l'IA a fait :** l'énoncé n'étant pas écrit dans le dépôt, formulation proposée d'après `SOURCES.md` et le chapô du site : « Plus il fait froid, plus la Nouvelle-Aquitaine consomme d'électricité » (à confirmer). Rédaction dans `decisions/these-3.md`, avant calcul (commit séparé), du cadrage : pas journalier 2018-2025, modèle en coude (pente sous une température de bascule cherchée dans les données, pente de climatisation au-dessus, jours de la semaine et fériés en ajustement), cinq critères et leurs seuils (corrélation ≥ 0,70, pente ≥ 1 %/°C chaque année, effet à mois égal, ≥ 50 % des jours concernés, chaleur ≤ 1/3 du froid), pronostic. Écriture de `scripts/analyser_these3.py` (numpy, sans bibliothèque statistique) qui produit cinq tables `these3_*.csv`, dont la sensibilité du verdict à la bascule et aux seuils, et un contrôle sur 2026. Résultat : bascule à 15,5 °C, +5,7 GWh/jour par degré en moins (5 %/°C), 58 % des jours concernés, effet présent à l'intérieur de chaque mois d'hiver ; verdict proposé « confirmée », avec la réserve de l'été (la chaleur fait remonter la consommation, de plus en plus en 2024-2025). Section du site : figure 3.1 en D3 (nuage de 2 922 jours, curseur et ligne déplaçable de la bascule, vue liée part des jours / pente / R² / bande des verdicts, année mise en avant, jours de contrôle 2026, tranches de 2 °C au clavier), figures 3.2 et 3.3 en Observable Plot, phrases de lecture, sources et tableaux. Vérification dans Chromium (ordinateur, mobile, mode sombre) : aucune erreur, chiffres identiques au journal. Mise à jour du bilan de prédiction et des README.
- **Fichiers modifiés :** `decisions/these-3.md`, `scripts/analyser_these3.py`, `scripts/copier_donnees_site.py`, `data/processed/these3_jours.csv`, `data/processed/these3_bascules.csv`, `data/processed/these3_annees.csv`, `data/processed/these3_mois.csv`, `data/processed/these3_sensibilite_seuils.csv`, `data/processed/README.md`, `site/index.html`, `site/js/these3.js`, `site/js/main.js`, `site/data/` (4 CSV copiés), `site/README.md`, `BILAN.md`, `IAGRAPHIE.md`.
- **Vérification humaine :** relecture par l'équipe, en particulier l'énoncé retenu, les seuils de décision (T3-01), le verdict (T3-04) et la compréhension de la figure 3.1 par une personne extérieure au projet.

### 2026-12-16 — Thèse 1 : retrait de la carte de chaleur ; menu avec la thèse 3

- **Demande :** retirer le 3e graphique de la thèse 1 (carte de chaleur mois × heure), qui ne plaît pas à l'équipe, et ne garder que les deux premiers ; la thèse 3 est désormais en ligne.
- **Ce que l'IA a fait :** suppression de la figure 1.3 du site (HTML, code JavaScript, copie de `these1_mois_heure.csv` dans `site/data/`) et des mentions correspondantes dans `site/README.md` ; la table reste dans `data/processed/` car elle sert au critère C6 du journal de décisions. Vérification que la thèse 3 s'affiche bien dans le système d'onglets ; menu raccourci (« Méthode ») pour que les six onglets tiennent sur une ligne, avec défilement horizontal sur petit écran.
- **Fichiers modifiés :** `site/index.html`, `site/js/these1.js`, `site/css/style.css`, `site/README.md`, `site/data/these1_mois_heure.csv` (supprimé), `scripts/copier_donnees_site.py`, `IAGRAPHIE.md`.
- **Vérification humaine :** relecture par l'équipe.

### 2026-12-16 — Thèse 2 : titre du 3e graphique reformulé

- **Demande :** reformuler le 3e graphique de la thèse 2, dont le titre (« Les jours d'hiver et les jours d'été se chevauchent-ils ? ») n'était pas compris.
- **Ce que l'IA a fait :** nouveau titre sous forme de question simple (« Un jour d'hiver consomme-t-il presque toujours plus qu'un jour d'été ? ») ; sous-titre qui explique comment lire les barres (tranches de 5 GWh, gauche = peu, droite = beaucoup, hiver en haut, été en bas) ; phrase de lecture sans le mot « distribution », qui renvoie à la ligne pointillée ; annotation « record de l'été : 120,6 GWh ». Données et graphique inchangés.
- **Fichiers modifiés :** `site/index.html`, `site/js/these2.js`, `IAGRAPHIE.md`.
- **Vérification humaine :** relecture par l'équipe.

### 2026-12-16 — Thèse 4 : 2022, import et chute du nucléaire

- **Demande :** « Ok on passe à la thèse 4 ».
- **Ce que l'IA a fait :** l'énoncé n'étant pas écrit dans le dépôt, formulation proposée d'après `SOURCES.md` : « En 2022, la Nouvelle-Aquitaine a dû importer de l'électricité à cause de la chute de sa production nucléaire » (à confirmer). Rédaction dans `decisions/these-4.md`, avant calcul (commit séparé), du cadrage : 2022 comparée à la médiane des 12 autres années et à cinq références de contrôle, cinq critères (import ≥ 1 % de la consommation, nucléaire ≥ 25 % sous la médiane, nécessité, part du nucléaire ≥ 2/3 de la bascule, aucune autre cause suffisante), pronostic signalé comme non aveugle (2022 déjà repérée par la thèse 1). Écriture de `scripts/analyser_these4.py` qui produit cinq tables `these4_*.csv` (cascades, contrefactuels, calendrier mensuel, sensibilité). Résultat : import de 6,3 TWh (15 %), nucléaire −47,5 % à parc constant, la chute explique 123 % de la bascule (82 à 181 % selon la référence), avec un nucléaire normal la région aurait exporté 13,5 TWh ; la crise dure de novembre 2021 à mars 2023. Écart au plan corrigé et consigné (T4-04) : la référence « la plus défavorable » avait été codée autrement que prévu ; remise conforme, la variante plus sévère gardée hors règle de verdict (67 %). Verdict proposé « confirmée ». Section du site : figure 4.1 en D3 (cascade du solde avec choix de l'« année normale », bouton « et si le nucléaire avait produit normalement ? », vue liée de la part due au nucléaire face au seuil), figures 4.2 et 4.3 en Observable Plot, phrases de lecture, sources, tableaux ; onglet renommé « En 2022 ». Vérification dans Chromium (ordinateur, mobile, mode sombre) : aucune erreur, chiffres identiques au journal. Mise à jour du bilan de prédiction et des README.
- **Fichiers modifiés :** `decisions/these-4.md`, `scripts/analyser_these4.py`, `scripts/copier_donnees_site.py`, `data/processed/these4_annees.csv`, `data/processed/these4_references.csv`, `data/processed/these4_contrefactuels.csv`, `data/processed/these4_mois.csv`, `data/processed/these4_sensibilite.csv`, `data/processed/README.md`, `site/index.html`, `site/js/these4.js`, `site/js/main.js`, `site/css/style.css`, `site/data/` (3 CSV copiés), `site/README.md`, `BILAN.md`, `IAGRAPHIE.md`.
- **Vérification humaine :** relecture par l'équipe, en particulier l'énoncé retenu, le choix de la médiane comme « année normale », le verdict (T4-05) et la compréhension de la cascade (figure 4.1) par une personne extérieure au projet. Le contexte des arrêts de réacteurs (corrosion sous contrainte) n'est pas affirmé dans le récit : à sourcer (ASN, EDF) si l'équipe veut l'ajouter.

### 2026-12-16 — Thèse 2 : copie du 3e graphique avec les axes inversés

- **Demande :** « prends le dernier graphe [de la thèse 2] et copie-colle-le en dessous, cependant inverse la consommation du jour et le nombre de jours ».
- **Ce que l'IA a fait :** ajout d'une figure 2.4 sous la figure 2.3, avec les mêmes données : consommation du jour en vertical (0-200 GWh), nombre de jours en horizontal, hiver à gauche et été à droite (même axe vertical), ligne pointillée du record de l'été, phrase de lecture, source et tableau adaptés. La figure 2.3 d'origine est conservée. Vérification dans Chromium : aucune erreur.
- **Fichiers modifiés :** `site/index.html`, `site/js/these2.js`, `IAGRAPHIE.md`.
- **Vérification humaine :** relecture par l'équipe (choisir laquelle des deux orientations garder).

### 2026-12-17 — Thèse 5 : production solaire, parc et ensoleillement

- **Demande :** traiter la thèse 5 (« fais la thèse 5 »).
- **Ce que l'IA a fait :** l'énoncé n'étant pas écrit dans le dépôt, formulation proposée d'après `SOURCES.md` : « De 2015 à 2025, la production solaire de la Nouvelle-Aquitaine a fortement augmenté grâce à l'essor de son parc, pas grâce à un meilleur ensoleillement » (à confirmer). Rédaction dans `decisions/these-5.md`, avant calcul (commit séparé), du cadrage : production = parc en service × heures × facteur de charge, décomposition exacte en logarithmes, cinq variantes de bornes, seuils (production au moins doublée, part du parc ≥ 2/3, facteur de charge pas plus de 10 % au-dessus du départ), contrôle du parc par la puissance déduite du taux de charge d'éCO2mix, et pronostic (confirmée, 85 %). Script `scripts/analyser_these5.py` (décompositions, contrefactuels, année par année, facteur de charge mensuel, contrôle du parc, sensibilité). Résultat : production ×4,1, parc en service ×4,5, part du parc 107 % (97 à 121 % selon les bornes), facteur de charge en baisse (−9 %), en partie à cause du comptage du parc révisé en 2022-2024 ; verdict proposé « confirmée ». Section du site : figure 5.1 en D3 (indices en échelle logarithmique, choix des années de départ et d'arrivée, panneau avec part du parc, critères et variantes face au seuil), figures 5.2 (production réelle et à ensoleillement ordinaire) et 5.3 (écart mensuel du facteur de charge) en Observable Plot ; vérification dans Chromium (ordinateur, mobile, mode sombre, sans erreur). Mise à jour du bilan de prédiction et du dictionnaire des données.
- **Fichiers modifiés :** `decisions/these-5.md`, `scripts/analyser_these5.py`, `scripts/copier_donnees_site.py`, `data/processed/these5_*.csv`, `data/processed/README.md`, `site/index.html`, `site/js/these5.js`, `site/js/main.js`, `site/css/style.css`, `site/data/these5_*.csv`, `site/README.md`, `BILAN.md`, `IAGRAPHIE.md`.
- **Vérification humaine :** relecture par l'équipe, en particulier l'énoncé retenu, le verdict (T5-04), l'interprétation du facteur de charge comme « ensoleillement apparent » et la compréhension de la figure 5.1 (échelle logarithmique) par une personne extérieure au projet.

### 2026-12-17 — Relecture des cinq thèses : justification des seuils et affirmations non sourcées

- **Demande :** « regarde toutes les thèses et si tu trouves des notations arbitraires ou des choses qui ne se basent sur rien de ce que l'on a, tu dois les justifier ».
- **Ce que l'IA a fait :** relecture des cinq journaux de décisions et des textes du site. Écriture de `scripts/justifier_seuils.py`, qui calcule à partir de nos données un repère pour chaque seuil (sans en changer aucun) et écrit `justification_seuils.csv`. Exemples : thèse 2, le seuil de +25 % est comparé à l'écart observé sans opposer hiver et été (13-14 % au plus) ; thèse 3, |ρ| ≥ 0,70 et g ≥ 1 %/°C sont comparés au plateau sans chauffage (ρ = −0,01, pente −0,17 %/°C), et l'échelle des corrélations est appuyée sur une référence publiée ; thèse 4, la chute de 25 % est comparée à la variation ordinaire du nucléaire (au plus 14 %) ; thèse 5, le doublement est comparé à l'amplitude maximale du facteur de charge (×1,23). Les seuils restés de pures conventions sont signalés comme tels (pente de chaleur ≤ g / 3, 50 % des jours), avec leur portée mesurée. Section « Justification des seuils » et entrée T1-06 à T5-05 dans chaque journal. Corrections des affirmations qui ne venaient pas de nos données : cause « corrosion sous contrainte » (retirée du site, à sourcer), « été 2024 pluvieux » et « été 2018 très ensoleillé » (ramenés au facteur de charge), « grande sécheresse » (appuyée sur la baisse mesurée de l'hydraulique, −21 %) ; correction d'une incohérence du site (thèse 2 : verdict « confirmée » jusqu'à +31 %, pas +35 %). Vérification dans Chromium : aucune erreur.
- **Fichiers modifiés :** `scripts/justifier_seuils.py`, `data/processed/justification_seuils.csv`, `data/processed/README.md`, `decisions/these-1.md` à `decisions/these-5.md`, `site/index.html`, `site/js/these1.js`, `IAGRAPHIE.md`.
- **Vérification humaine :** relecture par l'équipe, en particulier la lecture « au moins deux fois plus que tout le reste » du seuil de 2/3 et le maintien du seuil g / 3 comme convention.

### 2026-12-17 — Thèse 3 : révision du seuil de la remontée estivale

- **Demande :** « Revoir ce seuil » (la limite « pente de chaleur ≤ g / 3 » de la thèse 3, signalée comme convention sans repère).
- **Ce que l'IA a fait :** comparaison de plusieurs critères possibles sur les données (rapport de pentes, part de l'énergie, jour le plus chaud, effet moyen face au bruit du modèle) ; proposition et mise en œuvre du critère « l'effet moyen de la chaleur, sur les jours au-dessus de 20,5 °C, ne dépasse pas l'erreur type du modèle » (4,2 GWh/jour contre 8,1 sur 2018-2025 ; 6,3 contre 7,1 en 2025). Changement consigné comme fait après calcul (T3-06, « Modifications du plan »), règle prévue laissée visible ; verdict inchangé (confirmée), réserve reformulée ; effet signalé : les bascules de 17 à 19 °C passent de « nuancée » à « confirmée ». Mise à jour de `scripts/analyser_these3.py` (nouvelles colonnes : effet moyen de la chaleur, erreur type, pente limite), des tables, de la figure 3.3 (trait pointillé = pente limite de chaque année), de la note de la figure 3.1 et des textes du site. Vérification dans Chromium : aucune erreur.
- **Fichiers modifiés :** `scripts/analyser_these3.py`, `scripts/justifier_seuils.py`, `data/processed/these3_*.csv`, `data/processed/justification_seuils.csv`, `site/data/these3_*.csv`, `site/js/these3.js`, `site/index.html`, `decisions/these-3.md`, `BILAN.md`, `IAGRAPHIE.md`.
- **Vérification humaine :** relecture par l'équipe, en particulier l'acceptation d'un changement de règle après calcul et la plage de bascules désormais « confirmée » (14 à 19 °C).

### 2026-12-17 — Audit des cinq thèses

- **Demande :** « fait un audit de nos thèses et dis moi ce qui ne va pas ».
- **Ce que l'IA a fait :** relecture critique des cinq journaux de décisions, du bilan de prédiction et des textes du site ; relance complète des scripts (`preparer_donnees.py`, `analyser_these1.py` à `analyser_these5.py`, `justifier_seuils.py`, `copier_donnees_site.py`) pour vérifier que les tables du dépôt sont reproduites à l'identique (c'est le cas). Liste des problèmes rendue dans la conversation, sans modification des thèses : énoncés des thèses 2 à 5 jamais validés, règles de verdict réinterprétées après calcul (thèses 1, 2, 3), critère de la remontée estivale de la thèse 3 (proposé par l'IA en T3-06) qui compare un effet moyen au bruit d'un jour isolé, contrefactuels « sans filière » de la thèse 1 statiques et lecture « le nucléaire couvre, les EnR font l'excédent » qui reprend l'ordre de mérite écarté en T1-01, chevauchements entre thèses (1 et 4, 2 et 3), affirmations présentées comme faits sur le site (« climatisation », « sécheresse », « au-dessus de 80 % » face au test à 67 %), aucun verdict « réfutée », bilan de prédiction incomplet.
- **Fichiers modifiés :** `IAGRAPHIE.md`.
- **Vérification humaine :** relecture par l'équipe, qui décide quels points corriger.

### 2026-12-17 — Corrections après l'audit : thèse 3 et textes du site

- **Demande :** « fais les deux en même temps » (corriger la thèse 3 et corriger le site, à la suite de l'audit).
- **Ce que l'IA a fait :** thèse 3 : annulation du critère T3-06, que l'IA avait proposé et qui comparait l'effet moyen de la chaleur (environ 500 jours) à l'erreur d'un seul jour ; retour à la règle écrite avant calcul (pente de chaleur ≤ g / 3) plutôt qu'un troisième critère ; ajout d'intervalles à 95 % robustes (bootstrap par blocs d'une semaine, 1 000 tirages) pour g, c et c / g. Résultat : remontée estivale réelle (c entre 1,4 et 1,9 GWh/°C) ; verdict « confirmée » de justesse (c / g = 0,29, intervalle 0,25 à 0,33, limite 1/3, dépassée en 2024 et 2025) ; le verdict ne tient plus que pour une bascule de 14 à 16,5 °C ; lecture « nuancée » signalée comme défendable. Entrée T3-07. Site : figure 3.3 (limite g / 3, intervalles robustes pour le froid et la chaleur, tableau), note de la figure 3.1, textes et conclusion de la thèse 3 ; « climatisation » présentée comme probable ; thèse 1 : résumé réécrit sans l'ordre de mérite, limites des bilans « sans une filière » et années proches de l'équilibre (T1-07) ; thèse 4 : phrase « au-dessus de 80 % » alignée sur l'année fictive (67 %), « sécheresse » remplacée par la baisse mesurée de l'hydraulique (T4-07). Bilan de prédiction mis à jour. Vérification dans Chromium : aucune erreur.
- **Fichiers modifiés :** `scripts/analyser_these3.py`, `scripts/justifier_seuils.py`, `data/processed/these3_annees.csv`, `data/processed/these3_bascules.csv`, `data/processed/justification_seuils.csv`, `site/data/these3_*.csv`, `site/js/these3.js`, `site/index.html`, `decisions/these-1.md`, `decisions/these-3.md`, `decisions/these-4.md`, `BILAN.md`, `IAGRAPHIE.md`.
- **Vérification humaine :** relecture par l'équipe, en particulier le retour à la règle g / 3 (qui annule une révision demandée par l'équipe) et le choix entre « confirmée de justesse » et « nuancée » pour la thèse 3.

### 2026-12-17 — Thèse 3 : choix du verdict

- **Demande :** expliquer brièvement les arguments pour garder « confirmée » ou passer en « nuancée », puis consigner le choix de l'équipe (« on garde confirmée »).
- **Ce que l'IA a fait :** résumé des arguments des deux côtés (fidélité à la règle fixée avant calcul ; énoncé vrai sur 58 % des jours et règle passée de justesse) ; enregistrement de la décision de l'équipe (entrée T3-08), mention « à valider » du verdict retirée du site et du bilan de prédiction.
- **Fichiers modifiés :** `decisions/these-3.md`, `site/index.html`, `BILAN.md`, `IAGRAPHIE.md`.
- **Vérification humaine :** décision prise par l'équipe.

### 2026-12-17 — Thèse 2 : corrections après l'audit

- **Demande :** « corrige la thèse 2 aussi ».
- **Ce que l'IA a fait :** retour à la règle de verdict écrite avant calcul, par cohérence avec le choix de l'équipe pour la thèse 3 : le découpage en semestres passe sous le seuil en 2022 (1,238 pour 1,25), donc C3 contredit C2 et le verdict proposé devient « nuancée », de très peu (la lecture « confirmée » avec le seul indicateur principal reste affichée) ; annulation de T2-04. Rapport mois max / min (I3) recalculé sur les douze mois de juin à mai, pour correspondre au couple été / hiver (1,54 à 1,79, toujours au-dessus du seuil). Intervalle à 95 % de la tendance (loi de Student) : −0,07 par décennie [−0,18 ; +0,03], la baisse de l'écart n'est pas établie ; le site ne l'affirme plus. Entrée T2-06, tableau et lecture du journal, verdict, texte, conclusion et résumé interactif de la figure 2.2 sur le site, bilan de prédiction. Vérification dans Chromium : aucune erreur.
- **Fichiers modifiés :** `scripts/analyser_these2.py`, `data/processed/these2_saisons.csv`, `data/processed/these2_sensibilite_seuil.csv`, `site/data/these2_saisons.csv`, `site/data/these2_sensibilite_seuil.csv`, `site/index.html`, `site/js/these2.js`, `decisions/these-2.md`, `BILAN.md`, `IAGRAPHIE.md`.
- **Vérification humaine :** relecture par l'équipe, en particulier le passage du verdict de « confirmée » à « nuancée ».

### 2026-12-17 — Verdicts gardés et justifiés par les données (thèses 1 et 2)

- **Demande :** « garde les verdicts qu'on a déjà, cependant utilise les données et tout pour tout justifier nickel ».
- **Ce que l'IA a fait :** retour au verdict « confirmée » pour la thèse 2 (le passage à « nuancée » de T2-06 est annulé ; le calcul de I3 sur juin-mai et l'intervalle de la tendance sont gardés). Justification chiffrée des deux verdicts qui s'écartaient de la lecture stricte de leur règle. Thèse 2 : intervalles à 95 % de I1 et I2 par bootstrap de semaines entières (I1 au-dessus de 1,31 chaque année même au bas de son intervalle ; I2 2022 = 1,238, intervalle 1,13 à 1,34, non distinguable du seuil) et position des mois d'intersaison entre l'été et l'hiver (octobre à 0,10, donc presque estival, rangé en « hiver » par les semestres). Thèse 1 : le manque « sans EnR » des 7 années d'import hors 2022 (0,7 à 6,3 TWh) tient chaque fois dans la production nucléaire supplémentaire que le même parc a réellement atteinte en 2019 (14 à 59 % de cette marge) ; à l'inverse, remplacer le nucléaire demanderait de multiplier les EnR au moins par 2,4. Entrées T1-08 et T2-07, sections de justification des journaux, textes du site, bilan de prédiction. Vérification dans Chromium : aucune erreur.
- **Fichiers modifiés :** `scripts/analyser_these2.py`, `scripts/justifier_seuils.py`, `data/processed/these2_saisons.csv`, `data/processed/justification_seuils.csv`, `site/data/these2_saisons.csv`, `site/index.html`, `site/js/these2.js`, `decisions/these-1.md`, `decisions/these-2.md`, `BILAN.md`, `IAGRAPHIE.md`.
- **Vérification humaine :** verdicts choisis par l'équipe ; relecture des justifications, en particulier le choix de 2019 comme plafond observé du nucléaire.

### 2026-12-17 — Second audit des thèses

- **Demande :** « refais un audit des thèses ».
- **Ce que l'IA a fait :** relance complète du pipeline (tables reproduites à l'identique), comparaison des statuts des journaux, des verdicts du site et du bilan, relecture des justifications ajoutées (T1-08, T2-07, T3-07, T3-08) et des textes du site. Liste des problèmes restants rendue dans la conversation, sans modification des thèses : statuts « à valider » incohérents avec les verdicts gardés par l'équipe, argument de la marge nucléaire de la thèse 1 qui, poussé au bout, couvre aussi 2022, phrase « étés les plus ensoleillés » restée sur le site de la thèse 5, énoncés et paquet de thèses toujours non confirmés. Ajout d'une ligne au tableau récapitulatif pour l'audit et la justification des verdicts.
- **Fichiers modifiés :** `IAGRAPHIE.md`.
- **Vérification humaine :** relecture par l'équipe, qui décide quels points corriger.

### 2026-12-17 — Validation des thèses et corrections du second audit

- **Demande :** « on valide l'entièreté donc fais les corrections ».
- **Ce que l'IA a fait :** décision commune D-04 (énoncés, seuils et verdicts des cinq thèses et socle du site validés par l'équipe) ; mentions « à valider » / « à confirmer » retirées des statuts, des sections de verdict, du site (« Verdict » partout, règle CSS inutile supprimée) et du bilan, l'historique des entrées datées étant conservé ; paquet de thèses du README renseigné (Énergie). Thèse 1 : argument de la marge du nucléaire borné (T1-09), avec deux repères calculés : 2022 hors champ (réacteurs indisponibles, l'argument y couvrirait 73 % du manque) et niveau de 2019 atteint à 5 % près seulement 3 années sur 12 ; résumé du site complété. Thèse 5 : dernières formulations présentant l'ensoleillement comme mesuré remplacées par « ensoleillement apparent » / « facteur de charge » (titres, lectures, légende, info-bulle, tableau, conclusion ; T5-06). Vérification dans Chromium : aucune erreur.
- **Fichiers modifiés :** `decisions/DECISIONS.md`, `decisions/these-1.md` à `decisions/these-5.md`, `scripts/justifier_seuils.py`, `data/processed/justification_seuils.csv`, `site/index.html`, `site/js/these5.js`, `site/css/style.css`, `BILAN.md`, `README.md`, `IAGRAPHIE.md`.
- **Vérification humaine :** validation des thèses par l'équipe ; relecture des nouveaux textes du site.

### 2026-12-17 — Contrôle du dépôt face au sujet

- **Demande :** « voici le sujet regarde si on est tout nickel et dis moi ce qui ne va pas » (sujet SAÉ 3.DWeb-DI.03 en PDF).
- **Ce que l'IA a fait :** comparaison du dépôt avec chaque exigence du sujet. Relance de toute la chaîne de scripts dans une copie neuve du dépôt (tables reproduites à l'identique) ; contrôle du site dans Chromium sur ordinateur et à 375 px de large (aucune erreur, débordement horizontal dans les thèses 2 et 4) ; comparaison des horodatages des journaux avec les heures des commits. Liste des écarts rendue dans la conversation : horodatages de plusieurs entrées postérieurs à leur commit, revues de thèse et feux verts non consignés, commits presque tous signés par l'IA, classement par difficulté absent, section IAgraphie du site non remplie, site non mis en ligne, débordement mobile, `site/README.md` incomplet, dépendances Python non listées.
- **Fichiers modifiés :** aucun (consigné après coup, à la demande de l'équipe).
- **Vérification humaine :** relecture par l'équipe ; les points d'historique Git (horodatages, revues, répartition des commits) restent à traiter par l'équipe.

### 2026-12-17 — Corrections après le contrôle face au sujet

- **Demande :** « Corriger ces points » (points techniques du contrôle).
- **Ce que l'IA a fait :** script `scripts/iagraphie_vers_site.py`, qui recopie le tableau récapitulatif et les citations APA de ce fichier à la fin du récit (entre deux marqueurs de `site/index.html`) ; styles du tableau ; correctif CSS pour que les listes déroulantes n'élargissent plus la page sur mobile (vérifié à 375 px) ; `BILAN.md` : colonnes de difficulté prévue et réelle laissées vides pour l'équipe (le classement n'avait jamais été consigné), et ajout de faits vérifiables tirés des journaux ; `site/README.md` : figures de la thèse 5, échelle logarithmique, section obsolète remplacée ; `README.md` : ordre complet des scripts ; `requirements.txt` : bibliothèques Python et versions vérifiées.
- **Fichiers modifiés :** `BILAN.md`, `README.md`, `requirements.txt`, `scripts/iagraphie_vers_site.py`, `site/index.html`, `site/css/style.css`, `site/README.md`.
- **Vérification humaine :** relecture par l'équipe ; classement des thèses par difficulté à écrire par l'équipe.

### 2026-12-17 — Tout ce qui relève de l'IA regroupé dans l'IAgraphie

- **Demande :** « pour IAgraphie regarde tous les fichiers et tout ce qui touche à ce que fait l'IA tu mets dedans […] rien dans les thèses ni autre part ».
- **Ce que l'IA a fait :** recherche dans tous les fichiers du dépôt des mentions du travail de l'IA. Les journaux de décisions renvoyaient aux audits réalisés par l'IA (« à la suite de l'audit des thèses », « à la suite du second audit ») dans T1-07, T1-09, T2-06, T3-07, T4-07, T5-06 et D-04 : ces renvois sont retirés, les décisions elles-mêmes sont inchangées, et les audits restent décrits ici (entrées « Audit des cinq thèses » et « Second audit des thèses » ci-dessus). Les deux demandes précédentes (contrôle face au sujet et corrections), d'abord laissées hors de l'IAgraphie, y sont ajoutées. Sont gardés hors de ce fichier : la section IAgraphie du site (exigée par le sujet, copie de ce fichier), `CLAUDE.md` (consignes de l'outil) et, dans les journaux, la trace « verdict proposé » puis « validé par l'équipe », qui fait partie de l'historique des décisions.
- **Fichiers modifiés :** `decisions/DECISIONS.md`, `decisions/these-1.md` à `decisions/these-5.md`, `IAGRAPHIE.md`, `site/index.html` (copie du tableau).
- **Vérification humaine :** relecture par l'équipe.

## Citations APA

- Anthropic. (2026). _Claude Code_ (Claude Opus 5.5) [Modèle de langage]. https://claude.com/claude-code
