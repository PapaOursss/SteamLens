# T-51 · Seuil minimal d'exposition des comptes par pays
- **Type**: improvement
- **Priority**: 🟡 normal
- **Status**: todo
- **Opened**: 2026-12-13
- **Effort**: XS · **Owner**: — · **Due**: —
- **Origin**: vérification de la fiche des enjeux · `docs/rendu/enjeux/fiche_verification.md` point 9

La fiche des enjeux affirmait « un seuil d'agrégation minimal pour ne pas exposer des micro-données
isolables ». Le code n'en a aucun : l'affirmation a été retirée de la fiche, ce ticket l'ajoute pour
qu'elle devienne vraie. Aucune migration, aucun changement du contrat d'API.

Aujourd'hui `ProfileCountryCount` garde un compte par jeu, pays et date, et les deux API publiques
additionnent les jeux sans minimum : un pays peut apparaître avec 1 ou 2 profils.

- [ ] Choisir le seuil (environ 10 profils, à justifier dans une constante nommée) et le placer
  à un seul endroit, avec les autres seuils de robustesse du code
- [ ] `backend/geography/views_profiles.py` (`_countries`, `_by_genre`) : ne pas exposer un pays
  sous le seuil
- [ ] `backend/geography/map_indicators.py` (`declared_profile_countries`) : même règle pour la carte
- [ ] Compter les profils écartés dans la réponse pour que la page ne les fasse pas disparaître
  sans le dire (`without_country` fait déjà ce travail pour les profils sans pays)
- [ ] Tests avec valeurs attendues : un pays à 9 profils absent, un pays à 10 présent, le total
  inchangé
- [ ] Remettre la phrase du seuil dans `fiche_enjeux_societaux.docx` seulement une fois le code mergé

Code des tests existants : `backend/tests/`.
