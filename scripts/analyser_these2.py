#!/usr/bin/env python3
"""Thèse 2 — « La Nouvelle-Aquitaine consomme nettement plus d'électricité en hiver qu'en été ».

Calcule les indicateurs I1 à I5 et les critères C1 à C5 du journal
decisions/these-2.md, et écrit dans data/processed/ :

  these2_saisons.csv          une ligne par couple « été N / hiver N-N+1 » :
                              consommation moyenne par jour, rapports I1 à I4,
                              part des jours d'hiver au-dessus du seuil (I5),
                              température moyenne des saisons (2018 →)
  these2_sensibilite_seuil.csv  pour chaque seuil de 1,00 à 2,00 (pas 0,01) :
                              nombre d'années (sur 13) où chaque indicateur
                              atteint le seuil, et verdict selon la règle
                              (indicateur principal seul, puis I1 à I4)
  these2_mois_moyen.csv       consommation moyenne par jour, mois par mois et
                              année par année (courbe de saisonnalité)
  these2_jours.csv            consommation de chaque jour d'hiver et d'été
                              (histogrammes, I5)

Hiver N = décembre N + janvier et février N+1 ; été N = juin, juillet, août N.
On compare des moyennes par jour (GWh/jour), car les saisons n'ont pas le même
nombre de jours. Seuls les jours complets sont gardés.

Usage : python3 scripts/analyser_these2.py   (après preparer_donnees.py)
        python3 scripts/analyser_these2.py 1.4   (autre seuil principal)
Dépendance : pandas.
"""
from __future__ import annotations

import sys
from pathlib import Path

import numpy as np
import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parent))
from preparer_donnees import OUT, ecrire  # noqa: E402

SEUIL = 1.25                    # seuil principal de « nettement » (T2-01)
MARGE = 0.10                    # marge minimale au-dessus du seuil pour « confirmée »
COUPLES = range(2013, 2026)     # été N / hiver N-N+1, de 2013 à 2025
SEUILS = np.round(np.arange(1.00, 2.001, 0.01), 2)
HIVER, ETE = (12, 1, 2), (6, 7, 8)
SEM_HIVER, SEM_ETE = (10, 11, 12, 1, 2, 3), (4, 5, 6, 7, 8, 9)
N_TIRAGES = 2000                # bootstrap par semaines des rapports I1 et I2 (T2-07)
GRAINE = 2026
INDICATEURS = {
    "I1": "rapport_djf_jja",
    "I2": "rapport_semestres",
    "I3": "rapport_mois_max_min",
    "I4": "rapport_pointes",
}


def jours() -> pd.DataFrame:
    j = pd.read_csv(OUT / "eco2mix_journalier.csv", parse_dates=["date"])
    j = j[j["jour_complet"]].copy()
    j["mois"] = j["date"].dt.month
    # couple « été N / hiver N-N+1 » : déc. N → couple N ; jan.-fév. N+1 → couple N
    j["couple"] = j["date"].dt.year - j["mois"].isin((1, 2)).astype(int)
    # même logique pour les semestres : oct.-déc. N et jan.-mars N+1 → couple N
    j["couple_sem"] = j["date"].dt.year - j["mois"].isin((1, 2, 3)).astype(int)
    # douze mois de juin N à mai N+1 → couple N (contient l'été N et l'hiver N-N+1), pour I3 (T2-06)
    j["couple_12m"] = j["date"].dt.year - (j["mois"] < 6).astype(int)
    return j


