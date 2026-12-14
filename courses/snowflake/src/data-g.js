/* ===== Module 1: compare tab, lab, quiz (part G) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  M.compare = {
    bars: [
      { title: "The same tile, five ways", sub: "Time from click to answer, log scale. E.G. numbers from the scene and its replays.",
        lo: 1, hi: 6, ticks: ["10 ms", "100 ms", "1 s", "10 s", "100 s", "17 min"],
        series: [["Time", "var(--c-req)"]],
        groups: [
          { label: "Result cache hit (09:05)", values: [60], notes: ["no warehouse at all"] },
          { label: "Warm warehouse, SSD cache (09:09 drill)", values: [500], notes: ["81% from local SSD"] },
          { label: "Cold warehouse, good pruning (09:00)", values: [4700], notes: ["resume + 341 MB from storage"] },
          { label: "Pruning lost after a sorted rebuild", values: [46000], notes: ["14,200 of 14,200 partitions"] },
          { label: "X-Small, 90-day distinct count, spilling", values: [580000], notes: ["6.2 GB spilled to remote"] }
        ],
        note: "Each step down the list is roughly ten times slower, and each has a different fix: nothing, keep it warm, nothing, fix the data layout, size up. Reading the Query Profile tells you which row you are in." },
      { title: "Bytes the warehouse had to read", sub: "Log scale. The table is about 230 GB compressed. E.G. numbers.",
        lo: 1, hi: 6, ticks: ["10 MB", "100 MB", "1 GB", "10 GB", "100 GB", "1 TB"], unit: "MB",
        series: [["Bytes scanned", "var(--c-hit)"]],
        groups: [
          { label: "Healthy: 96 partitions × 4 columns", values: [341] },
          { label: "Drill-down: 96 partitions × 5 columns", values: [403] },
          { label: "90-day tile: 8,640 partitions × 3 columns", values: [25000] },
          { label: "Lost pruning: 14,200 partitions × 4 columns", values: [51000] },
          { label: "SELECT * on all 14,200 partitions (never do this)", values: [230000] }
        ],
        note: "Cost and speed follow bytes scanned. Pruning cuts partitions, column projection cuts columns; together they turned 230 GB into 341 MB." }
    ],
    grid: {
      title: "Which fix for which symptom",
      sub: "Best = usual first fix; Can = sometimes helps; · = does not help. Typical, not absolute.",
      lab: { Y: "Best", S: "Can", P: "·" },
      layers: ["Bigger warehouse size (scale up)", "Multi-cluster warehouse (scale out)", "Fix load order or add a clustering key", "Lean on the result cache, or Power BI Import", "Tune AUTO_SUSPEND", "Select fewer columns, pre-aggregate"],
      cols: ["Scans almost all partitions", "Spills to remote storage", "Queued at 09:00", "Same query many times", "Idle time dominates the bill"],
      cells: [
        ["S", "Y", "S", "P", "P"],
        ["P", "P", "Y", "P", "P"],
        ["Y", "P", "P", "P", "P"],
        ["S", "P", "S", "Y", "S"],
        ["P", "P", "P", "P", "Y"],
        ["Y", "Y", "S", "P", "P"]
      ],
      note: "Most bad Snowflake decisions come from using the first row for every problem. Diagnose first: partitions scanned, bytes spilled, queued time, then the bill by warehouse."
    },
    tables: [
      { title: "The three layers", head: ["", "Cloud services", "Virtual warehouses", "Storage"],
        rows: [
          ["Does", "Login, access checks, compile, optimise, metadata, transactions, result cache", "Reads data, joins, aggregates, sorts, writes", "Holds tables as micro-partitions"],
          ["In the scene", "Steps 4 to 7, 13, 16", "Steps 8 to 12, 17, 18 (BI_WH) and 1 (ETL_WH)", "FACT_VIEWING, DIM_REGION"],
          ["Billed as", "Only above 10% of daily warehouse credits", "Credits per second by size, 60 s minimum", "Per compressed TB per month"],
          ["Scales by", "Automatically, you do nothing", "Size (up) and clusters (out), per warehouse", "Automatically, unlimited"],
          ["You control", "Roles, query text, parameters", "Size, auto-suspend, auto-resume, clusters", "How data is written: order, clustering keys, retention"]
        ] },
      { title: "The three caches", head: ["", "Result cache", "Local disk (SSD) cache", "Metadata"],
        rows: [
          ["Holds", "Final query results", "Micro-partition column data", "Row counts, min/max, distinct and null counts"],
          ["Lives in", "Cloud services", "Each warehouse's nodes", "Cloud services"],
          ["Reused when", "Same query, unchanged data, role allowed, within 24 h (renewed on reuse, max 31 days)", "Any query on the same data while the warehouse is running", "COUNT(*), MIN, MAX and similar on whole tables; also powers pruning"],
          ["Lost when", "Table changes, 24 h unused", "Warehouse suspends or resizes", "Never: updated on every commit"],
          ["Warehouse needed", "No", "Yes", "No"]
        ] },
      { title: "Standard warehouse sizes", head: ["Size", "Credits per hour", "Relative compute", "Typical use (E.G.)"],
        rows: [
          ["X-Small", "1", "1x", "Ad hoc queries, small loads, labs"],
          ["Small", "2", "2x", "Light BI, small transformations"],
          ["Medium", "4", "4x", "Busy BI on large tables, mid-size loads"],
          ["Large", "8", "8x", "Nightly loads and heavy transformations"],
          ["X-Large", "16", "16x", "Very large joins and backfills"],
          ["2X-Large and up", "32, 64, 128 ...", "doubling", "Rare; test first. Newer warehouse generations and types bill differently"]
        ] }
    ]
  };

  M.lab = {
    title: "Lab 1 · Watch pruning and caching on a free trial account",
    time: "about 30 minutes · free (uses a few cents of trial credits) · needs only a browser",
    intro: "You will run the scene on Snowflake's own sample data: create a small warehouse, answer a COUNT(*) from metadata, run a query cold, warm and from the result cache, compare a filter that prunes with one that does not, and then look at what it cost. I could not run these in a real account from here, so the outputs below are what to look for, not exact numbers. Your numbers will differ: write them down and send them to me.",
    steps: [
      { t: "1 · Get an account and a warehouse",
        body: "Sign up for a free Snowflake trial (30 days with free credits, any edition, any cloud). Open Snowsight, create a SQL worksheet, and run the setup. The sample database SNOWFLAKE_SAMPLE_DATA is a share that most accounts have; if it is missing, the commented line adds it (needs the ACCOUNTADMIN role, which a trial user has).",
        code: "USE ROLE ACCOUNTADMIN;      -- fine on a personal trial; never for daily work\n\nCREATE WAREHOUSE IF NOT EXISTS LAB_WH\n  WAREHOUSE_SIZE = 'XSMALL'\n  AUTO_SUSPEND   = 60\n  AUTO_RESUME    = TRUE\n  INITIALLY_SUSPENDED = TRUE;\n\nUSE WAREHOUSE LAB_WH;\n-- CREATE DATABASE SNOWFLAKE_SAMPLE_DATA FROM SHARE SFC_SAMPLES.SAMPLE_DATA;\nUSE SCHEMA SNOWFLAKE_SAMPLE_DATA.TPCH_SF10;\n\nSELECT COUNT(*) FROM LINEITEM;",
        out: "About 60 million rows, returned almost instantly.\nOpen the Query Profile (Query details → Query Profile): a single node saying the result came from metadata,\nno TableScan. In Query History the warehouse may not even have started.",
        fix: "'Object does not exist': check the schema name (TPCH_SF1, TPCH_SF10, TPCH_SF100 ...) or add the share with the commented line.\n'No active warehouse': run USE WAREHOUSE LAB_WH again; worksheets can have their own warehouse setting in the top right." },
      { t: "2 · A cold query, result cache off",
        body: "Turn the result cache off for your session so you measure real work, then run a one-month query. Note the elapsed time, then open its Query Profile and write down: Partitions scanned, Partitions total, Bytes scanned, Percentage scanned from cache.",
        code: "ALTER SESSION SET USE_CACHED_RESULT = FALSE;\n\nSELECT l_returnflag, l_linestatus,\n       SUM(l_quantity) AS qty, SUM(l_extendedprice) AS revenue, COUNT(*) AS lines\nFROM   LINEITEM\nWHERE  l_shipdate BETWEEN '1995-01-01' AND '1995-01-31'\nGROUP  BY 1, 2\nORDER  BY 1, 2;",
        out: "A handful of rows (one per flag and status).\nFirst run: a few seconds on X-Small, including the warehouse resume.\nQuery Profile: Percentage scanned from cache close to 0%.\nPartitions scanned vs total: write both numbers down. If scanned is much smaller than total, the table is well clustered on l_shipdate.",
        fix: "If it is instant and the profile says QUERY RESULT REUSE, the ALTER SESSION line did not run in this worksheet session. Run it again, then the query." },
      { t: "3 · Same query again: the warm SSD cache",
        body: "Run the exact same query again straight away (the result cache is still off). Compare elapsed time and Percentage scanned from cache with step 2.",
        code: "-- run the step 2 SELECT again, unchanged",
        out: "Faster than step 2.\nPercentage scanned from cache: much higher, often close to 100%, because LAB_WH kept the data on its SSD.",
        fix: "If more than 60 seconds passed, LAB_WH auto-suspended and the cache is gone: you will see a low percentage again. That is the lesson of step 9 in the scene." },
      { t: "4 · Turn the result cache back on",
        body: "Switch the result cache on and run the query twice. Open the second run's Query Profile.",
        code: "ALTER SESSION SET USE_CACHED_RESULT = TRUE;\n-- run the step 2 SELECT twice",
        out: "Second run: tens of milliseconds.\nQuery Profile: a single QUERY RESULT REUSE node. No partitions scanned, no warehouse time.\nNow change one character of the query (for example 1995-01-31 to 1995-01-30) and run it: it misses the cache and the warehouse works again.",
        fix: "If even the first run is instant, someone (you, earlier) already ran that exact text in the last 24 hours. Change the date range slightly." },
      { t: "5 · A filter that cannot prune",
        body: "Keep the result cache off and compare pruning for a filter on a column whose values are spread across all partitions. Before running, predict partitions scanned.",
        code: "ALTER SESSION SET USE_CACHED_RESULT = FALSE;\n\nSELECT COUNT(*), SUM(l_extendedprice)\nFROM   LINEITEM\nWHERE  l_suppkey = 4242;\n\nSELECT SYSTEM$CLUSTERING_INFORMATION('SNOWFLAKE_SAMPLE_DATA.TPCH_SF10.LINEITEM', '(l_shipdate)');\nSELECT SYSTEM$CLUSTERING_INFORMATION('SNOWFLAKE_SAMPLE_DATA.TPCH_SF10.LINEITEM', '(l_suppkey)');",
        out: "The l_suppkey query should scan most or all partitions, even though it returns one supplier's lines.\nThe clustering information JSON shows total_partition_count and average_depth: compare the two columns.\nA low average depth means values are well grouped; a depth close to the partition count means every file overlaps.",
        fix: "If SYSTEM$CLUSTERING_INFORMATION is not allowed on the shared sample table in your account, skip it and rely on partitions scanned in the Query Profile; the comparison is the point." },
      { t: "6 · What did it cost? Then clean up",
        body: "Check your queries and credits in ACCOUNT_USAGE. These views can lag (up to about 45 minutes for query history and a few hours for metering), so run them later if they come back empty. Then suspend or drop the warehouse.",
        code: "SELECT query_text, total_elapsed_time/1000 AS secs, partitions_scanned, partitions_total,\n       bytes_scanned/1e6 AS mb_scanned, percentage_scanned_from_cache\nFROM   SNOWFLAKE.ACCOUNT_USAGE.QUERY_HISTORY\nWHERE  warehouse_name = 'LAB_WH'\nORDER  BY start_time DESC\nLIMIT  20;\n\nSELECT DATE(start_time) AS day, SUM(credits_used) AS credits\nFROM   SNOWFLAKE.ACCOUNT_USAGE.WAREHOUSE_METERING_HISTORY\nWHERE  warehouse_name = 'LAB_WH'\nGROUP  BY 1;\n\nALTER WAREHOUSE LAB_WH SUSPEND;\n-- DROP WAREHOUSE LAB_WH;   -- when you are done with the course labs",
        out: "One row per query with the same numbers you wrote down from the Query Profile.\nCredits for LAB_WH: a small fraction of one credit. X-Small is 1 credit per hour, billed only while running.",
        fix: "Empty results: wait and try later (view latency). 'Insufficient privileges': use ROLE ACCOUNTADMIN on a trial, or ask your admin for IMPORTED PRIVILEGES on the SNOWFLAKE database at work." }
    ],
    done: "Send me in chat: from step 2, partitions scanned and total and the elapsed time; the cache percentage from steps 2 and 3; the step 4 second-run time; your prediction and the result for step 5; and the credits from step 6. Then try the quiz."
  };

  M.quiz = {
    pass: 4,
    items: [
      { q: "The 05:30 load runs on ETL_WH while analysts query on BI_WH. Which statement is true?",
        options: ["They compete for the same CPU because they use the same tables", "They use separate compute and share only the storage", "The load locks the table so dashboards fail until it finishes"], answer: 1,
        explain: "Warehouses are independent compute clusters over shared storage. A load never takes CPU from BI_WH. Readers see the old table version until the load commits." },
      { q: "A query filters on event_date for one day. The Query Profile shows Partitions scanned 14,200 of 14,200, no spill. What is the most likely cause?",
        options: ["The warehouse is too small", "The table is not clustered on event_date, so pruning cannot skip any file", "The result cache is full"], answer: 1,
        explain: "Scanning everything for a narrow filter means every micro-partition's range includes the value: a data layout problem. No spill means size is not the issue." },
      { q: "Which query is answered without a running warehouse?",
        options: ["The same dashboard query as 10 minutes ago, with no data changes since", "A new query on the same columns while the warehouse is up", "A query right after the warehouse resumed"], answer: 0,
        explain: "Result cache hits are served by cloud services. The SSD cache needs the warehouse running; a resumed warehouse is running by definition." },
      { q: "A Medium warehouse (4 credits/h) with AUTO_SUSPEND = 600 runs one 5-second query and nothing else. About how many credits are billed?",
        options: ["About 0.006 (5 seconds)", "About 0.07 (60 seconds)", "About 0.67 (about 10 minutes)"], answer: 2,
        explain: "It runs 5 seconds, then idles 600 seconds before suspending: about 605 s × 4 / 3600 = 0.67 credits. The 60-second minimum is not the issue; the idle tail is." },
      { q: "At 09:00 on Mondays many different dashboard queries wait several seconds with high queued overload time, then each runs in about 1 second. Best fix?",
        options: ["Resize the warehouse from Medium to 2X-Large", "Make it a multi-cluster warehouse (for example 1 to 3 clusters)", "Add a clustering key"], answer: 1,
        explain: "Queuing with fast individual queries is a concurrency problem: scale out. A bigger size would make each query faster but is the costly way to handle many small queries, and clustering does not touch queuing." }
    ]
  };
})();
