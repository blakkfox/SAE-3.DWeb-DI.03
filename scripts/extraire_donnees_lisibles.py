#!/usr/bin/env python3
"""Produit, dans data/extraits/, une version lisible dans un simple éditeur
de texte de chaque source brute de data/raw/.

- éCO2mix (39 Mo, 239 568 lignes) : extrait représentatif = l'année 2022
  complète (17 520 demi-heures), année centrale pour la thèse 4.
- Production et parc annuels : toutes les lignes, mais sans les colonnes
  geo_shape_region / geo_point_region (contour de la région en GeoJSON,
  une ligne de 19 000 caractères, illisible et inutile aux thèses).
- Température : le fichier brut est déjà lisible (285 Ko) ; il est recopié
  tel quel pour que chaque source ait son fichier dans data/extraits/.

Les fichiers produits sont en UTF-8 sans BOM, séparateur « ; », fins de
ligne Unix. Les valeurs ne sont pas modifiées.
Usage : python3 scripts/extraire_donnees_lisibles.py
"""
import csv
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
BRUT = RACINE / "data" / "raw"
SORTIE = RACINE / "data" / "extraits"
COLONNES_GEO = {"geo_shape_region", "geo_point_region"}


def lire(nom):
    with open(BRUT / nom, encoding="utf-8-sig", newline="") as f:
        lecteur = csv.reader(f, delimiter=";")
        entete = next(lecteur)
        return entete, list(lecteur)


def ecrire(nom, entete, lignes):
    with open(SORTIE / nom, "w", encoding="utf-8", newline="") as f:
        ecrivain = csv.writer(f, delimiter=";", lineterminator="\n")
        ecrivain.writerow(entete)
        ecrivain.writerows(lignes)
    print(f"{nom} : {len(lignes)} lignes")


def sans_geo(nom_brut, nom_sortie):
    entete, lignes = lire(nom_brut)
    garder = [i for i, c in enumerate(entete) if c not in COLONNES_GEO]
    ecrire(nom_sortie, [entete[i] for i in garder],
           [[l[i] for i in garder] for l in lignes])


def main():
    SORTIE.mkdir(parents=True, exist_ok=True)

    entete, lignes = lire("eco2mix-regional-cons-def_nouvelle-aquitaine.csv")
    i_date = entete.index("date")
    ecrire("eco2mix-regional-cons-def_nouvelle-aquitaine_extrait-2022.csv",
           entete, [l for l in lignes if l[i_date].startswith("2022-")])

    entete, lignes = lire("temperature-quotidienne-regionale_nouvelle-aquitaine.csv")
    ecrire("temperature-quotidienne-regionale_nouvelle-aquitaine.csv", entete, lignes)

    sans_geo("prod-region-annuelle-filiere_nouvelle-aquitaine.csv",
             "prod-region-annuelle-filiere_nouvelle-aquitaine_sans-geo.csv")
    sans_geo("parc-region-annuel-production-filiere_nouvelle-aquitaine.csv",
             "parc-region-annuel-production-filiere_nouvelle-aquitaine_sans-geo.csv")


if __name__ == "__main__":
    main()
