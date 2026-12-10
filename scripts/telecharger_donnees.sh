#!/usr/bin/env bash
# Télécharge les données brutes (Open Data Réseaux Énergies, ODRÉ) pour la
# Nouvelle-Aquitaine (code INSEE région 75) dans data/raw/.
# La température est départementale : filtre sur les 12 départements de la région.
# Usage : bash scripts/telecharger_donnees.sh
set -euo pipefail

API="https://odre.opendatasoft.com/api/explore/v2.1/catalog/datasets"
REGION='code_insee_region%3D%2275%22'   # where=code_insee_region="75"
# where=code_insee_departement in ("16","17","19","23","24","33","40","47","64","79","86","87")
DEPTS='code_insee_departement%20in%20(%2216%22%2C%2217%22%2C%2219%22%2C%2223%22%2C%2224%22%2C%2233%22%2C%2240%22%2C%2247%22%2C%2264%22%2C%2279%22%2C%2286%22%2C%2287%22)'
DEST="$(cd "$(dirname "$0")/.." && pwd)/data/raw"
mkdir -p "$DEST"

# jeu_de_données  champ_de_tri  filtre
JEUX=(
  # Infra-annuel : consommation, production par filière, échanges — pas 30 min, 2013→
  "eco2mix-regional-cons-def date_heure $REGION"
  # Températures min/moy/max par département (12 départements) — jour, 2018→
  "temperature-quotidienne-departementale date_obs%2Ccode_insee_departement $DEPTS"
  # Puissance installée par filière (MW), 2008→ — absente d'éCO2mix
  "parc-region-annuel-production-filiere annee $REGION"
)

for ligne in "${JEUX[@]}"; do
  read -r id tri filtre <<< "$ligne"
  out="$DEST/${id}_nouvelle-aquitaine.csv"
  url="$API/$id/exports/csv?where=$filtre&order_by=$tri&delimiter=%3B"
  echo "→ $id"
  for essai in 1 2 3 4 5; do
    if curl -sSf -m 600 "$url" -o "$out" && [ -s "$out" ]; then break; fi
    echo "  nouvel essai ($essai)…" >&2; sleep $((essai * 3))
  done
  [ -s "$out" ] || { echo "ÉCHEC : $id" >&2; exit 1; }
done

echo "Téléchargement terminé le $(date -Iseconds) dans $DEST"
