# Journal général des décisions

## Index des journaux

- [Thèse 1](these-1.md)
- [Thèse 2](these-2.md)
- [Thèse 3](these-3.md)
- [Thèse 4](these-4.md)
- [Thèse 5](these-5.md)

## Décisions communes

Chaque entrée est numérotée, horodatée et écrite avant sa mise en œuvre.

### D-01 — 2026-12-08 09:36 — Sources retenues : éCO2mix comme source unique pour l'électricité

- **Décision :** retenir trois jeux de données ODRÉ pour la Nouvelle-Aquitaine (code région 75) :
  1. `eco2mix-regional-cons-def` (RTE) : **seule source** pour la consommation, la production par filière et les échanges, à toutes les échelles de temps. Les totaux annuels sont recalculés en additionnant les demi-heures.
  2. `temperature-quotidienne-regionale` (Weathernews France) : la température, absente d'éCO2mix.
  3. `parc-region-annuel-production-filiere` (RTE) : la puissance installée, absente d'éCO2mix.

  Le jeu `prod-region-annuelle-filiere` est retiré.
- **Alternatives écartées :**
  - *Garder `prod-region-annuelle-filiere` pour les totaux annuels* (série officielle révisée, depuis 2008) : écartée, car elle reprend la même grandeur qu'éCO2mix à une autre échelle de temps. La garder obligeait à manier deux sources pour la production et à justifier une règle de répartition (« annuel ici, infra-annuel là »).
  - *`prod-region-annuelle-enr`, `consommation-annuelle-brute-regionale`, `fc-tc-regionaux-mensuels-enr`, `parc-regional-annuel-prod-eolien-solaire`* : écartés comme doublons (mêmes valeurs, ou valeurs recalculables à partir des trois jeux retenus). Voir `SOURCES.md`.
- **Raison :** une seule source de vérité pour l'électricité, homogène du pas de 30 minutes jusqu'à l'année, et un raisonnement plus simple à défendre.
- **Conséquences acceptées (à signaler dans les limites du récit) :**
  - L'**hydraulique** est environ 15 % plus basse dans éCO2mix que dans le bilan annuel officiel de **2014 à 2020** (par exemple 4 121 contre 4 805 GWh en 2014). Cela sous-estime légèrement les renouvelables sur cette période, ce qui compte surtout pour la thèse 1.
  - Le **solaire 2022-2024** n'intègre pas la révision de RTE sur l'autoconsommation (par exemple 4 702 GWh dans éCO2mix contre 4 810 GWh dans le bilan révisé pour 2022, soit environ 2 %).
  - Pas de données de production **avant 2013**.
  - Le nucléaire, l'éolien et le solaire concordent à 1 à 2 % près avec le bilan officiel : l'impact sur les thèses 4 et 5 est faible.
