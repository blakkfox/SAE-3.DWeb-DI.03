#!/usr/bin/env python3
"""Thèse 1 — « La Nouvelle-Aquitaine exporte de l'électricité grâce à ses EnR ».

Calcule les critères C1 à C6 du journal decisions/these-1.md et écrit les
tables des visualisations dans data/processed/ :

  these1_bilans_annuels.csv   solde réel et soldes contrefactuels par année
                              (sans EnR, sans nucléaire, EnR seules) — C1 à C4
  these1_decomposition.csv    d'où vient la variation du solde 2013 → 2025 — C5
  these1_pas30_annuel.csv     part du temps (pas de 30 min) où la région exporte,
                              et part où l'export n'existe que grâce aux EnR — C6
  these1_mois_heure.csv       mêmes parts par année × mois × heure (carte de chaleur)

Convention : solde = production totale − consommation (> 0 : la région exporte).
C'est l'opposé des échanges physiques à 0,11 % près (contrôle de preparer_donnees.py).
Un contrefactuel « sans X » retire la production de X sans rien changer d'autre :
c'est un ordre de grandeur, pas une simulation du réseau.

Usage : python3 scripts/analyser_these1.py   (après preparer_donnees.py)
Dépendance : pandas.
"""
from __future__ import annotations

import sys
from pathlib import Path

import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parent))
from preparer_donnees import ENR, FILIERES, OUT, charger_eco2mix, ecrire  # noqa: E402

PERIODE = range(2013, 2026)  # années complètes d'éCO2mix


def bilans_annuels() -> pd.DataFrame:
    b = pd.read_csv(OUT / "bilan_annuel.csv")
    b = b[b["annee"].isin(PERIODE)].copy()
    conso = b["conso_electricite_gwh"]
    out = pd.DataFrame({
        "annee": b["annee"],
        "consommation_gwh": conso,
        "production_totale_gwh": b["prod_totale_gwh"],
        "production_enr_gwh": b["prod_enr_gwh"],
        "production_nucleaire_gwh": b["prod_nucleaire_gwh"],
        "production_thermique_gwh": b["prod_thermique_gwh"],
        "echanges_gwh": b["echanges_gwh"],
    })
    out["solde_reel_gwh"] = out["production_totale_gwh"] - conso
    out["solde_sans_enr_gwh"] = out["solde_reel_gwh"] - out["production_enr_gwh"]
    out["solde_sans_nucleaire_gwh"] = out["solde_reel_gwh"] - out["production_nucleaire_gwh"]
    out["solde_enr_seules_gwh"] = out["production_enr_gwh"] - conso
    out["couverture_enr_pct"] = 100 * out["production_enr_gwh"] / conso
    out["couverture_nucleaire_pct"] = 100 * out["production_nucleaire_gwh"] / conso
    out["part_enr_production_pct"] = 100 * out["production_enr_gwh"] / out["production_totale_gwh"]
    # part de l'export qui disparaîtrait sans les EnR (plafonnée à 100 %)
    exp = out["solde_reel_gwh"].where(out["solde_reel_gwh"] > 0)
    out["part_export_dependant_enr_pct"] = (100 * (exp - out["solde_sans_enr_gwh"].clip(lower=0)) / exp)
    for s in ["reel", "sans_enr", "sans_nucleaire"]:
        out[f"exporte_{s}"] = out[f"solde_{s}_gwh"] > 0
    return out.round(2).reset_index(drop=True)


def decomposition(b: pd.DataFrame, debut: int = 2013, fin: int = 2025) -> pd.DataFrame:
    a = b.set_index("annee")
    bil = pd.read_csv(OUT / "bilan_annuel.csv").set_index("annee")
    lignes = [("solde_" + str(debut), "départ", a.at[debut, "solde_reel_gwh"])]
    for f in FILIERES:
        d = bil.at[fin, f"prod_{f}_gwh"] - bil.at[debut, f"prod_{f}_gwh"]
        lignes.append((f, "EnR" if f in ENR else "non EnR", d))
    lignes.append(("consommation", "demande", -(a.at[fin, "consommation_gwh"] - a.at[debut, "consommation_gwh"])))
    lignes.append(("solde_" + str(fin), "arrivée", a.at[fin, "solde_reel_gwh"]))
    df = pd.DataFrame(lignes, columns=["etape", "groupe", "variation_gwh"])
    # contrôle : départ + variations = arrivée
    ecart = df["variation_gwh"].iloc[:-1].sum() - df["variation_gwh"].iloc[-1]
    assert abs(ecart) < 1, f"décomposition incohérente ({ecart:.1f} GWh)"
    return df.round(1)


def pas30() -> pd.DataFrame:
    e = charger_eco2mix()
    e = e[e["local"].dt.year.isin(PERIODE)].dropna(subset=["consommation", "production_totale"]).copy()
    e["annee"] = e["local"].dt.year
    e["mois"] = e["local"].dt.month
    e["heure"] = e["local"].dt.hour
    solde = e["production_totale"] - e["consommation"]
    sans_enr = solde - e["production_enr"]
    e["exporte"] = solde > 0
    e["exporte_grace_enr"] = e["exporte"] & (sans_enr <= 0)  # l'export disparaît sans les EnR
    e["exporte_sans_nucleaire"] = (solde - e["nucleaire"]) > 0
    e["enr_couvrent_conso"] = e["production_enr"] >= e["consommation"]
    return e


def parts(g) -> pd.DataFrame:
    r = g[["exporte", "exporte_grace_enr", "exporte_sans_nucleaire", "enr_couvrent_conso"]].mean() * 100
    r = r.rename(columns={
        "exporte": "pct_temps_export",
        "exporte_grace_enr": "pct_temps_export_grace_enr",
        "exporte_sans_nucleaire": "pct_temps_export_sans_nucleaire",
        "enr_couvrent_conso": "pct_temps_enr_couvrent_conso",
    })
    r["nb_pas"] = g.size()
    return r


def main() -> None:
    print("Thèse 1 : export et EnR")
    b = bilans_annuels()
    ecrire(b, "these1_bilans_annuels.csv")
    d = decomposition(b)
    ecrire(d, "these1_decomposition.csv")

    e = pas30()
    an = parts(e.groupby("annee"))
    an["pct_export_qui_depend_des_enr"] = 100 * an["pct_temps_export_grace_enr"] / an["pct_temps_export"]
    ecrire(an.round(2).reset_index(), "these1_pas30_annuel.csv")
    ecrire(parts(e.groupby(["annee", "mois", "heure"])).round(1).reset_index(), "these1_mois_heure.csv")

    # résumé pour le journal
    pd.set_option("display.width", 200)
    print("\nC1-C4 (GWh) :")
    print(b[["annee", "solde_reel_gwh", "solde_sans_enr_gwh", "solde_sans_nucleaire_gwh",
             "couverture_enr_pct", "couverture_nucleaire_pct", "part_export_dependant_enr_pct"]].to_string(index=False))
    print("\nC5 :")
    print(d.to_string(index=False))
    print("\nC6 :")
    print(an.round(1).to_string())


if __name__ == "__main__":
    main()
