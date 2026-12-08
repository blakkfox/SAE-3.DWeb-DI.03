#!/usr/bin/env bash
# Télécharge les données brutes (Open Data Réseaux Énergies, ODRÉ) pour la
# Nouvelle-Aquitaine (code INSEE région 75) dans data/raw/.
# Usage : bash scripts/telecharger_donnees.sh
set -euo pipefail

API="https://odre.opendatasoft.com/api/explore/v2.1/catalog/datasets"
REGION='code_insee_region%3D%2275%22'   # where=code_insee_region="75"
DEST="$(cd "$(dirname "$0")/.." && pwd)/data/raw"
mkdir -p "$DEST"

# jeu_de_données  champ_de_tri
JEUX=(
  # Infra-annuel : consommation, production par filière, échanges — pas 30 min, 2013→
  "eco2mix-regional-cons-def date_heure"
  # Températures min/moy/max régionales — jour, 2016→
  "temperature-quotidienne-regionale date"
  # Production annuelle par filière (GWh), 2008→ — série officielle révisée :
  # corrige l'hydraulique sous-estimée par éCO2mix avant 2021
  "prod-region-annuelle-filiere annee"
  # Puissance installée par filière (MW), 2008→ — absente d'éCO2mix
  "parc-region-annuel-production-filiere annee"
)

for ligne in "${JEUX[@]}"; do
  read -r id tri <<< "$ligne"
  out="$DEST/${id}_nouvelle-aquitaine.csv"
  url="$API/$id/exports/csv?where=$REGION&order_by=$tri&delimiter=%3B"
  echo "→ $id"
  for essai in 1 2 3 4 5; do
    if curl -sSf -m 600 "$url" -o "$out" && [ -s "$out" ]; then break; fi
    echo "  nouvel essai ($essai)…" >&2; sleep $((essai * 3))
  done
  [ -s "$out" ] || { echo "ÉCHEC : $id" >&2; exit 1; }
done

echo "Téléchargement terminé le $(date -Iseconds) dans $DEST"
