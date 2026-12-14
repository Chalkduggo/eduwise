/* ===== Module 1: compare tab, lab, quiz (part G) ===== */
(function () {
  var M = window.COURSE.modules.m1;

  M.compare = {
    bars: [
      { title: "How old is the data when someone sees it?",
        sub: "Typical delay from event to dashboard, log scale (each gridline is 10 times the last). E.G. illustrative, not a benchmark.",
        lo: 2, hi: 8, ticks: ["100 ms", "1 s", "10 s", "100 s", "17 min", "2.8 h", "28 h"],
        series: [["Event to dashboard", "var(--c-req)"]],
        groups: [
          { label: "Streaming job (Kafka + stream processor)", values: [5000], notes: ["seconds; highest cost to build and run"] },
          { label: "Micro-batch every 5 minutes", values: [420000], notes: ["a common middle ground"] },
          { label: "Hourly batch", values: [5400000], notes: ["runs at :15 for the hour before"] },
          { label: "Daily batch, our scene (20:15 play, seen 09:30)", values: [47700000], notes: ["13 h 15 min; fine for a morning dashboard"] }
        ],
        note: "Each step to the left costs more to build, run and debug. Choose the slowest option that still meets the decision the data supports. The daily dashboard in our scene does not need seconds." },
      { title: "One day of events, three file formats",
        sub: "Gigabytes for 310 M events, log scale. E.G. illustrative; your lab shows the same effect at small scale (2.7 MB JSON vs about 0.27 MB Parquet).",
        lo: -1, hi: 3, unit: "GB", ticks: ["0.1 GB", "1 GB", "10 GB", "100 GB", "1,000 GB"],
        series: [["Size stored", "var(--c-write)"], ["Read by a 3-column query", "var(--c-hit)"]],
        groups: [
          { label: "JSON lines (as sent by apps)", values: [120, 120], notes: ["text, every field name repeated in every row", "must read and parse every byte"] },
          { label: "CSV", values: [70, 70], notes: ["no field names per row, still text", "row format: reads all columns"] },
          { label: "Parquet (columnar, compressed)", values: [12, 1.8], notes: ["about 10 times smaller", "reads only 3 of 20 columns"] }
        ],
        note: "Columnar storage wins twice: smaller files, and queries that skip the columns they do not need. That is why bronze is written as Parquet even though the events arrive as JSON. Module 3 goes deeper, including table formats like Delta Lake and Iceberg." }
    ],
    grid: {
      title: "Which tool or approach fits which job",
      sub: "Best = the usual first choice; Can = workable; · = poor fit. Typical, not absolute.",
      lab: { Y: "Best", S: "Can", P: "·" },
      layers: ["Batch SQL (dbt, warehouse SQL)", "Apache Spark", "Event stream (Kafka)", "Stream processor (Flink, Spark Streaming)", "Incremental extract (watermark)", "CDC (Debezium)", "Data lake files (Parquet)", "Data warehouse", "Lakehouse tables (Delta, Iceberg)", "Orchestrator (Airflow, Dagster, ADF)"],
      cols: ["Daily dashboard", "Alert within seconds", "Copy app DB nightly", "Capture every change incl. deletes", "Keep raw history cheaply", "Transform terabytes", "Run steps in order with retries", "Ad hoc SQL by analysts"],
      cells: [
        ["Y", "P", "P", "P", "P", "S", "S", "S"],
        ["S", "S", "S", "P", "P", "Y", "P", "S"],
        ["P", "Y", "P", "S", "P", "P", "P", "P"],
        ["P", "Y", "P", "S", "P", "S", "P", "P"],
        ["S", "P", "Y", "P", "P", "P", "P", "P"],
        ["S", "S", "Y", "Y", "P", "P", "P", "P"],
        ["S", "P", "S", "P", "Y", "S", "P", "S"],
        ["Y", "P", "S", "P", "S", "Y", "P", "Y"],
        ["Y", "S", "S", "S", "Y", "Y", "P", "Y"],
        ["S", "P", "S", "P", "P", "P", "Y", "P"]
      ],
      note: "No single tool does the whole job. A typical modern stack picks one from each family: an ingest path (extract or CDC, plus a stream for events), lake storage with a table format, a SQL transform layer, an orchestrator, and a warehouse or lakehouse engine for serving."
    },
    tables: [
      { title: "Batch vs streaming",
        head: ["", "Batch", "Streaming"],
        rows: [
          ["Input", "Bounded: a day, an hour", "Unbounded: events keep coming"],
          ["Freshness", "Minutes to a day", "Seconds"],
          ["Cost and effort", "Lower; simple to build and rerun", "Higher; always-on, stateful, harder to test"],
          ["Late data", "Rebuild a lookback window", "Watermarks and allowed lateness (Module 7)"],
          ["Reruns", "Rerun the job for the date", "Replay from a stream offset; trickier"],
          ["Fits", "Daily dashboards, finance, ML training", "Fraud, alerts, live counters, personalisation"],
          ["Tools", "SQL, dbt, Spark, Airflow", "Kafka, Flink, Spark Structured Streaming, Kinesis"]
        ] },
      { title: "ETL vs ELT",
        head: ["", "ETL", "ELT"],
        rows: [
          ["Order", "Extract → transform → load", "Extract → load raw → transform in the platform"],
          ["Where transforms run", "A separate engine before the target", "Inside the warehouse or lakehouse, usually SQL"],
          ["Raw data kept?", "Often not", "Yes, in bronze"],
          ["Changing logic later", "Re-extract from sources", "Re-run SQL over the raw copy"],
          ["Good when", "Data must be masked or filtered before landing", "Most modern cloud analytics (the default)"],
          ["Watch out", "Lost history; slow to change", "Raw sensitive data needs access control"]
        ] },
      { title: "Lake vs warehouse vs lakehouse",
        head: ["", "Data lake", "Data warehouse", "Lakehouse"],
        rows: [
          ["What it is", "Files in object storage", "A database for analytics", "Lake files plus a table format (Delta, Iceberg, Hudi)"],
          ["Data", "Anything: JSON, CSV, Parquet, images", "Structured tables", "Structured tables on open files"],
          ["Transactions, updates", "No (just files)", "Yes", "Yes, through the table format"],
          ["Cost to store", "Lowest", "Higher", "Low (it is the lake)"],
          ["Engines", "Any that read files", "The warehouse's own", "Many: Spark, SQL engines, warehouses"],
          ["Examples", "S3, ADLS, GCS, OneLake", "Snowflake, BigQuery, Redshift, Fabric Warehouse", "Databricks, Fabric Lakehouse, Iceberg on S3"]
        ] },
      { title: "Bronze, silver, gold",
        head: ["Layer", "Holds", "Write mode", "Who reads it", "In our scene"],
        rows: [
          ["Bronze", "Raw data exactly as received, plus load metadata", "Append only, never edited", "Data engineers (replay, debugging)", "bronze.play_events, bronze.subscriptions"],
          ["Silver", "Cleaned, typed, deduplicated, standard names and time zones", "Overwrite partition or MERGE", "Engineers, data scientists", "silver.play_events (310.9 M rows for the day)"],
          ["Gold", "Facts and dimensions at a stated grain, plus aggregates", "Overwrite partition or MERGE", "Analysts, dashboards, ML features", "fact_viewing_session, agg_watch_daily"]
        ] },
      { title: "Who does what on a data team",
        head: ["Role", "Owns", "Typical tools", "Output"],
        rows: [
          ["Data engineer", "Ingestion, storage, pipelines, orchestration, reliability, cost", "Python, SQL, Spark, Kafka, Airflow, cloud", "Bronze and silver, platforms, SLAs"],
          ["Analytics engineer", "Business logic and models in SQL, tests, documentation", "SQL, dbt, Git", "Gold models, metric definitions"],
          ["Data analyst", "Questions, reports, dashboards, insights", "SQL, Power BI, Tableau, Excel", "Dashboards and decisions"],
          ["Data scientist", "Experiments, models, statistics", "Python, notebooks, ML libraries", "Models, forecasts, test results"],
          ["ML engineer", "Putting models into production, features, serving", "Python, feature stores, MLOps", "Deployed models"]
        ] }
    ]
  };

  M.lab = {
    title: "Lab 1 · A mini lakehouse on your laptop",
    time: "about 30 minutes · free · needs Python 3.9 or newer, no Docker, no cloud account",
    intro: "You will build the scene in miniature: generate 20,200 playback events (with 1% duplicates, like at-least-once delivery), land them as bronze Parquet partitioned by date, dedupe them, build a gold daily table, then break it with a non-idempotent rerun, catch it with a quality check, and fix it. DuckDB is a free, in-process analytics database that reads Parquet like a lakehouse engine. Commands are for Windows PowerShell; Mac and Linux differences are noted. Tested with DuckDB 2.0 on 19 Nov 2026; version 1.1 or newer should give the same output.",
    steps: [
      { t: "1 · Make a folder and a Python environment", body: "A virtual environment keeps this lab's packages separate from everything else.",
        code: "mkdir de-lab\ncd de-lab\npy -m venv .venv                  # Mac/Linux:  python3 -m venv .venv\n.venv\\Scripts\\Activate.ps1          # Mac/Linux:  source .venv/bin/activate\npip install duckdb\npython -c \"import duckdb; print(duckdb.__version__)\"",
        out: "Successfully installed duckdb-2.x.x\n2.0.0          (any 1.1 or newer is fine)",
        fix: "'running scripts is disabled on this system': run  Set-ExecutionPolicy -Scope CurrentUser RemoteSigned , answer Y, and activate again.\n'py is not recognized': use  python  instead, or install Python from python.org with 'Add to PATH' ticked.\nYour prompt should now start with (.venv). If not, the activate step did not work." },
      { t: "2 · Generate the events (the source)", body: "Save as make_events.py in de-lab. It writes 20,000 heartbeat events over 3 days (each = 60 seconds watched), then adds 200 exact duplicates, as if the app retried.",
        code: "import json, random, datetime as dt\nrandom.seed(7)\ntitles = [\"Monsoon Files\", \"Kolkata Nights\", \"Cricket Live\", \"Chef Table\", \"Space Kids\"]\nstart = dt.datetime(2026, 11, 17)\nrows = []\nfor i in range(20000):\n    t = start + dt.timedelta(seconds=random.randint(0, 3 * 86400 - 1))\n    rows.append({\"event_id\": f\"e{i:05d}\", \"user_id\": random.randint(1, 800),\n                 \"title\": random.choice(titles), \"event\": \"heartbeat\",\n                 \"event_time\": t.isoformat(), \"seconds\": 60})\nrows += random.sample(rows, 200)          # 1% duplicates: the app retried\nwith open(\"events.jsonl\", \"w\") as f:\n    for r in rows:\n        f.write(json.dumps(r) + \"\\n\")\nprint(\"wrote\", len(rows), \"events\")" + "\n\n# then run:\npython make_events.py",
        out: "wrote 20200 events",
        fix: "Notepad saved it as make_events.py.txt: in Save As choose 'All files', or run  Rename-Item make_events.py.txt make_events.py .\n'No such file or directory': you are not in the de-lab folder. Run  cd de-lab ." },
      { t: "3 · Land bronze as partitioned Parquet (ingest + store)", body: "Save as bronze.py. It reads the JSON events and writes Parquet files into one folder per event date, exactly like the lake in the scene.",
        code: "import duckdb, os\nos.makedirs(\"lake/bronze/play_events\", exist_ok=True)\nduckdb.sql(\"\"\"\n  COPY (SELECT *, CAST(event_time AS DATE) AS dt\n          FROM read_json_auto('events.jsonl'))\n    TO 'lake/bronze/play_events'\n    (FORMAT parquet, PARTITION_BY (dt), OVERWRITE_OR_IGNORE)\n\"\"\")\nduckdb.sql(\"\"\"SELECT dt, count(*) AS events\n               FROM read_parquet('lake/bronze/play_events/*/*.parquet', hive_partitioning = true)\n              GROUP BY dt ORDER BY dt\"\"\").show()" + "\n\n# then run:\npython bronze.py",
        out: "┌────────────┬────────┐\n│     dt     │ events │\n├────────────┼────────┤\n│ 2026-11-17 │   6736 │\n│ 2026-11-18 │   6824 │\n│ 2026-11-19 │   6640 │\n└────────────┴────────┘",
        fix: "'Failed to create directory': run it from inside de-lab, which the script expects.\n'Could not set option OVERWRITE_OR_IGNORE' on an old DuckDB: upgrade with  pip install -U duckdb .\nRunning it twice is safe: the option overwrites the files." },
      { t: "4 · Look at the lake and count duplicates", body: "See the partition folders, compare file sizes, and count how many events share an event_id.",
        code: "Get-ChildItem -Recurse lake | Select-Object FullName, Length     # Mac/Linux:  find lake -type f -exec ls -l {} +\n(Get-Item events.jsonl).Length                                     # Mac/Linux:  ls -l events.jsonl\npython -c \"import duckdb; duckdb.sql(\\\"SELECT count(*) AS events, count(DISTINCT event_id) AS unique_ids FROM read_parquet('lake/bronze/play_events/dt=2026-11-18/*.parquet')\\\").show()\"",
        out: "...\\lake\\bronze\\play_events\\dt=2026-11-17\\data_0.parquet   91384\n...\\lake\\bronze\\play_events\\dt=2026-11-18\\data_0.parquet   92404\n...\\lake\\bronze\\play_events\\dt=2026-11-19\\data_0.parquet   89557\n2781443        (JSON: about 2.7 MB vs about 0.27 MB of Parquet, 10 times smaller)\n┌────────┬────────────┐\n│ events │ unique_ids │\n├────────┼────────────┤\n│   6824 │       6755 │   ← 69 duplicates on 18 Nov\n└────────┴────────────┘",
        fix: "Folders may be listed in a different order; that is fine. Sizes can differ by a few bytes between DuckDB versions.\nThe quoting in the python -c line is fiddly in PowerShell. If it errors, save the query in a file count.py with  import duckdb  and  duckdb.sql(\"...\").show()  and run  python count.py ." },
      { t: "5 · Build gold the wrong way: append, then rerun", body: "Save as gold.py. In 'append' mode it just INSERTs. In 'replace' mode it deletes the day and inserts in one transaction (idempotent). The silver step is inside it: QUALIFY keeps one row per event_id. Run append twice, as if the orchestrator retried.",
        code: "import duckdb, sys\nmode = sys.argv[1]                 # 'append' (wrong) or 'replace' (right)\nday = sys.argv[2] if len(sys.argv) > 2 else '2026-11-18'\ncon = duckdb.connect('warehouse.duckdb')\ncon.execute(\"\"\"CREATE TABLE IF NOT EXISTS fact_watch_daily\n           (dt DATE, title TEXT, viewers INT, watch_minutes INT)\"\"\")\nsilver = f\"\"\"\n  SELECT * FROM read_parquet('lake/bronze/play_events/dt={day}/*.parquet')\n  QUALIFY row_number() OVER (PARTITION BY event_id ORDER BY event_time) = 1\"\"\"\ndaily = f\"\"\"\n  SELECT DATE '{day}' AS dt, title, count(DISTINCT user_id) AS viewers,\n         sum(seconds) // 60 AS watch_minutes\n    FROM ({silver}) GROUP BY title\"\"\"\nif mode == 'replace':\n    con.execute(\"BEGIN\")\n    con.execute(f\"DELETE FROM fact_watch_daily WHERE dt = DATE '{day}'\")\ncon.execute(\"INSERT INTO fact_watch_daily \" + daily)\nif mode == 'replace':\n    con.execute(\"COMMIT\")\ncon.sql(\"SELECT * FROM fact_watch_daily ORDER BY dt, title\").show()" + "\n\n# then run, twice:\npython gold.py append\npython gold.py append",
        out: "First run: 5 rows, e.g.\n│ 2026-11-18 │ Chef Table     │ 660 │ 1329 │  ...  (5 titles)\n\nSecond run: 10 rows, every title twice:\n│ 2026-11-18 │ Chef Table     │ 660 │ 1329 │\n│ 2026-11-18 │ Chef Table     │ 660 │ 1329 │\n...\n  10 rows   ← the day is now counted twice",
        fix: "'Parser Error near QUALIFY': your DuckDB is very old. Run  pip install -U duckdb .\n'IO Error: Could not set lock on file warehouse.duckdb': another Python window has it open. Close it and retry." },
      { t: "6 · Catch it with quality checks", body: "Save as checks.py. Three checks, like the gate between gold and the dashboard. The script exits with code 1 if any fails, which an orchestrator treats as a failed task.",
        code: "import duckdb\ncon = duckdb.connect('warehouse.duckdb')\nchecks = {\n  \"one row per day and title\": \"SELECT count(*) FROM (SELECT dt, title FROM fact_watch_daily GROUP BY ALL HAVING count(*) > 1)\",\n  \"no null titles\":            \"SELECT count(*) FROM fact_watch_daily WHERE title IS NULL\",\n  \"no negative minutes\":       \"SELECT count(*) FROM fact_watch_daily WHERE watch_minutes < 0\",\n}\nbad = 0\nfor name, q in checks.items():\n    n = con.sql(q).fetchall()[0][0]\n    print((\"PASS \" if n == 0 else \"FAIL \") + name + (\"\" if n == 0 else f\"  ({n} bad rows)\"))\n    bad += n > 0\nraise SystemExit(1 if bad else 0)" + "\n\n# then run:\npython checks.py\necho $LASTEXITCODE          # Mac/Linux:  echo $?",
        out: "FAIL one row per day and title  (5 bad rows)\nPASS no null titles\nPASS no negative minutes\n1",
        fix: "All three PASS: you ran gold.py append only once. Run it again, then the checks." },
      { t: "7 · Fix it: idempotent writes", body: "Start the warehouse fresh, then run the replace mode twice. The second run deletes the day and writes it again in one transaction, so the result does not change.",
        code: "Remove-Item warehouse.duckdb        # Mac/Linux:  rm warehouse.duckdb\npython gold.py replace\npython gold.py replace\npython checks.py",
        out: "5 rows after the first run, still 5 identical rows after the second:\n│ 2026-11-18 │ Chef Table     │ 660 │ 1329 │\n│ 2026-11-18 │ Cricket Live   │ 649 │ 1369 │\n│ 2026-11-18 │ Kolkata Nights │ 665 │ 1384 │\n│ 2026-11-18 │ Monsoon Files  │ 657 │ 1353 │\n│ 2026-11-18 │ Space Kids     │ 651 │ 1320 │\nPASS one row per day and title\nPASS no null titles\nPASS no negative minutes",
        fix: "'Cannot remove item ... being used by another process': close any Python or DuckDB window that opened warehouse.duckdb.\nMinutes sum to 6,755, the unique events for the day: the 69 duplicates were removed by QUALIFY." },
      { t: "8 · Stretch: a backfill", body: "A backfill is the same job for an earlier logical date. Because the write is idempotent, a backfill is safe to repeat.",
        code: "python gold.py replace 2026-11-17\npython gold.py replace 2026-11-17\npython checks.py",
        out: "10 rows: 5 titles for 2026-11-17 and 5 for 2026-11-18, no duplicates\nPASS one row per day and title\nPASS no null titles\nPASS no negative minutes",
        fix: "'No files found that match the pattern': the date has no bronze folder. Only 17, 18 and 19 November exist." }
    ]
  };

  M.quiz = { pass: 4, items: [
    { q: "A product manager wants 'currently trending titles' on the home screen, updated every couple of minutes. The current pipeline is a nightly batch. What is the best approach?",
      options: ["Run the nightly batch every 2 minutes", "Add a streaming (or frequent micro-batch) job that reads the same event stream, and keep the nightly batch for the daily dashboard", "Replace everything with streaming"], answer: 1,
      explain: "Different consumers, different latency needs. A stream consumer on the same Kafka topic serves 'trending now' without touching the cheap, rerunnable batch path. Rerunning a full daily batch every 2 minutes would be slow and expensive." },
    { q: "Why does the silver step deduplicate by event_id?",
      options: ["Because Parquet files cannot hold duplicate rows", "Because ingestion is at-least-once: retries by the app or the collector can deliver the same event more than once", "Because the warehouse rejects duplicates automatically"], answer: 1,
      explain: "At-least-once means no loss but possible duplicates. A device-generated event_id makes them removable. Nothing in Parquet or most warehouses stops duplicates for you." },
    { q: "A daily job writes with INSERT INTO (append). It fails at 50% and is retried successfully. Which change makes this safe in the future?",
      options: ["Increase the number of retries", "Overwrite the day's partition (or DELETE plus INSERT in one transaction, or MERGE on a key), and add a uniqueness check", "Run the job at a quieter time"], answer: 1,
      explain: "The problem is not the failure, it is that the write is not idempotent. Retries are good; non-idempotent writes make them dangerous. The uniqueness check catches anything that slips through." },
    { q: "Viewers watch downloaded episodes offline and events arrive up to 3 days late. How should the daily pipeline handle this?",
      options: ["Ignore late events; they are a small share", "Partition by event date and rebuild the last 3 days on every run, idempotently", "Partition by arrival date so nothing is missed"], answer: 1,
      explain: "Late data is normal. Counting by event time and reprocessing a lookback window puts late events in the right day. Partitioning by arrival date keeps every event but credits it to the wrong day." },
    { q: "In ELT, where does the transformation happen?",
      options: ["In a separate tool before data is loaded", "Inside the warehouse or lakehouse, after raw data has been loaded", "In the source database"], answer: 1,
      explain: "Extract, Load, then Transform: land the raw copy first (bronze), then transform with SQL where the data lives. That keeps history and lets you re-transform any time the logic changes." }
  ] };
})();
