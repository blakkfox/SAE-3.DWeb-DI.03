#!/usr/bin/env python3
"""Thèse 5 — « De 2015 à 2025, la production solaire de la Nouvelle-Aquitaine a
fortement augmenté grâce à l'essor de son parc, pas grâce à un meilleur
ensoleillement ».

Calcule les indicateurs I1 à I6 et les critères C1 à C4 du journal
decisions/these-5.md, et écrit dans data/processed/ :

  these5_annees.csv          une ligne par année 2013 → 2025 : production solaire,
                             parc au 31/12 et parc en service (moyen), heures,
                             facteur de charge (FC), écart du FC à la médiane
                             2015-2025, production « à FC médian », décomposition
                             de la variation par rapport à l'année précédente
  these5_variantes.csv       une ligne par variante de bornes (2015 → 2025, …) :
                             rapports de production, de parc, d'heures et de FC,
                             part du parc et part du FC dans la hausse,
                             contrefactuels, critères C1 à C4
  these5_mois.csv            une ligne par mois 2013-01 → 2025-12 : production,
                             parc interpolé, FC mensuel, médiane du même mois
                             (2015-2025), écart à cette médiane
  these5_controle_parc.csv   une ligne par année 2020 → 2025 : puissance déduite
                             d'éCO2mix (production ÷ taux de charge) face au parc
                             de la source 3, FC selon chacune
  these5_sensibilite.csv     verdict quand on fait varier un seuil à la fois

Décomposition : production = parc en service × heures × FC, donc
ln(P1/P0) = ln(parc1/parc0) + ln(h1/h0) + ln(FC1/FC0) exactement. Part du parc =
ln(parc1/parc0) ÷ ln(P1/P0). Le FC est un « ensoleillement apparent » : il mêle
météo et caractéristiques du parc (orientation, pertes, autoconsommation…).

Usage : python3 scripts/analyser_these5.py   (après preparer_donnees.py)
Dépendance : pandas.
"""
from __future__ import annotations

import sys
from pathlib import Path

import numpy as np
import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parent))
from preparer_donnees import OUT, charger_eco2mix, ecrire  # noqa: E402

SERIE = list(range(2013, 2026))     # années complètes d'éCO2mix
PERIODE = list(range(2015, 2026))   # période de la thèse

# seuils de décision fixés avant calcul (T5-01)
SEUIL_HAUSSE = 2.0          # production au moins doublée
SEUIL_PART = 2 / 3          # le parc explique au moins 2/3 de la hausse
SEUIL_FC_PCT = 10.0         # FC de fin pas plus de 10 % au-dessus du FC de début
SEUIL_HAUSSE_REFUTEE = 1.5  # hausse < 50 % : réfutée
SEUIL_PART_REFUTEE = 1 / 3  # parc < 1/3 de la hausse : réfutée

# variantes de bornes (clé, libellé, années de début, années de fin) ; plusieurs années = moyenne
VARIANTES = [
    ("2015-2025", "2015 → 2025", [2015], [2025]),
    ("moy", "Moyennes 2015-2016 → 2024-2025", [2015, 2016], [2024, 2025]),
    ("2016-2024", "2016 → 2024", [2016], [2024]),
    ("2015-2024", "2015 → 2024", [2015], [2024]),
    ("2013-2025", "2013 → 2025 (toute la série)", [2013], [2025]),
]


# --------------------------------------------------------------------------- #
# Données annuelles
# --------------------------------------------------------------------------- #
def heures(annee: int) -> int:
    return 8784 if pd.Timestamp(year=annee, month=12, day=31).dayofyear == 366 else 8760


def table_annuelle() -> pd.DataFrame:
    b = pd.read_csv(OUT / "bilan_annuel.csv").set_index("annee").loc[SERIE]
    t = pd.DataFrame(index=b.index)
    t["production_gwh"] = b["prod_solaire_gwh"]
    t["parc_31dec_mw"] = b["parc_solaire_mw"]
    t["parc_service_mw"] = b["parc_moyen_solaire_mw"]
    t["heures"] = [heures(a) for a in t.index]
    t["fc_pct"] = 100 * t["production_gwh"] * 1000 / (t["parc_service_mw"] * t["heures"])
    # cohérence avec le facteur de charge déjà publié dans bilan_annuel.csv
    assert (t["fc_pct"] - b["fc_solaire_pct"]).abs().max() < 0.02, "FC incohérent avec bilan_annuel.csv"
    return t


