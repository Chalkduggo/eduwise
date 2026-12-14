#!/bin/sh
# Copies the shared engine kit into standard-engine courses and rebuilds them.
# usage (from repo root): sh shared/sync.sh [course ...]   e.g. sh shared/sync.sh sql dsa
SH="$(cd "$(dirname "$0")" && pwd)"; ROOT="$(dirname "$SH")/courses"
list="$*"; [ -z "$list" ] && list=$(cd "$ROOT" && ls | grep -v -e '^api$' -e '^cloud$' -e '^hana$' -e '^portfolio$')
for d in $list; do
  S="$ROOT/$d/src"; [ -f "$S/engine.js" ] || continue
  for f in engine.js teach.js charts.js style.css scenes.js; do cp "$SH/$f" "$S/$f"; done
  (cd "$S" && sh build.sh) && cp "$S/index.html" "$ROOT/$d/index.html" && echo "built $d"
done