def saisons(j: pd.DataFrame, seuil: float) -> pd.DataFrame:
    def moy(masque, cle):
        return j[masque].groupby(cle)["consommation_gwh"]

    h = moy(j["mois"].isin(HIVER), "couple")
    e = moy(j["mois"].isin(ETE), "couple")
    sh = moy(j["mois"].isin(SEM_HIVER), "couple_sem").mean()
    se = moy(j["mois"].isin(SEM_ETE), "couple_sem").mean()
    t_h = j[j["mois"].isin(HIVER)].groupby("couple")["tmoy"].mean()
    t_e = j[j["mois"].isin(ETE)].groupby("couple")["tmoy"].mean()
    pointe_h = j[j["mois"].isin(HIVER)].groupby("couple")["pointe_conso_mw"].max()
    pointe_e = j[j["mois"].isin(ETE)].groupby("couple")["pointe_conso_mw"].max()

    s = pd.DataFrame({
        "nb_jours_hiver": h.size(),
        "nb_jours_ete": e.size(),
        "conso_jour_hiver_gwh": h.mean(),
        "conso_jour_ete_gwh": e.mean(),
        "conso_jour_sem_hiver_gwh": sh,
        "conso_jour_sem_ete_gwh": se,
        "pointe_hiver_mw": pointe_h,
        "pointe_ete_mw": pointe_e,
        "tmoy_hiver": t_h,
        "tmoy_ete": t_e,
    }).loc[list(COUPLES)]
    s.index.name = "couple"

    s["rapport_djf_jja"] = s["conso_jour_hiver_gwh"] / s["conso_jour_ete_gwh"]
    s["rapport_semestres"] = s["conso_jour_sem_hiver_gwh"] / s["conso_jour_sem_ete_gwh"]
    s["rapport_pointes"] = s["pointe_hiver_mw"] / s["pointe_ete_mw"]

    # I3 : mois le plus fort / le plus faible des douze mois de juin N à mai N+1 (moyenne par jour).
    # Avant T2-06 : année calendaire, qui ne correspondait pas au couple été N / hiver N-N+1.
    m = j.groupby([j["couple_12m"].rename("couple"), "mois"])["consommation_gwh"].mean().unstack()
    m = m[m.notna().all(axis=1)]
    s["mois_max"] = m.idxmax(axis=1)
    s["mois_min"] = m.idxmin(axis=1)
    s["rapport_mois_max_min"] = m.max(axis=1) / m.min(axis=1)

    # I5 : part des jours d'hiver au-dessus de seuil × moyenne de l'été précédent
    hj = j[j["mois"].isin(HIVER)].join(s["conso_jour_ete_gwh"], on="couple")
    s["pct_jours_hiver_sup_seuil"] = 100 * (
        (hj["consommation_gwh"] >= seuil * hj["conso_jour_ete_gwh"]).groupby(hj["couple"]).mean()
    )
    # chevauchement : part des jours d'hiver moins consommateurs que le jour d'été le plus fort
    max_ete = j[j["mois"].isin(ETE)].groupby("couple")["consommation_gwh"].max()
    hj = hj.join(max_ete.rename("max_ete"), on="couple")
    s["pct_jours_hiver_sous_max_ete"] = 100 * (hj["consommation_gwh"] < hj["max_ete"]).groupby(hj["couple"]).mean()
    # température : seulement pour les couples dont les deux saisons sont couvertes (2018 →)
    t_ok = s.index >= 2018
    s.loc[~t_ok, ["tmoy_hiver", "tmoy_ete"]] = np.nan
    s["ecart_tmoy_ete_hiver"] = s["tmoy_ete"] - s["tmoy_hiver"]
    s["seuil_principal"] = seuil
    return s.reset_index()


