/* ===== Module 1: compare tab, lab, quiz (part G) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  M.compare = {
    bars: [
      { title: "Where the time goes on our path", sub: "Wall-clock time per part of the morning build, log scale. E.G. illustrative numbers from the scene.",
        lo: 1, hi: 6, ticks: ["10 ms", "100 ms", "1 s", "10 s", "100 s", "17 min"], series: [["Time", "var(--c-req)"]],
        groups: [
          { label: "Compile stg_plays (step 6)", values: [400], notes: ["no warehouse work"] },
          { label: "Create the staging view (step 7)", values: [700], notes: ["stores a query, 0 rows"] },
          { label: "Freshness check (step 4)", values: [1400], notes: ["one MAX() query"] },
          { label: "Parse 212 files (step 3)", values: [2100], notes: ["builds the DAG"] },
          { label: "7 tests on our path (steps 9, 13)", values: [5400], notes: ["scoped to 3 days"] },
          { label: "3-day incremental merge (step 12)", values: [44000], notes: ["the real work"] },
          { label: "Whole build, 580 nodes, 8 threads", values: [664000], notes: ["11 min"] }
        ],
        note: "dbt's own work (parse, compile) is seconds. Almost all the time and cost is warehouse SQL, which is why materialization choices matter more than anything dbt does." },
      { title: "Building fct_daily_viewing: full table vs incremental", sub: "Time to build on a Medium warehouse, two years of history, about 4.2 M plays a day, log scale. E.G.",
        lo: 3, hi: 7, ticks: ["1 s", "10 s", "100 s", "17 min", "2.8 h"], series: [["Build time", "var(--c-write)"]],
        groups: [
          { label: "Incremental, 3-day lookback, merge", values: [44000], notes: ["reads ~0.4% of history"] },
          { label: "Full rebuild as a table", values: [2350000], notes: ["reads all 730 days every morning"] }
        ],
        note: "A big fact is incremental because a full rebuild reads everything every day. The price is lookback logic and the occasional deliberate full refresh." },
      { title: "Who pays for a view", sub: "Warehouse seconds per day for the same stg_plays logic, depending on materialization and readers. E.G.",
        lo: 0, hi: 4, ticks: ["1 s", "10 s", "100 s", "1,000 s", "10,000 s"], unit: "s", series: [["Seconds per day", "var(--c-hit)"]],
        groups: [
          { label: "View, read by 3 tests + 1 model", values: [48], notes: ["fine"] },
          { label: "View, read by 40 dashboard queries an hour", values: [9800], notes: ["every read re-runs it"] },
          { label: "Table rebuilt once a day, then read", values: [130], notes: ["build once, read cheaply"] }
        ],
        note: "A view is free to build but makes every reader pay. That is why staging is usually a view and anything BI hits is a table." }
    ],
    grid: { title: "Which materialization for which model", sub: "Best = usual first choice; Can = workable; · = poor fit. Typical, not absolute.",
      lab: { Y: "Best", S: "Can", P: "·" },
      layers: ["view", "table", "incremental", "ephemeral"],
      cols: ["Staging over a source", "Small dimension (titles)", "Huge event fact", "Mart read by Power BI", "Helper logic used once", "Needs late-data handling"],
      cells: [
        ["Y", "S", "P", "P", "S", "P"],
        ["S", "Y", "P", "Y", "P", "S"],
        ["P", "P", "Y", "Y", "P", "Y"],
        ["S", "P", "P", "P", "Y", "P"]
      ],
      note: "Start with views for staging and tables for marts; move a model to incremental when its build gets slow or costly." },
    tables: [
      { title: "What dbt does vs what the warehouse does", head: ["", "dbt", "Warehouse", "Neither"],
        rows: [
          ["Planning", "Parse, DAG, selection, order, threads", "", ""],
          ["SQL", "Render Jinja, add DDL/DML", "Execute every statement", ""],
          ["Data", "Never stores or moves rows", "Stores tables, runs scans and joins", "Ingestion tools load raw data"],
          ["Quality", "Defines tests, decides skip", "Runs the test queries", ""],
          ["Records", "Artifacts, docs, lineage", "Query history, cost", ""]
        ] },
      { title: "dbt vs stored procedures and scheduled queries", head: ["", "dbt", "Stored procedures / scheduled SQL"],
        rows: [
          ["Run order", "From ref() and source()", "Whatever someone scheduled"],
          ["Review", "Pull requests in Git", "Often edited in place"],
          ["Tests", "Built in, gate downstream", "Usually none"],
          ["Environments", "dev, CI, prod from one codebase", "Copies or manual edits"],
          ["Docs and lineage", "Generated from code", "Separate, often stale"],
          ["Good at", "Batch SQL transformation in one warehouse", "Procedural logic close to the database"]
        ] },
      { title: "dbt build vs dbt run then dbt test", head: ["", "dbt build", "dbt run; dbt test"],
        rows: [
          ["Order", "Each model, then its tests, then children", "All models first, then all tests"],
          ["Bad data", "Stops at the first failing layer", "Already flowed to every downstream table"],
          ["Use", "Production jobs and CI", "Rarely; quick local checks"]
        ] }
    ]
  };

  M.lab = {
    title: "Lab 1 · A real dbt project on DuckDB",
    time: "about 40 minutes · free · Python 3.10 or newer on your laptop, no cloud account. The outputs below are from a real run (dbt Core 1.12 with dbt-duckdb, November 2026); timings will differ",
    intro: "You will build a tiny version of the morning scene with DuckDB, a database that runs inside Python: two seeds stand in for raw tables, two staging views, one mart, six tests. Then you break it on purpose and watch dbt skip downstream models. The project files are in the project Library under dbt-explorer/lab1/ott_dbt, or type them from the steps below.",
    steps: [
      { t: "1 · Install dbt with the DuckDB adapter",
        body: "Make a folder, create a virtual environment, and install dbt-duckdb. It pulls in dbt Core and DuckDB.",
        code: "mkdir ott_dbt && cd ott_dbt\npython -m venv .venv\n# Windows: .venv\\Scripts\\activate     macOS/Linux: source .venv/bin/activate\npip install dbt-duckdb\ndbt --version",
        out: "Core:\n  - installed: 1.12.x\nPlugins:\n  - duckdb: 1.11.x",
        fix: "'dbt' not found: the virtual environment is not active; run the activate line again.\nOn a work laptop, pip may need your proxy settings; a personal machine is easier." },
      { t: "2 · Create the project files",
        body: "Create these files. profiles.yml sits in the project folder here so you can pass --profiles-dir . (normally it lives in ~/.dbt). Staging is views and marts are tables, set once by folder.",
        code: "# dbt_project.yml\nname: ott_dbt\nversion: \"1.0\"\nprofile: ott_dbt\nmodels:\n  ott_dbt:\n    staging: { +materialized: view }\n    marts:   { +materialized: table }\n\n# profiles.yml\nott_dbt:\n  target: dev\n  outputs:\n    dev: { type: duckdb, path: ott.duckdb, threads: 4 }\n\n# seeds/raw_titles.csv\ntitle_id,title_name,genre,runtime_min\nt10,Monsoon Files,thriller,52\nt11,Kolkata Kitchen,food,30\nt12,Second Innings,sport,48\n\n# seeds/raw_plays.csv\nplay_id,user_id,title_id,device,started_at,watch_seconds\np001,u01,t10,tv,2026-11-18 20:01:00,2400\np002,u02,t10,mobile,2026-11-18 20:05:00,300\np003,u01,t11,tv,2026-11-18 21:10:00,1800\np004,u03,t12,web,2026-11-18 22:00:00,45\np005,u04,t10,tv,2026-11-18 22:30:00,3100\np006,u02,t11,mobile,2026-11-19 07:40:00,900\np007,u05,t12,tv,2026-11-19 08:15:00,2700\np008,u03,t10,web,2026-11-19 09:00:00,600",
        out: "ott_dbt/\n  dbt_project.yml  profiles.yml\n  seeds/raw_plays.csv  seeds/raw_titles.csv\n  models/staging/  models/marts/   (filled in step 3)",
        fix: "YAML is sensitive to indentation: use spaces, never tabs." },
      { t: "3 · Write the models and tests",
        body: "Two staging views and one mart. Note ref() everywhere, the filter that drops previews under a minute, and the tests in schema.yml (dbt 1.10+ puts test arguments under arguments:).",
        code: "-- models/staging/stg_plays.sql\nselect play_id, user_id, title_id, lower(device) as device,\n       cast(started_at as timestamp) as started_at,\n       cast(started_at as date)      as play_date,\n       watch_seconds\nfrom {{ ref('raw_plays') }}\nwhere watch_seconds >= 60\n\n-- models/staging/stg_titles.sql\nselect title_id, title_name, genre, runtime_min from {{ ref('raw_titles') }}\n\n-- models/marts/fct_daily_viewing.sql\nselect p.play_date, t.title_name, t.genre,\n       count(*) as plays, count(distinct p.user_id) as viewers,\n       round(sum(p.watch_seconds) / 3600.0, 2) as watch_hours\nfrom {{ ref('stg_plays') }} p\njoin {{ ref('stg_titles') }} t using (title_id)\ngroup by 1, 2, 3\n\n# models/schema.yml\nversion: 2\nmodels:\n  - name: stg_plays\n    columns:\n      - name: play_id\n        data_tests: [unique, not_null]\n      - name: title_id\n        data_tests:\n          - relationships:\n              arguments: { to: ref('stg_titles'), field: title_id }\n  - name: stg_titles\n    columns:\n      - name: title_id\n        data_tests: [unique, not_null]\n  - name: fct_daily_viewing\n    columns:\n      - name: watch_hours\n        data_tests: [not_null]",
        out: "(no output yet: files only)",
        fix: "Older dbt (before 1.10) wants relationships: { to: ..., field: ... } without the arguments: key. Check dbt --version." },
      { t: "4 · Build it and read the result",
        body: "Run the whole DAG: seeds, views, tests, then the mart and its test. Watch the order. Then query the mart with DuckDB from Python.",
        code: "dbt build --profiles-dir .\n\npython -c \"import duckdb; print(duckdb.connect('ott.duckdb').sql('select * from fct_daily_viewing order by 1,2'))\"",
        out: "1 of 11 OK loaded seed file main.raw_plays ........ [INSERT 8]\n4 of 11 OK created sql view model main.stg_plays .. [OK]\n6 of 11 PASS unique_stg_plays_play_id ............. [PASS]\n8 of 11 PASS relationships_stg_plays_title_id_... [PASS]\n10 of 11 OK created sql table model main.fct_daily_viewing\nDone. PASS=11 WARN=0 ERROR=0 SKIP=0 TOTAL=11\n\nplay_date   title_name       genre     plays viewers watch_hours\n2026-11-18  Kolkata Kitchen  food      1     1       0.5\n2026-11-18  Monsoon Files    thriller  3     3       1.61\n2026-11-19  Kolkata Kitchen  food      1     1       0.25\n2026-11-19  Monsoon Files    thriller  1     1       0.17\n2026-11-19  Second Innings   sport     1     1       0.75",
        fix: "Second Innings has no row on 18 Nov: p004 watched 45 seconds and was filtered as a preview. That is the staging rule working.\nIf ott.duckdb is locked, close any other Python session using it." },
      { t: "5 · Break it: a play of an unknown title",
        body: "Append a play of title t99, which raw_titles does not contain, and build again. Watch which nodes fail and which are skipped. Then remove the line and build once more.",
        code: "echo p009,u06,t99,TV,2026-11-19 10:00:00,1200 >> seeds/raw_plays.csv\ndbt build --profiles-dir .\n\n# then delete the last line of seeds/raw_plays.csv and run dbt build again",
        out: "8 of 11 FAIL 1 relationships_stg_plays_title_id__title_id__ref_stg_titles_ [FAIL 1]\n10 of 11 SKIP relation main.fct_daily_viewing ....... [SKIP]\n11 of 11 SKIP test not_null_fct_daily_viewing_watch_hours [SKIP]\n  Got 1 result, configured to fail if != 0\n  compiled code at target/compiled/ott_dbt/models/schema.yml/relationships_stg_plays_....sql\nDone. PASS=8 WARN=0 ERROR=1 SKIP=2 TOTAL=11\n\n(after removing the line)  Done. PASS=11 WARN=0 ERROR=0 SKIP=0 TOTAL=11",
        fix: "On Windows PowerShell use: Add-Content seeds/raw_plays.csv 'p009,u06,t99,TV,2026-11-19 10:00:00,1200'\nThe mart still holds the previous good data while it is skipped: query it to see." },
      { t: "6 · Look under the hood",
        body: "Open the compiled SQL of the failing test and of the mart, list the DAG upstream of the mart, and find the run results.",
        code: "dbt compile --profiles-dir . --select fct_daily_viewing\ncat target/compiled/ott_dbt/models/marts/fct_daily_viewing.sql\ndbt ls --profiles-dir . --select +fct_daily_viewing --resource-type model\n# open target/run_results.json and find execution_time for each node",
        out: "... from \"ott\".\"main\".\"stg_plays\" p join \"ott\".\"main\".\"stg_titles\" t using (title_id) ...\n\nott_dbt.marts.fct_daily_viewing\nott_dbt.staging.stg_plays\nott_dbt.staging.stg_titles",
        fix: "On Windows use 'type' instead of 'cat'. dbt ls lists models only with --resource-type model; without it you also see seeds and tests." }
    ],
    done: "Send me in chat: your step 4 table, the FAIL and SKIP lines from step 5 in your own words (why were two nodes skipped?), and one line of compiled SQL from step 6. Then try the quiz."
  };

  M.quiz = {
    pass: 4,
    items: [
      { q: "Where does the computation of a dbt model happen?",
        options: ["On the machine running dbt", "In the warehouse, which runs the SQL dbt sends", "In a cluster dbt starts for each run"], answer: 1,
        explain: "dbt compiles and orchestrates; the warehouse executes. That is why dbt runs fine on a small container." },
      { q: "What does {{ ref('stg_plays') }} do?",
        options: ["Copies stg_plays into the current model", "Returns stg_plays' name for the current target and adds a DAG edge", "Runs stg_plays immediately"], answer: 1,
        explain: "ref() gives an environment-specific name and records the dependency, which sets the run order and lineage." },
      { q: "In dbt build, the relationships test on stg_plays fails with severity error. What happens to fct_daily_viewing?",
        options: ["Built anyway", "Skipped, keeping its previous data", "Dropped"], answer: 1,
        explain: "Downstream nodes of a failed node are skipped, so bad data stops at the first layer and marts keep yesterday's good data." },
      { q: "A dbt test query returns 0 rows. The test…",
        options: ["passes", "fails", "is skipped"], answer: 0,
        explain: "Tests return failing rows. None returned means the rule held." },
      { q: "An incremental model filters 'started_at > max(started_at) in {{ this }}'. What goes wrong?",
        options: ["Nothing; it is the standard pattern", "Late-arriving events with older timestamps are never loaded", "It rebuilds the full table every time"], answer: 1,
        explain: "A forward-only high-water mark misses late events. Use a lookback window (or filter on load time) and merge on the grain key." }
    ]
  };
})();
