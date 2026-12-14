#!/bin/sh
cd "$(dirname "$0")"
{
echo '<title>Data Architecture Explorer</title>'
echo '<meta name="claude:viewport-fit-sides" content="cover">'
echo '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans+Condensed:wght@500;600&family=IBM+Plex+Sans:wght@400;500;600&display=swap" rel="stylesheet">'
echo '<style>'; cat style.css; echo '</style>'
cat shell.html
echo '<script>'; cat data-a.js data-b.js data-c.js data-d.js data-e.js data-f.js data-g.js $(ls data-m[0-9]*.js 2>/dev/null) data-h.js $( [ -f data-viz.js ] && echo data-viz.js ) $(ls data-viz[0-9]*.js 2>/dev/null) charts.js scenes.js teach.js engine.js; echo '</script>'
} > index.html
{ echo '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>[hidden]{display:none!important}body{margin:0}</style></head><body>'; cat index.html; echo '</body></html>'; } > test.html