def annees(t: pd.DataFrame) -> pd.DataFrame:
    a = t.copy()
    fc_med = t.loc[PERIODE, "fc_pct"].median()
    a["fc_mediane_2015_2025_pct"] = fc_med
    a["fc_ecart_mediane_pct"] = 100 * (a["fc_pct"] / fc_med - 1)
    # production qu'aurait donnée le parc de l'année avec un ensoleillement apparent médian
    a["production_fc_median_gwh"] = a["parc_service_mw"] * a["heures"] * fc_med / 100 / 1000
    a["effet_soleil_gwh"] = a["production_gwh"] - a["production_fc_median_gwh"]
    # décomposition de la variation d'une année sur l'autre
    prec = a.shift(1)
    a["rapport_production"] = a["production_gwh"] / prec["production_gwh"]
    lp = np.log(a["rapport_production"])
    a["log_parc"] = np.log(a["parc_service_mw"] / prec["parc_service_mw"])
    a["log_heures"] = np.log(a["heures"] / prec["heures"])
    a["log_fc"] = np.log(a["fc_pct"] / prec["fc_pct"])
    assert ((a["log_parc"] + a["log_heures"] + a["log_fc"] - lp).abs().dropna() < 1e-9).all()
    a["variation_production_pct"] = 100 * (a["rapport_production"] - 1)
    a["variation_parc_pct"] = 100 * (np.exp(a["log_parc"]) - 1)
    a["variation_fc_pct"] = 100 * (np.exp(a["log_fc"]) - 1)
    # variation de production en GWh répartie au prorata des logarithmes (exacte, sans terme croisé)
    dp = a["production_gwh"] - prec["production_gwh"]
    a["variation_production_gwh"] = dp
    a["dont_parc_gwh"] = dp * a["log_parc"] / lp
    a["dont_fc_gwh"] = dp * a["log_fc"] / lp
    a["dont_heures_gwh"] = dp * a["log_heures"] / lp
    a["moteur"] = np.where(a["log_parc"].abs() >= a["log_fc"].abs(), "parc", "soleil")
    a.loc[a.index.min(), "moteur"] = None
    return a.drop(columns=["log_parc", "log_heures", "log_fc"]).reset_index().round(3)


# --------------------------------------------------------------------------- #
# Variantes de bornes : décomposition, contrefactuels, critères
# --------------------------------------------------------------------------- #
def decomposer(t: pd.DataFrame, debut: list[int], fin: list[int]) -> dict:
    d, f = t.loc[debut].mean(), t.loc[fin].mean()
    # pour une moyenne d'années, le FC « moyen » est celui qui redonne la production moyenne
    fc_d = d["production_gwh"] * 1000 / (d["parc_service_mw"] * d["heures"]) * 100
    fc_f = f["production_gwh"] * 1000 / (f["parc_service_mw"] * f["heures"]) * 100
    rp = f["production_gwh"] / d["production_gwh"]
    rc = f["parc_service_mw"] / d["parc_service_mw"]
    rh = f["heures"] / d["heures"]
    rf = fc_f / fc_d
    assert abs(np.log(rc) + np.log(rh) + np.log(rf) - np.log(rp)) < 1e-9, "décomposition incohérente"
    return {
        "production_debut_gwh": d["production_gwh"], "production_fin_gwh": f["production_gwh"],
        "parc_debut_mw": d["parc_service_mw"], "parc_fin_mw": f["parc_service_mw"],
        "fc_debut_pct": fc_d, "fc_fin_pct": fc_f,
        "rapport_production": rp, "rapport_parc": rc, "rapport_heures": rh, "rapport_fc": rf,
        "croissance_annuelle_pct": 100 * (rp ** (1 / (np.mean(fin) - np.mean(debut))) - 1),
        "part_parc_pct": 100 * np.log(rc) / np.log(rp),
        "part_fc_pct": 100 * np.log(rf) / np.log(rp),
        "part_heures_pct": 100 * np.log(rh) / np.log(rp),
        "variation_fc_pct": 100 * (rf - 1),
        # I3 : contrefactuels
        "production_fin_fc_debut_gwh": d["production_gwh"] * rc * rh,      # même soleil qu'au début
        "production_fin_parc_debut_gwh": d["production_gwh"] * rf * rh,    # aucun panneau ajouté
    }


def variantes(t: pd.DataFrame, seuils=(SEUIL_HAUSSE, SEUIL_PART, SEUIL_FC_PCT)) -> pd.DataFrame:
    sh, sp, sf = seuils
    lignes = []
    for cle, libelle, debut, fin in VARIANTES:
        r = decomposer(t, debut, fin)
        r["rapport_production_fc_debut"] = r["production_fin_fc_debut_gwh"] / r["production_debut_gwh"]
        lignes.append({
            "variante": cle, "libelle": libelle,
            "debut": "-".join(map(str, debut)), "fin": "-".join(map(str, fin)),
            **r,
            "C1": r["rapport_production"] >= sh,
            "C2": r["part_parc_pct"] >= 100 * sp,
            "C3": r["rapport_production_fc_debut"] >= sh,
            "C4": r["variation_fc_pct"] <= sf,
        })
    return pd.DataFrame(lignes)


