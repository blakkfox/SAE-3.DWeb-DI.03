#!/usr/bin/env python3
"""Thèse 4 — « En 2022, la Nouvelle-Aquitaine a dû importer de l'électricité
à cause de la chute de sa production nucléaire ».

Calcule les indicateurs I1 à I5 et les critères C1 à C5 du journal
decisions/these-4.md, et écrit dans data/processed/ :

  these4_annees.csv          une ligne par année 2013 → 2025 : production par
                             filière, consommation, solde, nucléaire (écart à la
                             médiane des autres années, facteur de charge, parc),
                             part du temps en import au pas de 30 min
  these4_references.csv      une ligne par référence « année normale » × étape
                             de la cascade (référence → 2022) : variation de
                             chaque filière et de la consommation, part due au
                             nucléaire, contrefactuels (nécessité, suffisance)
  these4_contrefactuels.csv  une ligne par référence : solde de référence,
                             solde 2022, solde 2022 avec un nucléaire normal,
                             solde de référence avec le nucléaire de 2022, solde
                             avec chacune des autres causes seules, critères
  these4_mois.csv            une ligne par mois 2013-01 → 2025-12 : nucléaire et
                             solde, médiane / min / max du même mois les autres
                             années (2022 exclue), écarts à la normale du mois
  these4_sensibilite.csv     verdict selon le seuil de chute (10 → 60 %) et le
                             seuil de part du nucléaire (50 → 150 %)

Convention : solde = production totale − consommation (> 0 : la région exporte),
comme pour la thèse 1. Un contrefactuel change une ou plusieurs grandeurs
annuelles sans rien changer d'autre : c'est un ordre de grandeur, pas une
simulation du réseau (un nucléaire plus fort aurait pu, par exemple, réduire
l'usage du thermique).

Usage : python3 scripts/analyser_these4.py
        (après preparer_donnees.py et analyser_these1.py, dont la table
        these1_pas30_annuel.csv donne la part du temps en export)
Dépendance : pandas.
"""
from __future__ import annotations

import sys
from pathlib import Path

import numpy as np
import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parent))
from preparer_donnees import FILIERES, OUT, ecrire  # noqa: E402

PERIODE = list(range(2013, 2026))      # années complètes d'éCO2mix
CIBLE = 2022
AUTRES = [a for a in PERIODE if a != CIBLE]
COMPOSANTES = FILIERES + ["consommation"]

# seuils de décision fixés avant calcul (T4-01)
SEUIL_IMPORT_PCT = 1.0       # import ≥ 1 % de la consommation
SEUIL_CHUTE_PCT = 25.0       # nucléaire ≥ 25 % sous la médiane des autres années
SEUIL_PART = 2 / 3           # le nucléaire explique ≥ 2/3 de l'écart de solde
SEUIL_CHUTE_REFUTEE = 10.0   # écart < 10 % : pas de chute
GRILLE_CHUTE = np.arange(10, 61, 5)
GRILLE_PART = np.round(np.arange(0.50, 1.501, 0.05), 2)

# références « année normale » : (clé, libellé, fonction qui donne une valeur par composante)
REFERENCES = [
    ("mediane", "Médiane des 12 autres années", lambda t: t.loc[AUTRES].median()),
    ("2021", "2021 (l'année d'avant)", lambda t: t.loc[2021]),
    ("2019", "2019 (avant le covid)", lambda t: t.loc[2019]),
    ("avant", "Moyenne 2013-2021", lambda t: t.loc[2013:2021].mean()),
    ("apres", "Moyenne 2023-2025", lambda t: t.loc[2023:2025].mean()),
    # prévue en T4-01 : chaque grandeur (filières et consommation) à son plus
    # bas des 12 autres années ; le nucléaire de référence est donc le plus faible
    ("minimums", "Chaque grandeur à son plus bas", lambda t: t.loc[AUTRES].min()),
    # ajoutée après calcul (T4-04), plus sévère encore : voir pire()
    ("pire", "Année fictive la plus défavorable", None),
]
REFERENCES_PREVUES = ["mediane", "2021", "2019", "avant", "apres", "minimums"]
NOMS = {
    "nucleaire": "Nucléaire", "thermique": "Thermique fossile", "hydraulique": "Hydraulique",
    "eolien": "Éolien", "solaire": "Solaire", "bioenergies": "Bioénergies", "consommation": "Consommation",
}


