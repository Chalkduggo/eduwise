/* ===== Module 1 core: overview, scene layout, load model (part B) ===== */
window.COURSE.modules.m1 = {
  id: "m1",
  label: "Module 1",
  duration: "about 35 minutes plus a 40-minute lab",
  title: "What one dbt build does",
  subtitle: "One pull request and one morning job: SQL files in Git become tested tables in the warehouse that Power BI reads at 07:30",
  scenario: "Yesterday at 17:20 you opened a pull request that adds a completion_rate column to fct_daily_viewing, the table behind the content team's 'Title performance' dashboard. CI builds only the changed model and what depends on it, in a throwaway schema, and the tests pass, so the PR is merged. This morning at 06:00 the production job runs dbt build: dbt reads 212 SQL and YAML files, works out the order from every ref(), checks that last night's play events have landed, turns each model into plain SQL, and sends it to Snowflake, which does all the work. Staging views are recreated, the fact table merges in the last three days, 38 tests check the results, and dbt writes a record of everything it did. At 07:30 Power BI reads the new numbers. dbt never touches a row of data itself; you follow which part does what, and the decode shows the real SQL, YAML, log line or JSON at every hop.",
  fits: "Module 1 is the map for the course. The source and the staging view become Module 2, the view, table and incremental choices become Module 3, the 38 tests become Module 4, the Jinja inside every model becomes Module 5, the three-day merge becomes Module 6, the completion_rate definition becomes a governed metric in Module 7, the PR check becomes Module 8 (slim CI), and the run timings and Snowflake credits become Module 9.",
  whyDefault: "Most confusion about dbt, 'is it an ETL tool?', 'where does it run?', 'why did my model build before its source updated?', 'why did the test fail but the table still change?', comes from not having one picture of what dbt does and what the warehouse does. Following one real build end to end gives you that picture first.",
  goal: [
    "Explain what analytics engineering is and what dbt does: it turns SELECT statements in Git into tables and views in your warehouse, in the right order, with tests and documentation",
    "Explain ref() and source(), how dbt builds the DAG from them, and why that order matters",
    "Explain what compile and run mean: Jinja becomes plain SQL, and the warehouse, not dbt, does the work",
    "Explain what dbt tests are (queries that look for bad rows), what happens downstream when one fails, and what the artifacts (manifest.json, run_results.json) are for"
  ],
  essential: [
    ["Essential", "dbt is the T in ELT: data is loaded raw into the warehouse first, then dbt transforms it there with SQL"],
    ["Essential", "A model is one .sql file holding one SELECT; dbt wraps it in CREATE VIEW or CREATE TABLE for you"],
    ["Essential", "ref('model') and source('src','table') declare dependencies; dbt builds the DAG (the run order) from them"],
    ["Essential", "Compile = render Jinja into plain SQL with real table names; run = send that SQL to the warehouse"],
    ["Essential", "A test is a SELECT that returns the bad rows; zero rows means pass. dbt build runs models and their tests in DAG order and skips what depends on a failure"],
    ["Essential", "Materialization decides what gets built: view, table, incremental (add or merge only new rows) or ephemeral"],
    ["Good to know", "dbt Core is open source and runs from the command line; the dbt platform (formerly dbt Cloud) adds a hosted IDE, jobs, CI and docs"],
    ["Good to know", "Every run writes artifacts: manifest.json (the whole project), run_results.json (what happened), catalog.json (columns) for docs and lineage"],
    ["Optional now", "Packages, macros, snapshots and the semantic layer. Each has its own module"]
  ],
  preCheck: [
    { q: "A dbt job transforms 400 million play events into a daily fact table. Where does the heavy computation happen?",
      options: ["On the machine running dbt, which downloads the rows", "Inside the warehouse (Snowflake, BigQuery, Databricks, Fabric), which runs the SQL dbt sends", "In a separate Spark cluster dbt starts"], answer: 1,
      explain: "dbt is a compiler and a runner. It renders SQL and sends it to the warehouse over a normal database connection. The data never leaves the warehouse, which is why dbt can run on a small container or a laptop." },
    { q: "fct_daily_viewing selects from stg_plays. How does dbt know to build stg_plays first?",
      options: ["Alphabetical order of file names", "You write the order in a config file", "fct_daily_viewing uses {{ ref('stg_plays') }}, so dbt draws an edge in the DAG"], answer: 2,
      explain: "Every ref() and source() is a declared dependency. dbt parses all models, builds a directed acyclic graph from them and runs in that order, in parallel where branches are independent." },
    { q: "The unique test on play_id fails during dbt build. What happens to fct_daily_viewing, which depends on stg_plays?",
      options: ["It is built anyway with the duplicates", "It is skipped, so it keeps yesterday's data", "dbt deletes it to be safe"], answer: 1,
      explain: "dbt build runs tests right after the model they test. A failing test (severity error) marks everything downstream as SKIP. The fact table is not rebuilt, so the dashboard shows yesterday's numbers rather than wrong ones." }
  ],
  analogy: {
    text: "Think of a restaurant kitchen during morning prep. The recipes (models) are written on cards in a binder (Git), each saying which ingredients or other prepared items it needs (ref and source). The head chef (dbt) does not cook. Each morning she reads every card, works out the order (you cannot make the sauce before the stock), checks that the night's delivery actually arrived (source freshness), rewrites each card into exact instructions for this kitchen (compile), and hands them to the line cooks and the big ovens (the warehouse), who do all the chopping and cooking. After each dish a taster checks it (tests): if the stock is off, the sauce and everything made from it are not served, and the menu stays as yesterday. Everything is logged in the kitchen book (artifacts), which is also how new staff learn what feeds what (lineage).",
    breaksWhen: "A real chef can taste and fix a dish halfway. dbt cannot: it only knows what a SQL statement returned. And unlike a kitchen, re-running the same recipes on the same ingredients must give exactly the same dishes, so models should be written to be safe to re-run."
  },
  overview: {
    simple: "dbt (data build tool) lets you build your warehouse's tables the way software engineers build code. You write each table as one SELECT statement in a .sql file, keep the files in Git, and say which other tables each one uses with ref(). dbt works out the right order, turns your files into the CREATE VIEW or CREATE TABLE statements your warehouse understands, runs them there, and then runs tests that look for bad rows such as duplicates or missing keys. If a test fails, the tables built from the bad one are not rebuilt. Analytics engineering is the job of doing this well: clean, tested, documented models that analysts and dashboards can trust.",
    detailed: "A dbt project is a folder of models (.sql), YAML properties (sources, tests, descriptions), seeds (small CSVs), macros (Jinja functions) and dbt_project.yml. A profile or connection sets the target warehouse, database, schema and credentials. On every command dbt parses the project into a manifest: every node (model, test, seed, snapshot, source) and every edge from ref() and source(). Selection syntax (--select fct_daily_viewing+, state:modified+, tag:daily) picks a subgraph. Compile renders Jinja into plain SQL: ref('stg_plays') becomes ANALYTICS.STAGING.STG_PLAYS in prod or a dev or CI schema elsewhere, and is_incremental() blocks switch on or off. The materialization wraps that SELECT in DDL and DML: CREATE OR REPLACE VIEW, CREATE TABLE AS, or for incremental a MERGE from a temporary table on unique_key. dbt build runs seeds, models, snapshots and tests in DAG order with N threads; a test is compiled into a query returning failing rows, and an error-severity failure skips downstream nodes. Every run writes target/manifest.json, run_results.json (status, timing, rows affected, adapter response) and, with docs generate, catalog.json; these power documentation, lineage, slim CI (comparing against the production manifest) and observability.",
    interview: "Position dbt as the transformation layer in an ELT stack: ingestion tools (Fivetran, Airbyte, Kafka, custom) land raw data, dbt models it inside the warehouse, BI and ML read marts. Explain the mechanics precisely: dbt is a compiler and orchestrator of SQL, the warehouse is the engine; ref() builds the DAG and makes environments work because names resolve per target. Talk about layering (sources, staging one-to-one with source tables, intermediate, marts with facts and dimensions), materialization choices with cost reasoning, testing strategy (primary keys unique and not null on every model, relationships, accepted values, freshness, plus unit tests for tricky logic and contracts on public models), and production practice: dbt build so tests gate downstream models, slim CI in a PR schema with deferral, code review, separate dev and prod targets, alerts and documentation. Name the trade-offs: dbt does not ingest or stream, it is batch, its quality depends on the warehouse's cost model, and a project of thousands of models needs ownership, conventions and possibly a mesh of projects."
  },
  tradeoffs: [
    "Views cost nothing to build and are always current, but every dashboard query re-runs their SQL; tables cost a build but are fast to read. Staging as views, marts as tables is the usual start",
    "Incremental models make big facts cheap to build, at the price of logic for late data and occasional full refreshes; do not make a model incremental until a full rebuild is too slow or too expensive",
    "dbt build gates downstream models on tests, so bad data stops early, but one failing test can leave many dashboards a day old; severity warn and thresholds let you choose what blocks",
    "More tests catch more problems but cost warehouse time and alert fatigue; test keys and assumptions that the business depends on, not every column",
    "dbt keeps SQL in Git with review and lineage, but it is batch transformation inside one warehouse; streaming, ingestion and heavy Python ML belong elsewhere"
  ],
  facts: {
    problem: "SQL transformations used to live in stored procedures, scheduled queries and BI tools: untested, undocumented, run in an order someone remembered, impossible to review. dbt puts them in Git as SELECT statements with declared dependencies, tests and docs, and runs them in the right order in the warehouse.",
    useWhen: "Your data is already in a SQL warehouse or lakehouse (Snowflake, BigQuery, Databricks, Redshift, Fabric, Postgres, DuckDB), several people write transformation SQL, numbers must be consistent across dashboards, and you want code review, tests and lineage.",
    avoidWhen: "You need to move data between systems (that is ingestion), sub-minute streaming, heavy non-SQL processing, or the whole transformation is two queries owned by one person.",
    numbers: "E.G. a mid-size project: 200 to 1,500 models; a production build 5 to 40 minutes; parse of 212 files about 2 s; a staging view rebuild under 1 s; a 3-day incremental merge over 400 M rows about 45 s on a Medium Snowflake warehouse; a unique test on 12 M rows about 2 s.",
    tools: "dbt Core (CLI, open source), the dbt platform (hosted IDE, jobs, CI, docs, semantic layer), the dbt Fusion engine (newer, faster engine), adapters such as dbt-snowflake, dbt-bigquery, dbt-databricks, dbt-fabric, dbt-duckdb; packages such as dbt_utils and dbt_expectations; orchestrators such as Airflow, Dagster, Prefect. Names and features change; check current docs.",
    failsHow: "A failing test skips downstream models and dashboards go stale; a source loads late and models build on old data; an incremental filter misses late events; hard-coded table names break lineage and environments; a full refresh on a huge table burns credits; prod and dev diverge because someone ran a model by hand."
  },
  layers: { code: ["you", "git"], dbt: ["orch", "dbt", "art"], wh: ["wh", "raw", "stg", "fct"], bi: ["bi"] },
  seqOrder: ["you", "git", "orch", "dbt", "art", "wh", "raw", "stg", "fct", "bi"],
  zones: [
    { id: "codez", x: 12, y: 18, w: 128, h: 470, label: "YOUR CODE", cls: "az" },
    { id: "dbtz", x: 148, y: 18, w: 176, h: 470, label: "DBT · RUNS THE PLAN", cls: "region" },
    { id: "whz", x: 332, y: 18, w: 410, h: 470, label: "WAREHOUSE · DOES THE WORK", cls: "region" },
    { id: "biz", x: 750, y: 18, w: 118, h: 470, label: "CONSUMERS", cls: "az" }
  ],
  nodes: [
    { id: "you", kind: "person", label: "You", short: "You", sub: "analytics engineer", x: 76, y: 130 },
    { id: "git", kind: "doc", label: "GitHub repo", short: "Git", sub: "ott-analytics · PR #318", x: 76, y: 340 },
    { id: "orch", kind: "rocket", label: "Job scheduler", short: "Scheduler", sub: "prod job · 06:00 IST", x: 236, y: 100 },
    { id: "dbt", kind: "chip", label: "dbt engine", short: "dbt", sub: "parse · compile · run", x: 236, y: 265 },
    { id: "art", kind: "doc", label: "Artifacts + docs", short: "Artifacts", sub: "manifest · run_results", x: 236, y: 420 },
    { id: "wh", kind: "gateway", label: "Snowflake warehouse", short: "Warehouse", sub: "TRANSFORM_WH · Medium", x: 420, y: 265 },
    { id: "raw", kind: "lake", label: "RAW.EVENTS.PLAYS", short: "raw.plays", sub: "source · 400 M rows", x: 630, y: 95 },
    { id: "stg", kind: "cylinder", label: "STAGING.STG_PLAYS", short: "stg_plays", sub: "view", x: 630, y: 260 },
    { id: "fct", kind: "cylinder", label: "MARTS.FCT_DAILY_VIEWING", short: "fct_daily_viewing", sub: "incremental table", x: 630, y: 420 },
    { id: "bi", kind: "chart", label: "Power BI", short: "Power BI", sub: "refresh 07:30", x: 808, y: 300 }
  ],
  links: [
    { from: "you", to: "git" }, { from: "git", to: "orch" }, { from: "orch", to: "dbt" }, { from: "git", to: "dbt" },
    { from: "dbt", to: "art" }, { from: "dbt", to: "wh" }, { from: "wh", to: "raw" }, { from: "raw", to: "stg" },
    { from: "stg", to: "fct" }, { from: "wh", to: "stg" }, { from: "wh", to: "fct" }, { from: "fct", to: "bi" }, { from: "art", to: "you" }
  ],
  infoAt: [14, 508],
  load: { min: 1, max: 400, start: 12, unit: "million plays per day" },
  loadModel: function (mpd, f) {
    var use = {}, id = f && f.id,
      incMin = 0.4 + mpd * 3 * 0.0125, fullMin = 0.4 + mpd * 365 * 0.0125,
      testMin = 0.2 + mpd * 0.02, total = 1.2 + incMin + testMin + 0.6,
      credits = Math.round(4 * total / 60 * 100) / 100;
    use.wh = Math.min(1.3, total / 45);
    use.fct = Math.min(1.3, incMin / 30);
    use.raw = 0.1; use.stg = 0.05; use.dbt = 0.08; use.orch = 0.05; use.art = 0.05; use.bi = 0.1;
    if (id === "fresh") { use.raw = 1.2; use.fct = null; use.stg = null; }
    if (id === "test") { use.stg = 1.1; use.fct = null; }
    if (id === "late") use.fct = 1.05;
    var over = Object.keys(use).some(function (k) { return use[k] != null && use[k] >= 1; });
    return { use: use, ok: !over,
      line1: mpd.toLocaleString("en-IN") + " M PLAYS/DAY · INCREMENTAL MERGE ABOUT " + Math.round(incMin * 10) / 10 + " MIN · FULL REFRESH WOULD BE ABOUT " + Math.round(fullMin) + " MIN · BUILD ABOUT " + Math.round(total * 10) / 10 + " MIN · E.G. " + credits + " CREDITS",
      line2: id === "fresh" ? "The data size does not matter: the source is stale, so the job stops before any model runs" :
        id === "test" ? "A bad key fails a test in seconds at any size; the fix is upstream, not a bigger warehouse" :
        id === "late" ? "The build is fast and green, which is the problem: late events are silently missed at every size" :
        use.wh >= 1 ? "The build no longer fits between 06:00 and the 07:30 refresh: size up the warehouse for this job, cluster the fact table, or split hot and cold models" :
        mpd > 100 ? "E.G. a full refresh now takes hours; never run one by accident in prod, and keep the incremental lookback short" :
        mpd < 3 ? "E.G. at this size a plain table rebuild is cheap; incremental logic may be more complexity than it is worth" :
        "E.G. the 3-day merge reads under 1% of the table; the full refresh would read it all. This is why big facts are incremental" };
  },
  steps: []
};
