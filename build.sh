#!/bin/sh
# Rebuild one course: sh build.sh sql   -> courses/sql/index.html
d="$1"; [ -d "courses/$d/src" ] || { echo "usage: sh build.sh <course>  (see courses/)"; exit 1; }
(cd "courses/$d/src" && sh build.sh) || exit 1
if [ -f "courses/$d/src/index.html" ]; then cp "courses/$d/src/index.html" "courses/$d/index.html"; fi
echo "built courses/$d/index.html"
