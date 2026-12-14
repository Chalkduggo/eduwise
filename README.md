# eduwise

Interactive, single-page **Explorer** courses (system design, data, cloud, AI, security, product and more), plus an **Atlas** home page and a **Portfolio** track. Each course is one self-contained `index.html` built from small source files.

## Layout

```
atlas/index.html        Explorer Atlas, the home page
courses/<name>/
  index.html            built course (served by GitHub Pages)
  src/                  source: data-*.js, engine, styles, shell.html, build.sh
  lab1/ lab2/ ...       hands-on lab files (Python etc.)
shared/                 shared engine kit (engine.js, teach.js, charts.js, scenes.js, style.css, sync.sh)
build.sh                rebuild one course
```

## Courses (42)

- `courses/ai/`
- `courses/aif/`
- `courses/api/`
- `courses/appsec/`
- `courses/behavioural/`
- `courses/cloud/`
- `courses/darch/`
- `courses/data-modelling/`
- `courses/databricks/`
- `courses/db/`
- `courses/dbt/`
- `courses/de/`
- `courses/devops/`
- `courses/dg/`
- `courses/ds/`
- `courses/dsa/`
- `courses/dsml/`
- `courses/fabric/`
- `courses/fde/`
- `courses/fintech/`
- `courses/genai/`
- `courses/graph-email/`
- `courses/hana/`
- `courses/kafka/`
- `courses/logistics/`
- `courses/maths/`
- `courses/pa/`
- `courses/perfmkt/`
- `courses/pm/`
- `courses/portfolio/`
- `courses/powerbi/`
- `courses/privacy/`
- `courses/protocols/`
- `courses/pyspark/`
- `courses/python/`
- `courses/reveng/`
- `courses/rust/`
- `courses/snowflake/`
- `courses/sql/`
- `courses/sysarch/`
- `courses/system-design/`
- `courses/uiux/`

Special cases: `api` and `cloud` use their own engines, `hana` is unfinished, `portfolio` is a plain app (app.js, data.js, shell.html).

## Build a course

```
sh build.sh sql          # runs courses/sql/src/build.sh and copies the result to courses/sql/index.html
```
Each course's `src/build.sh` concatenates style.css, shell.html and the data-*.js files, then engine files into one HTML page. Note: `api` writes straight to `courses/api/index.html`.

## Update

- **Content change:** edit `courses/<name>/src/data-*.js`, run `sh build.sh <name>`, commit, push.
- **Engine/look change for all courses:** edit files in `shared/`, then `sh shared/sync.sh` (or `sh shared/sync.sh sql dsa` for some). This copies the kit into each course's src/ and rebuilds. Never edit the per-course copies of engine.js, teach.js, charts.js, scenes.js or style.css.
- **New module for a course:** add `data-m2.js` (and optionally `data-viz2.js`) in that course's src/; build.sh picks them up automatically.

## Notes

- Courses load fonts from Google Fonts, so they need internet.
- The Atlas links to courses on their current claude.ai artifact addresses. To point it at the GitHub Pages copies instead, change the URLs in `atlas/index.html` to `../courses/<name>/`.
- Needs a shell with `sh` only; no npm install.