# --------------------------------------------------------------------------- #
# I5 — mois par mois
# --------------------------------------------------------------------------- #
def mois(t: pd.DataFrame) -> pd.DataFrame:
    m = pd.read_csv(OUT / "eco2mix_mensuel.csv")
    m["annee"] = m["mois"].str[:4].astype(int)
    m["num_mois"] = m["mois"].str[5:7].astype(int)
    m = m[m["annee"].isin(SERIE) & m["mois_complet"]].copy()
    b = pd.read_csv(OUT / "bilan_annuel.csv").set_index("annee")["parc_solaire_mw"]
    # parc du 31/12 de l'année précédente (2012 compris, dans bilan_annuel.csv)
    p0 = m["annee"].map(lambda a: b.get(a - 1, np.nan))
    p1 = m["annee"].map(b)
    # interpolation linéaire au milieu du mois entre les deux photographies du 31 décembre
    m["parc_interpole_mw"] = p0 + (p1 - p0) * (m["num_mois"] - 0.5) / 12
    jours = pd.to_datetime(m["mois"] + "-01").dt.days_in_month
    m["heures"] = 24 * jours
    m["production_gwh"] = m["solaire_gwh"]
    m["fc_pct"] = 100 * m["production_gwh"] * 1000 / (m["parc_interpole_mw"] * m["heures"])
    ref = m[m["annee"].isin(PERIODE)].groupby("num_mois")["fc_pct"]
    m["fc_mediane_mois_pct"] = m["num_mois"].map(ref.median())
    m["fc_ecart_mediane_pct"] = 100 * (m["fc_pct"] / m["fc_mediane_mois_pct"] - 1)
    cols = ["mois", "annee", "num_mois", "production_gwh", "parc_interpole_mw", "fc_pct", "fc_mediane_mois_pct",
            "fc_ecart_mediane_pct"]
    return m[cols].round(3).reset_index(drop=True)


# --------------------------------------------------------------------------- #
# I6 — contrôle du parc avec le taux de charge d'éCO2mix (2020 → 2025)
# --------------------------------------------------------------------------- #
def controle_parc(t: pd.DataFrame) -> pd.DataFrame:
    e = charger_eco2mix()
    e["annee"] = e["local"].dt.year
    e = e[e["annee"].between(2020, 2025)]
    # puissance utilisée par RTE = production ÷ taux de charge, sur les pas où le soleil produit nettement
    ok = (e["tch_solaire"] > 5) & (e["solaire"] > 0)
    e = e[ok].copy()
    e["puissance_implicite_mw"] = e["solaire"] / (e["tch_solaire"] / 100)
    e["mois_num"] = e["local"].dt.month
    # médiane par mois (RTE met sa puissance à jour par paliers), puis moyenne des 12 mois
    pm = e.groupby(["annee", "mois_num"])["puissance_implicite_mw"].median()
    c = pm.groupby("annee").agg(["mean", "min", "max"]).rename(columns={
        "mean": "puissance_ecomix_mw", "min": "puissance_ecomix_min_mois_mw", "max": "puissance_ecomix_max_mois_mw"})
    c["parc_service_source3_mw"] = t.loc[c.index, "parc_service_mw"]
    c["ecart_source3_pct"] = 100 * (c["parc_service_source3_mw"] / c["puissance_ecomix_mw"] - 1)
    c["production_gwh"] = t.loc[c.index, "production_gwh"]
    c["heures"] = t.loc[c.index, "heures"]
    c["fc_source3_pct"] = t.loc[c.index, "fc_pct"]
    c["fc_ecomix_pct"] = 100 * c["production_gwh"] * 1000 / (c["puissance_ecomix_mw"] * c["heures"])
    return c.reset_index().round(3)


def decomposition_controle(c: pd.DataFrame) -> dict:
    """Décomposition 2020 → 2025 avec chacune des deux mesures du parc."""
    d, f = c.set_index("annee").loc[2020], c.set_index("annee").loc[2025]
    rp = f["production_gwh"] / d["production_gwh"]
    out = {"rapport_production": rp}
    for nom, col in (("source3", "parc_service_source3_mw"), ("ecomix", "puissance_ecomix_mw")):
        rc = f[col] / d[col]
        rf = f[f"fc_{nom}_pct"] / d[f"fc_{nom}_pct"]
        out[f"part_parc_{nom}_pct"] = 100 * np.log(rc) / np.log(rp)
        out[f"variation_fc_{nom}_pct"] = 100 * (rf - 1)
    return out