def ic_rapport(j: pd.DataFrame, masque_h, masque_e, n: int = N_TIRAGES) -> tuple[float, float]:
    """Intervalle à 95 % d'un rapport hiver / été, par bootstrap de semaines entières (T2-07).

    On retire au hasard, avec remise, des semaines de chaque saison : l'intervalle dit de combien le rapport
    aurait pu changer si la saison avait compté d'autres semaines du même genre (une vague de froid de plus ou de
    moins). Il ne mesure pas une erreur de mesure.
    """
    rng = np.random.default_rng(GRAINE)

    def blocs(d):
        w = ((d["date"] - d["date"].min()).dt.days // 7).to_numpy()
        v = d["consommation_gwh"].to_numpy()
        return [v[w == k] for k in np.unique(w)]

    bh, be = blocs(j[masque_h]), blocs(j[masque_e])
    r = [np.concatenate([bh[i] for i in rng.integers(0, len(bh), len(bh))]).mean()
         / np.concatenate([be[i] for i in rng.integers(0, len(be), len(be))]).mean() for _ in range(n)]
    return float(np.percentile(r, 2.5)), float(np.percentile(r, 97.5))


def ajouter_ic(s: pd.DataFrame, j: pd.DataFrame) -> pd.DataFrame:
    for col, cle, mh, me in [("rapport_djf_jja", "couple", HIVER, ETE),
                             ("rapport_semestres", "couple_sem", SEM_HIVER, SEM_ETE)]:
        bas, haut = [], []
        for c in s["couple"]:
            b, h = ic_rapport(j, (j[cle] == c) & j["mois"].isin(mh), (j[cle] == c) & j["mois"].isin(me))
            bas.append(b); haut.append(h)
        s[f"{col}_ic95_bas"], s[f"{col}_ic95_haut"] = bas, haut
    return s


def verdict(minima: dict[str, float], ok: dict[str, int], n: int, seuil: float, indicateurs: list[str]) -> str:
    """Règle de la section 1 du journal, appliquée aux indicateurs donnés.

    Confirmée : chaque indicateur atteint seuil + MARGE toutes les années
    (un seuil un peu plus exigeant ne renverserait pas le verdict).
    Réfutée : l'indicateur principal I1 est sous le seuil la plupart des années.
    Nuancée : entre les deux.
    """
    if all(minima[k] >= seuil + MARGE - 1e-9 for k in indicateurs):
        return "confirmée"
    if ok["I1"] < n / 2:
        return "réfutée"
    return "nuancée"


def sensibilite(s: pd.DataFrame, j: pd.DataFrame) -> pd.DataFrame:
    n = len(s)
    hj = j[j["mois"].isin(HIVER) & j["couple"].isin(COUPLES)].join(
        s.set_index("couple")["conso_jour_ete_gwh"], on="couple")
    minima = {k: float(s[c].min()) for k, c in INDICATEURS.items()}
    lignes = []
    for t in SEUILS:
        ok = {k: int((s[c] >= t).sum()) for k, c in INDICATEURS.items()}
        ligne = {"seuil": t, **{f"nb_annees_{k}": v for k, v in ok.items()}}
        ligne["pct_jours_hiver_sup_seuil"] = round(
            100 * float((hj["consommation_gwh"] >= t * hj["conso_jour_ete_gwh"]).mean()), 1)
        ligne["verdict_I1"] = verdict(minima, ok, n, t, ["I1"])
        ligne["verdict_I1_a_I4"] = verdict(minima, ok, n, t, list(INDICATEURS))
        lignes.append(ligne)
    return pd.DataFrame(lignes)


def mois_moyen(j: pd.DataFrame) -> pd.DataFrame:
    a = j[j["date"].dt.year.isin(COUPLES)]
    m = a.groupby([a["date"].dt.year.rename("annee"), "mois"])["consommation_gwh"].mean().rename("conso_jour_gwh")
    m = m.reset_index()
    moy = m.groupby("mois")["conso_jour_gwh"].mean().rename("conso_jour_moyenne_2013_2025_gwh")
    return m.join(moy, on="mois")


T_STUDENT_975_11 = 2.201       # quantile 97,5 % de Student à 11 degrés de liberté (13 années − 2)


def tendance(s: pd.DataFrame, col: str) -> tuple[float, float, float]:
    """Pente de la droite des moindres carrés, par décennie, et intervalle à 95 % (T2-06).

    13 points seulement : l'intervalle suppose des écarts indépendants d'une année à l'autre.
    """
    x, y = s["couple"].to_numpy(float), s[col].to_numpy(float)
    pente, orig = np.polyfit(x, y, 1)
    res = y - (pente * x + orig)
    se = np.sqrt(res @ res / (len(x) - 2) / ((x - x.mean()) @ (x - x.mean())))
    return 10 * pente, 10 * (pente - T_STUDENT_975_11 * se), 10 * (pente + T_STUDENT_975_11 * se)


def main() -> None:
    seuil = float(sys.argv[1]) if len(sys.argv) > 1 else SEUIL
    print(f"Thèse 2 : hiver / été (seuil principal {seuil})")
    j = jours()
    s = saisons(j, seuil)
    assert (s["nb_jours_hiver"] >= 90).all() and (s["nb_jours_ete"] == 92).all(), "saison incomplète"
    s = ajouter_ic(s, j)
    ecrire(s.round(4), "these2_saisons.csv")
    sens = sensibilite(s, j)
    ecrire(sens, "these2_sensibilite_seuil.csv")
    ecrire(mois_moyen(j).round(3), "these2_mois_moyen.csv")
    jj = j[j["mois"].isin(HIVER + ETE) & j["couple"].isin(COUPLES)].copy()
    jj["saison"] = np.where(jj["mois"].isin(HIVER), "hiver", "ete")
    jj["date"] = jj["date"].dt.strftime("%Y-%m-%d")
    ecrire(jj[["date", "couple", "saison", "consommation_gwh", "tmoy"]].round(3), "these2_jours.csv")

    # résumé pour le journal
    n = len(s)
    pd.set_option("display.width", 220)
    print("\nPar couple été N / hiver N-N+1 :")
    print(s[["couple", "conso_jour_hiver_gwh", "conso_jour_ete_gwh", "rapport_djf_jja", "rapport_semestres",
             "rapport_mois_max_min", "mois_max", "mois_min", "rapport_pointes", "pct_jours_hiver_sup_seuil",
             "pct_jours_hiver_sous_max_ete", "tmoy_hiver", "tmoy_ete"]].round(3).to_string(index=False))
    print("\nSeuil de bascule (plus petit rapport observé) et nombre d'années ≥ seuil principal :")
    for k, c in INDICATEURS.items():
        print(f"  {k} {c:22s} min {s[c].min():.3f} ({int(s.loc[s[c].idxmin(), 'couple'])})  "
              f"médiane {s[c].median():.3f}  max {s[c].max():.3f}  "
              f"≥ {seuil} : {int((s[c] >= seuil).sum())}/{n}  "
              "tendance {:+.3f}/décennie [{:+.3f} ; {:+.3f}]".format(*tendance(s, c)))
    for c in ["conso_jour_hiver_gwh", "conso_jour_ete_gwh"]:
        print("  tendance {} : {:+.2f} GWh/j par décennie [{:+.2f} ; {:+.2f}]".format(c, *tendance(s, c)))
    print("\nIntervalles à 95 % (bootstrap par semaines) :")
    print(s[["couple", "rapport_djf_jja", "rapport_djf_jja_ic95_bas", "rapport_djf_jja_ic95_haut", "rapport_semestres",
             "rapport_semestres_ic95_bas", "rapport_semestres_ic95_haut"]].round(3).to_string(index=False))
    s_star = s["rapport_djf_jja"].min()
    print(f"\nMarge I1 : S* − S = {s_star - seuil:+.3f} (exigée ≥ {MARGE})")
    print("\nSensibilité (extrait) :")
    print(sens[sens["seuil"].isin(np.round(np.arange(1.0, 2.001, 0.05), 2))].to_string(index=False))
    for col in ["verdict_I1", "verdict_I1_a_I4"]:
        print(f"\nPlages de seuil par verdict ({col}, marge {MARGE} comprise) :")
        print(sens.groupby(col)["seuil"].agg(["min", "max"]).sort_values("min").to_string())
    for k in INDICATEURS:
        c = sens[f"nb_annees_{k}"]
        print(f"  {k} : 13/13 jusqu'à {sens.loc[c == n, 'seuil'].max():.2f}, "
              f"majorité (≥ 7) jusqu'à {sens.loc[c >= 7, 'seuil'].max():.2f}, "
              f"au moins 1 jusqu'à {sens.loc[c >= 1, 'seuil'].max():.2f}")
    print(f"\nVerdict au seuil {seuil} : I1 seul → {sens.loc[np.isclose(sens['seuil'], seuil), 'verdict_I1'].iat[0]}"
          f", I1 à I4 → {sens.loc[np.isclose(sens['seuil'], seuil), 'verdict_I1_a_I4'].iat[0]}")


if __name__ == "__main__":
    main()
