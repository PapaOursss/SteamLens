---
title: "SteamLens : plan de conception"
subtitle: "APP IDU S7 : Analyse et visualisation de données, Polytech, 2026-2027"
lang: fr-FR
toc-title: "Table des matières"
---

# Le besoin

## Le public visé

SteamLens s'adresse à trois publics, tirés du brief de design (`frontend/design/brief.md`, où ces choix sont marqués comme des hypothèses à confirmer par l'équipe).

- **Le jury de soutenance**, sur écran projeté ou ordinateur : comprendre en dix secondes ce que montre le site et voir de vraies données. C'est l'audience première retenue par le brief.
- **Des joueurs curieux**, sur téléphone ou ordinateur : trouver un jeu, ou voir ce qui se joue en ce moment.
- **Les développeurs indépendants** (cas d'usage de la fiche d'un jeu et des vues sur les prix, les genres et les pépites) : situer un jeu par rapport au catalogue, à son prix dans le monde et aux jeux voisins. Le brief ne les cite pas explicitement ; c'est notre lecture des fonctionnalités construites.
- **L'équipe elle-même** (7 personnes) : chaque nouvelle vue doit entrer dans le site sans inventer un nouveau style.

## La question centrale

Le cap du projet est écrit en tête du backlog (`docs/backlog/README.md`) :

> SteamLens montre, sur une carte et des graphiques interactifs, **ce qui se joue sur Steam, où, à quel prix et depuis quand**, à partir d'au moins dix sources de données gratuites.

Chaque mot du cap correspond à une famille de vues : *ce qui se joue* (joueurs connectés, classements), *où* (cartes par pays), *à quel prix* (prix par pays, comparaison des boutiques), *depuis quand* (historiques, sorties, évolution des genres).

## Les contraintes

