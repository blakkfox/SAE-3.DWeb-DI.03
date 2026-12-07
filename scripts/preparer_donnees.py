#!/usr/bin/env python3
"""Prépare les données brutes ODRÉ (Nouvelle-Aquitaine) pour les visualisations.

Lit data/raw/*.csv (téléchargés par scripts/telecharger_donnees.sh) et écrit
des tables propres et légères dans data/processed/ :

  bilan_annuel.csv            une ligne par année (2008→2025) : production par
                              filière, parc installé, consommation, indicateurs
  production_annuelle_long.csv  même chose en format long (annee, filiere, …)
  eco2mix_journalier.csv      énergie par jour (GWh) + pointe + températures
  eco2mix_mensuel.csv         énergie par mois (GWh) + facteurs de charge / taux
                              de couverture ODRÉ
  eco2mix_annuel.csv          sommes annuelles issues d'éCO2mix (contrôle)
  profil_horaire.csv          puissance moyenne (MW) par mois et heure de la journée
  region_nouvelle-aquitaine.geojson  contour de la région

Usage : python3 scripts/preparer_donnees.py
Dépendance : pandas.
"""
from __future__ import annotations

import json
from pathlib import Path

import pandas as pd

RACINE = Path(__file__).resolve().parent.parent
RAW = RACINE / "data" / "raw"
OUT = RACINE / "data" / "processed"
SUFFIXE = "_nouvelle-aquitaine.csv"

FILIERES = ["nucleaire", "thermique", "hydraulique", "eolien", "solaire", "bioenergies"]
ENR = ["hydraulique", "eolien", "solaire", "bioenergies"]
PAS_H = 0.5  # pas de temps éCO2mix régional : 30 min


def lire(nom: str) -> pd.DataFrame:
    """Lit un CSV ODRÉ (séparateur ;, BOM UTF-8) et retire les colonnes géo."""
    df = pd.read_csv(RAW / f"{nom}{SUFFIXE}", sep=";", encoding="utf-8-sig", low_memory=False)
    return df.drop(columns=[c for c in df.columns if c.startswith("geo_")])


def ecrire(df: pd.DataFrame, nom: str) -> None:
    df.to_csv(OUT / nom, index=False, float_format="%.6g")
    print(f"  {nom:40s} {len(df):>6} lignes × {df.shape[1]} colonnes")


# --------------------------------------------------------------------------- #
# 1. Bilan annuel (fichiers annuels ODRÉ)
# --------------------------------------------------------------------------- #
def bilan_annuel() -> pd.DataFrame:
    prod = lire("prod-region-annuelle-filiere").rename(
        columns={
            "production_nucleaire": "prod_nucleaire_gwh",
            "production_thermique": "prod_thermique_gwh",
            "production_hydraulique": "prod_hydraulique_gwh",
            "production_eolienne": "prod_eolien_gwh",
            "production_solaire": "prod_solaire_gwh",
            "production_bioenergies": "prod_bioenergies_gwh",
        }
    )
    prod = prod[["annee"] + [f"prod_{f}_gwh" for f in FILIERES]]

    enr = lire("prod-region-annuelle-enr")[
        ["annee", "production_bioenergies_renouvelable", "production_gaz_renouvelable"]
    ].rename(
        columns={
            "production_bioenergies_renouvelable": "prod_bioenergies_renouvelable_gwh",
            "production_gaz_renouvelable": "prod_gaz_renouvelable_gwh",
        }
    )

    parc = lire("parc-region-annuel-production-filiere").rename(
        columns={
            "parc_nucleaire_mw": "parc_nucleaire_mw",
            "parc_thermique_fossile_mw": "parc_thermique_mw",
        }
    )
    parc = parc[["annee"] + [f"parc_{f}_mw" for f in FILIERES]]

    conso = lire("consommation-annuelle-brute-regionale").rename(
        columns={
            "consommation_brute_electricite_rte": "conso_electricite_gwh",
            "consommation_brute_gaz_totale_gwh_pcs_0degc": "conso_gaz_gwh",
            "consommation_brute_totale_gwh": "conso_totale_gwh",
            "statut_rte": "statut_conso_electricite",
        }
    )[["annee", "conso_electricite_gwh", "conso_gaz_gwh", "conso_totale_gwh", "statut_conso_electricite"]]

    df = prod.merge(enr, on="annee", how="left").merge(parc, on="annee", how="left")
    df = df.merge(conso, on="annee", how="left").sort_values("annee")

    cols_prod = [f"prod_{f}_gwh" for f in FILIERES]
    df["prod_totale_gwh"] = df[cols_prod].sum(axis=1)
    # EnR électrique : la part renouvelable des bioénergies seulement (définition ODRÉ)
    df["prod_enr_gwh"] = df[[f"prod_{f}_gwh" for f in ["hydraulique", "eolien", "solaire"]]].sum(
        axis=1
    ) + df["prod_bioenergies_renouvelable_gwh"]
    df["part_enr_production_pct"] = 100 * df["prod_enr_gwh"] / df["prod_totale_gwh"]
    df["part_nucleaire_production_pct"] = 100 * df["prod_nucleaire_gwh"] / df["prod_totale_gwh"]
    df["couverture_conso_par_prod_pct"] = 100 * df["prod_totale_gwh"] / df["conso_electricite_gwh"]
    df["couverture_conso_par_enr_pct"] = 100 * df["prod_enr_gwh"] / df["conso_electricite_gwh"]
    df["solde_export_gwh"] = df["prod_totale_gwh"] - df["conso_electricite_gwh"]

    # facteur de charge annuel moyen = énergie produite / (puissance installée × heures de l'année)
    heures = df["annee"].map(lambda a: 8784 if pd.Timestamp(year=a, month=12, day=31).dayofyear == 366 else 8760)
    for f in FILIERES:
        df[f"fc_{f}_pct"] = 100 * df[f"prod_{f}_gwh"] * 1000 / (df[f"parc_{f}_mw"] * heures)

    return df.round(2)


