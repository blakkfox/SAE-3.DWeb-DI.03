#!/usr/bin/env python3
"""Justification des seuils des cinq thèses par nos propres données.

Les seuils de décision des journaux (decisions/these-*.md) ont été fixés avant
calcul. Plusieurs étaient des conventions sans repère chiffré. Ce script ne les
change pas : il calcule, à partir des données du dépôt, les grandeurs qui
permettent de les situer (variation « ordinaire » d'une année à l'autre, bruit
de mesure, pente du plateau, etc.), pour que chaque seuil soit comparé à quelque
chose de mesuré.

Écrit data/processed/justification_seuils.csv : une ligne par repère, avec la
thèse, le seuil concerné, la grandeur calculée et sa valeur.

Usage : python3 scripts/justifier_seuils.py
        (après preparer_donnees.py et analyser_these1.py … analyser_these5.py)
Dépendances : pandas, numpy ; le contrôle du taux de charge (thèse 5) relit le
brut éCO2mix via charger_eco2mix().
"""
from __future__ import annotations

import sys
from pathlib import Path

import numpy as np
import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parent))
from preparer_donnees import OUT, charger_eco2mix, ecrire  # noqa: E402

LIGNES: list[dict] = []


def repere(these: int, seuil: str, grandeur: str, valeur: float, unite: str = "") -> None:
    LIGNES.append({"these": these, "seuil": seuil, "grandeur": grandeur,
                   "valeur": round(float(valeur), 4), "unite": unite})


def lire(nom: str) -> pd.DataFrame:
    return pd.read_csv(OUT / f"{nom}.csv")


