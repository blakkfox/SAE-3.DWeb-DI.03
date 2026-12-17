#!/usr/bin/env python3
"""Thèse 3 — « Plus il fait froid, plus la Nouvelle-Aquitaine consomme d'électricité ».

Calcule les indicateurs I1 à I5 et les critères C1 à C5 du journal
decisions/these-3.md, et écrit dans data/processed/ :

  these3_jours.csv         un jour par ligne (2018 → 2026-08) : température,
                           consommation brute et corrigée du jour de la semaine
                           et des fériés, valeur du modèle, jour férié
  these3_bascules.csv      pour chaque température de bascule T* de 10 à 20 °C
                           (pas 0,5) : coefficients du modèle, qualité (R²),
                           corrélation sous T*, part des jours sous T*, verdict
  these3_annees.csv        une ligne par année 2018 → 2025 : pente au froid g
                           (avec T* commun puis T* propre à l'année), part des
                           jours sous T*, part de la consommation due au froid
  these3_mois.csv          pente consommation / température à l'intérieur de
                           chaque mois (moyenne 2018-2025, et hiver par hiver)
  these3_sensibilite_seuils.csv  verdict selon le seuil de corrélation et le
                           seuil d'étendue (part des jours sous T*)

Modèle (moindres carrés, un point par jour) :
  conso = a + g·max(T* − T, 0) + c·max(T − T_clim, 0)
            + effet du jour de la semaine + effet férié
g : GWh de plus par jour et par degré en moins sous T* (chauffage) ;
c : GWh de plus par jour et par degré au-dessus de T_clim (climatisation).
T* et T_clim sont cherchées sur une grille (celles qui minimisent l'erreur).

Usage : python3 scripts/analyser_these3.py   (après preparer_donnees.py)
Dépendances : pandas, numpy, python-dateutil (installé avec pandas).
"""
from __future__ import annotations

import sys
from datetime import timedelta
from pathlib import Path

import numpy as np
import pandas as pd
from dateutil.easter import easter

sys.path.insert(0, str(Path(__file__).resolve().parent))
from preparer_donnees import OUT, ecrire  # noqa: E402

ANNEES = range(2018, 2026)                        # période commune complète (D-02)
GRILLE_TSTAR = np.round(np.arange(10.0, 20.01, 0.5), 1)
GRILLE_TCLIM = np.round(np.arange(18.0, 26.01, 0.5), 1)
# seuils de décision fixés avant calcul (T3-01)
SEUIL_RHO = 0.70          # |ρ| sous T* pour un lien « fort »
SEUIL_PENTE_PCT = 1.0     # g en % de la consommation moyenne par °C
SEUIL_ETENDUE = 50.0      # % des jours de l'année sous T*
RAPPORT_CHALEUR = 1 / 3   # pente de chaleur ≤ g / 3 (règle prévue en T3-01, rétablie en T3-07)
# T3-07 : le critère de T3-06 (effet moyen de la chaleur ≤ erreur type d'un jour) est retiré : il comparait
# une moyenne sur des centaines de jours au bruit d'un seul jour. L'effet moyen reste calculé pour information.
N_TIRAGES = 1000          # tirages du bootstrap par semaines (intervalles robustes, T3-07)
GRAINE = 2026
SEUIL_REFUTEE = 0.30      # |ρ| sous lequel le lien est jugé faible
HIVER = (12, 1, 2)
NOMS_MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."]


# --------------------------------------------------------------------------- #
# Données
# --------------------------------------------------------------------------- #
def feries(annees) -> set[pd.Timestamp]:
    """Jours fériés nationaux (fêtes fixes, lundi de Pâques, Ascension, lundi de Pentecôte)."""
    jours = set()
    for a in annees:
        for m, d in [(1, 1), (5, 1), (5, 8), (7, 14), (8, 15), (11, 1), (11, 11), (12, 25)]:
            jours.add(pd.Timestamp(a, m, d))
        p = pd.Timestamp(easter(a))
        for decalage in (1, 39, 50):
            jours.add(p + timedelta(days=decalage))
    return jours