- **Consigne du cours** : créer des tableaux de bord à partir de données multimodales, avec des visuels intelligibles, lisibles et ergonomiques, un choix d'architecture fonctionnelle et un plan de conception.
- **Données gratuites uniquement** : le projet s'appuie sur des API ouvertes et des jeux de données Kaggle ; certaines sources demandent une clé gratuite.
- **Pas de donnée personnelle conservée** : aucune table ne stocke de SteamID ni de pseudo, seulement des comptes par jeu, pays, langue ou date (règle d'or de `docs/backlog/sources.md`). Deux nuances : l'import des pays des profils lit des SteamID d'auteurs d'avis en mémoire sans les écrire, et une connexion « Se connecter avec Steam » existe côté serveur (SteamID dans un cookie de session signé), sans page du front qui l'appelle.
- **Le front ne parle qu'au backend**, jamais aux API des sources : le backend importe, met en cache et sert des agrégats.
- **Pile imposée par l'équipe** : Django et Django REST Framework, Nuxt 4, Tailwind, ECharts ; fichiers de 300 lignes au plus (`GEMINI.md`).
- **Équipe de 7**, calendrier court (soutenance le 15/12/2026) : la démo doit tourner sur une base locale de 542 Mo.

# Les fonctionnalités

Seules sont décrites les pages qui existent dans `frontend/app/pages/` **et** sont reliées au menu (`components/layout/AppHeader.vue`, `utils/labSections.ts`) ou au pied de page. Le dossier `pages/` contient 33 fichiers ; 31 sont reliés. Les deux autres, `/steam-deck` et `/hardware`, ont été retirées du menu et ne sont pas présentées ici.

Le menu principal compte 7 entrées : *Ce qui se joue*, *Jeux*, *Genres*, *Monde*, *Prix*, *Tendances* et *Labo*. Le *Labo* regroupe 21 vues dans 6 familles. La page `/lab` présente ces vues. Une recherche de jeu est présente dans l'en-tête de toutes les pages (touche `/`).

L'état de chaque page dans la base locale vient de `docs/rendu/soutenance/demo_verif.md` (observé le 13/12/2026). Légende : **OK** données réelles ; **exemple** la page affiche la mention « Données d'exemple » (illustration, pas une mesure) ; **vide** la page s'ouvre mais le graphique n'a pas de données.

## Accueil, jeux et fiche d'un jeu

| Fonctionnalité | Page (route) | État |
|----------------------------------------------|---------------------------|---------------------------|
| Accueil : mosaïque des jeux dont la surface suit le nombre de joueurs, chiffres clés, courbe du n°1, jeux offerts, pépite du jour, carte du prix moyen | Ce qui se joue (`/`) | OK |
| Liste paginée des jeux, recherche par nom, filtre par genre | Jeux (`/games`) | OK (144 256 jeux) |
| Fiche d'un jeu : faits, joueurs connectés, ADN (radar), jeux similaires, prix en France et dans le monde, historique de prix | `/games/<appid>` | OK ; historique de prix **vide** pour tous les jeux |
| Comparateur : 2 à 4 jeux côte à côte (ADN superposés, joueurs, prix) | Labo, Comparateur (`/comparer`) | OK ; historique de prix vide |
| Jeu « Plus ou moins » : deux jeux, un chiffre caché (joueurs, prix ou part d'avis positifs) | Labo, À vous de jouer (`/minigame`) | OK |

## Prix

| Fonctionnalité | Page (route) | État |
|----------------------------------------------|---------------------------|---------------------------|
| Prix d'un jeu par pays (carte), comparatif des boutiques (CheapShark), joueurs | Prix (`/pricing?appid=<appid>`) | OK (comparatif : réseau requis) |
| Meilleures affaires du moment | Prix (`/deals`) | OK (réseau requis) |
| Prix moyen par pays | Monde (`/world`) | OK |
| Heures de travail nécessaires pour acheter un jeu, pays par pays | Labo (`/purchasing-power`) | OK |
| Chercheur de pépites : prix contre avis positifs | Labo (`/gem-finder`) | OK |
| Flux genre, tranche de prix, accueil des avis | Labo (`/sankey-pricing`) | OK |
| Ventes régionales par genre | Labo (`/regional-sales`) | OK |
| Historique des changements de prix et calendrier des soldes | Labo (`/price-history`) | **Cassée** : l'import IsThereAnyDeal n'a pas tourné, la table est vide |

## Monde

| Fonctionnalité | Page (route) | État |
|----------------------------------------------|---------------------------|---------------------------|
| Genre le plus surreprésenté de chaque pays | Labo (`/genre-map`) | OK (approximation expliquée sur la page) |
| Jeux par pays du studio | Labo (`/studios`) | **Exemple** : l'import Wikidata n'a pas tourné |
| Pays déclarés des profils d'auteurs d'avis | Labo (`/profile-map`) | **Cassée** : tables vides |
| Intérêt Google Trends par pays | Labo (`/trends`) | **Cassée** : aucune donnée |

## Genres et catalogue

| Fonctionnalité | Page (route) | État |
|----------------------------------------------|---------------------------|---------------------------|
| Treemap genres et tags, évolution des genres par année de sortie | Genres (`/genres`) | OK ; le bloc « genres IGDB » (sunburst) est **vide** |
| Réseau des tags (150 tags) | Labo (`/tag-network`) | OK |
| Carte des jeux : 3 000 jeux placés par proximité de tags | Labo (`/game-map`) | OK |
| Calendrier des sorties | Labo (`/releases`) | OK |
| Steam Wrapped : l'année en quelques records | Labo (`/wrapped`) | **Exemple** |

## Avis

| Fonctionnalité | Page (route) | État |
|----------------------------------------------|---------------------------|---------------------------|
| Ratio d'avis positifs par langue et par semaine, review bombings | Labo (`/reviews`) | OK |
| Mots les plus fréquents des avis positifs et négatifs | Labo (`/review-words`) | OK ; 40 avis au plus par jeu (20 de chaque côté), vide pour le jeu 730 |

## Joueurs et tendances

| Fonctionnalité | Page (route) | État |
|----------------------------------------------|---------------------------|---------------------------|
| Course des jeux les plus joués, mois par mois depuis 2012 | Labo (`/player-race`) | OK |
| Durée de vie : temps de jeu médian par genre, prix de l'heure | Labo (`/playtime`) | OK |
| Jeux jamais finis (succès) | Labo (`/achievements`) | **Dégradée** : classement vide, la courbe d'un jeu s'affiche |
| Jeux regardés ou joués (Twitch contre Steam) | Tendances (`/hype`) | **Exemple** : pas de relevé Twitch |
| Twitch : jeux les plus regardés, langue des streams | Labo (`/twitch`) | **Exemple** |

## Transparence

La page **Sources et méthode** (`/sources`, lien du pied de page) liste les sources, leur licence, leurs limites et la date du dernier import. C'est la réponse directe à l'engagement du brief : « chaque chiffre dit sa source et sa date, une donnée absente est dite absente ».

Les pages en « données d'exemple » ou vides sont conservées parce que leur code est fonctionnel : elles se rempliront quand les imports concernés auront tourné.

# L'architecture fonctionnelle

![Flux des données, des sources aux graphiques](schemas/architecture.png){width=72%}

## Les sources de données

Le code contient un client ou un import pour **17 sources** (dossier `backend/ingestion/sources/`, commandes de `backend/ingestion/management/commands/`, clients du dossier `backend/pricing/`).

| Famille | Sources | Ce qu'on en tire |
|--------------|--------------------------------------|------------------------------------------------|
| Steam | Steam Web API, Steam Store API, avis du Store, enquête matériel et logiciels, SteamSpy, SteamCharts | joueurs en direct et succès ; fiches et prix par pays ; avis par langue ; matériel des joueurs ; propriétaires estimés, tags, top 100 ; historique des joueurs depuis 2012 |
| Kaggle (5 jeux de données) | Steam Games Complete, fronkongames, avis (andrewmvd), ventes (vgsales), top Twitch (rankirsh) | catalogue initial, jeux récents, avis, ventes régionales, jeux regardés |
| Autres | IGDB, RAWG, Twitch Helix, IsThereAnyDeal, Wikidata, Banque mondiale, Google Trends, Frankfurter (taux BCE) | genres et thèmes, notes, streams, historique de prix, pays des studios, PIB par habitant, intérêt de recherche, conversion en euros |
| Appelées par l'API | CheapShark, GamerPower | promos et boutiques, jeux offerts (cache disque d'une heure) |

Deux écarts avec les documents sont à signaler honnêtement. La liste de `docs/backlog/sources.md` (19 lignes) et la page `/sources` (20 entrées) citent aussi **ProtonDB** et **REST Countries / Natural Earth**, pour lesquels il n'y a pas de code d'import dans le dépôt (la table `ProtonReport` et sa vue existent, mais aucun import ne la remplit ; les contours du monde viennent d'un fichier du front, `public/world-110m.json`). Nous ne les comptons donc pas.

## Les imports

- **Une commande `manage.py` par source** : 19 commandes `import_*` et 7 autres (`snapshot_players`, `snapshot_twitch`, `compute_similar_games`, `precompute_stats`, `prepare_database`, `run_scheduler`, `runserver`).
- **Un planificateur** (`backend/ingestion/scheduling/`, lancé par la commande `run_scheduler` dans le conteneur `worker`) qui déclenche 15 imports : chaque heure (relevés de joueurs, Twitch), chaque nuit (SteamSpy, d'abord, car le Store et les joueurs prennent leur top 1 000 dans ses propriétaires), chaque jour (fiches du Store, avis), chaque semaine (IGDB, IsThereAnyDeal, Wikidata, Google Trends, succès, pays des profils, jeux similaires) et chaque mois (Banque mondiale, enquête matériel, SteamCharts). Un import qui plante est tracé sans arrêter les autres. Les imports Kaggle et RAWG se lancent à la main.
- **Suivi** : chaque import écrit une ligne `ImportRun` (début, fin, nombre de lignes, erreurs), que la page `/sources` affiche.
- **Idempotence** : des contraintes d'unicité (par exemple jeu + pays + date + source pour un prix) font qu'un import relancé met à jour au lieu de dupliquer. Les écritures passent par `GameWriter` : paquets de 500, une transaction par paquet.
- **Règle « la donnée la plus récente gagne »** : chaque jeu garde la date (`data_date`) des données qui l'ont rempli ; une source plus ancienne ne comble que les champs vides.
- **Base partagée** : `prepare_database` télécharge une base SQLite déjà remplie (126 Mo compressée) si la base locale est vide, pour que chacun de l'équipe puisse démarrer avec des données.

## La base de données

SQLite (`backend/db.sqlite3`), cinq applications Django de données (plus `accounts`, la connexion Steam, qui n'a pas de table de données), une clé commune : l'**appid Steam**. Le modèle est détaillé au chapitre suivant. SQLite a été choisi pour sa simplicité de démarrage (`docs/backlog/sources.md` prévoit PostgreSQL « si ça rame », pas nécessaire à ce jour). Contrepartie mesurée dans `demo_verif.md` : le premier appel des requêtes lourdes est lent (de 3 à 27 s à froid pour les plus longues) ; un script de chauffe (`scripts/chauffer-cache.sh`) est lancé avant la démonstration.

## L'API

- **Django REST Framework**, routes déclarées dans `backend/config/api_urls.py` : 44 chemins (dont `stats/…` pour les agrégats des graphiques, `map/<indicateur>/` pour les cartes, `sources/`, `health/`, `schema/` et `docs/`) plus les routes du routeur `games/` (liste, fiche, et quatre actions : `players`, `prices`, `dna`, `similar`).
- **Documentation interactive** générée par drf-spectacular : `/api/docs/`.
- **Cache des statistiques** (`backend/config/stats_cache.py`) : les réponses de `/api/stats/` sont gardées en mémoire une heure, et la clé de cache contient la date de dernière écriture de la base, donc tout import périme le cache.
- **Données précalculées** : le treemap des genres, le réseau des tags et le streamgraph sont calculés par `precompute_stats` et rangés dans `backend/data/precomputed/` (ignoré par git, recréé au besoin), car, à froid, le treemap et le réseau des tags prennent de 13 à 22 s (mesures de `demo_verif.md`).
- **Tests** : 377 fonctions de test `pytest` dans `backend/tests/`, avec des réponses d'API enregistrées dans `tests/fixtures/`.

## Le front

Nuxt 4 (Vue 3, TypeScript), Tailwind et ECharts via `vue-echarts`. Une page par route (`pages/`), 32 composants de graphiques (`components/charts/`), des composables réutilisables (`useApiResource`, `useGameSearch`, `useWorldMap`, `useTheme`…) et une seule source de couleurs, `utils/palettes.ts`, lue à la fois par Tailwind et par ECharts. Chaque bloc de données passe par un composant commun, `DataBlock`, qui gère le chargement, l'erreur (avec un bouton « Réessayer ») et l'absence de données.

## Les conteneurs

`compose.yml` lance trois services avec podman (`podman compose up --build`) : `backend` (API, port 8000), `worker` (même image, commande `run_scheduler`, c'est le planificateur) et `frontend` (Nuxt, port 3000). Le code est monté dans les conteneurs : une modification se voit sans reconstruire. Les clés d'API se lisent dans `backend/.env` (facultatif : sans lui, les sources à clé sont sautées).

# Le modèle de données


Le schéma (en fin de chapitre, sur une page en paysage) montre les tables principales ; il est vérifié contre les modèles de `backend/*/models/`. L'appid Steam (clé primaire de `Game`) relie toutes les sources : IGDB, RAWG et IsThereAnyDeal ont leur propre identifiant, rangé dans `Game` (`igdb_id` et `rawg_id` uniques, `itad_id`).

## Contenu des cinq applications

| App | Rôle | Modèles principaux |
|--------------|--------------------|------------------------------------------------------------------|
| `catalog` | le jeu et ce qui le décrit | `Game`, `Genre`, `Tag`, `GameTag` (votes), `Company`, `Theme`, `GameMode`, `Platform`, `PlayerPerspective`, `ReviewSummary`, `ReviewWeek`, `ReviewExcerpt`, `AchievementStat`, `GamePlaytime`, `IgdbPopularity`, `ProtonReport`, `SimilarGame`, `GameMapPoint` |
| `pricing` | les prix | `PricePoint` (prix d'un jeu dans un pays à une date, avec conversion en euros), `PriceChange` (changements de prix d'après IsThereAnyDeal) |
| `players` | les joueurs et l'audience | `PlayerCountSnapshot`, `RankingEntry`, `HardwareShare`, `TwitchCategory`, `TwitchTopSnapshot`, `TwitchStreamSnapshot`, `TwitchLanguageDay`, `TwitchMonth` |
| `geography` | les pays | `Country` (ISO-2 en clé, ISO-3 utilisé par les cartes), `CountryIndicator`, `RegionalSales`, `GoogleTrendsInterest`, `ProfileCountryCount`, `ProfileSample` |
| `ingestion` | le suivi des imports | `ImportRun` |

## Clés et contraintes d'unicité

- `Game.appid` : clé primaire (entier Steam). `Country.iso2` : clé primaire ; `iso3` unique.
- `GameTag` : unique (jeu, tag). `PricePoint` : unique (jeu, pays, date, source). `PriceChange` : unique (jeu, pays, date du changement). `PlayerCountSnapshot` : unique (jeu, instant, source). `RankingEntry` : unique (classement, date, rang). `ReviewSummary` : unique (jeu, langue, date). `SimilarGame` : unique (jeu, rang). `CountryIndicator` : unique (pays, indicateur).
- Les noms de genre, de tag, de thème, de mode et d'entreprise sont uniques.
- Ces contraintes sont ce qui rend les imports idempotents.
- Tous les comptes sont agrégés : aucune table de données ne contient d'auteur, de SteamID ou de pseudo (les extraits d'avis sont stockés sans auteur).

## Volumes de la base locale (base locale du 13/12/2026)

| Donnée | Nombre |
|---------------------------------------------|-------------------------------------------------------|
| Jeux (`catalog_game`) | 144 256 |
| Tags / genres | 472 / 36 |
| Liens jeu-tag | 1 261 069 |
| Prix relevés (`PricePoint`) | 258 637, pour 141 304 jeux et 44 pays (du 03/04/2025 au 25/11/2026) |
| Relevés de joueurs | 178 386, pour 562 jeux (depuis juillet 2012) |
| Jeux similaires précalculés | 905 390 (90 539 jeux, 10 voisins chacun) |
| Points de la carte des jeux | 3 000 |
| Résumés d'avis | 121 923 ; extraits d'avis : 127 593 (8 358 jeux) |
| Pays | 71 |
| Changements de prix (IsThereAnyDeal), pays des profils, Google Trends, Twitch | 0 (imports non exécutés) |
| Imports tracés dans `ImportRun` | 28 lignes, 13 sources différentes |

## Écarts entre `docs/donnees.md` et les modèles réels

Le document est globalement fidèle ; il est en retard sur trois points : (1) les modèles `GamePlaytime` (temps de jeu médian, 22 978 lignes locales) et `ProtonReport` (compatibilité Linux, 994 lignes) n'y figurent ni dans le schéma ni dans le tableau des applications ; (2) le schéma de `Game` omet les champs `header_image` et `rawg_rating` ; (3) il ne dit pas que `NamedEntity` est la base commune des petites listes (genre, tag, thème, mode, plateforme, point de vue). Nous avons corrigé ces points dans ce plan ; la mise à jour de `docs/donnees.md` reste à faire.

```{=openxml}
<w:p><w:pPr><w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="964" w:right="1020" w:bottom="964" w:left="1020" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:pPr></w:p>
```

![Modèle de données simplifié](schemas/modele-donnees.png){width=24.5cm}

```{=openxml}
<w:p><w:pPr><w:sectPr><w:pgSz w:w="16838" w:h="11906" w:orient="landscape"/><w:pgMar w:top="964" w:right="1020" w:bottom="964" w:left="1020" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:pPr></w:p>
```

# Choix des visuels

## Principes communs

La direction retenue par l'équipe, **« Le mur »** (choisie le 05/11/2026 parmi trois maquettes : mur, atlas, affiche), pose : un fond indigo, des jaquettes de jeux bord à bord, une audace unique (la mosaïque de l'accueil) et un niveau de mouvement sobre (1, en CSS). Les principes suivants s'appliquent à tous les graphiques (`utils/chartBase.ts`, `utils/palettes.ts`).

**Couleurs.** Trois familles de palettes, dans `palettes.ts`, une par sens de lecture :

- *séquentielle* (5 pas d'un même ton indigo, du plus proche du fond au plus contrasté) pour les grandeurs : plus la valeur est forte, plus le ton ressort ; elle sert aux cartes et à la légende de dégradé (`ScaleLegend`) ;
- *catégorielle* (8 teintes, toujours dans le même ordre : bleu, orange, vert d'eau, jaune, magenta, vert, violet, rouge) pour les séries distinctes ; au-delà de huit, la teinte neutre « Autres » ; le fichier indique une validation contre le fond pour le daltonisme (écart de couleur ≥ 8 entre voisines) ;
- *statut* (bon, moyen, mauvais), réservée à ce sens (avis, compatibilité) et toujours accompagnée d'un libellé.

Le jaune `hot` est l'accent unique (liens, bouton, page active, pépites).

**Thèmes sombre et clair.** Le thème sombre est le thème par défaut ; le clair est une option (bouton dans l'en-tête, mémorisé dans le navigateur). Les mêmes rôles de couleur sont échangés : un graphique calculé avec les couleurs actives suit le thème. Le fichier annonce, pour le sombre, un contraste de plus de 6,7:1 pour le texte sur les trois fonds et 9:1 pour l'accent. En clair, le jaune, le magenta et le vert d'eau de la palette catégorielle passent sous 3:1 : le fichier le dit, et les étiquettes restent visibles sur les graphiques. (Les ratios sont ceux annoncés dans le code ; nous ne les avons pas remesurés.)

**Ergonomie.**

- *Recherche globale au clavier* : la touche `/` met le focus sur le champ de recherche de l'en-tête (sauf pendant une saisie) ; la recherche est un contrôle à liste déroulante navigable au clavier (rôles ARIA `combobox` et `listbox`).
- *Du graphique à la fiche* : le clic sur une tuile de la mosaïque, une ligne de liste ou un résultat de recherche ouvre la fiche du jeu.
- *Filtres* : contrôles segmentés (`SegmentedControl`) pour changer la mesure ou la vue sans quitter la page (genres, langue des avis, course et classement…), filtre par genre et pagination dans la liste des jeux.
- *Donnée absente* : chaque bloc dit explicitement l'état (chargement, erreur avec bouton « Réessayer », message « Pas encore de données » ou mention « Données d'exemple »). Aucun graphique vide silencieux.
- *Téléphone* : menu qui défile horizontalement et garde l'entrée active visible, cibles tactiles d'au moins 44 px (`min-h-11`), mosaïque recomposée en format vertical sur petit écran.

**Accessibilité.** Chaque graphique a un rôle `img` et une étiquette textuelle (`ChartFrame`) ; les mots des avis sont une liste HTML avec les effectifs lisibles par un lecteur d'écran ; la fiche d'un jeu double le radar d'un tableau (axe, rang, mesure) ; le focus clavier est un contour jaune de 3 px ; les animations sont coupées si le système demande de réduire le mouvement ; le HTML déclare la langue française.

## Un type de graphique par question

Pour chaque type, nous donnons la question de données et la raison du choix. Quand la raison est écrite dans le code ou dans le brief, nous la citons ; sinon, c'est notre argumentation (marquée « notre lecture »).

### Mosaïque proportionnelle (accueil)

![Accueil : la mosaïque des jeux](../captures/01-accueil.png){width=9cm}

*Question* : quels jeux se jouent le plus en ce moment, et dans quelle proportion ? *Pourquoi* : la surface de chaque jaquette est proportionnelle au nombre de joueurs connectés (algorithme de « squarified treemap », `utils/squarify.ts`, mosaïque en HTML et non ECharts). Le brief en fait l'unique audace de l'interface : le jury voit en dix secondes les écarts d'échelle, et l'image du jeu remplace l'étiquette textuelle (reconnaissable d'un coup d'œil). Notre lecture : une aire se compare moins précisément qu'une longueur ; la mosaïque sert donc à donner l'ordre de grandeur, et le nombre exact est écrit sur chaque tuile.

### Treemap des genres et tags

![Genres et tags](../captures/13-genres.png){width=9cm}

*Question* : quelle part du catalogue occupe chaque genre, et quels tags le composent ? *Pourquoi* : une hiérarchie (genre puis tags) dont on compare les poids se lit bien en treemap ; un clic zoome sur un genre (`nodeClick: 'zoomToNode'`). Le sélecteur de mesure choisit ce que suit la surface. Le bloc voisin, un streamgraph (`themeRiver`), montre l'évolution des genres par année de sortie : une forme continue convient à un « depuis quand ».

### Barres animées (« bar chart race ») et classement

![Course des jeux les plus joués](../captures/10-course-joueurs.png){width=9cm}

*Question* : quels jeux dominent, et comment l'ordre change-t-il mois par mois depuis 2012 ? *Pourquoi* : les barres horizontales ordonnées sont la forme la plus lisible pour un classement ; l'animation ajoute la dimension du temps, avec un bouton « Lecture animée ». Une seconde vue, « Rangs », en courbes croisées (`BumpChart`), montre les changements de place. Notre lecture : l'animation est utile en soutenance, mais n'est jamais la seule voie d'accès à l'information.

### Carte choroplèthe

| Prix moyen par pays | Genres par pays | Studios (exemple) |
|--------------------|--------------------|--------------------|
| ![](../captures/06-carte-prix-monde.png){width=5.2cm} | ![](../captures/07-carte-genres.png){width=5.2cm} | ![](../captures/08-carte-studios.png){width=5.2cm} |

*Questions* : où un jeu coûte-t-il le plus cher (`/world`, `/pricing`, fiche) ? quel genre domine dans chaque pays (`/genre-map`) ? d'où viennent les studios (`/studios`) ? combien d'heures de travail coûte un jeu (`/purchasing-power`) ? *Pourquoi* : la question est géographique, la carte est la forme naturelle. Une seule couleur à cinq pas (palette séquentielle) pour une grandeur, une légende en dégradé avec une case « pas de donnée » (`ScaleLegend`), et des pays sans valeur distincts des pays à faible valeur. Les contours viennent d'un fichier local (`world-110m.json`) : pas de dépendance externe. Pour les genres par pays (catégorie, pas grandeur), seules les trois premières teintes catégorielles servent, parce qu'elles restent distinguables deux à deux. Notre lecture : une carte sur-représente les grands pays par leur surface ; l'infobulle et la liste en regard donnent la valeur exacte.

### Nuage de points

| Carte des jeux (t-SNE) | Chercheur de pépites |
|--------------------|--------------------|
| ![](../captures/09-carte-jeux.png){width=7.8cm} | ![](../captures/11-pepites.png){width=7.8cm} |

*Questions* : quels jeux sont bien notés, peu chers et méconnus (`/gem-finder`, prix en abscisse, part d'avis positifs en ordonnée, pépites en jaune) ? quels jeux se ressemblent (`/game-map`, 3 000 jeux placés par une projection t-SNE de leurs tags, couleur par tag principal) ? *Pourquoi* : le nuage est la forme qui fait apparaître des corrélations, des groupes et des cas à part ; l'accent jaune, rare, désigne les pépites sans légende lourde. Limite assumée : les axes de la carte des jeux n'ont pas d'unité, seule la proximité compte.

### Graphe de force

![Réseau des tags](../captures/12-reseau-tags.png){width=9cm}

*Question* : quels tags vont ensemble, et quelles familles forment-ils ? *Pourquoi* : des relations (tag et tag) et non des quantités ; le graphe montre les groupes et les ponts entre familles. Le déplacement et le zoom sont activés. Notre lecture : un graphe de force devient illisible au-delà de quelques centaines de nœuds, d'où la limite à 150 tags.

### Radar (ADN du jeu) et comparaison

| Fiche d'un jeu (ADN) | Comparateur de jeux |
|--------------------|--------------------|
| ![](../captures/02-fiche-jeu.png){width=7.8cm} | ![](../captures/05-comparateur-jeux.png){width=7.8cm} |

*Question* : comment un jeu se situe-t-il sur six dimensions à la fois (note, popularité, prix, durée de vie, buzz Twitch, rareté des succès) ? *Pourquoi* : le radar donne une silhouette reconnaissable, et la superposition de 2 à 4 jeux dans le comparateur fait voir les différences d'un coup. Chaque axe est un rang de 0 à 100 parmi les jeux suivis, ce qui rend les axes comparables entre eux. Notre lecture : un radar se lit mal pour des valeurs précises ; c'est pourquoi un tableau (axe, rang, mesure brute) l'accompagne, et un axe sans donnée affiche « Pas de donnée ».

### Jeux similaires

![Jeux similaires](../captures/03-jeux-similaires.png){width=9cm}

*Question* : si j'aime ce jeu, à quoi d'autre puis-je jouer ? *Pourquoi* : une rangée de jaquettes cliquables (10 voisins calculés par ressemblance de tags) plutôt qu'un graphique : la tâche est de choisir un jeu, pas de lire un chiffre.

### Sankey

![Du genre au prix, jusqu'à l'accueil](../captures/16-prix-vers-accueil.png){width=9cm}

*Question* : les jeux chers sont-ils mieux accueillis, et dans quels genres ? *Pourquoi* : un parcours en trois étapes (genre, tranche de prix, accueil des avis) est un flux ; la largeur des liens montre les volumes qui passent d'une catégorie à l'autre.

### Courbes et comparaison de prix

![Comparateur de prix](../captures/04-comparateur-prix.png){width=9cm}

*Questions* : combien de joueurs connectés, au fil du temps (fiche, accueil, comparateur) ? comment évolue un prix (`PriceStepChart`) ? comment varie le ratio d'avis positifs par semaine (review bombings) ? quelle courbe d'abandon des succès ? *Pourquoi* : l'évolution dans le temps d'une grandeur se lit en courbe ; le prix, qui change par paliers, est tracé en escalier. Pour le comparatif des boutiques (CheapShark), des barres horizontales classent les offres, forme la plus simple pour comparer des prix d'un même jeu.

### Nuage de mots

![Les mots des avis](../captures/14-mots-avis.png){width=9cm}

*Question* : de quoi parlent les avis positifs et négatifs d'un jeu ? *Pourquoi* : le texte brut est illisible en masse. La taille d'un mot suit la racine carrée de sa fréquence, de sorte que l'aire du mot suit le nombre d'avis ; les mots sont rangés par ordre alphabétique pour mêler grands et petits. C'est une liste HTML, donc lisible par un lecteur d'écran, avec l'effectif en infobulle. Limite : un nuage de mots dit de quoi on parle, pas ce qu'on en pense ; les deux côtés sont donc présentés séparément.

### Heatmap et calendrier

*Questions* : quels jours et quels mois sortent le plus de jeux (`/releases`) ? quand tombent les soldes (`/price-history`) ? *Pourquoi* : une grille (jour de la semaine contre mois, ou calendrier annuel) fait apparaître les régularités saisonnières par l'intensité d'un ton. Ces graphiques n'ont pas de capture dans ce dossier.

### Pouvoir d'achat

![Pouvoir d'achat](../captures/17-pouvoir-achat.png){width=9cm}

*Question* : un prix identique pèse-t-il autant partout ? *Pourquoi* : la carte compare le prix en heures de travail (prix × 2 080 heures par an ÷ PIB par habitant en parité de pouvoir d'achat, `pricing/purchasing_power.py`), ce qui corrige l'effet du niveau de vie ; elle repose sur les indicateurs de la Banque mondiale.

### Thème clair et téléphone

| Accueil, thème clair | Accueil, téléphone |
|------------------------------|------------------------------|
| ![](../captures/20-accueil-clair.png){width=7.8cm} | ![](../captures/21-accueil-telephone.png){width=3.6cm} |

Ces deux captures illustrent les choix d'ergonomie ci-dessus : mêmes rôles de couleur dans les deux thèmes, mosaïque recomposée en vertical sur téléphone.

### Page des sources

![Sources et méthode](../captures/18-sources.png){width=9cm}

*Question* : d'où viennent les chiffres, et à quel moment ? *Pourquoi* : une page dédiée, liée du pied de page, avec licence, limite et date du dernier import de chaque source, pour que l'utilisateur juge de la fiabilité.

# Limites et perspectives

## Limites

- **Données vides ou d'exemple dans la base locale** : l'historique de prix (IsThereAnyDeal), les pays des profils, Google Trends, les relevés Twitch, le sunburst IGDB, les pays des studios (Wikidata) et le classement des jeux jamais finis n'ont pas de données réelles ; les pages concernées sont signalées sur le site par la mention « Données d'exemple » ou un message d'absence. L'import de ces sources est écrit et planifié, mais il n'a pas tourné pour la base de la soutenance (`demo_verif.md`).
- **Couverture inégale** : les prix portent sur 141 304 jeux mais les relevés de joueurs sur 562 jeux, et les extraits d'avis (nuages de mots) sur 8 358 jeux avec 40 avis par jeu au plus.
- **Biais de Steam et des sources** : les propriétaires de SteamSpy sont des fourchettes estimées par sondage d'inventaires ; Steam ne fournit pas d'historique de joueurs (reconstitué par relevés réguliers et par SteamCharts) ; l'enquête matériel est facultative ; les ventes régionales de vgsales (VGChartz) s'arrêtent en 2016 et incluent les consoles ; le top Twitch s'arrête en septembre 2024 ; la page `/sources` rappelle ces limites. Les cartes par pays reposent sur des échantillons dont les tailles diffèrent d'un pays à l'autre.
- **Dépendance au réseau** : `/deals` et le comparatif de boutiques appellent CheapShark ; sans réseau, ils sont vides.
- **Performance à froid** : la lecture initiale d'une base de 542 Mo rend les premières requêtes lourdes lentes (jusqu'à 27 s) ; un script de chauffe du cache est lancé avant la démonstration.
- **Sources à clé** (Steam Web API, IGDB, Twitch, RAWG, IsThereAnyDeal) : sans clé, leur import est sauté.
- **Pages écartées** : `/steam-deck` et `/hardware` existent dans le code mais ne sont plus reliées au menu, et ne sont pas des fonctionnalités livrées.

## Perspectives

Seules sont listées les suites qui ressortent du dépôt.

1. **Faire tourner les imports manquants** (IsThereAnyDeal, Wikidata, Twitch, Google Trends, pays des profils) pour remplir les pages vides ou en données d'exemple.
2. **Mettre à jour `docs/donnees.md`** avec `GamePlaytime`, `ProtonReport` et les champs oubliés de `Game`.
3. **Aligner la liste des sources** (`docs/backlog/sources.md`, page `/sources`) sur le code : ProtonDB et REST Countries n'ont pas d'import.
4. **Accélérer le premier appel** : étendre les données précalculées aux autres requêtes lourdes (`hype`, `playtime`, `release-calendar`), ou passer de SQLite à PostgreSQL, déjà envisagé dans `docs/backlog/sources.md`.
5. **Réparer ou retirer** les pages sans données (`/trends`, `/profile-map`, `/price-history`) une fois les imports passés, et décider du sort de `/steam-deck` et `/hardware`.