# --------------------------------------------------------------------------- #
# Données
# --------------------------------------------------------------------------- #
def table_annuelle() -> pd.DataFrame:
    b = pd.read_csv(OUT / "bilan_annuel.csv").set_index("annee").loc[PERIODE]
    t = pd.DataFrame({f: b[f"prod_{f}_gwh"] for f in FILIERES})
    t["consommation"] = b["conso_electricite_gwh"]
    t["production_totale"] = t[FILIERES].sum(axis=1)
    t["solde"] = t["production_totale"] - t["consommation"]
    t["parc_nucleaire_mw"] = b["parc_nucleaire_mw"]
    t["parc_moyen_nucleaire_mw"] = b["parc_moyen_nucleaire_mw"]
    t["fc_nucleaire_pct"] = b["fc_nucleaire_pct"]
    t["echanges_gwh"] = b["echanges_gwh"]
    return t


def pire(t: pd.DataFrame) -> pd.Series:
    """Référence la plus défavorable à la thèse pour la part du nucléaire.

    Le nucléaire de référence est le plus FAIBLE des autres années (la chute
    paraît la plus petite possible) ; pour les autres filières, on prend la plus
    FORTE des autres années (leur baisse en 2022 paraît la plus grande possible)
    et pour la consommation la plus FAIBLE (la baisse de 2022 paraît la plus
    petite). Cette « année » n'a jamais existé (le solaire y est celui de 2025,
    la consommation celle de 2024) : c'est un test de robustesse ajouté après
    calcul (T4-04), qui n'entre pas dans la règle de verdict.
    """
    r = t.loc[AUTRES, FILIERES].max()
    r["nucleaire"] = t.loc[AUTRES, "nucleaire"].min()
    r["consommation"] = t.loc[AUTRES, "consommation"].min()
    return r


def reference(t: pd.DataFrame, cle: str, fn) -> pd.Series:
    r = pire(t) if cle == "pire" else fn(t)[COMPOSANTES]
    return r[COMPOSANTES].astype(float)


def solde_de(v: pd.Series) -> float:
    return float(v[FILIERES].sum() - v["consommation"])


# --------------------------------------------------------------------------- #
# I1, I2 — années
# --------------------------------------------------------------------------- #
def annees(t: pd.DataFrame) -> pd.DataFrame:
    p30 = pd.read_csv(OUT / "these1_pas30_annuel.csv").set_index("annee")
    a = t.copy()
    a["solde_pct_conso"] = 100 * a["solde"] / a["consommation"]
    med = t.loc[AUTRES, "nucleaire"].median()
    a["nucleaire_ecart_mediane_pct"] = 100 * (a["nucleaire"] / med - 1)
    a["pct_temps_import"] = 100 - p30["pct_temps_export"].reindex(a.index)
    a["importe"] = a["solde"] < 0
    a = a.rename(columns={c: f"{c}_gwh" for c in COMPOSANTES + ["production_totale", "solde"]})
    return a.reset_index().round(2)


# --------------------------------------------------------------------------- #
# I3, I4 — cascades et contrefactuels
# --------------------------------------------------------------------------- #
def cascades(t: pd.DataFrame) -> tuple[pd.DataFrame, pd.DataFrame]:
    v22 = t.loc[CIBLE, COMPOSANTES].astype(float)
    s22 = solde_de(v22)
    nuc_min = t.loc[AUTRES, "nucleaire"].min()
    lignes, resumes = [], []
    for cle, libelle, fn in REFERENCES:
        r = reference(t, cle, fn)
        s_ref = solde_de(r)
        delta = s22 - s_ref
        # variation de chaque composante, signée « effet sur le solde »
        effets = {f: v22[f] - r[f] for f in FILIERES}
        effets["consommation"] = -(v22["consommation"] - r["consommation"])
        assert abs(sum(effets.values()) - delta) < 0.01, f"cascade incohérente ({cle})"
        part_nuc = effets["nucleaire"] / delta

        lignes.append((cle, libelle, 0, "reference", "Solde de référence", s_ref, s_ref))
        cumul = s_ref
        for i, k in enumerate(COMPOSANTES, start=1):
            cumul += effets[k]
            lignes.append((cle, libelle, i, k, NOMS[k], effets[k], cumul))
        lignes.append((cle, libelle, len(COMPOSANTES) + 1, "solde_2022", "Solde 2022", s22, s22))

        autres_seules = {k: s_ref + effets[k] for k in COMPOSANTES if k != "nucleaire"}
        resumes.append({
            "reference": cle,
            "libelle": libelle,
            "solde_reference_gwh": s_ref,
            "solde_2022_gwh": s22,
            "ecart_solde_gwh": delta,
            "effet_nucleaire_gwh": effets["nucleaire"],
            "effet_autres_gwh": delta - effets["nucleaire"],
            "part_nucleaire_pct": 100 * part_nuc,
            "nucleaire_reference_gwh": r["nucleaire"],
            # nécessité : 2022 avec le nucléaire de référence
            "solde_2022_nucleaire_normal_gwh": s22 - v22["nucleaire"] + r["nucleaire"],
            # nécessité stricte : 2022 avec le plus faible nucléaire des autres années
            "solde_2022_nucleaire_min_gwh": s22 - v22["nucleaire"] + nuc_min,
            # suffisance : référence avec le seul nucléaire de 2022
            "solde_reference_nucleaire_2022_gwh": s_ref - r["nucleaire"] + v22["nucleaire"],
            **{f"solde_reference_seul_{k}_gwh": v for k, v in autres_seules.items()},
            "pire_autre_cause": min(autres_seules, key=autres_seules.get),
            "pire_autre_cause_solde_gwh": min(autres_seules.values()),
        })
    casc = pd.DataFrame(lignes, columns=["reference", "libelle", "ordre", "etape", "nom", "variation_gwh", "cumul_gwh"])
    res = pd.DataFrame(resumes)
    res["necessite"] = res["solde_2022_nucleaire_normal_gwh"] > 0
    res["suffisance"] = res["solde_reference_nucleaire_2022_gwh"] < 0
    res["aucune_autre_cause_suffisante"] = res["pire_autre_cause_solde_gwh"] > 0
    res["cause_principale"] = res["part_nucleaire_pct"] >= 100 * SEUIL_PART
    return casc.round(1), res.round(2)


