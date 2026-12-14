#!/usr/bin/env bash
# Avant une démo : appelle les routes lourdes pour remplir les caches (mémoire et disque).
# Usage : scripts/chauffer-cache.sh [http://localhost:8000/api]
set -u
API="${1:-http://localhost:8000/api}"
ROUTES="stats/dashboard stats/top-played stats/genres stats/tags stats/playtime stats/hype stats/tag-network
stats/treemap stats/streamgraph stats/sankey-pricing stats/release-calendar stats/monthly-player-race
stats/gem-finder stats/game-map stats/review-words stats/review-sentiment stats/rating-comparison
stats/genres-by-country stats/deals stats/regional-sales map/average-price-eur"
for route in $ROUTES; do
  # Le cache des stats distingue l'en-tête Accept : on chauffe les deux usages (navigateur, serveur Nuxt).
  curl -s -o /dev/null -w "%{time_total}s  ${route}\n" -H "Accept: */*" "$API/$route/"
  curl -s -o /dev/null -H "Accept: application/json, text/plain, */*" "$API/$route/"
done
