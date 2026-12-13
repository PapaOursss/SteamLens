# SteamLens : texte de la soutenance orale

Soutenance du mardi 15/12/2026, salle C214, 20 minutes par équipe. Sept intervenants : PapaOursss, Antoine, Nathan, Léandre, Dorian, Samuel, Pashtet. Cible : environ 18 minutes parlées, avec 2 minutes de marge pour les transitions et pour une démo qui rame.

Le diaporama n'existe pas encore : le texte est découpé par partie et par intervenant, sans numéro de diapositive. Débit de référence : 140 mots par minute. Les chiffres cités viennent de `docs/rendu/` (plan de conception, vérification de la démo, fiche de vérification), de `docs/backlog/` et de `git log develop` au 13/12/2026.

## Tableau des temps

| N° | Partie | Intervenant | Cible | Mots du texte parlé | Temps estimé |
|---|---|---|---|---|---|
| 1 | Objectifs | PapaOursss | 1:50 | 257 | 1:50 |
| 2 | Organisation | Antoine | 1:50 | 258 | 1:51 |
| 3 | Architecture fonctionnelle | Nathan | 4:30 | 634 | 4:32 |
| 4 | Démo : accueil et comparateur de prix | Léandre | 1:50 | 260 | 1:51 |
| 5 | Démo : cartes | Dorian | 1:50 | 254 | 1:49 |
| 6 | Démo : course des joueurs, pépites, tags | Samuel | 2:15 | 308 | 2:12 |
| 7 | Démo : jeux similaires, mots des avis, studios | Pashtet | 2:15 | 305 | 2:11 |
| 8 | Bilan, perspectives, enjeux sociétaux | Antoine | 1:50 | 263 | 1:53 |
| | **Total** | | **18:10** | **2539** | **18:08** |

Les mots sont comptés sur le texte parlé seul (les lignes « Écran » et « Plan B » ne se disent pas). Les temps d'écran et de transition de la démo sont dans la marge de 2 minutes.

Règles pour tous : dire « données d'exemple » à voix haute pour toute page qui porte cette mention ; ne jamais présenter une page vide ou d'exemple comme une mesure ; ne pas dire « compilé statiquement » (le site tourne en mode développement de Nuxt).

---

## 1. Objectifs : PapaOursss

**Texte : 257 mots, environ 1:50 à 140 mots par minute.**

**Écran / démo à montrer :** aucune démo ; page d'accueil du site `/` en fond, ou la phrase du cap (`docs/backlog/README.md`).

**Plan B :** si le site ne s'affiche pas, la capture `docs/rendu/captures/01-accueil.png`.

> Bonjour à tous. Nous sommes l'équipe SteamLens, sept personnes. Je vous explique pourquoi nous avons fait ce site.
>
> Le cours demande de créer des tableaux de bord à partir de données de natures différentes. Les visuels doivent être lisibles. Il faut aussi justifier une architecture et écrire un plan.
>
> Nous avons choisi Steam, la boutique de jeux vidéo sur ordinateur. Ses données sont publiques et variées : prix, joueurs, avis, tags, pays.
>
> Notre question tient en une phrase, écrite en tête de notre backlog : montrer, sur une carte et des graphiques interactifs, ce qui se joue sur Steam, où, à quel prix, et depuis quand.
>
> Chaque mot correspond à une famille de vues. Ce qui se joue : les joueurs connectés. Où : les cartes par pays. À quel prix : les prix par pays. Depuis quand : les historiques et les sorties.
>
> Nous visons d'abord vous, le jury : comprendre en dix secondes, avec de vraies données. Puis des joueurs curieux. Et, c'est notre lecture, des développeurs indépendants.
>
> Nos contraintes étaient claires. Uniquement des données gratuites. Aucun pseudo, aucun identifiant de joueur écrit dans la base : seulement des comptes par jeu, par pays ou par date. Un site qui ne parle qu'à notre propre serveur, jamais directement aux sources. Et une soutenance le quinze décembre.
>
> Notre engagement, c'est l'honnêteté. Chaque chiffre dit sa source et sa date. Une donnée absente est dite absente. Vous verrez que plusieurs pages l'affichent clairement.
>
> Je passe la parole à Antoine, qui vous raconte comment nous nous sommes organisés.

---

## 2. Organisation : Antoine

**Texte : 258 mots, environ 1:51 à 140 mots par minute.**

**Écran / démo à montrer :** pas de page du site. Le dépôt : `docs/backlog/README.md` (cap, releases), `docs/backlog/done.md` (50 lignes), `GEMINI.md` (règles de code). Éventuellement `/sources` dans le site pour montrer la transparence.

