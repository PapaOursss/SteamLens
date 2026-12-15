# Comprendre le projet

SteamLens récupère des données gratuites sur les jeux vidéo, les range dans une base, les montre en graphiques.

## 08 · Cinq étapes

Trois couches chez nous (frontend, backend, base) et des services externes autour. Les cinq étapes de la diapo se répartissent dessus.

```
┌───────────────────────────────────────────────────────────────────────────┐
│ SERVICES EXTERNES (pas à nous)                          ① SOURCES         │
│  avec clé d'API : Steam officielle, IGDB/Twitch, RAWG, IsThereAnyDeal     │
│  sans clé       : boutique/avis Steam, SteamSpy, SteamCharts, Wikidata... │
└───────────────────────────────────────────────────────────────────────────┘
        ▲  appel HTTP GET (avec ou sans clé)        │ réponse JSON
        │                                           ▼  (parfois CSV, HTML)
┌───────────────────────────────────────────────────────────────────────────┐
│ COUCHE BACKEND (Python, Django)                                           │
│                                                                           │
│  ② IMPORTS   commande ──▶ client HTTP ──▶ (nettoie, vérifie les doublons) │
│              lancés à heure fixe par le planificateur                     │
│                    │ écrit                                                │
│                    ▼                                                      │
│  ④ API       Django REST Framework : lit, agrège, met en forme            │
└───────────────────────────────────────────────────────────────────────────┘
        │ SQL (via l'ORM)  ▲ SQL                    ▲ appel HTTP GET
        ▼                  │                        │ réponse JSON
┌────────────────────────────────┐                  │
│ COUCHE DONNÉES                 │                  │
│ ③ BASE : SQLite, 542 Mo        │                  │
│   un jeu = une clé (appid)     │                  │
└────────────────────────────────┘                  │
                                                    │
┌───────────────────────────────────────────────────────────────────────────┐
│ COUCHE FRONTEND (navigateur)  ⑤ SITE : Nuxt + ECharts                     │
│  demande à l'API, reçoit du JSON, dessine les graphiques                  │
└───────────────────────────────────────────────────────────────────────────┘
```

