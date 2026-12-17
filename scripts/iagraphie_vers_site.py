"""Recopie l'IAgraphie (IAGRAPHIE.md) à la fin du récit (site/index.html).

Le sujet demande que le récit se termine par la section IAgraphie : tableau
récapitulatif (outil, nature de l'apport, prompt principal, degré NIA / AIA / GIA)
et citation APA de chaque outil. IAGRAPHIE.md reste la référence : ce script
remplace tout ce qui se trouve entre les marqueurs
<!-- IAGRAPHIE:debut --> et <!-- IAGRAPHIE:fin --> de site/index.html.

Usage : python3 scripts/iagraphie_vers_site.py
"""
from __future__ import annotations

import html
import re
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
SOURCE = RACINE / "IAGRAPHIE.md"
SITE = RACINE / "site" / "index.html"
DEBUT, FIN = "<!-- IAGRAPHIE:debut -->", "<!-- IAGRAPHIE:fin -->"


def section(md: str, titre: str) -> list[str]:
    """Lignes d'une section « ## titre », jusqu'à la section suivante."""
    lignes, dedans = [], False
    for ligne in md.splitlines():
        if ligne.startswith("## "):
            dedans = ligne[3:].strip() == titre
            continue
        if dedans:
            lignes.append(ligne)
    if not lignes:
        raise SystemExit(f"Section « {titre} » introuvable dans {SOURCE.name}")
    return lignes


def en_ligne(texte: str) -> str:
    """Markdown en ligne (code, gras, italique, liens nus) vers HTML échappé."""
    t = html.escape(texte.strip(), quote=False)
    t = re.sub(r"`([^`]+)`", r"<code>\1</code>", t)
    t = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", t)
    t = re.sub(r"(?<![\w*])_([^_]+)_(?!\w)", r"<em>\1</em>", t)
    t = re.sub(r"(https?://[^\s<]+)", r'<a href="\1">\1</a>', t)
    return t


def cellules(ligne: str) -> list[str]:
    return [c for c in ligne.strip().strip("|").split("|")]


def main() -> None:
    md = SOURCE.read_text(encoding="utf-8")

    lignes = [l for l in section(md, "Tableau récapitulatif") if l.startswith("|")]
    entete, corps = cellules(lignes[0]), [cellules(l) for l in lignes[2:]]
    citations = [l[2:] for l in section(md, "Citations APA") if l.startswith("- ")]

    i = "      "
    out = [
        DEBUT,
        f"{i}<p>",
        f"{i}  Ce que l'IA a produit pour exécuter les décisions de l'équipe (les décisions elles-mêmes sont dans les",
        f"{i}  journaux de décisions du dépôt). Degré d'intervention&nbsp;: <abbr title=\"non-recours à l'IA\">NIA</abbr>,",
        f"{i}  <abbr title=\"aidé par l'IA\">AIA</abbr>, <abbr title=\"généré par l'IA\">GIA</abbr>.",
        f"{i}</p>",
        f'{i}<div class="iagraphie-tableau" tabindex="0" role="region" aria-label="Tableau récapitulatif de l\'IAgraphie, défilant">',
        f"{i}  <table>",
        f"{i}    <caption>Tableau récapitulatif des usages de l'IA</caption>",
        f"{i}    <thead><tr>" + "".join(f'<th scope="col">{en_ligne(c)}</th>' for c in entete) + "</tr></thead>",
        f"{i}    <tbody>",
    ]
    for ligne in corps:
        out.append(f"{i}      <tr>" + "".join(f"<td>{en_ligne(c)}</td>" for c in ligne) + "</tr>")
    out += [f"{i}    </tbody>", f"{i}  </table>", f"{i}</div>", f"{i}<h4>Citation des outils (APA)</h4>", f"{i}<ul>"]
    out += [f"{i}  <li>{en_ligne(c)}</li>" for c in citations]
    out += [f"{i}</ul>", f"{i}{FIN}"]

    page = SITE.read_text(encoding="utf-8")
    motif = re.compile(re.escape(DEBUT) + r".*?" + re.escape(FIN), re.S)
    if not motif.search(page):
        raise SystemExit(f"Marqueurs {DEBUT} / {FIN} absents de {SITE}")
    SITE.write_text(motif.sub(lambda _: "\n".join(out), page, count=1), encoding="utf-8")
    print(f"IAgraphie recopiée : {len(corps)} usages, {len(citations)} citation(s).")


if __name__ == "__main__":
    main()
