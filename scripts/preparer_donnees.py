#!/usr/bin/env python3
"""Prépare les données brutes ODRÉ (Nouvelle-Aquitaine) pour les visualisations.

Lit data/raw/*.csv (téléchargés par scripts/telecharger_donnees.sh) et écrit
des tables propres et légères dans data/processed/. Conformément à la décision
D-01, éCO2mix est la seule source pour l'électricité : les totaux annuels sont
recalculés en additionnant les demi-heures. Le parc installé vient de
parc-region-annuel-production-filiere, la température de
temperature-quotidienne-departementale (12 départements de la région ; la
température « région » est leur moyenne simple, non pondérée).

  bilan_annuel.csv            une ligne par année complète (2013→2025) :
                              production par filière, parc installé (31/12
                              et moyen), consommation, échanges, climat
                              (2018→2025), indicateurs
  production_annuelle_long.csv  même chose en format long (annee, filiere, …)
  eco2mix_journalier.csv      énergie par jour (GWh) + pointe + températures
                              (moyenne des 12 départements)
  eco2mix_mensuel.csv         énergie par mois (GWh) + température
  eco2mix_annuel.csv          sommes annuelles issues d'éCO2mix (2026 incluse)
  profil_horaire.csv          puissance moyenne (MW) par mois et heure de la journée
  temperature_departements_mensuelle.csv  température par mois et par département
  region_nouvelle-aquitaine.geojson  contour de la région

Temps : tout est exprimé en jour calendaire de Paris. La série éCO2mix est
recalée sur son horodatage UTC pour corriger les changements d'heure (voir
charger_eco2mix) ; un contrôle final vérifie l'alignement des sources.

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
# 1. Bilan annuel : sommes éCO2mix (D-01) + parc installé
# --------------------------------------------------------------------------- #
def bilan_annuel(annuel: pd.DataFrame, j: pd.DataFrame) -> pd.DataFrame:
    """Une ligne par année complète. Production, consommation et échanges
    viennent d'éCO2mix (somme des demi-heures) ; le parc de la source 3 ; la
    température et les degrés-jours de la source 2 (années où tous les jours
    sont renseignés, donc 2018 → 2025)."""
    a = annuel[annuel["annee_complete"]]
    df = a[["annee"]].copy()
    for f in FILIERES:
        df[f"prod_{f}_gwh"] = a[f"{f}_gwh"]
    df["conso_electricite_gwh"] = a["consommation_gwh"]
    df["echanges_gwh"] = a["echanges_gwh"]

    parc = lire("parc-region-annuel-production-filiere").rename(
        columns={"parc_thermique_fossile_mw": "parc_thermique_mw"}
    )
    parc = parc[["annee"] + [f"parc_{f}_mw" for f in FILIERES]].sort_values("annee")
    # Le parc est une photo au 31/12. Pour rapporter la production d'une année
    # au parc qui l'a produite, on prend aussi la moyenne début / fin d'année
    # ((31/12 de N-1 + 31/12 de N) / 2), le parc commençant en 2008.
    moyen = parc.set_index("annee").rolling(2).mean().add_prefix("moy_").reset_index()
    df = df.merge(parc, on="annee", how="left").merge(moyen, on="annee", how="left").sort_values("annee")

    # Climat de l'année (source 2) : seulement si tous les jours ont une température
    clim = j.groupby("annee").agg(
        tmoy=("tmoy", "mean"),
        dju_chauffage=("dju_chauffage", lambda x: x.sum(min_count=1)),
        dju_climatisation=("dju_climatisation", lambda x: x.sum(min_count=1)),
        jours_temp=("tmoy", "count"),
        jours=("date", "size"),
    )
    clim.loc[clim["jours_temp"] < clim["jours"], ["tmoy", "dju_chauffage", "dju_climatisation"]] = float("nan")
    df = df.merge(clim[["tmoy", "dju_chauffage", "dju_climatisation"]].reset_index(), on="annee", how="left")

    cols_prod = [f"prod_{f}_gwh" for f in FILIERES]
    df["prod_totale_gwh"] = df[cols_prod].sum(axis=1)
    # EnR : éCO2mix ne sépare pas la part renouvelable des bioénergies,
    # elles sont donc comptées en entier (comme dans production_enr_gwh).
    df["prod_enr_gwh"] = df[[f"prod_{f}_gwh" for f in ENR]].sum(axis=1)
    df["part_enr_production_pct"] = 100 * df["prod_enr_gwh"] / df["prod_totale_gwh"]
    df["part_nucleaire_production_pct"] = 100 * df["prod_nucleaire_gwh"] / df["prod_totale_gwh"]
    df["couverture_conso_par_prod_pct"] = 100 * df["prod_totale_gwh"] / df["conso_electricite_gwh"]
    df["couverture_conso_par_enr_pct"] = 100 * df["prod_enr_gwh"] / df["conso_electricite_gwh"]
    df["solde_export_gwh"] = df["prod_totale_gwh"] - df["conso_electricite_gwh"]

    # facteur de charge annuel = énergie produite / (parc moyen de l'année × heures de l'année)
    heures = df["annee"].map(lambda a: 8784 if pd.Timestamp(year=a, month=12, day=31).dayofyear == 366 else 8760)
    for f in FILIERES:
        df[f"fc_{f}_pct"] = 100 * df[f"prod_{f}_gwh"] * 1000 / (df[f"moy_parc_{f}_mw"] * heures)
    df = df.rename(columns={f"moy_parc_{f}_mw": f"parc_moyen_{f}_mw" for f in FILIERES})

    return df.round(2).reset_index(drop=True)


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
    """Série éCO2mix au pas de 30 min, recalée sur une grille UTC continue.

    Le fichier brut compte toujours 48 pas par date locale, ce qui est faux aux
    changements d'heure : le jour du passage à l'heure d'été, les pas 02:00 et
    02:30 (heures qui n'existent pas) sont des copies de 03:00 et 03:30 (même
    horodatage UTC, mêmes valeurs) ; le jour du passage à l'heure d'hiver, la
    première heure 02:00-02:59 manque. On part donc de `date_heure` (UTC) : les
    doublons sont retirés, l'heure manquante est interpolée (2 pas), puis on
    reconvertit en heure de Paris. Un jour compte ainsi 46, 48 ou 50 pas, et les
    totaux journaliers correspondent au vrai jour calendaire local, celui des
    températures.
    """
    e = lire("eco2mix-regional-cons-def")
    e = e.drop(columns=[c for c in e.columns if c.startswith("column_")])
    num = [c for c in e.columns if c not in ("code_insee_region", "libelle_region", "nature", "date", "heure", "date_heure")]
    e[num] = e[num].apply(pd.to_numeric, errors="coerce")  # "ND" → NaN

    e["utc"] = pd.to_datetime(e["date_heure"], utc=True)
    doublons = int(e.duplicated("utc").sum())
    e = e.drop_duplicates("utc").set_index("utc").sort_index()
    grille = pd.date_range(e.index.min(), e.index.max(), freq="30min", tz="UTC")
    absents = len(grille.difference(e.index))
    e = e.reindex(grille)
    e.index.name = "utc"
    e["nature"] = e["nature"].ffill()

    cols = ["consommation"] + FILIERES + ["ech_physiques"]
    vides = e[cols].isna().any(axis=1)
    # trous ponctuels (dont l'heure manquante du passage à l'heure d'hiver) :
    # interpolation linéaire limitée à 2 pas (1 h)
    for c in cols:
        e[c] = e[c].interpolate(limit=2, limit_area="inside")
    e["interpole"] = vides & e[cols].notna().all(axis=1)
    print(
        f"  éCO2mix : {len(e)} pas de 30 min (UTC), {doublons} doublons d'heure d'été retirés, "
        f"{absents} pas absents (heure d'hiver) et {int(e['interpole'].sum())} pas interpolés au total"
    )

    e = e.reset_index()
    e["local"] = e["utc"].dt.tz_convert("Europe/Paris").dt.tz_localize(None)
    e["date"] = e["local"].dt.strftime("%Y-%m-%d")
    e["heure"] = e["local"].dt.strftime("%H:%M")
    e["production_totale"] = e[FILIERES].sum(axis=1, min_count=1)
    e["production_enr"] = e[ENR].sum(axis=1, min_count=1)
    return e


def pas_attendus(debut: pd.Timestamp, fin: pd.Timestamp) -> int:
    """Nombre de pas de 30 min entre deux instants locaux (Paris), DST compris."""
    d = debut.tz_localize("Europe/Paris")
    f = fin.tz_localize("Europe/Paris")
    return int((f - d) / pd.Timedelta(minutes=30))


def agreger(e: pd.DataFrame, cle: str) -> pd.DataFrame:
    """Énergie (GWh) = Σ puissance (MW) × 0,5 h / 1000, + pointe et creux de consommation."""
    cols = ["consommation"] + FILIERES + ["production_totale", "production_enr", "ech_physiques"]
    g = e.groupby(cle)
    energie = (g[cols].sum(min_count=1) * PAS_H / 1000).add_suffix("_gwh")
    energie["pointe_conso_mw"] = g["consommation"].max()
    energie["creux_conso_mw"] = g["consommation"].min()
    energie["nb_pas"] = g.size()
    energie["nb_pas_interpoles"] = g["interpole"].sum()
    energie["nature"] = g["nature"].agg(lambda s: s.mode().iat[0])
    energie = energie.rename(columns={"ech_physiques_gwh": "echanges_gwh"})
    energie["taux_couverture_enr_pct"] = 100 * energie["production_enr_gwh"] / energie["consommation_gwh"]
    energie["taux_couverture_prod_pct"] = 100 * energie["production_totale_gwh"] / energie["consommation_gwh"]
    return energie.reset_index()


def temperature_departements() -> pd.DataFrame:
    """Températures quotidiennes des 12 départements (une ligne par jour et département)."""
    t = lire("temperature-quotidienne-departementale").rename(columns={"date_obs": "date"})
    t["code_insee_departement"] = t["code_insee_departement"].astype(str).str.zfill(2)
    return t[["date", "code_insee_departement", "departement", "tmin", "tmax", "tmoy"]]


def temperature_region(t: pd.DataFrame) -> pd.DataFrame:
    """Température « région » d'un jour = moyenne simple des départements présents
    ce jour-là (non pondérée par la population ni la surface). Un jour où il
    manque un département est laissé vide plutôt que moyenné sur moins de 12."""
    g = t.groupby("date")
    r = g[["tmin", "tmax", "tmoy"]].mean()
    r[g.size() < 12] = float("nan")
    return r.reset_index()


def temperature_departements_mensuelle(t: pd.DataFrame) -> pd.DataFrame:
    m = t.assign(mois=t["date"].str[:7]).groupby(["mois", "code_insee_departement", "departement"])
    out = m[["tmin", "tmax", "tmoy"]].mean()
    out["nb_jours"] = m.size()
    return out.reset_index().round(2)


def journalier(e: pd.DataFrame, temp: pd.DataFrame) -> pd.DataFrame:
    j = agreger(e, "date")
    t = temperature_region(temp)
    j = j.merge(t, on="date", how="left")
    d = pd.to_datetime(j["date"])
    j.insert(1, "annee", d.dt.year)
    j.insert(2, "mois", d.dt.month)
    j.insert(3, "jour_semaine", d.dt.dayofweek + 1)  # 1 = lundi
    # 46 pas le jour du passage à l'heure d'été, 50 à l'heure d'hiver, 48 sinon
    attendus = d.map(lambda x: pas_attendus(x, x + pd.Timedelta(days=1)))
    j["jour_complet"] = j["nb_pas"] == attendus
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
    debut = pd.to_datetime(m["mois"] + "-01")
    attendus = [pas_attendus(x, x + pd.offsets.MonthBegin(1)) for x in debut]
    m["mois_complet"] = m["nb_pas"] == attendus
    return m.round(3)


def annuel_eco2mix(e: pd.DataFrame) -> pd.DataFrame:
    e = e.assign(annee=e["local"].dt.year)
    a = agreger(e, "annee")
    attendus = [pas_attendus(pd.Timestamp(year=y, month=1, day=1), pd.Timestamp(year=y + 1, month=1, day=1)) for y in a["annee"]]
    a["annee_complete"] = a["nb_pas"] == attendus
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
    brut = pd.read_csv(RAW / f"parc-region-annuel-production-filiere{SUFFIXE}", sep=";", encoding="utf-8-sig", nrows=1)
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
def controle(bilan: pd.DataFrame) -> None:
    """Production − consommation doit être l'opposé du solde des échanges
    (ech_physiques : négatif = la région exporte)."""
    ecart = (bilan["solde_export_gwh"] + bilan["echanges_gwh"]).abs() / bilan["conso_electricite_gwh"]
    print(f"\n  Contrôle production − consommation + échanges : écart maximal {100 * ecart.max():.2f} % de la consommation")


def controle_temporel(e: pd.DataFrame, temp: pd.DataFrame, j: pd.DataFrame, m: pd.DataFrame, a: pd.DataFrame) -> None:
    """Vérifie l'alignement temporel des sources et affiche la période commune."""
    # température : 12 départements chaque jour, aucun jour manquant
    par_jour = temp.groupby("date").size()
    jours = pd.date_range(par_jour.index.min(), par_jour.index.max()).strftime("%Y-%m-%d")
    assert (par_jour == 12).all(), "température : un jour n'a pas 12 départements"
    assert len(jours) == len(par_jour), "température : jours manquants"
    # éCO2mix : grille UTC continue, chaque jour / mois a le nombre de pas attendu
    assert e["utc"].is_unique and (e["utc"].diff().dropna() == pd.Timedelta(minutes=30)).all(), "éCO2mix : grille UTC trouée"
    assert j["jour_complet"].all(), "éCO2mix : jour incomplet"
    assert m["mois_complet"].all(), "éCO2mix : mois incomplet"
    # chaque jour éCO2mix de la période température a bien sa température
    commun = j[j["date"] >= par_jour.index.min()]
    assert commun["tmoy"].notna().all(), "jointure : jour sans température dans la période commune"
    ans = a.loc[a["annee_complete"], "annee"]
    ans_temp = j.groupby("annee")["tmoy"].count().loc[lambda s: s == j.groupby("annee").size()].index
    communes = sorted(set(ans) & set(ans_temp))
    print(
        f"\n  Contrôle temporel : éCO2mix {j['date'].min()} → {j['date'].max()}, "
        f"température {par_jour.index.min()} → {par_jour.index.max()}"
    )
    print(f"  Années complètes communes électricité × température : {communes[0]} → {communes[-1]} ({len(communes)} ans)")


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    print("Préparation des données →", OUT.relative_to(RACINE))

    e = charger_eco2mix()
    temp = temperature_departements()
    j = journalier(e, temp)
    ecrire(j, "eco2mix_journalier.csv")
    m = mensuel(e, j)
    ecrire(m, "eco2mix_mensuel.csv")
    a = annuel_eco2mix(e)
    ecrire(a, "eco2mix_annuel.csv")
    ecrire(profil_horaire(e), "profil_horaire.csv")
    ecrire(temperature_departements_mensuelle(temp), "temperature_departements_mensuelle.csv")

    bilan = bilan_annuel(a, j)
    ecrire(bilan, "bilan_annuel.csv")
    ecrire(production_long(bilan), "production_annuelle_long.csv")
    geojson()

    controle(bilan)
    controle_temporel(e, temp, j, m, a)


if __name__ == "__main__":
    main()