def charger() -> pd.DataFrame:
    j = pd.read_csv(OUT / "eco2mix_journalier.csv", parse_dates=["date"])
    j = j[j["jour_complet"] & j["tmoy"].notna()].copy()
    j = j[j["date"].dt.year >= ANNEES[0]]
    j["mois"] = j["date"].dt.month
    j["ferie"] = j["date"].isin(feries(range(2018, 2027))).astype(int)
    j["tmoy_veille"] = j["tmoy"].shift(1)
    j["saison"] = j["mois"].map(lambda m: "hiver" if m in (12, 1, 2) else "printemps" if m in (3, 4, 5)
                                else "été" if m in (6, 7, 8) else "automne")
    return j.reset_index(drop=True)


# --------------------------------------------------------------------------- #
# Modèle en coude
# --------------------------------------------------------------------------- #
def matrice(d: pd.DataFrame, tstar: float, tclim: float | None, temp: str = "tmoy") -> np.ndarray:
    t = d[temp].to_numpy()
    cols = [np.ones(len(d)), np.maximum(tstar - t, 0)]
    if tclim is not None:
        cols.append(np.maximum(t - tclim, 0))
    for k in range(2, 8):                       # mardi … dimanche (lundi = référence)
        cols.append((d["jour_semaine"] == k).to_numpy(float))
    cols.append(d["ferie"].to_numpy(float))
    return np.column_stack(cols)


def ajuster(d: pd.DataFrame, tstar: float, tclim: float | None, temp: str = "tmoy") -> dict:
    X = matrice(d, tstar, tclim, temp)
    y = d["consommation_gwh"].to_numpy()
    beta, *_ = np.linalg.lstsq(X, y, rcond=None)
    pred = X @ beta
    res = y - pred
    n, p = X.shape
    sigma2 = res @ res / (n - p)
    cov = sigma2 * np.linalg.pinv(X.T @ X)
    r2 = 1 - (res @ res) / ((y - y.mean()) @ (y - y.mean()))
    g = beta[1]
    c = beta[2] if tclim is not None else 0.0
    # colonne de chaleur vide (aucun jour au-dessus de T_clim) : erreur type non définie
    se_c = float(np.sqrt(max(cov[2, 2], 0.0))) if tclim is not None else 0.0
    k0 = 3 if tclim is not None else 2
    return {"beta": beta, "pred": pred, "sse": float(res @ res), "r2": float(r2),
            "g": float(g), "se_g": float(np.sqrt(cov[1, 1])), "c": float(c), "se_c": float(se_c),
            "dow": beta[k0:k0 + 6], "ferie": float(beta[k0 + 6]), "rmse": float(np.sqrt(res @ res / n))}


def meilleur_tclim(d: pd.DataFrame, tstar: float, temp: str = "tmoy") -> tuple[float, dict]:
    essais = [(tc, ajuster(d, tstar, tc, temp)) for tc in GRILLE_TCLIM if tc > tstar]
    return min(essais, key=lambda e: e[1]["sse"])


def meilleur_modele(d: pd.DataFrame, temp: str = "tmoy") -> tuple[float, float, dict]:
    best = None
    for ts in GRILLE_TSTAR:
        tc, m = meilleur_tclim(d, ts, temp)
        if best is None or m["sse"] < best[2]["sse"]:
            best = (float(ts), float(tc), m)
    return best


def corriger(d: pd.DataFrame, m: dict) -> pd.Series:
    """Consommation ramenée à un jour ouvré « moyen » : retire l'effet du jour de la semaine et des fériés."""
    effets = np.concatenate([[0.0], m["dow"]])          # lundi = 0
    effet_jour = effets[d["jour_semaine"].to_numpy() - 1]
    effet_moyen = effets.mean()
    return d["consommation_gwh"] - (effet_jour - effet_moyen) - m["ferie"] * d["ferie"]