**Plan B :** lire les mêmes fichiers dans l'éditeur ; aucune dépendance au réseau.

> Nous étions sept, avec un calendrier court. Il fallait une organisation simple, et la même pour tous.
>
> Notre outil de gestion de projet, c'est un backlog en Markdown, dans le dépôt Git, à côté du code. Un fichier par ticket. Chaque ticket a une priorité, un effort estimé et un responsable. Au total, cinquante tickets, de T-01 à T-50. Tous sont fermés : la liste des tickets terminés compte cinquante lignes.
>
> Trois versions les regroupent.
>
> Nous avons aussi des règles de code communes, écrites dans un fichier court. Trois cents lignes au plus par fichier. Trente lignes au plus par fonction. Jamais de travail direct sur les branches principales : une branche par sujet, des petits commits, un message court en français, puis une fusion.
>
> L'historique Git compte trois cent soixante-deux commits, du seize octobre au treize décembre.
>
> Qui a fait quoi, d'après cet historique. Léandre, le tableau de bord de l'accueil, la recherche globale, le comparateur de prix entre boutiques et les notes RAWG. Dorian, la carte des prix par pays. Samuel, la course des joueurs, le streamgraph des genres et le Sankey. Pashtet, les jeux similaires, les mots des avis, les avis Steam, Twitch et les studios. Nathan, la base partagée, l'accueil en mur de jeux, les pages du nouveau design et la connexion Steam. Moi, les cartes de genres et de pouvoir d'achat, le comparateur de jeux, la performance, et les documents du rendu. PapaOursss a lancé le socle du back et du front.
>
> La suite de la présentation est faite par Nathan : l'architecture.

---

## 3. Architecture fonctionnelle : Nathan

**Texte : 634 mots, environ 4:32 à 140 mots par minute.**

**Écran / démo à montrer :** le schéma `docs/rendu/schemas/architecture.png` (flux des données, des sources aux graphiques) ; puis, si le temps le permet, `/sources` (liste des sources avec la date du dernier import) et `http://localhost:8000/api/docs/`.

**Plan B :** le schéma est une image, sans réseau. Si `/api/docs/` ne répond pas, ne pas insister ; la capture `docs/rendu/captures/18-sources.png` remplace `/sources`.

> Je vous explique le trajet d'une donnée, de la source jusqu'au graphique, en cinq étapes.
>
> Première étape, les sources. Le code contient un client ou un import pour dix-sept sources, en comptant Kaggle pour une seule, alors qu'il apporte cinq jeux de données. Côté Steam : l'API officielle, la boutique, les avis, l'enquête matériel, SteamSpy et SteamCharts. Côté autres : IGDB, RAWG, Twitch, IsThereAnyDeal, Wikidata, la Banque mondiale, Google Trends et les taux de change de la Banque centrale européenne. Deux autres sont appelées à la demande : CheapShark pour les promotions, GamerPower pour les jeux offerts.
>
> Deuxième étape, les imports. Une commande par source : dix-neuf commandes d'import. Un planificateur, dans un conteneur à part, en déclenche quinze. Toutes les heures pour les joueurs connectés et Twitch. Chaque nuit pour SteamSpy. Puis chaque jour, semaine ou mois pour les autres. Un import qui plante est tracé, et les autres continuent. Chaque passage laisse une ligne de suivi, visible sur la page Sources.
>
> Un import relancé ne crée pas de doublons. Des contraintes d'unicité font qu'il met à jour. Les écritures se font par paquets de cinq cents, une transaction par paquet. Les clés d'API se lisent dans un fichier d'environnement ignoré par git : une source sans clé est simplement sautée. Et quand deux sources renseignent le même champ, la donnée la plus récente gagne.
>
> Troisième étape, la base. Une base SQLite, cinq applications Django, pour le catalogue, les prix, les joueurs, les pays et le suivi des imports, et une clé commune : l'identifiant Steam du jeu. Aujourd'hui, nous avons cent quarante-quatre mille jeux, deux cent cinquante-huit mille prix relevés dans quarante-quatre pays, cent soixante-dix-huit mille relevés de joueurs pour cinq cent soixante-deux jeux, et neuf cent mille voisins de jeux précalculés. Tous les comptes sont agrégés : aucune table de données ne contient d'auteur, de SteamID ni de pseudo. Nous avons choisi SQLite parce qu'elle démarre sans rien installer. Pour que chacun puisse travailler, une base déjà remplie, cent vingt-six mégaoctets compressés, se télécharge au premier lancement.
>
> Quatrième étape, l'API. Django REST Framework : quarante-quatre chemins déclarés, plus les routes des jeux, et une documentation interactive générée automatiquement. Les réponses des statistiques sont gardées une heure en mémoire, et tout nouvel import les rend périmées. Les calculs les plus lourds sont précalculés : le treemap des genres, le réseau des tags et le streamgraph.
>
> Cinquième étape, le site. Nuxt, Tailwind et ECharts pour les graphiques. Trente-deux composants de graphiques. Une seule source de couleurs, partagée par Tailwind et ECharts. Le site ne parle qu'à notre API, jamais aux sources. Et un bloc commun qui gère le chargement, l'erreur avec un bouton Réessayer, et l'absence de données : aucun graphique n'est vide en silence.
>
> Le tout se lance avec podman, en trois conteneurs : le serveur, le planificateur, le site. Attention : ce sont des conteneurs de développement. Le site tourne avec le serveur de développement de Nuxt. Nous ne prétendons pas avoir une architecture de production.
>
> Deux sources figurent encore sur notre page Sources sans import dans le code, ProtonDB et REST Countries : nous ne les comptons pas. Côté qualité, trois cent soixante-dix-sept fonctions de test côté serveur, avec des réponses d'API enregistrées pour ne pas dépendre du réseau. Il n'y a pas de test automatique côté site.
>
> Il y a deux limites que je dois vous dire. D'abord, à froid, les requêtes lourdes lisent un fichier de cinq cent quarante-deux mégaoctets : de trois à vingt-sept secondes pour les plus longues. Nous lançons un script de chauffe du cache avant de passer devant vous. Ensuite, certains imports sont écrits et planifiés, mais n'ont pas tourné pour la base de la soutenance : IsThereAnyDeal, Wikidata, Twitch, Google Trends. Les pages concernées le disent.
>
> Léandre va maintenant vous montrer le site.

