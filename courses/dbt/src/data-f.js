/* ===== Module 1: glossary, flashcards, wrap-up, next (part F) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function g(term, plain, formal, example) { return { term: term, plain: plain, formal: formal, example: example }; }

  M.glossary = [
    g("dbt", "A tool that builds warehouse tables from SELECT statements kept in Git, in the right order, with tests.", "data build tool: an open-source transformation framework that compiles SQL and Jinja and executes it on a data platform through adapters.", "The 06:00 job building fct_daily_viewing."),
    g("Analytics engineering", "Making trusted, documented, tested data models that analysts and dashboards use.", "The discipline between data engineering and analysis applying software practices (version control, tests, CI, docs) to transformation code.", "Your PR adding completion_rate with tests."),
    g("ELT", "Load raw data first, then transform it inside the warehouse.", "Extract, Load, Transform: transformation happens in the destination platform after loading.", "Connector loads RAW.EVENTS.PLAYS; dbt transforms it."),
    g("Model", "One .sql file with one SELECT that becomes a table or view.", "A dbt node defined by a SELECT statement plus configuration, materialized in the target.", "stg_plays.sql"),
    g("Source", "A raw table dbt did not build, declared so models can refer to it.", "A YAML-declared relation referenced with source(), supporting freshness and lineage.", "source('events', 'plays')"),
    g("ref()", "The way one model points to another.", "A Jinja function returning the relation for a node in the current target and registering a DAG edge.", "{{ ref('stg_plays') }}"),
    g("DAG", "The map of what depends on what, used as the run order.", "Directed acyclic graph of nodes and dependency edges built at parse time.", "raw.plays → stg_plays → fct_daily_viewing"),
    g("Jinja", "The template language inside dbt SQL.", "A Python templating engine: {{ }} expressions, {% %} statements, macros.", "{% if is_incremental() %}"),
    g("Compile", "Turning templates into plain SQL with real names.", "Rendering Jinja for the active target, written to target/compiled.", "source() became RAW.EVENTS.PLAYS."),
    g("Materialization", "What dbt builds from your SELECT.", "A strategy macro (view, table, incremental, ephemeral, materialized view) wrapping the SELECT in DDL/DML.", "stg_plays as a view, fct as incremental."),
    g("Incremental model", "A table where each run only adds or updates recent rows.", "A materialization that filters new data with is_incremental() and applies it with a strategy such as merge.", "Rebuild the last 3 days, merge on (play_date, title_id)."),
    g("unique_key", "The columns that identify one row, used to merge.", "Configuration naming the grain for incremental merge or delete+insert.", "['play_date', 'title_id']"),
    g("Data test", "A query that looks for rows breaking a rule.", "A generic or singular test compiled to a SELECT of failing records; zero rows passes.", "unique on play_id."),
    g("Severity", "Whether a failing test blocks or just warns.", "Test config: error or warn, with optional error_if and warn_if thresholds.", "relationships as error."),
    g("dbt build", "Run models, tests, seeds and snapshots together in DAG order.", "A command executing selected resources in dependency order, skipping descendants of failures.", "The production job's main command."),
    g("Source freshness", "Checking raw data arrived recently enough.", "Comparing max(loaded_at_field) with now against warn_after and error_after.", "18 minutes old: pass."),
    g("Target / profile", "Which warehouse, database and schema a run writes to.", "Connection settings per environment in profiles.yml or the platform.", "prod writes ANALYTICS.PROD; dev writes DBT_ASUMAN."),
    g("Artifacts", "Files dbt writes describing the project and the run.", "manifest.json, run_results.json, catalog.json, sources.json in target/.", "Used for slim CI and lineage."),
    g("Slim CI", "In a PR, build only what changed and what depends on it.", "Selecting state:modified+ against a production manifest, with --defer for unchanged parents.", "3 models and 11 tests in 95 s."),
    g("Lineage", "Which tables feed which, up to the dashboard.", "The dependency graph rendered from the manifest, optionally extended with exposures.", "RAW.EVENTS.PLAYS → … → Title performance."),
    g("Grain", "What one row of a table means.", "The set of columns that uniquely identifies a record.", "One row per title per day."),
    g("Staging / marts", "Light-cleaning layer vs business-ready layer.", "Conventional dbt layers: staging (one-to-one with sources), intermediate, marts (facts and dimensions).", "stg_plays vs fct_daily_viewing.")
  ];

  M.flashcards = [
    { q: "Where does dbt do the computation?", a: "It does not. The warehouse runs the SQL dbt sends." },
    { q: "What is a model?", a: "One .sql file with one SELECT, built as a view, table or incremental table." },
    { q: "What do ref() and source() give you?", a: "DAG edges (run order), environment-specific names, lineage. source() adds freshness." },
    { q: "Compile vs run?", a: "Compile renders Jinja to plain SQL; run sends it, wrapped in DDL or DML, to the warehouse." },
    { q: "When does a dbt test pass?", a: "When its query returns zero rows." },
    { q: "Test fails with severity error in dbt build?", a: "Everything downstream is skipped and keeps its previous data." },
    { q: "View vs table?", a: "View: free build, re-runs on every read. Table: build cost, fast reads." },
    { q: "Why a lookback window on an incremental model?", a: "Late events arrive after newer ones; without it they are missed for ever." },
    { q: "What is slim CI?", a: "state:modified+ with --defer in a PR schema: build only what changed and its children." },
    { q: "What is manifest.json?", a: "The parsed project graph: nodes, configs, dependencies. Used for docs, lineage and state comparison." },
    { q: "Why run freshness before the build?", a: "So models are never rebuilt on raw data that did not arrive." },
    { q: "First test on every model?", a: "Primary key: unique + not_null on the grain." }
  ];

  M.summary = [
    "dbt is the T in ELT: it transforms data already loaded into the warehouse, using SQL in Git.",
    "A model is one SELECT in one file; materializations wrap it as a view, table or incremental merge.",
    "ref() and source() build the DAG, give environment-specific names and power lineage.",
    "dbt compiles Jinja to plain SQL and sends it; the warehouse does all the work.",
    "Tests are queries returning bad rows; in dbt build a failure skips everything downstream.",
    "Freshness checks stop builds on stale raw data.",
    "Incremental models rebuild recent data only and need a lookback for late events.",
    "Artifacts (manifest, run_results) drive docs, lineage, slim CI and monitoring.",
    "Good habits: PRs with tests, slim CI, dev and prod targets, dashboards reading only tested marts."
  ];

  M.cheatsheet = [
    "LAYERS   sources (raw) → staging (1:1 clean, views) → intermediate → marts (facts, dims, tables)",
    "",
    "REFER    {{ ref('stg_plays') }}          another model (DAG edge, per-target name)",
    "         {{ source('events','plays') }}   a raw table (freshness, lineage)",
    "         {{ this }}                        the model's own existing table",
    "",
    "CONFIG   {{ config(materialized='incremental', unique_key=['play_date','title_id'],",
    "                   incremental_strategy='merge') }}",
    "         {% if is_incremental() %} where play_date >= (select max(play_date) - 3 from {{ this }}) {% endif %}",
    "",
    "TESTS    columns: - name: id  data_tests: [unique, not_null]",
    "         accepted_values · relationships · dbt_utils.unique_combination_of_columns",
    "         zero rows = pass · severity: error | warn · where: 'play_date >= current_date - 3'",
    "",
    "RUN      dbt build                       models + tests in DAG order, skip on failure",
    "         dbt build -s fct_daily_viewing+  the model and everything downstream",
    "         dbt build -s state:modified+ --defer --state prod/   slim CI",
    "         dbt source freshness · dbt compile · dbt retry · dbt docs generate",
    "",
    "LOOK     target/compiled/…   the SQL you wrote, rendered",
    "         target/run/…        the SQL actually sent (with DDL)",
    "         target/run_results.json   status + timing per node",
    "",
    "RULES",
    "  1  never hard-code table names",
    "  2  primary-key test on every model",
    "  3  dbt build, not run-then-test",
    "  4  freshness before the build",
    "  5  incremental only when needed, always with a lookback",
    "  6  BI reads marts only"
  ];

  M.checklist = [
    { kind: "Explain", text: "what dbt does and what the warehouse does, using the morning build" },
    { kind: "Explain", text: "ref(), source() and the DAG, and why hard-coded names break things" },
    { kind: "Explain", text: "view vs table vs incremental, and why the fact table uses a 3-day lookback" },
    { kind: "Explain", text: "how tests work and what happens downstream when one fails" },
    { kind: "Do", text: "build, test, break and fix a dbt project on DuckDB (Lab 1)" },
    { kind: "Debug", text: "a freshness error, an orphan-key test failure and silent late-data loss (the three replays)" }
  ];

  M.teachBack = "In chat, explain in your own words: in the 'Incremental model misses late events' replay, why did every test pass while the numbers were wrong, what would you change in the model, and which extra test would have caught it?";

  M.whatChanged = "What changed: a two-file pull request became a green CI check in 95 seconds, then part of a production build at 06:00. dbt parsed 212 files into a DAG, checked raw data was 18 minutes old, recreated a view that stores no rows, ran 7 tests on our path that all returned zero rows, merged 3 days into a two-year fact table (1,236 rows updated by late plays, 409 new), and wrote the artifacts that power lineage and tomorrow's CI. At 07:30 Power BI read a tested mart. dbt touched no data; Snowflake did all the work.";

  M.progressNote = "PROGRESS NOTE · dbt and analytics engineering course\nDone: Module 1 Foundations (ELT, models, ref/source and the DAG, compile vs run, view/table/incremental, tests and skipping, freshness, artifacts, slim CI; freshness error, orphan-key failure and late-data loss)\nLab 1: [done / not done]   Quiz 1: [score] of 5\nWeak spots: [fill in from quiz misses, or 'none']\nMini-project 1: [your dashboard as sources, staging, mart and tests]\nNext: Module 2 Sources, staging and project layout";

  M.next = { id: "m2", label: "Module 2", title: "Sources, staging and project layout",
    text: "We zoom into the start of the DAG. You will declare sources with freshness for an OTT event stream and a subscriptions database, write one staging model per source table with naming rules, organise folders into staging, intermediate and marts, and see how a messy raw column (time zones, units, nested JSON) is cleaned once so every model agrees.",
    how: "Take the 5-question quiz, send me your score, your teach-back, your Lab 1 output and the mini-project, then say \"next module\"." };
})();