def effet_chaleur(t: pd.Series, c: float, tclim: float) -> tuple[float, float]:
    """Effet moyen de la chaleur (GWh/jour) sur les jours au-dessus de T_clim, et écart moyen à T_clim (°C)."""
    ecart = (t[t > tclim] - tclim)
    if ecart.empty:
        return 0.0, 0.0
    return float(c * ecart.mean()), float(ecart.mean())


def ic_bootstrap(d: pd.DataFrame, tstar: float, tclim: float, n: int = N_TIRAGES) -> dict:
    """Intervalles à 95 % de g et c par bootstrap par blocs d'une semaine (T3-07).

    Les jours voisins se ressemblent (vagues de froid ou de chaleur) : tirer des jours isolés donnerait des
    intervalles trop étroits. On tire donc au hasard des semaines entières, avec remise, et on réajuste.
    """
    rng = np.random.default_rng(GRAINE)
    X = matrice(d, tstar, tclim)
    y = d["consommation_gwh"].to_numpy()
    semaines = (d["date"] - pd.to_datetime(d["date"].min())).dt.days.to_numpy() // 7
    blocs = [np.flatnonzero(semaines == k) for k in np.unique(semaines)]
    gs, cs = [], []
    for _ in range(n):
        idx = np.concatenate([blocs[i] for i in rng.integers(0, len(blocs), len(blocs))])
        beta, *_ = np.linalg.lstsq(X[idx], y[idx], rcond=None)
        gs.append(beta[1]); cs.append(beta[2])
    q = lambda v: np.percentile(v, [2.5, 97.5])
    (gb, gh), (cb, ch) = q(gs), q(cs)
    rap = np.array(cs) / np.array(gs)
    return {"g_bas": gb, "g_haut": gh, "c_bas": cb, "c_haut": ch,
            "rapport_bas": float(np.percentile(rap, 2.5)), "rapport_haut": float(np.percentile(rap, 97.5))}


def spearman(x: pd.Series, y: pd.Series) -> float:
    return float(np.corrcoef(x.rank(), y.rank())[0, 1])


def pente_intra(d: pd.DataFrame, col: str = "conso_corrigee") -> float:
    """Pente col / température après retrait de la moyenne de chaque (année, mois) : GWh/°C."""
    g = d.groupby([d["date"].dt.year, "mois"])
    x = d["tmoy"] - g["tmoy"].transform("mean")
    y = d[col] - g[col].transform("mean")
    return float((x * y).sum() / (x * x).sum())


# --------------------------------------------------------------------------- #
# Verdict
# --------------------------------------------------------------------------- #
def verdict(rho: float, g_pct: float, g_min_annee_pct: float, intra_ok: bool, etendue: float,
            chaleur_ratio: float, seuil_rho=SEUIL_RHO, seuil_etendue=SEUIL_ETENDUE) -> str:
    if -rho < SEUIL_REFUTEE or g_pct <= 0:
        return "réfutée"
    c1 = -rho >= seuil_rho
    c2 = g_pct >= SEUIL_PENTE_PCT
    c3 = g_min_annee_pct >= SEUIL_PENTE_PCT
    c5 = etendue >= seuil_etendue and chaleur_ratio <= RAPPORT_CHALEUR
    return "confirmée" if (c1 and c2 and c3 and intra_ok and c5) else "nuancée"