---

## 4. Démo : accueil et comparateur de prix : Léandre

**Texte : 260 mots, environ 1:51 à 140 mots par minute.**

**Écran / démo à montrer :** `/` (accueil), puis `/pricing?appid=218620` (PAYDAY 2 : Steam 9,99 $US contre Epic 4,99 $US, 8 boutiques ; carte de 4,23 € en Indonésie à 10,09 € en Israël).

**Plan B :** si la page rame (l'accueil prend 17,9 s à froid, 3,1 s à chaud) ou si le réseau tombe (le comparatif des boutiques en a besoin) : captures `docs/rendu/captures/01-accueil.png` et `docs/rendu/captures/04-comparateur-prix.png`. Cache chauffé avant avec `scripts/chauffer-cache.sh`.

> Je commence la démonstration par l'accueil. Voici le mur de jaquettes. La surface de chaque jeu est proportionnelle à son nombre de joueurs connectés. Les plus joués dominent l'écran, et on voit d'un coup d'œil l'écart d'échelle. Le nombre exact est écrit sur chaque tuile, parce qu'une surface se compare moins précisément qu'une longueur.
>
> Autour du mur : des chiffres clés, la courbe du jeu numéro un, les jeux offerts en ce moment, une pépite du jour, et une carte du prix moyen. Un clic sur une tuile ouvre la fiche du jeu, et la recherche de l'en-tête s'ouvre avec la touche slash.
>
> Maintenant, le comparateur de prix. Je prends PAYDAY 2. En haut, une carte : le prix du jeu dans chaque pays, converti en euros avec les taux de la Banque centrale européenne. Le moins cher, 4,23 euros en Indonésie. Le plus cher, 10,09 euros en Israël. Ce sont les prix de la boutique Steam, pays par pays, pas une estimation. Un même jeu ne coûte donc pas la même chose partout.
>
> Plus bas, le comparatif des boutiques. Sur Steam, PAYDAY 2 est à 9,99 dollars américains. Sur Epic, il est à 4,99 dollars. Huit boutiques sont comparées. Cette partie interroge un service extérieur, CheapShark, en direct : elle a besoin du réseau. Sans réseau, la carte reste là, seul ce comparatif se vide. Ce sont les prix du moment, pas un historique. L'historique des prix est vide dans notre base, car l'import n'a pas tourné, et je ne vous le montre pas.
>
> Dorian continue avec les cartes.

---

## 5. Démo : cartes : Dorian

**Texte : 254 mots, environ 1:49 à 140 mots par minute.**

**Écran / démo à montrer :** `/world` (prix moyen par pays), `/genre-map` (genre le plus surreprésenté par pays, clic sur la France), `/game-map?appid=440` (3 000 jeux par proximité de tags, Team Fortress 2 repéré).

**Plan B :** captures `06-carte-prix-monde.png`, `07-carte-genres.png`, `09-carte-jeux.png` dans `docs/rendu/captures/`. Les cartes ne dépendent pas du réseau (contours du monde dans `public/world-110m.json`) ; seul le premier appel peut ramer : chauffer le cache avec `scripts/chauffer-cache.sh`.

> Voici trois cartes, et je commence par préciser une chose : aucune n'est une carte des joueurs. Steam ne dit pas d'où vient un joueur.
>
> Première carte, le prix moyen par pays. Plus le ton est foncé, plus le prix moyen d'un jeu est élevé, converti en euros. Elle repose sur plus de deux cent cinquante mille prix relevés dans quarante-quatre pays. Les pays sans valeur sont distingués des pays à faible valeur, avec une case « pas de donnée » dans la légende. Une carte donne beaucoup de place aux grands pays ; la valeur exacte est dans l'infobulle.
>
> Deuxième carte, les genres. Pour chaque pays, on affiche le genre le plus surreprésenté par rapport à la moyenne mondiale, et non le genre le plus joué : sinon, ce serait « Action » partout. Attention, c'est une approximation, et la page l'explique. Le pays est déduit de la langue des avis, et non de la localisation du joueur. Par exemple, le chinois simplifié est rattaché à la Chine seule. Je clique sur la France : on voit ses genres les plus marqués. Seules trois teintes servent à distinguer les genres, car elles restent bien séparées deux à deux.
>
> Troisième carte, la carte des jeux. Trois mille jeux sont placés selon leurs tags : plus deux jeux sont proches, plus leurs tags se ressemblent. La couleur donne le tag principal. Ici, je repère Team Fortress 2. Les axes n'ont pas d'unité : seule la proximité compte.
>
> Samuel enchaîne avec les joueurs et les pépites.

---

## 6. Démo : course des joueurs, pépites, tags : Samuel

**Texte : 308 mots, environ 2:12 à 140 mots par minute.**

**Écran / démo à montrer :** `/player-race` (bouton « Lecture animée », puis vue « Rangs »), `/gem-finder`, `/tag-network`.

**Plan B :** captures `10-course-joueurs.png`, `11-pepites.png`, `12-reseau-tags.png`. Le réseau des tags prend 12,8 s à froid : chauffer le cache avant. Si l'animation de la course est trop lente, rester sur l'image fixe et décrire.

> Je vous montre trois vues sur la popularité et les relations entre jeux.
>
> D'abord, la course des jeux les plus joués. C'est un classement en barres horizontales, mois par mois, depuis 2012. Je lance la lecture animée. Regardez les barres : elles changent de place quand un jeu en dépasse un autre. Les couleurs suivent le genre. Le passé vient de SteamCharts, le présent de nos relevés toutes les heures. L'animation sert à la soutenance, mais l'information est aussi dans l'onglet « Rangs », en courbes croisées, qui montre les changements de place sans animation. Limite à dire : l'historique de joueurs ne porte que sur cinq cent soixante-deux jeux. Steam ne fournit pas cet historique : nous le reconstituons par des relevés réguliers et par SteamCharts.
>
> Ensuite, le chercheur de pépites. En abscisse, le prix. En ordonnée, la part d'avis positifs. Chaque rond est un jeu. Plus il est haut, mieux il est noté ; plus il est à gauche, moins il coûte. Les pépites, bien notées, peu chères et peu connues, sont en jaune. Seuls les jeux ayant au moins cinquante avis sont pris en compte, pour éviter qu'un jeu avec trois avis flatteurs paraisse excellent. Un développeur indépendant peut s'y situer. Une pépite est un repère, pas un verdict : c'est un filtre sur le prix, les avis et les propriétaires estimés.
>
> Enfin, le réseau des tags. Cent cinquante tags, reliés quand ils vont ensemble sur les mêmes jeux. Les couleurs sont des groupes de tags qui forment une famille, détectés par une méthode de communautés. On peut déplacer et zoomer pour explorer une famille de tags. Ce graphe montre des relations, pas des quantités. Nous nous sommes limités à cent cinquante tags : au-delà de quelques centaines de nœuds, un graphe de ce type devient illisible.
>
> Pashtet vous présente la dernière série de pages.

---

## 7. Démo : jeux similaires, mots des avis, studios : Pashtet

**Texte : 305 mots, environ 2:11 à 140 mots par minute.**

**Écran / démo à montrer :** `/games/218620` (descendre au bloc « Si vous aimez ce jeu… »), `/review-words?appid=70` (Half-Life), `/studios` (bandeau « Données d'exemple »).

**Plan B :** captures `03-jeux-similaires.png`, `15-mots-avis-jeu.png`, `08-carte-studios.png` (cette dernière montre déjà le bandeau d'exemple). La fiche prend 2,9 s à chaud ; chauffer le cache avant. Aucune de ces trois pages n'a besoin du réseau.

> Je termine la démonstration avec trois pages, dont une est une illustration, et je vous le dirai.
>
> Première page, la fiche de PAYDAY 2, et le bloc « Si vous aimez ce jeu… ». On y voit dix jeux proches, cliquables, avec un pourcentage de ressemblance et les tags qu'ils ont en commun. Le calcul est simple : chaque jeu est décrit par ses tags, pondérés par le nombre de votes, puis nous cherchons les dix voisins les plus proches. Ce sont des mathématiques classiques, pas un modèle génératif. C'est recalculé chaque semaine, pour quatre-vingt-dix mille jeux.
>
> Deuxième page, les mots des avis, avec Half-Life. D'un côté, les mots des avis recommandés. De l'autre, ceux des avis déconseillés. La taille d'un mot suit sa fréquence : son aire suit le nombre d'avis. Les mots vides sont retirés par langue. Nous n'affichons pas un score de sentiment : le sens est simplement le vote de l'auteur, positif ou négatif. Précision importante : pour ce jeu, nous n'avons que quarante extraits d'avis, vingt de chaque côté. C'est un petit échantillon, donc à lire avec prudence. Sans jeu choisi, la page agrège tous les jeux. Les textes sont stockés sans nom d'auteur, et la page ne montre que des fréquences de mots. Un nuage de mots dit de quoi on parle, pas ce qu'on en pense : c'est pourquoi les deux côtés sont séparés.
>
> Troisième page, les studios. Là, je dois être clair : le bandeau le dit, ce sont des données d'exemple. Le code est écrit : il part de l'identifiant Steam, cherche le développeur sur Wikidata, puis son pays. Il est planifié chaque semaine. Mais cet import n'a pas tourné pour la base de la soutenance. Ce que vous voyez est une illustration de ce que la carte donnera, pas une mesure.
>
> Je repasse la parole à Antoine pour le bilan.

---

## 8. Bilan, perspectives, enjeux sociétaux : Antoine

**Texte : 263 mots, environ 1:53 à 140 mots par minute.**

**Écran / démo à montrer :** `/sources` (sources, licences, limites, dernière date d'import) ou `docs/rendu/fiche_enjeux_societaux.docx`. Pas de démo.

**Plan B :** capture `docs/rendu/captures/18-sources.png`.

> Pour finir : le bilan, les suites, et les enjeux de société.
>
> Le bilan. Cinquante tickets fermés. Trente et une pages reliées au menu. Du code pour dix-sept sources. Trois cent soixante-dix-sept tests côté serveur. Et une page Sources qui dit d'où vient chaque chiffre.
>
> Mais voici ce qui ne marche pas. Trois pages sont vides ou cassées : l'historique des prix, les pays des profils et Google Trends. Quatre affichent des données d'exemple : les studios, Twitch contre Steam, le classement Twitch et le résumé de l'année. L'import existe, mais n'a pas tourné pour la base de la soutenance.
>
> Les perspectives. Faire tourner les imports manquants. Accélérer le premier appel. Réparer ou retirer les pages sans données. Et ajouter un seuil minimal d'exposition des comptes par pays, qui n'existe pas aujourd'hui.
>
> Les enjeux de société. Aucune table ne stocke de pseudo ni de SteamID. Mais soyons précis : pour compter les pays déclarés des profils, des identifiants d'auteurs d'avis passent en mémoire, sans être écrits. Une connexion Steam existe côté serveur, sans page qui l'utilise. C'est de la minimisation, pas une conformité certifiée. 
>
> Nous signalons les chutes brutales d'avis positifs, le review bombing, sans en deviner la cause. Steam, c'est surtout le jeu sur ordinateur, et nos cartes montrent des prix, des langues et des studios, pas des joueurs. Côté écologie, rien n'est mesuré.
>
> Ce que nous avons appris : vérifier avant d'affirmer. Nous avons relu notre fiche de trente points et corrigé ce qui était faux. Les autres apprentissages : à compléter par l'équipe.
>
> Merci. Nous sommes prêts pour vos questions.

---

## Questions probables

Chaque réponse est tirée du dépôt ; le fichier ou la page qui la prouve est entre parenthèses. Les questions marquées « piège » reçoivent une réponse franche.

**1. Pourquoi SQLite et pas PostgreSQL ?** (Nathan)
Pour démarrer sans rien installer : un fichier, et une base déjà remplie téléchargée au premier lancement. PostgreSQL était prévu « si ça rame » ; ce n'a pas été nécessaire. Le prix à payer est mesuré : le premier appel des requêtes lourdes est lent, de 3 à 27 s à froid. (`docs/backlog/sources.md`, `docs/rendu/demo_verif.md`, `docs/rendu/plan_de_conception.md`)

**2. Pourquoi Django et Django REST Framework ?** (Nathan)
C'était le choix de l'équipe, écrit dans les choix techniques du backlog : une app par domaine et une commande `manage.py` par source. Dans le dépôt, on en voit l'usage : des contraintes d'unicité qui rendent les imports relançables, et une documentation d'API générée (`/api/docs/`). Nous ne l'avons pas comparé à une autre pile. (`docs/backlog/sources.md`, `backend/config/api_urls.py`)

**3. Pourquoi ECharts ?** (Samuel)
Une seule bibliothèque pour tous les types de graphiques dont nous avions besoin : cartes, treemap, sankey, graphe de force, streamgraph, calendrier, barres animées. Les couleurs viennent d'un fichier unique, lu aussi par Tailwind. La mosaïque de l'accueil est la seule exception : elle est faite en HTML. (`docs/backlog/sources.md`, `frontend/app/utils/palettes.ts`, `frontend/app/utils/squarify.ts`)

**4. Pourquoi pas de temps réel ?** (Nathan)
Steam ne donne pas d'historique de joueurs : nous relevons les nombres de joueurs connectés toutes les heures (planificateur) et nous complétons le passé avec SteamCharts. Nous n'avons pas écrit de justification plus précise dans le dépôt : le reste est à compléter par l'équipe. (`backend/ingestion/scheduling/schedule.py`, `docs/rendu/plan_de_conception.md`)

**5. SteamSpy est-il fiable ?** (Nathan)
Pas pour des valeurs exactes. Les propriétaires sont des fourchettes estimées par sondage d'inventaires. Nous les utilisons pour classer et pour choisir quels jeux suivre, pas comme un chiffre de ventes. La page Sources rappelle la limite. (`/sources`, `docs/rendu/plan_de_conception.md`, chapitre « Limites »)

**6. La couverture des données est inégale : qu'en dites-vous ?** (Nathan ou Samuel)
Oui, et nous le disons. Les prix couvrent 141 304 jeux, les relevés de joueurs 562 jeux seulement, et les extraits d'avis 8 358 jeux, avec 40 avis par jeu au plus. La course des joueurs et les mots des avis sont donc lus comme des échantillons. (`docs/rendu/plan_de_conception.md`, volumes de la base locale)

**7. Piège : pourquoi avoir des pages vides ou en « données d'exemple » ?** (Antoine)
Parce que les imports concernés n'ont pas tourné pour la base de la soutenance : IsThereAnyDeal, Wikidata, Twitch, Google Trends, pays des profils. Le code est écrit, planifié et testé ; les pages se rempliront quand les imports auront tourné. Chaque page dit son état (« Données d'exemple » ou « Pas encore de données »), et nous ne les présentons pas comme des mesures. (`docs/rendu/demo_verif.md`, `docs/rendu/plan_de_conception.md`)

**8. Piège : la carte des studios est-elle vraie ?** (Pashtet)
Non, ce sont des données d'exemple, le bandeau de la page le dit. L'import Wikidata (top 5 000 jeux, du jeu au développeur, puis au pays) est écrit mais n'a pas tourné pour cette base. La carte montre à quoi ressemblera le résultat, pas une mesure. (`/studios`, `docs/backlog/done.md` T-26, `docs/rendu/captures/README.md`)

**9. Piège : vos données sont-elles anonymes et conformes au RGPD ?** (Antoine)
Pas « 100 % anonymes », et nous ne prétendons pas être « conformes » au sens d'un dossier. Aucune table ne stocke de SteamID ni de pseudo. Mais des SteamID d'auteurs d'avis sont lus en mémoire pour compter les pays déclarés, sans être écrits, et 127 593 extraits de texte d'avis sont stockés sans auteur. Une connexion Steam existe côté serveur, sans page du site qui l'utilise. Nous faisons de la minimisation ; nous n'avons ni registre de traitement ni document de conformité. (`docs/rendu/fiche_verification.md` points 4, 8 et 29, `docs/rendu/fiche_enjeux_societaux.docx`)

**10. Piège : avez-vous un seuil d'agrégation minimal pour protéger les petits groupes ?** (Antoine)
Non. Il n'existe pas dans le code : nous l'avons retiré de notre fiche après vérification. L'application n'expose les comptes par pays qu'additionnés sur l'ensemble des jeux suivis, jamais jeu par jeu, et la table des profils est vide dans la base de la soutenance. Un seuil minimal d'exposition est une perspective, avec un ticket proposé. (`docs/rendu/fiche_verification.md` point 9 et ticket proposé)

**11. Piège : vous avez une « carte mondiale des joueurs » ?** (Dorian)
Non. Il n'existe aucune table de joueurs par pays. Les cartes montrent le prix moyen par pays, le genre dominant par pays (approché par la langue des avis) et les pays des studios (exemple). La carte des pays déclarés des profils existe dans le code, mais elle est vide. (`docs/rendu/fiche_verification.md` points 1, 7 et 16, `backend/geography/genre_taste.py`)

**12. Les genres par pays sont-ils fiables ?** (Dorian)
C'est une approximation, annoncée sur la page. La langue des avis est assimilée aux pays qui la parlent, et la population pondère les langues partagées ; le chinois simplifié est rattaché à la Chine seule. Nous affichons le genre le plus surreprésenté, pas le plus joué. Un VPN ne joue aucun rôle, puisque nous n'utilisons pas l'adresse IP. (`backend/geography/genre_taste.py`, `backend/geography/language_table.py`, `/genre-map`)

**13. Quelles sont les limites principales du projet ?** (Antoine)
Les imports non tournés (pages vides ou d'exemple), la couverture inégale des données, les biais de Steam (surtout le PC, propriétaires estimés), la dépendance au réseau de `/deals` et du comparatif de boutiques, et la lenteur du premier appel. Elles sont toutes écrites dans le plan de conception. (`docs/rendu/plan_de_conception.md`, chapitre « Limites et perspectives »)

**14. Qu'est-ce que vous referiez autrement ?** (Antoine)
Faire tourner tous les imports avant de figer la base de la soutenance, et vérifier chaque affirmation de la fiche contre le code plus tôt : la vérification a trouvé quatre affirmations fausses et treize nuancées sur trente. Pour le reste, les apprentissages de l'équipe sont à compléter par l'équipe. (`docs/rendu/fiche_verification.md`)

**15. Comment vous êtes-vous organisés à sept ?** (Antoine)
Un backlog en Markdown dans le dépôt, un fichier par ticket avec son responsable, trois versions prévues, des branches courtes fusionnées dans `develop`, et des règles de code communes dans `GEMINI.md`. Cinquante tickets, tous fermés. (`docs/backlog/README.md`, `docs/backlog/done.md`, `GEMINI.md`)

**16. Piège : le travail est-il réparti équitablement ?** (Antoine)
L'historique Git montre des nombres de commits inégaux sur `develop` (hors fusions : Antoine 123, Nathan 48, Samuel 42, Pashtet 38, Dorian 11, Léandre 6, PapaOursss 1), et nous ne le présentons pas comme une mesure de la contribution : le travail de conception, de relecture ou de présentation n'y figure pas, et deux tickets (T-21 et T-26) ont été faits « avec l'accord » du responsable prévu. La part de chacun hors du dépôt est à compléter par l'équipe. (`git log develop`, `docs/backlog/done.md`)

**17. Pourquoi ces visuels ?** (Samuel)
Un type de graphique par question : une mosaïque pour l'échelle des joueurs, un treemap pour une hiérarchie genre puis tags, des barres animées pour un classement qui bouge, une carte pour une question géographique, un nuage de points pour repérer des groupes et des cas à part, un graphe de force pour des relations, un radar pour comparer six dimensions. Chaque choix est justifié dans le plan, avec ses limites. La direction « Le mur » a été choisie le 05/11/2026 parmi trois maquettes (mur, atlas, affiche) : fond indigo, jaquettes bord à bord, une seule audace, la mosaïque. (`docs/rendu/plan_de_conception.md`, chapitre « Choix des visuels », `frontend/design/brief.md`)

**18. Pourquoi c'est lent au premier appel ?** (Nathan)
À froid, la lecture d'un fichier SQLite de 542 Mo et des fichiers précalculés coûte cher : jusqu'à 26,8 s pour `stats/hype/`, 21,6 s pour le treemap, 17,9 s pour l'accueil complet. Avec un autre paramètre et la base déjà lue, 0,3 à 1,4 s. Nous avons passé le cache des statistiques de 10 minutes à une heure et écrit `scripts/chauffer-cache.sh`, lancé avant la démo. (`docs/rendu/demo_verif.md`, `scripts/chauffer-cache.sh`)

**19. Comment testez-vous ?** (Nathan)
377 fonctions de test `pytest` côté serveur (comptées dans `backend/tests/`), avec des réponses d'API enregistrées : les tests ne dépendent pas du réseau. Ils couvrent notamment chaque import (analyse des réponses, idempotence) et les routes de l'API. Il n'y a aucun test automatique côté site, c'est une limite. (`backend/tests/`, `backend/tests/fixtures/`, `docs/backlog/done.md` T-49)

**20. Comment protégez-vous les clés d'API ?** (Nathan)
Les clés se lisent dans `backend/.env`, ignoré par git ; seul `backend/.env.example`, sans valeur, est commité. Sans clé, la source concernée est simplement sautée. Honnêtement, la configuration fournie est celle du développement : `DJANGO_DEBUG` est vrai par défaut, une clé secrète de développement est prévue par défaut et l'API n'exige aucune authentification ; ce n'est pas une configuration de production. (`backend/.env.example`, `.gitignore`, `backend/config/settings.py`)

**21. Le projet passerait-il à l'échelle ?** (Nathan)
Pas en l'état, et nous ne l'avons pas mesuré. Les conteneurs sont ceux du développement, SQLite est un fichier unique, le cache des statistiques est en mémoire du processus. Les pistes sont dans le dépôt : PostgreSQL, précalcul de plus de requêtes. Une version compilée du site et des images de production restent à faire. (`docs/rendu/plan_de_conception.md`, `compose.yml`, `docs/rendu/fiche_verification.md` points 21 et 23)

**22. Votre code est-il modulaire et maintenable ?** (Antoine)
Les règles de `GEMINI.md` fixent 300 lignes au plus par fichier, 30 par fonction et une classe par fichier. Dans le code, un fichier de types dépasse de peu (`frontend/app/types/stats.ts`, 307 lignes) ; les autres fichiers de code sont plus courts. Le backend est découpé en cinq applications par domaine. Le fichier `docs/donnees.md` est en retard de trois points sur les modèles. (`GEMINI.md`, `docs/rendu/plan_de_conception.md`)

**23. Utilisez-vous de l'IA générative ?** (Pashtet)
Pas dans le produit : aucun modèle génératif n'est appelé ni entraîné (vérifié par recherche dans le code et les dépendances). Nous utilisons de l'apprentissage automatique classique, à graine fixée : t-SNE et voisins par distance cosinus (scikit-learn) pour la carte des jeux et les jeux similaires, communautés de Louvain (networkx) pour le réseau des tags. Ils sont précalculés. (`docs/rendu/fiche_verification.md` points 24 et 25)

**24. Avec plus de temps, que feriez-vous ?** (Antoine)
Les cinq suites du plan : faire tourner les imports manquants, accélérer le premier appel, réparer ou retirer les pages sans données, aligner les listes de sources sur le code, et ajouter un seuil minimal d'exposition des comptes par pays. (`docs/rendu/plan_de_conception.md`, chapitre « Perspectives »)

---

## Liste de vérifications avant le passage

Faire cette liste dans la salle C214, avant de monter sur scène.

1. **Serveurs démarrés** : `podman compose up --build` (serveur sur le port 8000, site sur le port 3000), ou serveur Django et `npm run dev` à la main. Ouvrir `http://localhost:3000`.
2. **Cache chauffé** : lancer `scripts/chauffer-cache.sh` après le démarrage du serveur et attendre la fin (plusieurs requêtes lourdes, jusqu'à 27 s chacune à froid). Puis parcourir une fois chaque page de la démo : `/`, `/pricing?appid=218620`, `/world`, `/genre-map`, `/game-map?appid=440`, `/player-race`, `/gem-finder`, `/tag-network`, `/games/218620`, `/review-words?appid=70`, `/studios`.
3. **Réseau** : indispensable pour le comparatif des boutiques de `/pricing` (CheapShark) et pour `/deals` ; sans réseau, ils sont vides. Vérifier la veille et le jour même ; prévoir un partage de connexion.
4. **Jaquettes** : vérifier dans le vrai navigateur de la soutenance que les images de `steamstatic.com` s'affichent sur l'accueil. Dans un navigateur sans interface, elles ont été refusées ; ce n'est pas vérifié dans un vrai navigateur (`docs/rendu/demo_verif.md`).
5. **Pages à ne pas montrer** : `/price-history`, `/profile-map`, `/trends` (vides ou cassées). Pages en « Données d'exemple » à ne montrer qu'en le disant : `/studios`, `/hype`, `/twitch`, `/wrapped`.
6. **Captures de secours** : ouvrir à l'avance, dans un visionneur d'images, `docs/rendu/captures/` : 01, 03, 04, 06, 07, 08, 09, 10, 11, 12, 15, 18.
7. **Affichage** : thème sombre (par défaut), navigateur en plein écran et zoom adapté au projecteur ; fermer les notifications.
8. **Répartition** : chacun connaît son enchaînement (la dernière phrase de chaque partie donne la parole à la suivante) ; décider qui garde le chronomètre.
9. **Rappel** : à la fin de la partie 8, rester sur `/sources`, prêt pour les questions.