# --------------------------------------------------------------------------- #
# I5 — calendrier mensuel
# --------------------------------------------------------------------------- #
def mois() -> pd.DataFrame:
    m = pd.read_csv(OUT / "eco2mix_mensuel.csv")
    m["annee"] = m["mois"].str[:4].astype(int)
    m["m"] = m["mois"].str[5:7].astype(int)
    m = m[m["annee"].isin(PERIODE) & m["mois_complet"]].copy()
    m["solde_gwh"] = m["production_totale_gwh"] - m["consommation_gwh"]
    m = m.rename(columns={"nucleaire_gwh": "nucleaire_gwh"})
    autres = m[m["annee"] != CIBLE]
    for col, nom in [("nucleaire_gwh", "nucleaire"), ("solde_gwh", "solde")]:
        g = autres.groupby("m")[col]
        m[f"{nom}_mediane_autres_gwh"] = m["m"].map(g.median())
        m[f"{nom}_min_autres_gwh"] = m["m"].map(g.min())
        m[f"{nom}_max_autres_gwh"] = m["m"].map(g.max())
        # normale du mois sur les 13 années (pour la corrélation des écarts)
        m[f"{nom}_ecart_normale_gwh"] = m[col] - m["m"].map(m.groupby("m")[col].median())
    m["importe"] = m["solde_gwh"] < 0
    cols = ["mois", "annee", "m", "nucleaire_gwh", "solde_gwh", "consommation_gwh", "hydraulique_gwh", "importe",
            "nucleaire_mediane_autres_gwh", "nucleaire_min_autres_gwh", "nucleaire_max_autres_gwh",
            "solde_mediane_autres_gwh", "solde_min_autres_gwh", "solde_max_autres_gwh",
            "nucleaire_ecart_normale_gwh", "solde_ecart_normale_gwh"]
    return m[cols].rename(columns={"m": "num_mois"}).round(1).reset_index(drop=True)


# --------------------------------------------------------------------------- #
# Verdict et sensibilité
# --------------------------------------------------------------------------- #
def verdict(a: pd.DataFrame, res: pd.DataFrame, seuil_chute: float, seuil_part: float) -> tuple[str, dict]:
    l22 = a.set_index("annee").loc[CIBLE]
    nuc_autres = a.set_index("annee").loc[AUTRES, "nucleaire_gwh"]
    import_pct = -l22["solde_pct_conso"]
    chute = -l22["nucleaire_ecart_mediane_pct"]
    med = res.set_index("reference").loc["mediane"]
    prev = res[res["reference"].isin(REFERENCES_PREVUES)]  # le verdict suit les références de T4-01
    c = {
        "C1": bool(import_pct >= SEUIL_IMPORT_PCT),
        "C2": bool(chute >= seuil_chute and l22["nucleaire_gwh"] < nuc_autres.min()),
        "C3": bool(med["necessite"] and med["solde_2022_nucleaire_min_gwh"] > 0),
        "C4": bool((prev["part_nucleaire_pct"] >= 100 * seuil_part).all()),
        "C5": bool(prev["aucune_autre_cause_suffisante"].all()),
    }
    if not c["C1"] or chute < SEUIL_CHUTE_REFUTEE or not med["necessite"]:
        v = "réfutée"
    elif all(c.values()):
        v = "confirmée"
    else:
        v = "nuancée"
    return v, c


