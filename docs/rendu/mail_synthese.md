# Mail de synthèse : brouillon

> **Statut : brouillon rédigé après coup.** Le mail de synthèse prévu à la séance 1 (du
> Product Owner vers l'enseignant commanditaire, avec le responsable du module en copie) n'a pas
> été envoyé au début du projet. Ce texte en résume le besoin et les objectifs tels que
> l'équipe les a compris, d'après la fiche du cours et le backlog du projet. Il ne doit pas être
> présenté comme envoyé à l'époque : aucune date d'envoi n'y figure, et il n'a pas été envoyé.
> À relire par le Product Owner avant tout envoi, et à compléter si le compte rendu de la
> séance 1 contient d'autres attentes de l'enseignant.
>
> À remplacer avant envoi : `[PO]`, `[enseignant commanditaire]`, `[responsable du module]`.

**À :** [enseignant commanditaire]
**Cc :** [responsable du module]
**Objet :** SteamLens, APP IDU S7 : synthèse du besoin, des objectifs et du périmètre

Bonjour,

Voici la synthèse de notre projet « Analyse et visualisation de données », telle que notre équipe
de sept personnes l'a comprise et appliquée.

**Le besoin.** La fiche du cours demande des tableaux de bord de visualisation, des visuels
lisibles et ergonomiques, un choix d'architecture fonctionnelle et un plan de conception. Nous
avons choisi l'écosystème **Steam** (le jeu vidéo sur PC) : les données y sont nombreuses, publiques
et de natures différentes (prix, joueurs connectés, avis, tags, pays, vidéos en direct), ce qui
oblige à traiter des données multimodales.

**Les utilisateurs visés.** Des joueurs, qui veulent savoir ce qui se joue, où, à quel prix et
depuis quand, et à qui l'on peut faire confiance (une promotion est-elle réelle ?). Des
développeurs indépendants, qui cherchent des repères de marché ouverts. Notre cap, écrit dans le
backlog : montrer, sur une carte et des graphiques interactifs, ce qui se joue sur Steam, où, à
quel prix et depuis quand, à partir d'au moins dix sources de données gratuites.

**Ce que nous construisons.**

- un serveur (Django) qui importe les données de plusieurs sources, les range dans une base
  unique reliée par l'identifiant Steam d'un jeu (`appid`) et les sert en agrégats par une API ;
- un site (Nuxt, graphiques ECharts) qui ne parle qu'à notre API ;
- des vues : tableau de bord des jeux joués en ce moment, fiche d'un jeu (courbes de joueurs et de
  prix, jeux similaires), cartes du monde (prix par pays, pouvoir d'achat, genres, studios),
  comparateur de jeux, calendrier des sorties, avis et mots des avis, course des jeux les plus
  joués, chercheur de pépites ;
- une page « Sources et méthode » qui dit d'où vient chaque donnée et ses limites.

**Nos engagements.** Aucune donnée personnelle stockée (seulement des comptes par jeu, pays,
langue ou date). Chaque chiffre affiché dit sa source et sa date. Les limites sont dites : par
exemple, Steam ne représente que les joueurs PC et les propriétaires sont des estimations.

**Notre organisation.** Un backlog en Markdown dans le dépôt Git, un ticket par tâche avec un
responsable, des branches courtes fusionnées dans `develop`, des règles de code communes
(`GEMINI.md`). Les livrables prévus : démonstration, outil de gestion de projet, captures des
visuels, plan de conception, fiche des enjeux sociétaux, dépôt Git, ce mail, support de
présentation.

**Ce que nous attendons de vous.** Merci de nous dire si ce périmètre correspond à votre attente,
et si un point de la fiche du cours doit être traité autrement.

Cordialement,

[PO], Product Owner
Pour l'équipe SteamLens : PapaOursss, Antoine, Nathan, Léandre, Dorian, Samuel, Pashtet
