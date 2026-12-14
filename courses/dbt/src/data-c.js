/* ===== Module 1 steps 1-8 (part C). t is computed from ms and at. ===== */
(function () {
  var M = window.COURSE.modules.m1, S = M.steps, H = 3600000, MIN = 60000, RUN = 12 * H + 40 * MIN; /* 20 Nov 06:00 */
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }
  var STG = "-- models/staging/events/stg_plays.sql\nwith source as (\n    select * from {{ source('events', 'plays') }}\n),\nrenamed as (\n    select\n        event_id                          as play_id,\n        user_id,\n        content_id                        as title_id,\n        lower(device_type)                as device,\n        convert_timezone('Asia/Kolkata', event_ts) as started_at,\n        to_date(convert_timezone('Asia/Kolkata', event_ts)) as play_date,\n        watch_ms / 1000                   as watch_seconds\n    from source\n    where watch_ms >= 60000   -- under a minute is a preview, not a play\n)\nselect * from renamed";
  var FCT = "-- models/marts/content/fct_daily_viewing.sql\n{{ config(\n    materialized         = 'incremental',\n    unique_key           = ['play_date', 'title_id'],\n    incremental_strategy = 'merge',\n    cluster_by           = ['play_date']\n) }}\n\nwith plays as (\n    select * from {{ ref('stg_plays') }}\n    {% if is_incremental() %}\n    -- rebuild the last 3 days: late events land up to 72 h after the play\n    where play_date >= (select dateadd(day, -3, max(play_date)) from {{ this }})\n    {% endif %}\n),\ntitles as (\n    select * from {{ ref('dim_titles') }}\n)\nselect\n    p.play_date,\n    p.title_id,\n    t.title_name,\n    t.genre,\n    count(*)                                  as plays,\n    count(distinct p.user_id)                 as viewers,\n    sum(p.watch_seconds) / 3600.0             as watch_hours,\n    avg(least(p.watch_seconds / nullif(t.runtime_min * 60, 0), 1))\n                                              as completion_rate   -- new in PR #318\nfrom plays p\njoin titles t using (title_id)\ngroup by 1, 2, 3, 4";
  var YML = "# models/marts/content/_content__models.yml\nmodels:\n  - name: fct_daily_viewing\n    description: One row per title per day (IST). Source for 'Title performance'.\n    data_tests:\n      - dbt_utils.unique_combination_of_columns:\n          arguments: { combination_of_columns: [play_date, title_id] }\n    columns:\n      - name: completion_rate\n        description: Average share of the runtime watched, capped at 1.\n        data_tests:\n          - not_null\n          - dbt_utils.accepted_range:\n              arguments: { min_value: 0, max_value: 1 }";
  M.code = FCT;

  S.push({
    n: 1, from: "you", to: "git", type: "req", at: 0, ms: 1500, info: "Open PR #318: add completion_rate to fct_daily_viewing + 2 tests + description",
    caption: "Yesterday at 17:20 you pushed a branch and opened pull request #318. It changes one model file, fct_daily_viewing.sql, to add a completion_rate column, and one YAML file to describe it and add two tests.",
    why: "In dbt the transformation is code: a change to a business number goes through Git and review like any software change, instead of someone editing a query in the warehouse.",
    deep: "A dbt project is a Git repository: models/ holds .sql files (one SELECT each), .yml files hold sources, descriptions, tests and configs, macros/ holds Jinja functions, seeds/ holds small CSVs, and dbt_project.yml holds project-wide settings such as which folders are views or tables. You develop on a branch against your own dev schema (for example DBT_ASUMAN), so your runs never touch production tables. The PR is where a reviewer checks the SQL, the grain and the tests.",
    say: "Every change to a model goes through a pull request with tests and a description, so the business logic is reviewed, versioned and documented in one place.",
    tip: "A model change goes into Git, not into the warehouse.",
    decode: {
      parts: [{ name: "Model change", share: 50, fields: [
        f("File", "models/marts/content/fct_daily_viewing.sql", "One model = one file = one table or view. The file name becomes the table name."),
        f("Change", "+ completion_rate", "Average share of each title's runtime watched, capped at 1, so a viewer who rewinds cannot exceed 100%.", true),
        f("Config", "incremental · unique_key (play_date, title_id)", "How dbt builds it. The grain is one row per title per day; the unique key says so.")
      ] }, { name: "YAML", share: 30, fields: [
        f("Description", "One row per title per day", "Becomes documentation and appears in lineage. Write the grain first."),
        f("New tests", "not_null · accepted_range 0..1", "Tests are part of the change: a completion rate of 1.4 must fail the build.")
      ] }, { name: "Git", share: 20, fields: [
        f("Branch", "feat/completion-rate", "Your work happens on a branch, built in your own dev schema.", true),
        f("PR", "#318 · 2 files changed", "Opening it triggers CI in the next step.", true)
      ] }],
      raw: FCT + "\n\n" + YML
    }
  });

  S.push({
    n: 2, from: "git", to: "dbt", type: "req", at: 4 * MIN, ms: 95000, info: "CI: dbt build --select state:modified+ --defer · schema DBT_CI_PR_318 · 3 models, 11 tests PASS",
    caption: "Opening the PR starts a CI job. dbt compares your project with the manifest from production, builds only the changed model and the models downstream of it in a temporary schema, runs their tests, and reports green on the PR in 95 seconds.",
    why: "Slim CI catches broken SQL and failing tests before merge without rebuilding the whole project, and deferral reads unchanged upstream models straight from production.",
    deep: "state:modified+ selects nodes whose code or config differs from a saved production manifest.json (state:modified) plus everything downstream (+). --defer tells dbt that any ref() to a node not selected should resolve to the production object, so CI does not have to rebuild stg_plays or dim_titles. The CI target writes to a schema named after the PR, dropped when the PR closes. On the dbt platform this is a CI job triggered by the Git provider; with dbt Core you run the same commands in GitHub Actions or another CI tool.",
    say: "CI runs a slim build, state:modified plus downstream with deferral, in a PR schema, so reviewers see green tests on exactly what changed.",
    tip: "Only what changed, and what depends on it, is built.",
    predict: { question: "The project has 168 models. PR #318 changed only fct_daily_viewing, which feeds two other models. Which models does this CI job build?",
      options: ["All 168, to be safe", "fct_daily_viewing and the 2 models downstream of it; everything upstream is read from production", "Only fct_daily_viewing"], answer: 1,
      explain: "state:modified+ means the modified node and everything downstream, because a change can break what reads from it. Upstream nodes are unchanged, so --defer points their ref() at production instead of rebuilding them. Building only the changed file would miss a broken downstream model." },
    decode: {
      parts: [{ name: "Selection", share: 45, fields: [
        f("Command", "dbt build --select state:modified+ --defer --state prod-artifacts/", "build = run models, tests, seeds, snapshots in DAG order."),
        f("Selected", "fct_daily_viewing · rpt_top_titles · rpt_genre_weekly", "The changed model plus its two children.", true),
        f("Deferred", "stg_plays · dim_titles → ANALYTICS.PROD", "Not rebuilt: CI reads the production versions.")
      ] }, { name: "Isolation", share: 30, fields: [
        f("Target schema", "DBT_CI_PR_318", "Every name resolves into this throwaway schema, so CI never overwrites production.", true),
        f("Lifetime", "dropped when PR merges or closes", "Keeps the warehouse clean and cheap.")
      ] }, { name: "Result", share: 25, fields: [
        f("Status", "PASS=14 (3 models, 11 tests)", "Shown as a green check on the PR.", true),
        f("Time", "95 s", "A full build would take about 11 minutes.", true)
      ] }],
      raw: "# .github/workflows/dbt_ci.yml (excerpt)\n- run: dbt deps\n- run: dbt build --target ci --select state:modified+ --defer --state prod-artifacts/\n  env:\n    DBT_CI_SCHEMA: DBT_CI_PR_${{ github.event.number }}\n\n# log\n17:24:02  Found 168 models, 384 data tests, 22 sources, 6 seeds\n17:24:05  1 of 14 START sql incremental model DBT_CI_PR_318.fct_daily_viewing  [RUN]\n17:25:31  Done. PASS=14 WARN=0 ERROR=0 SKIP=0 TOTAL=14"
    }
  });

  S.push({
    n: 3, from: "orch", to: "dbt", type: "req", at: RUN, ms: 2100, info: "06:00 prod job · dbt source freshness && dbt build --target prod · parse 212 files → DAG of 580 nodes",
    caption: "The PR was merged at 18:05. At 06:00 the production job starts on the main branch. dbt reads all 212 SQL and YAML files and builds its map of the project: 168 models, 384 tests, 22 sources and 6 seeds, joined by every ref() and source().",
    why: "dbt never runs files in folder order. The DAG built from ref() and source() is the plan: what runs first, what can run in parallel, and what to skip if something fails.",
    deep: "Parsing reads every model, YAML file and macro and produces the manifest: each node with its compiled dependencies, configs, descriptions and tests. ref('stg_plays') creates an edge stg_plays → fct_daily_viewing; source('events','plays') creates an edge from the source. A cycle is an error. The job runs two commands: dbt source freshness, which checks raw data has arrived, and dbt build --target prod, which runs everything with 8 threads, meaning up to 8 nodes in parallel when the DAG allows it. The prod target points at the ANALYTICS database with a service user, not a person.",
    say: "dbt parses the project into a DAG from ref and source calls, then executes nodes in dependency order with parallel threads.",
    tip: "The plan is the DAG, built from ref() and source().",
    decode: {
      parts: [{ name: "Job", share: 35, fields: [
        f("Trigger", "daily 06:00 IST · after ingestion", "Scheduled after the raw events usually land at about 05:40.", true),
        f("Commands", "dbt source freshness · dbt build --target prod", "Freshness first, then models and tests together."),
        f("Identity", "DBT_PROD_SVC", "A service user with write rights on ANALYTICS only.", true)
      ] }, { name: "Parse", share: 40, fields: [
        f("Files", "212 (.sql + .yml)", "Every file is read; parse is fast and touches no data.", true),
        f("Nodes", "168 models · 384 tests · 22 sources · 6 seeds", "Tests are nodes in the DAG too.", true),
        f("Edge example", "stg_plays → fct_daily_viewing", "Created by {{ ref('stg_plays') }} inside the fact model.")
      ] }, { name: "Execution", share: 25, fields: [
        f("Threads", "8", "Up to 8 independent nodes run at once in the warehouse."),
        f("Path we follow", "raw.plays → stg_plays → fct_daily_viewing", "Out of 580 nodes, the three that feed the dashboard.")
      ] }],
      raw: "# profiles.yml (prod target, excerpt)\nott_analytics:\n  target: prod\n  outputs:\n    prod:\n      type: snowflake\n      account: ottco-ap1        # E.G.\n      user: DBT_PROD_SVC\n      authenticator: snowflake_jwt   # key-pair, no password\n      role: TRANSFORMER\n      database: ANALYTICS\n      warehouse: TRANSFORM_WH\n      schema: PROD\n      threads: 8\n\n06:00:00  Running with dbt=1.10 (E.G.)\n06:00:02  Found 168 models, 384 data tests, 22 sources, 6 seeds, 911 macros"
    }
  });

  S.push({
    n: 4, from: "dbt", to: "wh", type: "req", ms: 1400, info: "Source freshness: select max(_loaded_at) from RAW.EVENTS.PLAYS · warn after 6 h, error after 12 h",
    caption: "Before building anything, dbt asks Snowflake when the raw play events were last loaded. The ingestion tool stamps every row with _loaded_at, so one MAX() query answers it.",
    why: "Building perfect models on yesterday's raw data gives a perfect-looking, wrong dashboard. Freshness turns 'the data did not arrive' into a visible warning or error.",
    deep: "Sources are declared in YAML with a database, schema and table, so models refer to them by source('events','plays') instead of hard-coding names. A source can have a loaded_at_field and freshness thresholds. dbt source freshness runs one query per source and compares the max timestamp with now. warn_after only reports; error_after makes the command fail, which in this job stops the build that follows. Sources also appear in lineage as the start of the graph.",
    say: "I declare raw tables as sources with freshness thresholds and check freshness before the build, so late ingestion is caught instead of silently producing stale marts.",
    tip: "Did last night's raw data actually arrive?",
    decode: {
      parts: [{ name: "Source", share: 50, fields: [
        f("Name", "source('events', 'plays')", "How models refer to raw data. Resolves to RAW.EVENTS.PLAYS."),
        f("loaded_at_field", "_loaded_at", "A timestamp the loader writes on every row.", true),
        f("Thresholds", "warn 6 h · error 12 h", "Chosen from the business promise: dashboards by 08:00.", true)
      ] }, { name: "Query", share: 50, fields: [
        f("SQL", "select max(_loaded_at) …", "One cheap aggregate; Snowflake answers it from metadata-friendly micro-partition stats."),
        f("Runs in", "Snowflake", "dbt only sends the query and reads one value back.")
      ] }],
      raw: "# models/staging/events/_events__sources.yml\nsources:\n  - name: events\n    database: RAW\n    schema: EVENTS\n    tables:\n      - name: plays\n        loaded_at_field: _loaded_at\n        freshness:\n          warn_after:  { count: 6,  period: hour }\n          error_after: { count: 12, period: hour }\n\n-- compiled freshness query\nselect max(_loaded_at) as max_loaded_at,\n       convert_timezone('UTC', current_timestamp()) as snapshotted_at\nfrom RAW.EVENTS.PLAYS"
    }
  });

  S.push({
    n: 5, from: "wh", to: "dbt", type: "resp", ms: 300, info: "max_loaded_at 05:42 IST · 18 min old · PASS",
    caption: "Snowflake answers: the newest raw row was loaded at 05:42, eighteen minutes ago. That is under the 6-hour warning, so freshness passes and the build begins.",
    why: "A pass here is evidence, written to sources.json, that the dashboard was built on today's data. It is also what a data observability tool or an alert reads.",
    deep: "Results go to target/sources.json with the max loaded time, the age and the status (pass, warn, error, runtime error). On the dbt platform the freshness result shows on the job and in the catalog. A common pattern is to make the build depend on freshness, as here, or to use source_status:fresher+ to build only models whose sources have new data.",
    say: "Freshness passed with an 18-minute-old source, so the build runs on today's data.",
    tip: "Fresh: 18 minutes old.",
    decode: {
      parts: [{ name: "Result", share: 100, fields: [
        f("max_loaded_at", "2026-11-20 05:42:11 IST", "The newest row the loader wrote.", true),
        f("Age", "18 min", "Now minus max_loaded_at.", true),
        f("Status", "PASS", "Under warn_after. WARN would continue with a warning; ERROR would stop this job."),
        f("Written to", "target/sources.json", "An artifact other tools can read.")
      ] }],
      raw: "06:00:03  1 of 22 START freshness of events.plays ............ [RUN]\n06:00:04  1 of 22 PASS freshness of events.plays ............. [PASS in 1.4s]\n06:00:09  Done. PASS=22 WARN=0 ERROR=0"
    }
  });

  S.push({
    n: 6, from: "dbt", to: "art", type: "write", at: RUN + 58000, ms: 400, info: "Compile stg_plays: Jinja → plain SQL · source() → RAW.EVENTS.PLAYS · write target/compiled/",
    caption: "When stg_plays' turn comes in the DAG, dbt renders its Jinja: source('events','plays') becomes RAW.EVENTS.PLAYS. The result is plain Snowflake SQL, saved under target/compiled so you can read exactly what was sent.",
    why: "Compile is where one codebase becomes environment-specific SQL. The same file writes to your dev schema on your laptop and to PROD in this job, only because ref() and source() resolve per target.",
    deep: "dbt uses Jinja, a templating language: {{ }} prints a value, {% %} runs logic such as if blocks and loops, and macros are reusable functions. ref() and source() are macros that return the fully qualified relation and record the dependency. dbt compile renders without running, which is the first thing to do when a model behaves oddly: read target/compiled/... and run it yourself. target/run/... holds the final statement including the DDL wrapper that the materialization adds.",
    say: "Compile renders Jinja into plain SQL with environment-specific names; when debugging I always read the compiled SQL first.",
    tip: "Templates become plain SQL with real table names.",
    decode: {
      parts: [{ name: "Before", share: 50, fields: [
        f("Template", "from {{ source('events', 'plays') }}", "What you wrote. No hard-coded database or schema."),
        f("Jinja", "{{ }} prints · {% %} logic", "Module 5 covers macros and packages.")
      ] }, { name: "After", share: 50, fields: [
        f("Rendered", "from RAW.EVENTS.PLAYS", "What Snowflake receives in prod."),
        f("Saved to", "target/compiled/ott_analytics/models/staging/events/stg_plays.sql", "Read this file when a model surprises you.")
      ] }],
      raw: STG + "\n\n-- compiled (target/compiled/...)\n... from RAW.EVENTS.PLAYS ..."
    }
  });

  S.push({
    n: 7, from: "dbt", to: "wh", type: "req", ms: 700, info: "create or replace view ANALYTICS.STAGING.STG_PLAYS as (select …)",
    caption: "dbt wraps the compiled SELECT in the statement its materialization needs. stg_plays is a view, so dbt sends CREATE OR REPLACE VIEW to Snowflake. No rows move; Snowflake only stores the query.",
    why: "You write only the SELECT; the materialization decides the DDL. Staging models are usually views: cheap to rebuild, always current, read by only a few downstream models.",
    deep: "Materializations are macros that wrap your SELECT. view runs CREATE OR REPLACE VIEW. table runs CREATE OR REPLACE TABLE AS SELECT, rebuilding all rows. incremental builds only new or changed rows into an existing table. ephemeral is not built at all; it is inlined as a CTE into the models that ref it. Folder-level defaults in dbt_project.yml (staging: view, marts: table) keep configs consistent; a model can override with {{ config(...) }}. Staging models do light, one-to-one cleaning: rename, cast, convert time zones, filter obvious junk, no joins.",
    say: "Staging models are one-to-one with source tables, light cleaning only, materialized as views by folder default.",
    tip: "A view: the query is stored, no data is copied.",
    decode: {
      parts: [{ name: "Statement", share: 60, fields: [
        f("DDL", "create or replace view … as (…)", "Added by the view materialization; you never write it."),
        f("Object", "ANALYTICS.STAGING.STG_PLAYS", "Database from the target, schema from config(schema='staging'), name from the file."),
        f("Cleaning", "rename · cast · IST conversion · drop previews under 60 s", "Done once here so every model downstream agrees.")
      ] }, { name: "Cost", share: 40, fields: [
        f("Time", "0.7 s", "Creating a view reads no data.", true),
        f("Rows moved", "0", "Every query of the view re-runs its SQL on RAW.")
      ] }],
      raw: "-- target/run/.../stg_plays.sql\ncreate or replace view ANALYTICS.STAGING.STG_PLAYS as (\n" + STG.split("\n").slice(1).join("\n") .replace("{{ source('events', 'plays') }}", "RAW.EVENTS.PLAYS") + "\n);\n\n06:00:58  41 of 580 START sql view model STAGING.stg_plays ........ [RUN]\n06:00:59  41 of 580 OK created sql view model STAGING.stg_plays ... [SUCCESS 1 in 0.70s]"
    }
  });

  S.push({
    n: 8, from: "wh", to: "stg", type: "write", ms: 200, info: "View definition stored · 0 rows copied · reads RAW.EVENTS.PLAYS on demand",
    caption: "Snowflake saves the view. It holds no data of its own: anything that queries stg_plays, including the tests about to run, reads the raw table through it.",
    why: "Knowing which objects hold data and which are only stored queries explains both cost and freshness: a view is always current but makes every reader pay for its SQL.",
    deep: "Views in a long chain can make downstream queries slow, because each read re-runs every layer. That is why marts that dashboards hit are tables (or incremental tables), and why heavy intermediate logic is often a table too. Snowflake records the view in its information schema, and dbt's catalog.json later reads its columns for documentation.",
    say: "The staging view holds no rows; the cost is paid by whoever reads it, which is why I materialize the heavily read marts as tables.",
    tip: "Stored query, not stored rows.",
    decode: {
      parts: [{ name: "Object", share: 100, fields: [
        f("Type", "VIEW", "A saved SELECT. Querying it runs the SELECT on RAW.EVENTS.PLAYS."),
        f("Rows stored", "0", "The 400 M rows stay in RAW."),
        f("Owner", "TRANSFORMER role", "The role dbt runs as in prod; analysts get SELECT through grants.", true)
      ] }],
      raw: "show views like 'STG_PLAYS' in schema ANALYTICS.STAGING;\n\nname       | kind | owner        | text\nSTG_PLAYS  | VIEW | TRANSFORMER  | create or replace view ... as ( with source as ( ..."
    }
  });
})();