### Services externes : clé d'API ou pas ?
Dans les deux cas c'est **le même geste** : un appel HTTP GET sur une adresse web, et on reçoit des données. La seule différence est la clé.
- **Avec clé d'API** : la source veut savoir qui appelle. On ajoute la clé à la requête. Clé dans `backend/.env`, jamais dans git. Clé absente = import sauté.
- **Sans clé** (« un simple fetch ») : adresse publique, on appelle et ça répond. Boutique Steam, SteamSpy, SteamCharts, Wikidata...
- **Cas à part** : Kaggle (jeux de données à télécharger, CSV), enquête matériel Steam (page web lue, HTML), Google Trends (pas d'API officielle).

### Sur la diapo → en réalité

**1 · Sources** : « Steam, et d'autres services gratuits »
- En réalité : des sites extérieurs avec une adresse web (ex. `steamspy.com/api.php`). Certains demandent une clé d'API, d'autres non.
- On ne les contrôle pas : on les appelle.

**2 · Imports** : « une commande par source »
- En réalité, un import = **deux morceaux de code** :
  - le **client** (`ingestion/sources/<source>/`) : fait l'appel HTTP à la source et lit la réponse. Il passe par le client HTTP commun (cache, attente, reprises).
  - la **commande** (`ingestion/management/commands/import_<source>.py`) : on la lance avec `python manage.py import_steamspy`. Elle appelle le client, nettoie les données, les écrit en base.
- Donc : l'import n'est pas le client, c'est client + commande. Le client parle à la source, la commande parle à la base.
- Le planificateur (`run_scheduler`) lance ces commandes à heure fixe.

**3 · Base** : « SQLite, une clé par jeu »
- En réalité : un fichier `db.sqlite3` (542 Mo). Des tables, un jeu = une ligne repérée par son `appid` (numéro Steam).
- Personne n'écrit de SQL à la main : Django le génère (ORM).

**4 · API** : « Django REST Framework »
- En réalité : un serveur web qui répond à des adresses (`/api/...`). Il lit la base en SQL, met en forme, renvoie du JSON.
- Les stats lourdes sont gardées 1 h en cache.

**5 · Site** : « Nuxt et ECharts »
- En réalité : Nuxt fabrique les pages, ECharts dessine les graphiques. Le site appelle l'API en HTTP, reçoit du JSON, le transforme en graphique.

### Qui envoie quoi

| De → vers | Langage | Ce qui circule |
|---|---|---|
| Client → source | appel HTTP (GET, avec clé si besoin) | « donne-moi les infos du jeu 730 » |
| Source → client | réponse HTTP : JSON surtout, parfois CSV ou HTML | données brutes |
| Commande → base | SQL (via l'ORM de Django) | lignes écrites par paquets de 500 |
| API → base | SQL (via l'ORM) | lignes lues, agrégées |
| Site → API | appel HTTP GET avec filtres dans l'adresse | une question |
| API → site | réponse HTTP en JSON | chiffres prêts à dessiner |

### À retenir
- HTTP + JSON entre le monde extérieur et nos programmes. SQL entre nos programmes et la base.
- Le JSON des sources n'entre jamais tel quel dans la base : la commande le nettoie puis l'écrit en SQL.
- Les imports tournent avant, une page ouverte n'appelle pas les sources (exceptions à vérifier : quelques chiffres en direct).

### Codes HTTP : ce que répond une source

Chaque réponse HTTP a un code à 3 chiffres. Le client HTTP commun (le mien) décide quoi faire selon le code.

| Code | Sens | Ce que fait notre client |
|---|---|---|
| **200** | OK, voilà les données | lit le JSON, garde la réponse sur disque (cache) |
| **400** | requête mal formée | **échec tracé**, pas de nouvel essai (réessayer ne changerait rien) |
| **401 / 403** | clé absente, fausse ou refusée | **échec tracé**, pas de nouvel essai |
| **404** | rien à cette adresse (ex. jeu inconnu) | **échec tracé**, pas de nouvel essai |
| **429** | trop de requêtes, calme-toi | **nouvel essai** après la pause demandée (`Retry-After`), sinon 2 s puis 4 s, 8 s... |
| **500** | panne côté source | **nouvel essai**, même attente croissante |
| **502 / 503 / 504** | source surchargée ou injoignable | **nouvel essai**, même attente croissante |

- Règle : codes 2xx = succès. 4xx = c'est notre faute (sauf 429). 5xx = c'est la faute de la source.
- Réessayés : seulement **429, 500, 502, 503, 504**, jusqu'à **5 essais**. Coupure réseau : même chose.
- Après 5 essais ratés : erreur `ApiError` avec la source, l'adresse et le code. L'import s'arrête sur cet appel, les autres sources continuent.
- Une réponse 200 qui n'est pas du JSON valide est aussi une erreur.
- Attente minimale entre deux appels à une même source (`source_limits.py`) : évite de provoquer des 429.
- Temps maximum d'attente d'une réponse : 30 s.
- Côté **notre API** (site → API), codes vérifiés dans le code :
  - **200** : réponse normale.
  - **400** : paramètre invalide (ex. `top` pas un nombre, `category` inconnue, `appid` invalide).
  - **404** : ressource inconnue (ex. indicateur de pays inconnu, avec la liste des indicateurs disponibles).
  - **503** : la source GamerPower ne répond pas. Cette route appelle GamerPower en direct, au moment de la requête : c'est l'exception à « les imports tournent avant ».
  - Pas de 500 géré à la main : une erreur non prévue donne le 500 standard de Django.

## 09 · Sources

**Avec clé d'API** (clé dans `backend/.env`, jamais dans git, jamais écrite sur disque)
- API officielle Steam : `STEAM_API_KEY` (succès, joueurs en ce moment, pays des profils)
- IGDB et Twitch : `TWITCH_CLIENT_ID` + `TWITCH_CLIENT_SECRET` (même compte Twitch)
- RAWG : `RAWG_API_KEY`
- IsThereAnyDeal : `ITAD_API_KEY`
- Kaggle : `KAGGLE_USERNAME` + `KAGGLE_KEY` (sinon on dépose le CSV à la main)
- Clé absente = la source est sautée, avec un message, sans planter

**Sans clé** (adresse publique, on appelle directement)
- Boutique Steam (fiche d'un jeu), avis Steam
- SteamSpy, SteamCharts, ProtonDB
- Enquête matériel Steam (page web lue)
- Wikidata (requêtes SPARQL)
- Google Trends (pas d'API officielle, on appelle ses adresses internes)
- Banque mondiale, taux de la BCE, CheapShark, GamerPower

**Client HTTP commun** (le mien) : appelle toutes les sources, avec ou sans clé. Garde les réponses sur disque, attend entre deux appels, réessaie en cas d'erreur.
- Clé secrète jamais dans le cache : la clé de cache est une empreinte de la requête
- Sur les sources en rouge à l'écran (IsThereAnyDeal, Wikidata, Twitch, Google Trends, IGDB, RAWG) : rien n'a été importé à ce jour

## 10 · Imports
- **Planificateur** : lance chaque import à son rythme (heure, nuit, jour, semaine, mois), dans un seul fichier
- **Pas de doublon** : la base refuse deux lignes identiques, écriture par paquets de 500
- **Panne** : l'erreur est notée, les autres imports continuent
- **Sans clé** : l'import est sauté (Twitch/IGDB, RAWG, IsThereAnyDeal, Steam officielle, Kaggle). Clés dans `backend/.env`, jamais dans git
- **Deux sources, même info** : la plus récente gagne

## 11 · Base
- `appid` : numéro Steam du jeu, relie catalogue, prix, avis, joueurs, voisins
- 144 256 jeux
- 258 637 prix, 44 pays
- 178 386 relevés de joueurs, pour 562 jeux seulement
- 905 390 voisins : jeux qui se ressemblent, calculés à l'avance
- 0 pseudo, 0 SteamID

## 12 · API et site
- Le site ne lit jamais la base, il passe par l'API
- 44 chemins, documentation générée
- Statistiques gardées 1 h, effacées à chaque import
- Treemap, réseau, streamgraph : calculés à l'avance
- Site : 32 graphiques, une seule source de couleurs, états chargement / erreur / vide
- Podman : 3 conteneurs (serveur, planificateur, site), pour le développement, pas la production

## 13 · Code
- Un dossier par domaine : catalogue, prix, joueurs, géographie
- Nouvelle source = un client + une commande. Cadence dans un seul fichier
- 377 tests serveur, sans internet
- Côté site : 14 fichiers de test (vitest), environ 35 tests. La diapo de Nathan dit « aucun test » : faux

## 14 · Limites
- **Froid** : 1er appel d'une page lourde = 3 à 27 s. Ensuite 0,3 à 1,4 s (cache)
- **Script de chauffe** (le mien) : parcourt 21 routes pour remplir le cache avant la démo
- **Jamais lancés** : IsThereAnyDeal, Wikidata, Twitch, Google Trends, IGDB, RAWG, pays des profils. Code écrit, import non exécuté

## Questions possibles
- SQLite : un fichier, rien à installer, lecture seule
- Blocage par Steam : attente entre appels, réessais, cache
- Manque : mise en production, six imports non lancés

## À vérifier
- Aucun pseudo en base
- Tests sans internet
- Sens des points de la diapo 10
- Pourquoi six imports non lancés