# --------------------------------------------------------------------------- #
# Verdict et sensibilité
# --------------------------------------------------------------------------- #
def verdict(t: pd.DataFrame, ctrl: dict, sh: float = SEUIL_HAUSSE, sp: float = SEUIL_PART,
            sf: float = SEUIL_FC_PCT) -> tuple[str, dict]:
    v = variantes(t, (sh, sp, sf))
    c = {k: bool(v[k].all()) for k in ("C1", "C2", "C3", "C4")}
    c["controle_ecomix"] = bool(ctrl["part_parc_ecomix_pct"] >= 100 * sp and ctrl["variation_fc_ecomix_pct"] <= sf)
    if (v["rapport_production"] < SEUIL_HAUSSE_REFUTEE).any() or (v["part_parc_pct"] < 100 * SEUIL_PART_REFUTEE).any():
        res = "réfutée"
    elif all(c.values()):
        res = "confirmée"
    else:
        res = "nuancée"
    return res, c


def sensibilite(t: pd.DataFrame, ctrl: dict) -> pd.DataFrame:
    lignes = []
    for s in np.round(np.arange(1.5, 5.01, 0.25), 2):
        r, c = verdict(t, ctrl, sh=float(s))
        lignes.append({"seuil": "hausse (rapport de production minimal)", "valeur": s, "verdict": r, **c})
    for s in np.round(np.arange(0.50, 1.501, 0.05), 2):
        r, c = verdict(t, ctrl, sp=float(s))
        lignes.append({"seuil": "part du parc minimale (%)", "valeur": round(100 * s), "verdict": r, **c})
    for s in range(0, 26, 5):
        r, c = verdict(t, ctrl, sf=float(s))
        lignes.append({"seuil": "hausse du FC tolérée (%)", "valeur": s, "verdict": r, **c})
    return pd.DataFrame(lignes)


def main() -> None:
    print("Thèse 5 : production solaire, parc et ensoleillement")
    t = table_annuelle()
    a = annees(t)
    v = variantes(t)
    m = mois(t)
    c = controle_parc(t)
    ctrl = decomposition_controle(c)
    sens = sensibilite(t, ctrl)

    ecrire(a, "these5_annees.csv")
    ecrire(v.round(3), "these5_variantes.csv")
    ecrire(m, "these5_mois.csv")
    ecrire(c, "these5_controle_parc.csv")
    ecrire(sens, "these5_sensibilite.csv")

    # ---- résumé pour le journal ----
    pd.set_option("display.width", 240)
    pd.set_option("display.max_columns", 40)
    print("\nI1, I4 — années :")
    print(a[["annee", "production_gwh", "parc_31dec_mw", "parc_service_mw", "fc_pct", "fc_ecart_mediane_pct",
             "production_fc_median_gwh", "effet_soleil_gwh", "variation_production_pct", "variation_parc_pct",
             "variation_fc_pct", "dont_parc_gwh", "dont_fc_gwh", "moteur"]].round(2).to_string(index=False))
    print("\nI2, I3 — variantes :")
    print(v[["variante", "rapport_production", "rapport_parc", "rapport_fc", "croissance_annuelle_pct",
             "part_parc_pct", "part_fc_pct", "part_heures_pct", "variation_fc_pct", "production_fin_fc_debut_gwh",
             "production_fin_parc_debut_gwh", "C1", "C2", "C3", "C4"]].round(3).to_string(index=False))
    print("\nI5 — FC mensuel, écart à la médiane du mois (%) :")
    piv = m[m["annee"].isin(PERIODE)].pivot(index="annee", columns="num_mois", values="fc_ecart_mediane_pct")
    print(piv.round(0).to_string())
    ete = m[m["num_mois"].between(4, 9) & m["annee"].isin(PERIODE)].groupby("annee")["fc_ecart_mediane_pct"].mean()
    print("Moyenne avril-septembre :", ete.round(1).to_dict())
    print("Médiane du FC par mois :", m.groupby("num_mois")["fc_mediane_mois_pct"].first().round(1).to_dict())
    print("\nI6 — contrôle du parc :")
    print(c.to_string(index=False))
    print({k: round(x, 2) for k, x in ctrl.items()})

    res, crit = verdict(t, ctrl)
    print(f"\nCritères : {crit}  →  verdict « {res} »")
    print("\nSensibilité :")
    for nom, g in sens.groupby("seuil", sort=False):
        print(f"  {nom} : " + ", ".join(f"{x:g}→{r}" for x, r in zip(g['valeur'], g['verdict'])))


if __name__ == "__main__":
    main()
