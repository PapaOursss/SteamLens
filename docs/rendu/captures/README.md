# Captures d'écran des visuels

Prises le 13/12/2026, thème sombre (sauf 20), Chromium headless, site local (front :3000, API :8000) depuis `develop`.
Format : 1920×1080 ; les pages dont le contenu dépasse l'écran sont capturées en pleine page (hauteur plus grande) ; 21 et 22 en 390×844.

| Fichier | Page | URL | Ce que la capture montre | Remarque |
|---|---|---|---|---|
| 01-accueil.png | Accueil | `/` | Mur de jaquettes des jeux les plus joués (Counter-Strike, Dota 2, PUBG…) avec leur nombre de joueurs | |
| 02-fiche-jeu.png | Fiche jeu | `/games/218620` | PAYDAY 2 : jaquette, description, prix en France, avis positifs, Metacritic, date de sortie, courbe des joueurs connectés depuis 2013 | haut de page |
| 03-jeux-similaires.png | Fiche jeu | `/games/218620` | Bloc « Si vous aimez ce jeu… » : dix jeux proches avec leur pourcentage de similarité et leurs tags | capture de l'élément |
| 04-comparateur-prix.png | Comparateur de prix | `/pricing?appid=218620` | Carte des prix par pays, les moins et plus chers, comparatif des boutiques, prix en France, courbe des joueurs | pleine page |
| 05-comparateur-jeux.png | Comparer des jeux | `/comparer?ids=218620,440,570` | Trois jeux (PAYDAY 2, Team Fortress 2, Dota 2) et leurs ADN superposés en radar | pleine page |
| 06-carte-prix-monde.png | Carte du prix moyen | `/world` | Carte du monde du prix moyen d'un jeu par pays | pleine page |
| 07-carte-genres.png | Carte des genres | `/genre-map` | Genre le plus surreprésenté par pays, légende et détail d'un pays (France) | pleine page |
| 08-carte-studios.png | Carte des studios | `/studios` | Jeux par pays du studio | Données d'exemple : le bandeau de la page l'indique (import Wikidata absent) |
| 09-carte-jeux.png | Carte des jeux | `/game-map?appid=440` | Nuage de jeux placés selon leurs tags, Team Fortress 2 repéré | |
| 10-course-joueurs.png | Course des joueurs | `/player-race` | Course en barres des jeux les plus joués, lecture animée en cours (février 2013) | image fixe d'une animation |
| 11-pepites.png | Chercheur de pépites | `/gem-finder` | Nuage prix / avis positifs, pépites en jaune | |
| 12-reseau-tags.png | Réseau des tags | `/tag-network` | Graphe de forces des 150 tags les plus fréquents | pleine page |
| 13-genres.png | Genres | `/genres` | Treemap des genres et de leurs tags | |
| 14-mots-avis.png | Mots des avis | `/review-words` | Nuages de mots des avis recommandés et déconseillés, tous jeux | pleine page |
| 15-mots-avis-jeu.png | Mots des avis | `/review-words?appid=70` | Mêmes nuages pour Half-Life (20 avis) | pleine page |
| 16-prix-vers-accueil.png | Du genre au prix | `/sankey-pricing` | Diagramme de Sankey genre, tranche de prix, accueil des joueurs | |
| 17-pouvoir-achat.png | Pouvoir d'achat | `/purchasing-power` | Carte des heures de travail pour acheter Cyberpunk 2077 | pleine page |
| 18-sources.png | Sources | `/sources` | Étapes du chemin d'une donnée et liste des sources avec leur dernier import | haut de page |
| 19-labo.png | Labo | `/lab` | Index des vues du labo, rangées par thème | haut de page |
| 20-accueil-clair.png | Accueil, mode clair | `/` | Accueil avec le thème clair | |
| 21-accueil-telephone.png | Accueil, téléphone | `/` | Accueil en 390×844 | |
| 22-fiche-telephone.png | Fiche, téléphone | `/games/218620` | Fiche PAYDAY 2 en 390×844 | |

Non capturées (pages cassées, voir `../demo_verif.md`) : `/price-history`, `/profile-map`, `/trends`.

## Refaire les captures

Le site doit tourner. Il faut Playwright installé hors du dépôt (`npm i playwright` dans un dossier à part) et un chromium dans `~/.cache/ms-playwright/`.

```
cp capturer.mjs <dossier-playwright>/ && cd <dossier-playwright>
OUT=<chemin>/docs/rendu/captures node capturer.mjs          # tout
OUT=<chemin>/docs/rendu/captures node capturer.mjs 10 20    # seulement les numéros 10 et 20
```
Variables : `BASE` (défaut `http://localhost:3000`), `CHROME`, `OUT`.