def sensibilite(a: pd.DataFrame, res: pd.DataFrame) -> pd.DataFrame:
    lignes = []
    for sc in GRILLE_CHUTE:
        for sp in GRILLE_PART:
            v, c = verdict(a, res, float(sc), float(sp))
            # variante : C4 exigé aussi pour l'année fictive la plus défavorable (T4-04)
            part_pire = float(res.set_index("reference").at["pire", "part_nucleaire_pct"])
            v_pire = "nuancée" if (v == "confirmée" and part_pire < 100 * sp) else v
            lignes.append({"seuil_chute_pct": sc, "seuil_part_nucleaire_pct": round(100 * sp), "verdict": v,
                           "verdict_avec_annee_pire": v_pire, **{k: c[k] for k in ("C2", "C4")}})
    return pd.DataFrame(lignes)


def main() -> None:
    print("Thèse 4 : 2022, import et nucléaire")
    t = table_annuelle()
    a = annees(t)
    casc, res = cascades(t)
    m = mois()
    sens = sensibilite(a, res)

    ecrire(a, "these4_annees.csv")
    ecrire(casc, "these4_references.csv")
    ecrire(res, "these4_contrefactuels.csv")
    ecrire(m, "these4_mois.csv")
    ecrire(sens, "these4_sensibilite.csv")

    # ---- résumé pour le journal ----
    pd.set_option("display.width", 220)
    pd.set_option("display.max_columns", 40)
    print("\nI1-I2 (GWh) :")
    print(a[["annee", "nucleaire_gwh", "nucleaire_ecart_mediane_pct", "fc_nucleaire_pct", "parc_nucleaire_mw",
             "consommation_gwh", "solde_gwh", "solde_pct_conso", "pct_temps_import"]].to_string(index=False))
    print("\nI3-I4 :")
    print(res[["reference", "solde_reference_gwh", "ecart_solde_gwh", "effet_nucleaire_gwh", "part_nucleaire_pct",
               "solde_2022_nucleaire_normal_gwh", "solde_2022_nucleaire_min_gwh",
               "solde_reference_nucleaire_2022_gwh", "pire_autre_cause", "pire_autre_cause_solde_gwh"]]
          .to_string(index=False))
    print("\nCascade (médiane) :")
    print(casc[casc["reference"] == "mediane"][["etape", "variation_gwh", "cumul_gwh"]].to_string(index=False))
    for cle in ("2021", "minimums", "pire"):
        print(f"\nCascade ({cle}) :")
        print(casc[casc["reference"] == cle][["etape", "variation_gwh", "cumul_gwh"]].to_string(index=False))

    print("\nI5 — mois en import :")
    imp = m[m["importe"]]
    print(imp.groupby("annee")["mois"].apply(lambda s: ", ".join(x[5:] for x in s)).to_string())
    corr = m["nucleaire_ecart_normale_gwh"].corr(m["solde_ecart_normale_gwh"])
    print(f"  corrélation écart nucléaire / écart solde (156 mois) : {corr:.3f}")
    m22 = m[m["annee"] == CIBLE]
    print(f"  2022 : nucléaire sous le minimum des autres années {int((m22['nucleaire_gwh'] < m22['nucleaire_min_autres_gwh']).sum())} mois sur 12")
    print(m[m["annee"].between(2021, 2023)][["mois", "nucleaire_gwh", "nucleaire_mediane_autres_gwh",
                                               "nucleaire_min_autres_gwh", "solde_gwh"]].to_string(index=False))

    v, c = verdict(a, res, SEUIL_CHUTE_PCT, SEUIL_PART)
    print(f"\nCritères : {c}  →  verdict « {v} »")
    print("\nSensibilité (verdict par seuil de chute × part) :")
    print(sens.pivot(index="seuil_chute_pct", columns="seuil_part_nucleaire_pct", values="verdict").to_string())
    print("\nAvec l'année fictive la plus défavorable :")
    print(sens.pivot(index="seuil_chute_pct", columns="seuil_part_nucleaire_pct",
                     values="verdict_avec_annee_pire").to_string())


if __name__ == "__main__":
    main()
