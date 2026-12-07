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
  "eco2mix-regional-cons-def date_heure"                  # conso, prod par filière, échanges — pas 30 min, 2013→
  "temperature-quotidienne-regionale date"                # températures min/moy/max — jour, 2016→
  "fc-tc-regionaux-mensuels-enr mois"                     # facteurs de charge / taux de couverture EnR — mois
  "prod-region-annuelle-filiere annee"                    # production annuelle par filière (GWh)
  "prod-region-annuelle-enr annee"                        # production annuelle renouvelable (GWh)
  "parc-region-annuel-production-filiere annee"           # parc installé par filière (MW)
  "parc-regional-annuel-prod-eolien-solaire annee"        # parc éolien et solaire (MW), 2001→
  "consommation-annuelle-brute-regionale annee"           # consommation annuelle brute (GWh)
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