def production_long(bilan: pd.DataFrame) -> pd.DataFrame:
    lignes = []
    for f in FILIERES:
        sous = bilan[["annee", f"prod_{f}_gwh", f"parc_{f}_mw", f"fc_{f}_pct"]].copy()
        sous.columns = ["annee", "production_gwh", "parc_mw", "facteur_charge_pct"]
        sous.insert(1, "filiere", f)
        sous.insert(2, "renouvelable", f in ENR)
        lignes.append(sous)
    long = pd.concat(lignes).sort_values(["annee", "filiere"]).reset_index(drop=True)
    long["part_production_pct"] = (
        100 * long["production_gwh"] / long.groupby("annee")["production_gwh"].transform("sum")
    ).round(2)
    return long


# --------------------------------------------------------------------------- #
# 2. éCO2mix (pas 30 min) → jour / mois / année / profil horaire
# --------------------------------------------------------------------------- #
def charger_eco2mix() -> pd.DataFrame:
    e = lire("eco2mix-regional-cons-def")
    e = e.drop(columns=[c for c in e.columns if c.startswith("column_")])
    num = [c for c in e.columns if c not in ("code_insee_region", "libelle_region", "nature", "date", "heure", "date_heure")]
    e[num] = e[num].apply(pd.to_numeric, errors="coerce")  # "ND" → NaN
    # On garde l'horodatage local fourni par RTE (colonnes date + heure) : il compte
    # toujours 48 pas par jour, même aux changements d'heure (la conversion UTC
    # ferait apparaître des doublons au passage à l'heure d'été).
    e = e.drop_duplicates(["date", "heure"]).sort_values(["date", "heure"]).reset_index(drop=True)
    e["local"] = pd.to_datetime(e["date"] + " " + e["heure"])

    manquants = e["consommation"].isna().sum()
    # trous ponctuels : interpolation linéaire limitée à 2 pas (1 h)
    for c in ["consommation"] + FILIERES + ["ech_physiques"]:
        e[c] = e[c].interpolate(limit=2, limit_area="inside")
    print(f"  éCO2mix : {len(e)} pas de 30 min, {manquants} valeurs de consommation manquantes interpolées")

    e["production_totale"] = e[FILIERES].sum(axis=1, min_count=1)
    e["production_enr"] = e[ENR].sum(axis=1, min_count=1)
    return e


def agreger(e: pd.DataFrame, cle: str) -> pd.DataFrame:
    """Énergie (GWh) = Σ puissance (MW) × 0,5 h / 1000, + pointe et creux de consommation."""
    cols = ["consommation"] + FILIERES + ["production_totale", "production_enr", "ech_physiques"]
    g = e.groupby(cle)
    energie = (g[cols].sum(min_count=1) * PAS_H / 1000).add_suffix("_gwh")
    energie["pointe_conso_mw"] = g["consommation"].max()
    energie["creux_conso_mw"] = g["consommation"].min()
    energie["nb_pas"] = g.size()
    energie["nature"] = g["nature"].agg(lambda s: s.mode().iat[0])
    energie = energie.rename(columns={"ech_physiques_gwh": "echanges_gwh"})
    energie["taux_couverture_enr_pct"] = 100 * energie["production_enr_gwh"] / energie["consommation_gwh"]
    energie["taux_couverture_prod_pct"] = 100 * energie["production_totale_gwh"] / energie["consommation_gwh"]
    return energie.reset_index()


