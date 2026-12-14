# Vérification de la démo (soutenance du 15/12)

Observé en local le 13/12 : backend Django (port 8000) sur la base SQLite du dépôt principal, frontend Nuxt (port 3000),
Chromium headless 1280×720 piloté par Playwright. Aucune page n'a produit d'erreur console ni de requête d'API en échec.
Les temps « ressentis » sont ceux d'un chargement à chaud (navigation jusqu'à `networkidle`, graphiques dessinés).

## Pages de la démo orale

| Route | Ce qu'elle montre | État | Exemple conseillé | Temps |
|---|---|---|---|---|
| `/` | Mur des jeux par joueurs, chiffres clés, courbe du n°1, promos, pépite | OK | `/` | 3,1 s à chaud ; 17,9 s à froid |
| `/pricing` | Prix par pays (carte), comparatif des boutiques (CheapShark), historique FR, joueurs | OK | `/pricing?appid=218620` (PAYDAY 2 : Steam 9,99 $US, Epic 4,99 $US, 8 boutiques ; carte 4,23 € Indonésie à 10,09 € Israël) | 2,3 s |
| `/deals` | Meilleures affaires du moment (CheapShark) | OK (réseau requis) | `/deals` | 3,4 s |
| `/price-history` | Historique des changements de prix et soldes | Cassé : « l'import IsThereAnyDeal n'a pas tourné » (table `pricing_pricechange` vide) | à éviter | 1,3 s |
| `/world` | Carte du prix moyen par pays | OK | `/world` | 1,4 s |
| `/genre-map` | Genre le plus surreprésenté par pays | OK | `/genre-map` | 1,4 s |
| `/studios` | Jeux par pays du studio | Dégradé : « Données d'exemple » (import Wikidata absent) | à présenter comme illustration | 1,4 s |
| `/profile-map` | Pays déclarés des profils | Cassé : « Pas encore d'échantillon » (tables vides) | à éviter | 1,4 s |
| `/game-map` | Nuage de 3000 jeux par proximité de tags | OK | `/game-map?appid=440` | 1,4 s |
| `/player-race` | Course des jeux les plus joués, mois par mois depuis 2012 | OK | `/player-race` (bouton « Lecture animée ») | 1,7 s |
| `/gem-finder` | Nuage prix / avis positifs, pépites en jaune | OK | `/gem-finder` | 1,7 s |
| `/tag-network` | Graphe de force des 150 tags | OK | `/tag-network` | 1,5 s |
| `/genres` | Genres et tags (graphiques) | Dégradé : un bloc « l'import IGDB n'a pas tourné » (sunburst vide) | `/genres` | 1,4 s |
| `/games/<appid>` | Fiche jeu : joueurs, ADN, « Si vous aimez ce jeu… » (jeux similaires), prix, carte | OK ; bloc historique de prix vide pour tous les jeux | `/games/218620` (PAYDAY 2 : 10 jeux similaires, ADN rempli) | 2,9 s |
| `/review-words` | Nuages de mots des avis positifs / négatifs | OK ; 40 avis au plus par jeu (20 positifs, 20 négatifs ; exactement 40 pour 70), vide pour 730 | `/review-words` (tous les jeux, 5 000 avis par côté) ou `?appid=70` (Half-Life) | 1,6 s |
| `/studios` | voir plus haut | Dégradé | | |

## Autres pages (menu principal et labo)

| Route | État | Remarque |
|---|---|---|
| `/games` | OK | liste paginée, 144 256 jeux ; `/games?genre=Action` OK |
| `/hype` | Dégradé | « Données d'exemple » (pas de relevé Twitch) |
| `/lab` | OK | tous les liens de `labSections.ts` s'ouvrent |
| `/playtime`, `/purchasing-power`, `/sankey-pricing`, `/regional-sales`, `/reviews`, `/releases`, `/minigame`, `/sources`, `/comparer` | OK | `/comparer?ids=218620,440,570` : ADN superposés OK, historique de prix vide |
| `/achievements` | Dégradé | classement « jamais finis » vide ; `/achievements?appid=440` affiche la courbe |
| `/twitch`, `/wrapped` | Dégradé | données d'exemple (mention affichée) |
| `/trends` | Cassé | aucune donnée Google Trends |
| `/steam-deck`, `/hardware` | S'ouvrent | hors menu, non réparées (`/hardware` dessine 8 graphiques) |

## Routes d'API (toutes en 200)

Vides ou nulles : `stats/price-history/<appid>/` (pour 730, 10, 220, 440, 570, 218620), `stats/sunburst-igdb/` (`children` vide),
`stats/sales-calendar/`, `stats/trends/`, `stats/least-finished/`, `stats/profile-countries/` (0 profil), `stats/achievements/730/` (null).
`stats/deals/<appid>/` vide pour 730, 440, 570 (non vendus ailleurs), rempli pour 218620 et 10.
`map/<indicateur>/` : indicateurs valides `average-price-eur`, `profile-countries`, `studios` (le `map/price/` testé donne 404, normal).
Données d'exemple (`is_sample`) : `twitch`, `twitch-history`, `studio-countries`, `hype`.

## Corrigé

- `fix: garder le cache des stats une heure` : le cache des réponses `/api/stats/` (en mémoire) tombait après 10 minutes, donc chaque page lourde
  se rechargeait lentement en cours de démo. Il passe à une heure (il reste invalidé par tout import dans la base).
- `chore: script de chauffe du cache avant démo` et `fix: chauffer aussi avec l'Accept du front` : `scripts/chauffer-cache.sh` appelle les routes lourdes
  (à lancer après le démarrage du serveur, avant la démo). Le cache distingue l'en-tête `Accept`, d'où les deux appels par route.

## Lent (premier appel à froid, base de 542 Mo)

Mesuré au premier appel : `stats/hype/` 26,8 s, `stats/treemap/` 21,6 s, `stats/playtime/` 16,1 s, `stats/tag-network/` 12,8 s,
`stats/tags/` 5,5 s, `stats/release-calendar/` 4,5 s, `stats/deals/730/` 3,0 s ; accueil complet 17,9 s. Les mêmes routes avec un autre paramètre
(cache de réponses vide, base déjà lue) : 0,3 à 1,4 s. La lenteur vient donc de la lecture à froid du fichier SQLite et des fichiers précalculés
(`backend/data/precomputed/`, ignorés par git, recréés au premier appel) : lancer le script de chauffe avant de passer devant le jury.

## Reste cassé ou vide (données, non corrigé)

`/price-history` et l'historique de prix des fiches (pas d'import IsThereAnyDeal), `/profile-map`, `/trends`, bloc IGDB de `/genres`,
classement de `/achievements`, `/studios`, `/hype`, `/twitch`, `/wrapped` en données d'exemple. Éviter ces pages ou les annoncer comme illustrations.

## Risques en direct

- `/deals` et le comparatif de boutiques de `/pricing` appellent CheapShark : sans réseau, ils sont vides (cache disque d'une heure).
- Des images `steamstatic.com` (jaquettes `library_600x900_2x.jpg`) sont refusées par le navigateur headless (ORB) sur la page d'accueil ; non vérifié dans un vrai navigateur.
- Aucune migration réclamée.
