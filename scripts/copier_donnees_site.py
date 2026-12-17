"""Copie dans site/data/ les tables de data/processed/ utilisées par le site.

Le site est hébergé de façon statique (GitHub Pages ou autre) : seul le dossier
site/ est servi, il ne peut donc pas lire ../data/processed/. Ce script recopie
les fichiers nécessaires, sans modifier une seule valeur.

À relancer après chaque exécution de preparer_donnees.py ou analyser_these*.py :

    python3 scripts/copier_donnees_site.py
"""

from pathlib import Path
import filecmp
import shutil

RACINE = Path(__file__).resolve().parent.parent
SOURCE = RACINE / "data" / "processed"
CIBLE = RACINE / "site" / "data"

# Une ligne par fichier utilisé par le site .
FICHIERS = [
    # Thèse 1
    "eco2mix_annuel.csv",
    "these1_bilans_annuels.csv",
    # Thèse 2
    "these2_mois_moyen.csv",
    "these2_saisons.csv",
    "these2_sensibilite_seuil.csv",
    "these2_jours.csv",
    # Thèse 3
    "these3_jours.csv",
    "these3_bascules.csv",
    "these3_annees.csv",
    "these3_mois.csv",
    # Thèse 4
    "these4_references.csv",
    "these4_contrefactuels.csv",
    "these4_mois.csv",
    # Thèse 5
    "these5_annees.csv",
    "these5_variantes.csv",
    "these5_mois.csv",
]


def main() -> None:
    CIBLE.mkdir(parents=True, exist_ok=True)
    for nom in FICHIERS:
        src, dst = SOURCE / nom, CIBLE / nom
        if not src.exists():
            raise SystemExit(f"Fichier manquant : {src} (lancer d'abord les scripts de préparation)")
        if dst.exists() and filecmp.cmp(src, dst, shallow=False):
            print(f"  inchangé  {nom}")
            continue
        shutil.copyfile(src, dst)
        print(f"  copié     {nom}")
    # Signale les fichiers de site/data/ qui ne sont plus dans la liste.
    for f in CIBLE.glob("*.csv"):
        if f.name not in FICHIERS:
            print(f"  ATTENTION {f.name} n'est plus dans la liste (à supprimer ?)")


if __name__ == "__main__":
    main()