# --------------------------------------------------------------------------- #
# Thèse 1 — « la plupart des années » et part non renouvelable des bioénergies
# --------------------------------------------------------------------------- #
def these1() -> None:
    b = lire("these1_bilans_annuels").set_index("annee")
    bio = lire("bilan_annuel").set_index("annee")["prod_bioenergies_gwh"]
    repere(1, "la plupart des années", "nombre d'années de la période", len(b), "années")
    repere(1, "la plupart des années", "majorité stricte", len(b) // 2 + 1, "années")
    # part des bioénergies qu'il faudrait compter comme non renouvelable pour
    # que l'année « sans EnR » repasse à l'export
    imp = b[b["solde_sans_enr_gwh"] < 0]
    part = -imp["solde_sans_enr_gwh"] / bio.loc[imp.index] * 100
    for a, v in part.items():
        repere(1, "bioénergies à 50 % (sensibilité)",
               f"part non renouvelable des bioénergies qui ferait exporter {a} sans EnR", v, "%")
    repere(1, "bioénergies à 50 % (sensibilité)",
           "années « sans EnR » en import qui le restent même si toutes les bioénergies étaient non renouvelables",
           int((part > 100).sum()), "années")
    # verdict « nuancée » (T1-05, T1-08) : le contrefactuel « sans EnR » laisse le nucléaire à son niveau de l'année.
    # Or le même parc (6 630 MW, inchangé depuis 2013) a déjà produit davantage : son meilleur niveau hors 2022.
    nuc = b["production_nucleaire_gwh"]
    nuc_max = nuc.drop(2022).max()
    repere(1, "verdict nuancée (C3)", f"production nucléaire la plus haute, même parc ({int(nuc.drop(2022).idxmax())})",
           nuc_max, "GWh")
    hors22 = imp.drop(2022, errors="ignore")
    marge = nuc_max - nuc.loc[hors22.index]
    for a in hors22.index:
        repere(1, "verdict nuancée (C3)",
               f"{a} : manque « sans EnR » / nucléaire que le parc a déjà su produire en plus",
               -hors22.loc[a, "solde_sans_enr_gwh"] / marge.loc[a] * 100, "%")
    repere(1, "verdict nuancée (C3)",
           "années d'import « sans EnR » (hors 2022) dont le manque tient dans cette marge du nucléaire",
           int((-hors22["solde_sans_enr_gwh"] <= marge).sum()), f"années sur {len(hors22)}")
    # 2022 est exclue : l'argument suppose des réacteurs disponibles, ce qu'ils n'étaient pas (thèse 4 : parc
    # inchangé, production −47,5 %). Le calcul est donné pour montrer jusqu'où l'argument irait si on l'appliquait.
    repere(1, "verdict nuancée (C3)", "2022 (hors champ, réacteurs indisponibles) : manque « sans EnR » / même marge",
           -b.loc[2022, "solde_sans_enr_gwh"] / (nuc_max - nuc.loc[2022]) * 100, "%")
    # le niveau de 2019 n'est pas atteint chaque année : combien d'années l'atteignent à 5 % près ?
    repere(1, "verdict nuancée (C3)", "années (hors 2022) où le nucléaire atteint au moins 95 % du niveau de 2019",
           int((nuc.drop(2022) >= 0.95 * nuc_max).sum()), f"années sur {len(nuc) - 1}")
    # et dans l'autre sens : les EnR ne pourraient pas remplacer le nucléaire
    sn = 1 - b["solde_sans_nucleaire_gwh"] / b["production_enr_gwh"]
    repere(1, "verdict nuancée (C2, C4)",
           "facteur par lequel multiplier la production EnR de l'année pour combler le manque « sans nucléaire », "
           "minimum 2013-2025", sn.min(), "fois")


# --------------------------------------------------------------------------- #
# Thèse 2 — seuil 1,25 et marge 0,10
# --------------------------------------------------------------------------- #
def these2() -> None:
    s = lire("these2_saisons")
    # écart « ordinaire » : même saison, d'une année à l'autre
    repere(2, "S = 1,25", "rapport hiver le plus consommateur / hiver le moins consommateur (2013-2025)",
           s["conso_jour_hiver_gwh"].max() / s["conso_jour_hiver_gwh"].min())
    repere(2, "S = 1,25", "rapport été le plus consommateur / été le moins consommateur (2013-2025)",
           s["conso_jour_ete_gwh"].max() / s["conso_jour_ete_gwh"].min())
    # écart entre deux saisons d'intersaison, sans chauffage ni été franc
    j = lire("eco2mix_journalier")
    j = j[j["jour_complet"] & j["annee"].between(2013, 2025)]
    mam = j[j["mois"].isin([3, 4, 5])].groupby("annee")["consommation_gwh"].mean()
    son = j[j["mois"].isin([9, 10, 11])].groupby("annee")["consommation_gwh"].mean()
    r = (np.maximum(mam, son) / np.minimum(mam, son)).dropna()
    repere(2, "S = 1,25", "rapport printemps / automne (le plus grand des deux), maximum 2013-2025", r.max())
    i1 = s["rapport_djf_jja"]
    repere(2, "marge 0,10", "écart type du rapport hiver / été (I1) d'une année à l'autre", i1.std())
    repere(2, "marge 0,10", "plus grande variation de I1 entre deux années consécutives",
           i1.diff().abs().max())
    # verdict « confirmée » (T2-04, T2-07) : le seul écart de C3 (semestres, 2022) n'est pas distinguable du seuil,
    # alors que l'indicateur principal reste au-dessus du seuil même au bas de son intervalle.
    repere(2, "verdict confirmée (C3)", "I1 : borne basse de l'intervalle à 95 %, minimum 2013-2025",
           s["rapport_djf_jja_ic95_bas"].min())
    r22 = s.set_index("couple").loc[2022]
    repere(2, "verdict confirmée (C3)", "I2 en 2022 (seule valeur sous 1,25)", r22["rapport_semestres"])
    repere(2, "verdict confirmée (C3)", "I2 en 2022 : borne basse de l'intervalle à 95 %", r22["rapport_semestres_ic95_bas"])
    repere(2, "verdict confirmée (C3)", "I2 en 2022 : borne haute de l'intervalle à 95 %", r22["rapport_semestres_ic95_haut"])
    repere(2, "verdict confirmée (C3)", "I2 : années dont l'intervalle contient 1,25",
           int(((s["rapport_semestres_ic95_bas"] <= 1.25) & (s["rapport_semestres_ic95_haut"] >= 1.25)).sum()), "années")
    repere(2, "verdict confirmée (C3)", "I1 : années dont l'intervalle contient 1,25",
           int(((s["rapport_djf_jja_ic95_bas"] <= 1.25) & (s["rapport_djf_jja_ic95_haut"] >= 1.25)).sum()), "années")
    # où se placent les mois que les semestres ajoutent : 0 = niveau de l'été (JJA), 1 = niveau de l'hiver (DJF)
    m = j.groupby("mois")["consommation_gwh"].mean()
    hiv, ete = m[[12, 1, 2]].mean(), m[[6, 7, 8]].mean()
    for mo, nom in [(10, "octobre (compté en « hiver »)"), (3, "mars (compté en « hiver »)"),
                    (4, "avril (compté en « été »)"), (9, "septembre (compté en « été »)")]:
        repere(2, "verdict confirmée (C3)", f"position de {nom} entre l'été (0) et l'hiver (1)",
               (m[mo] - ete) / (hiv - ete))


# --------------------------------------------------------------------------- #
# Thèse 3 — |ρ| ≥ 0,70, g ≥ 1 %/°C, 50 % des jours, volet été de C5 (g / 3, rétabli en T3-07)
# --------------------------------------------------------------------------- #
def these3() -> None:
    bsc = lire("these3_bascules")
    opt = bsc[bsc["optimum"]].iloc[0]
    tstar, tclim, g, c = opt["tstar"], opt["tclim"], opt["g_gwh_par_degre"], opt["c_gwh_par_degre"]
    j = lire("these3_jours")
    j = j[j["echantillon"] == "2018-2025"]
    moy = j["consommation_gwh"].mean()
    plateau = j[(j["tmoy"] >= tstar) & (j["tmoy"] <= tclim)]
    pente = np.polyfit(plateau["tmoy"], plateau["conso_corrigee"], 1)[0]
    repere(3, "g ≥ 1 %/°C", f"pente du plateau ({tstar:g}-{tclim:g} °C), sans chauffage ni climatisation",
           pente / moy * 100, "%/°C")
    rho = plateau[["tmoy", "conso_corrigee"]].corr(method="spearman").iloc[0, 1]
    repere(3, "|ρ| ≥ 0,70", "corrélation de rang sur le plateau (aucun lien attendu)", rho)
    # même corrélation sous T*, mais à l'intérieur de chaque mois (effet de la saison retiré)
    froid = j[j["tmoy"] < tstar].copy()
    froid["t_c"] = froid["tmoy"] - froid.groupby(["annee", "mois"])["tmoy"].transform("mean")
    froid["y_c"] = froid["conso_corrigee"] - froid.groupby(["annee", "mois"])["conso_corrigee"].transform("mean")
    repere(3, "|ρ| ≥ 0,70", "corrélation de rang sous T*, à l'intérieur d'un même mois",
           froid[["t_c", "y_c"]].corr(method="spearman").iloc[0, 1])
    # énergie due au froid et à la chaleur
    froid_gwh = (g * np.maximum(tstar - j["tmoy"], 0)).sum()
    chaud_gwh = (c * np.maximum(j["tmoy"] - tclim, 0)).sum()
    repere(3, "volet été de C5", "consommation due à la chaleur ÷ consommation due au froid (2018-2025)",
           chaud_gwh / froid_gwh * 100, "%")
    repere(3, "volet été de C5", "consommation due à la chaleur ÷ consommation totale (2018-2025)",
           chaud_gwh / j["consommation_gwh"].sum() * 100, "%")
    chauds = j[j["tmoy"] > tclim]
    repere(3, "volet été de C5", "effet moyen de la chaleur sur les jours au-dessus de T_clim",
           (c * (chauds["tmoy"] - tclim)).mean(), "GWh/jour")
    repere(3, "volet été de C5", "rapport pente de chaleur ÷ pente de froid (modèle retenu, limite 1/3)", c / g)
    repere(3, "50 % des jours", "jours sous T* (modèle retenu)", opt["pct_jours_sous_tstar"], "%")


# --------------------------------------------------------------------------- #
# Thèse 4 — import ≥ 1 %, chute ≥ 25 %, réfutée < 10 %, part ≥ 2/3
# --------------------------------------------------------------------------- #
def these4() -> None:
    a = lire("these4_annees").set_index("annee")
    # bruit de mesure : écart entre le solde (production − consommation) et les échanges mesurés
    bruit = ((a["solde_gwh"] + a["echanges_gwh"]).abs() / a["consommation_gwh"] * 100)
    repere(4, "import ≥ 1 %", "plus grand écart annuel solde / échanges mesurés, en % de la consommation",
           bruit.max(), "%")
    autres = a.drop(index=2022)
    # variation « ordinaire » du nucléaire : chaque autre année face à la médiane des 11 autres (2022 exclue)
    ecarts = []
    for an in autres.index:
        med = autres.drop(index=an)["nucleaire_gwh"].median()
        ecarts.append(100 * (autres.loc[an, "nucleaire_gwh"] / med - 1))
    ecarts = pd.Series(ecarts, index=autres.index)
    repere(4, "chute ≥ 25 %", "plus forte baisse d'une autre année sous la médiane des 11 autres", -ecarts.min(), "%")
    repere(4, "chute ≥ 25 %", "plus forte hausse d'une autre année au-dessus de la médiane des 11 autres",
           ecarts.max(), "%")
    repere(4, "chute ≥ 25 %", "écart type de ces écarts", ecarts.std(), "%")
    hyd = a["hydraulique_gwh"]
    repere(4, "contexte « sécheresse »", "rang de l'hydraulique 2022 (1 = plus basse des 13 années)",
           int(hyd.rank().loc[2022]))
    repere(4, "contexte « sécheresse »", "hydraulique 2022 face à la médiane des 12 autres années",
           100 * (hyd.loc[2022] / hyd.drop(index=2022).median() - 1), "%")


# --------------------------------------------------------------------------- #
# Thèse 5 — production ×2, FC ≤ +10 %, taux de charge > 5 %
# --------------------------------------------------------------------------- #
def these5() -> None:
    t = lire("these5_annees").set_index("annee")
    fc = t.loc[2015:2025, "fc_pct"]
    repere(5, "production ×2", "FC le plus haut ÷ FC le plus bas (2015-2025) : ce que le soleil seul peut faire",
           fc.max() / fc.min())
    var = t.loc[2014:2025, "variation_fc_pct"]
    repere(5, "FC ≤ +10 %", "plus forte hausse du FC d'une année sur l'autre (2014-2025)", var.max(), "%")
    repere(5, "FC ≤ +10 %", "plus forte baisse du FC d'une année sur l'autre (2014-2025)", var.min(), "%")
    repere(5, "FC ≤ +10 %", "écart type des variations annuelles du FC", var.std(), "%")
    # sensibilité du contrôle I6 au seuil de taux de charge
    e = charger_eco2mix()
    e["annee"] = e["local"].dt.year
    e = e[e["annee"].between(2020, 2025)]
    parc = t["parc_service_mw"]
    for seuil in (2, 5, 10, 20):
        f = e[(e["tch_solaire"] > seuil) & (e["solaire"] > 0)].copy()
        f["p"] = f["solaire"] / (f["tch_solaire"] / 100)
        pm = f.groupby(["annee", f["local"].dt.month])["p"].median().groupby("annee").mean()
        ecart = 100 * (parc.loc[pm.index] / pm - 1)
        repere(5, "taux de charge > 5 % (I6)", f"écart parc source 3 / puissance éCO2mix en 2024, seuil {seuil} %",
               ecart.loc[2024], "%")
        repere(5, "taux de charge > 5 % (I6)", f"écart parc source 3 / puissance éCO2mix en 2020, seuil {seuil} %",
               ecart.loc[2020], "%")


def main() -> None:
    these1()
    these2()
    these3()
    these4()
    these5()
    df = pd.DataFrame(LIGNES)
    ecrire(df, "justification_seuils.csv")
    with pd.option_context("display.max_colwidth", 110, "display.width", 200):
        print(df.to_string(index=False))


if __name__ == "__main__":
    main()