def journalier(e: pd.DataFrame) -> pd.DataFrame:
    j = agreger(e, "date")
    t = lire("temperature-quotidienne-regionale")[["date", "tmin", "tmax", "tmoy"]]
    j = j.merge(t, on="date", how="left")
    d = pd.to_datetime(j["date"])
    j.insert(1, "annee", d.dt.year)
    j.insert(2, "mois", d.dt.month)
    j.insert(3, "jour_semaine", d.dt.dayofweek + 1)  # 1 = lundi
    # degrés-jours (base 18 °C) : indicateur de besoin de chauffage / climatisation
    j["dju_chauffage"] = (18 - j["tmoy"]).clip(lower=0)
    j["dju_climatisation"] = (j["tmoy"] - 18).clip(lower=0)
    return j.round(3)


def mensuel(e: pd.DataFrame, j: pd.DataFrame) -> pd.DataFrame:
    e = e.assign(mois=e["local"].dt.strftime("%Y-%m"))
    m = agreger(e, "mois")
    temp = j.assign(mois=j["date"].str[:7]).groupby("mois")[["tmoy", "dju_chauffage", "dju_climatisation"]].agg(
        {"tmoy": "mean", "dju_chauffage": lambda x: x.sum(min_count=1), "dju_climatisation": lambda x: x.sum(min_count=1)}
    )
    m = m.merge(temp.reset_index(), on="mois", how="left")
    fc = lire("fc-tc-regionaux-mensuels-enr").drop(columns=["code_insee_region", "region"])
    m = m.merge(fc, on="mois", how="left")
    return m.round(3)


def annuel_eco2mix(e: pd.DataFrame) -> pd.DataFrame:
    e = e.assign(annee=e["local"].dt.year)
    a = agreger(e, "annee")
    a["annee_complete"] = a["nb_pas"] >= 365 * 48
    return a.round(2)


def profil_horaire(e: pd.DataFrame) -> pd.DataFrame:
    """Puissance moyenne par (année, mois, heure locale) : courbes de charge types."""
    cle = {"annee": e["local"].dt.year, "mois": e["local"].dt.month, "heure": e["local"].dt.hour}
    cols = ["consommation"] + FILIERES + ["ech_physiques"]
    p = e.groupby(list(cle.values()))[cols].mean()
    p.index.names = list(cle.keys())
    return p.add_suffix("_mw").reset_index().round(1)


# --------------------------------------------------------------------------- #
# 3. Contour géographique
# --------------------------------------------------------------------------- #
def geojson() -> None:
    brut = pd.read_csv(RAW / f"prod-region-annuelle-filiere{SUFFIXE}", sep=";", encoding="utf-8-sig", nrows=1)
    geom = json.loads(brut.loc[0, "geo_shape_region"])
    lon, lat = (float(x) for x in str(brut.loc[0, "geo_point_region"]).split(",")[::-1])
    fc = {
        "type": "FeatureCollection",
        "features": [
            {
                "type": "Feature",
                "properties": {"code_insee_region": "75", "region": "Nouvelle-Aquitaine", "centre": [lon, lat]},
                "geometry": geom,
            }
        ],
    }
    (OUT / "region_nouvelle-aquitaine.geojson").write_text(json.dumps(fc, separators=(",", ":")))
    print("  region_nouvelle-aquitaine.geojson")


# --------------------------------------------------------------------------- #
def controle(bilan: pd.DataFrame, annuel: pd.DataFrame) -> None:
    """Compare les sommes éCO2mix aux bilans annuels officiels (écart en %)."""
    a = annuel[annuel["annee_complete"]].set_index("annee")
    b = bilan.set_index("annee")
    communs = a.index.intersection(b.index)
    print("\n  Contrôle éCO2mix vs bilans annuels (écart %) :")
    print("  année   conso  nucléaire  solaire  éolien")
    for an in communs:
        ec = lambda x, y: 100 * (x - y) / y
        print(
            f"  {an}  {ec(a.at[an,'consommation_gwh'], b.at[an,'conso_electricite_gwh']):+6.1f}"
            f"  {ec(a.at[an,'nucleaire_gwh'], b.at[an,'prod_nucleaire_gwh']):+9.1f}"
            f"  {ec(a.at[an,'solaire_gwh'], b.at[an,'prod_solaire_gwh']):+7.1f}"
            f"  {ec(a.at[an,'eolien_gwh'], b.at[an,'prod_eolien_gwh']):+6.1f}"
        )


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    print("Préparation des données →", OUT.relative_to(RACINE))

    bilan = bilan_annuel()
    ecrire(bilan, "bilan_annuel.csv")
    ecrire(production_long(bilan), "production_annuelle_long.csv")

    e = charger_eco2mix()
    j = journalier(e)
    ecrire(j, "eco2mix_journalier.csv")
    ecrire(mensuel(e, j), "eco2mix_mensuel.csv")
    a = annuel_eco2mix(e)
    ecrire(a, "eco2mix_annuel.csv")
    ecrire(profil_horaire(e), "profil_horaire.csv")
    geojson()

    controle(bilan, a)


if __name__ == "__main__":
    main()
