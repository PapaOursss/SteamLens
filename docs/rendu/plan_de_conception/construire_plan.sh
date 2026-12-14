#!/usr/bin/env bash
# Construit plan_de_conception.docx à partir de plan_de_conception.md.
# Usage : docs/rendu/plan_de_conception/construire_plan.sh   (pandoc requis ; graphviz pour --schemas)
# Les captures de docs/rendu/captures/ qui manquent sont remplacées par une mention
# « capture à venir » (avertissement seulement) : relancer le script quand elles existent.
set -euo pipefail
cd "$(dirname "$0")"

if [[ "${1:-}" == "--schemas" ]]; then
  for nom in architecture modele-donnees; do
    dot -Tsvg "schemas/$nom.dot" -o "schemas/$nom.svg"
  done
  dot -Tpng -Gdpi=110 schemas/architecture.dot -o schemas/architecture.png
  dot -Tpng -Gdpi=96 schemas/modele-donnees.dot -o schemas/modele-donnees.png
fi

temporaire="$(mktemp --suffix=.md)"
trap 'rm -f "$temporaire"' EXIT
manquantes=$(grep -o '!\[[^]]*\]([^)]*)' plan_de_conception.md | sed 's/.*(\(.*\))/\1/' | while read -r f; do [[ -f "$f" ]] || echo "$f"; done | tee >(sed "s/^/Avertissement : image absente /" >&2) | wc -l)
# Une image absente devient une mention en italique (en ligne : fonctionne aussi dans les tableaux).
perl -pe 's#!\[([^\]]*)\]\(([^)]+)\)(\{[^}]*\})?#(-e $2) ? $& : "*[capture à venir : " . ($1 || $2) . "]*"#ge' plan_de_conception.md > "$temporaire"

pandoc "$temporaire" \
  --from markdown+implicit_figures --to docx \
  --reference-doc=reference.docx \
  --resource-path=. \
  --toc --toc-depth=2 --number-sections \
  --output plan_de_conception.docx

echo "plan_de_conception.docx construit ($manquantes capture(s) absente(s))."