# --------------------------------------------------------------------------- #
# Programme principal
# --------------------------------------------------------------------------- #
def main() -> None:
    print("Thèse 3 : consommation et température (2018-2025, pas journalier)")
    tout = charger()
    d = tout[tout["date"].dt.year.isin(ANNEES)].copy()
    assert len(d) == 2922, f"{len(d)} jours au lieu de 2922"
    conso_moy = d["consommation_gwh"].mean()

    # --- modèle principal -------------------------------------------------- #
    tstar, tclim, m = meilleur_modele(d)
    g_pct = 100 * m["g"] / conso_moy
    d["conso_corrigee"] = corriger(d, m)
    d["modele"] = m["pred"]
    sous = d["tmoy"] < tstar
    rho_sous = spearman(d.loc[sous, "tmoy"], d.loc[sous, "conso_corrigee"])
    rho_tout = spearman(d["tmoy"], d["conso_corrigee"])
    rho_brut = spearman(d["tmoy"], d["consommation_gwh"])
    etendue = 100 * sous.mean()
    chaleur_ratio = abs(m["c"]) / m["g"]
    chaleur_gwh, _ = effet_chaleur(d["tmoy"], m["c"], tclim)
    ic = ic_bootstrap(d, tstar, tclim)

    # --- I3 : année par année --------------------------------------------- #
    lignes = []
    for a in ANNEES:
        da = d[d["date"].dt.year == a]
        ma = ajuster(da, tstar, tclim)                      # T* et T_clim communs
        ts_a, tc_a, ma2 = meilleur_modele(da)               # T* propre à l'année
        froid = ma["g"] * np.maximum(tstar - da["tmoy"], 0).sum()
        ch_a, _ = effet_chaleur(da["tmoy"], ma["c"], tclim)
        ic_a = ic_bootstrap(da, tstar, tclim)
        lignes.append({
            "annee": a, "nb_jours": len(da), "tmoy": da["tmoy"].mean(),
            "dju_chauffage": da["dju_chauffage"].sum(),
            "g_gwh_par_degre": ma["g"], "g_ic95_bas": ic_a["g_bas"], "g_ic95_haut": ic_a["g_haut"],
            "g_pct_par_degre": 100 * ma["g"] / da["consommation_gwh"].mean(),
            "c_gwh_par_degre": ma["c"], "c_ic95_bas": ic_a["c_bas"], "c_ic95_haut": ic_a["c_haut"],
            "rapport_chaleur_froid": ma["c"] / ma["g"], "rapport_ic95_bas": ic_a["rapport_bas"],
            "rapport_ic95_haut": ic_a["rapport_haut"], "r2": ma["r2"], "rmse_gwh": ma["rmse"],
            "effet_chaleur_moyen_gwh": ch_a,
            "tstar_annee": ts_a, "g_tstar_annee": ma2["g"],
            "pct_jours_sous_tstar": 100 * (da["tmoy"] < tstar).mean(),
            "rho_sous_tstar": spearman(da.loc[da["tmoy"] < tstar, "tmoy"],
                                       da.loc[da["tmoy"] < tstar, "conso_corrigee"]),
            "conso_gwh": da["consommation_gwh"].sum(), "conso_due_au_froid_gwh": froid,
            "pct_conso_due_au_froid": 100 * froid / da["consommation_gwh"].sum(),
        })
    annees = pd.DataFrame(lignes)
    g_min_annee_pct = annees["g_pct_par_degre"].min()

    # --- I4 : à l'intérieur d'un même mois -------------------------------- #
    lm = []
    for mo in range(1, 13):
        dm = d[d["mois"] == mo]
        lm.append({"mois": mo, "nom": NOMS_MOIS[mo - 1], "periode": "2018-2025",
                   "pente_gwh_par_degre_en_moins": -pente_intra(dm),
                   "tmoy": dm["tmoy"].mean(), "pct_jours_sous_tstar": 100 * (dm["tmoy"] < tstar).mean()})
    # hiver par hiver (déc. N, janv.-févr. N+1), pour C4
    d["hiver"] = d["date"].dt.year - d["mois"].isin((1, 2)).astype(int)
    for h in range(2018, 2025):
        dh = d[d["mois"].isin(HIVER) & (d["hiver"] == h)]
        lm.append({"mois": 0, "nom": f"hiver {h}-{h + 1}", "periode": f"{h}-{h + 1}",
                   "pente_gwh_par_degre_en_moins": -pente_intra(dh), "tmoy": dh["tmoy"].mean(),
                   "pct_jours_sous_tstar": 100 * (dh["tmoy"] < tstar).mean()})
    mois = pd.DataFrame(lm)
    pentes_djf = mois[(mois["mois"].isin(HIVER))]["pente_gwh_par_degre_en_moins"]
    pentes_hivers = mois[mois["mois"] == 0]["pente_gwh_par_degre_en_moins"]
    intra_ok = bool((pentes_djf > 0).all() and (pentes_hivers > 0).all())
    intra_sous = -pente_intra(d[sous])          # tous les mois, jours sous T*

    # --- sensibilité à T* -------------------------------------------------- #
    lb = []
    for ts in GRILLE_TSTAR:
        tc, mt = meilleur_tclim(d, ts)
        corr = corriger(d, mt)
        s = d["tmoy"] < ts
        gp = 100 * mt["g"] / conso_moy
        g_min = min(100 * ajuster(d[d["date"].dt.year == a], ts, tc)["g"]
                    / d.loc[d["date"].dt.year == a, "consommation_gwh"].mean() for a in ANNEES)
        rho = spearman(d.loc[s, "tmoy"], corr[s])
        ratio = abs(mt["c"]) / mt["g"] if mt["g"] > 0 else np.inf
        ch, _ = effet_chaleur(d["tmoy"], mt["c"], tc)
        lb.append({"tstar": ts, "tclim": tc, "a_gwh": mt["beta"][0] + np.concatenate([[0], mt["dow"]]).mean(),
                   "g_gwh_par_degre": mt["g"], "g_pct_par_degre": gp, "c_gwh_par_degre": mt["c"],
                   "r2": mt["r2"], "rmse_gwh": mt["rmse"], "rho_sous_tstar": rho,
                   "pct_jours_sous_tstar": 100 * s.mean(), "g_min_annee_pct": g_min,
                   "rapport_chaleur_froid": ratio, "effet_chaleur_moyen_gwh": ch, "optimum": ts == tstar,
                   "verdict": verdict(rho, gp, g_min, intra_ok, 100 * s.mean(), ratio)})
    bascules = pd.DataFrame(lb)

    # --- sensibilité aux seuils de décision -------------------------------- #
    ls = []
    for sr in np.round(np.arange(0.50, 0.951, 0.05), 2):
        for se in range(30, 91, 5):
            ls.append({"seuil_rho": sr, "seuil_etendue_pct": se,
                       "verdict": verdict(rho_sous, g_pct, g_min_annee_pct, intra_ok, etendue, chaleur_ratio,
                                          seuil_rho=sr, seuil_etendue=se)})
    seuils = pd.DataFrame(ls)

    # --- variantes et contrôle hors échantillon ---------------------------- #
    dv = d.dropna(subset=["tmoy_veille"]).copy()
    dv["tmoy_lisse"] = (dv["tmoy"] + dv["tmoy_veille"]) / 2
    variantes = {}
    for nom, col in [("tmoy du jour", "tmoy"), ("tmoy de la veille", "tmoy_veille"),
                     ("moyenne jour + veille", "tmoy_lisse"), ("tmin du jour", "tmin")]:
        ts_v, tc_v, mv = meilleur_modele(dv, col)
        variantes[nom] = (ts_v, tc_v, mv["g"], mv["r2"], mv["rmse"])
    d26 = tout[tout["date"].dt.year == 2026]
    p26 = matrice(d26, tstar, tclim) @ m["beta"]
    err26 = d26["consommation_gwh"].to_numpy() - p26

    # --- écriture ----------------------------------------------------------- #
    sortie = tout.copy()
    sortie["conso_corrigee"] = corriger(sortie, m)
    sortie["modele"] = matrice(sortie, tstar, tclim) @ m["beta"]
    sortie["echantillon"] = np.where(sortie["date"].dt.year <= ANNEES[-1], "2018-2025", "controle 2026")
    sortie["date"] = sortie["date"].dt.strftime("%Y-%m-%d")
    ecrire(sortie[["date", "annee", "mois", "saison", "jour_semaine", "ferie", "tmoy", "tmin", "tmax",
                   "consommation_gwh", "conso_corrigee", "modele", "echantillon"]].round(3), "these3_jours.csv")
    ecrire(bascules.round(4), "these3_bascules.csv")
    ecrire(annees.round(4), "these3_annees.csv")
    ecrire(mois.round(4), "these3_mois.csv")
    ecrire(seuils, "these3_sensibilite_seuils.csv")

    # --- résumé pour le journal -------------------------------------------- #
    pd.set_option("display.width", 220)
    print(f"\nModèle principal : T* = {tstar} °C, T_clim = {tclim} °C, R² = {m['r2']:.3f}, "
          f"erreur type = {m['rmse']:.2f} GWh/j (conso moyenne {conso_moy:.1f} GWh/j)")
    print(f"  g = {m['g']:.2f} ± {1.96 * m['se_g']:.2f} GWh/j/°C = {g_pct:.2f} %/°C ; "
          f"c = {m['c']:.2f} ± {1.96 * m['se_c']:.2f} GWh/j/°C (rapport |c|/g = {chaleur_ratio:.2f})")
    print(f"  intervalles robustes (bootstrap par semaines) : g [{ic['g_bas']:.2f} ; {ic['g_haut']:.2f}], "
          f"c [{ic['c_bas']:.2f} ; {ic['c_haut']:.2f}], c/g [{ic['rapport_bas']:.2f} ; {ic['rapport_haut']:.2f}]")
    print(f"  effet moyen de la chaleur sur les jours > T_clim = {chaleur_gwh:.2f} GWh/j "
          f"(information, hors verdict depuis T3-07)")
    print(f"  effets jour (mar→dim, vs lundi) : {np.round(m['dow'], 1)} ; férié : {m['ferie']:.1f} GWh")
    print(f"  ρ Spearman sous T* (corrigée) = {rho_sous:.3f} ; tous jours corrigée = {rho_tout:.3f} ; "
          f"tous jours brute = {rho_brut:.3f}")
    print(f"  jours sous T* : {etendue:.1f} % ; pente intra-mois sous T* : {intra_sous:.2f} GWh/°C en moins")
    print("\nAnnée par année :")
    print(annees.round(2).to_string(index=False))
    print("\nPente à l'intérieur de chaque mois (GWh de plus par degré en moins) :")
    print(mois.round(2).to_string(index=False))
    print(f"  C4 (intra-mois DJF > 0 et chaque hiver > 0) : {intra_ok}")
    print("\nSensibilité à T* :")
    print(bascules.round(3).to_string(index=False))
    print("\nVariantes de température :")
    for k, v in variantes.items():
        print(f"  {k:24s} T* {v[0]:5.1f}  T_clim {v[1]:5.1f}  g {v[2]:6.2f}  R² {v[3]:.3f}  erreur {v[4]:.2f}")
    print(f"\nContrôle 2026 (jan.-août, {len(d26)} jours) : écart moyen {err26.mean():+.2f} GWh/j, "
          f"erreur absolue moyenne {np.abs(err26).mean():.2f} GWh/j "
          f"({100 * np.abs(err26).mean() / d26['consommation_gwh'].mean():.1f} %)")
    crit = {
        "C1 lien |ρ| ≥ 0,70": -rho_sous >= SEUIL_RHO,
        "C2 g ≥ 1 %/°C": g_pct >= SEUIL_PENTE_PCT,
        "C3 g ≥ 1 %/°C chaque année": g_min_annee_pct >= SEUIL_PENTE_PCT,
        "C4 effet propre du froid": intra_ok,
        "C5 étendue ≥ 50 % et chaleur ≤ g/3": etendue >= SEUIL_ETENDUE and chaleur_ratio <= RAPPORT_CHALEUR,
    }
    print("\nCritères :", crit)
    v = verdict(rho_sous, g_pct, g_min_annee_pct, intra_ok, etendue, chaleur_ratio)
    print(f"Verdict : {v}")
    print("\nPlages de T* par verdict :")
    print(bascules.groupby("verdict")["tstar"].agg(["min", "max", "count"]).to_string())
    print("\nVerdict selon les seuils (lignes : seuil ρ, colonnes : étendue %) :")
    print(seuils.pivot(index="seuil_rho", columns="seuil_etendue_pct", values="verdict")
          .replace({"confirmée": "C", "nuancée": "n", "réfutée": "R"}).to_string())


if __name__ == "__main__":
    main()
