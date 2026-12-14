/* ===== Module 1: glossary, flashcards, wrap-up, next (part F) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function g(term, plain, formal, example) { return { term: term, plain: plain, formal: formal, example: example }; }

  M.glossary = [
    g("Snowflake", "A cloud data warehouse you use with SQL, without managing servers.", "A managed analytics platform on AWS, Azure or Google Cloud with separate storage, compute and services layers.", "The whole scene: 2.1 B rows answered in seconds."),
    g("Account", "Your company's Snowflake, reached by its own URL.", "The top-level container for users, roles, warehouses and databases, in one cloud region.", "streamco-analytics.snowflakecomputing.com"),
    g("Storage layer", "Where all table data lives, once.", "Cloud object storage holding tables as compressed columnar micro-partitions, billed per TB per month.", "FACT_VIEWING, about 230 GB compressed."),
    g("Virtual warehouse", "A cluster of computers that runs your queries, switched on and off as needed.", "A named compute cluster of a given size (XS, S, M, L, XL...) with CPU, memory and local SSD, billed per second in credits.", "BI_WH, Medium, 4 credits per hour."),
    g("Cloud services layer", "Snowflake's brain.", "Services for authentication, access control, metadata, query compilation and optimisation, transactions and the result cache.", "Steps 4 to 7 happened here, with no warehouse."),
    g("Credit", "Snowflake's unit of compute billing.", "Consumed by warehouses (by size and running time) and by serverless features; priced per contract, edition and region.", "1 hour of Medium = 4 credits."),
    g("Warehouse size", "How big the compute cluster is.", "XS, S, M, L, XL, 2XL... each size doubles compute and credits per hour.", "XS 1, S 2, M 4, L 8 credits per hour (standard)."),
    g("Auto-resume", "The warehouse wakes up when a query arrives.", "AUTO_RESUME = TRUE: a suspended warehouse starts automatically on the first query that needs it.", "Step 8, about 1.5 s."),
    g("Auto-suspend", "The warehouse goes to sleep after being idle.", "AUTO_SUSPEND = n seconds of inactivity before the warehouse suspends and stops billing.", "600 s, so BI_WH slept at 09:19."),
    g("60-second minimum", "Each start bills at least one minute.", "Warehouse billing is per second, with a minimum of 60 seconds each time it starts or resizes up.", "A 3 s query on a cold warehouse bills 60 s."),
    g("Micro-partition", "A small chunk of a table, stored column by column.", "An immutable file of about 50 to 500 MB of uncompressed data, columnar and compressed, with per-column metadata.", "FACT_VIEWING has 14,200 of them."),
    g("Metadata (partition stats)", "Labels on each chunk saying which values are inside.", "Per micro-partition and column: min, max, distinct count, null count; kept in cloud services.", "event_date min and max = 2026-11-18."),
    g("Pruning", "Skipping chunks that cannot contain the answer.", "Using micro-partition metadata to exclude files whose value ranges cannot satisfy the query's filters.", "96 of 14,200 scanned."),
    g("Clustering", "How well rows with similar values sit together in the same chunks.", "The degree to which values of a column are grouped within micro-partitions; measured by clustering depth.", "Excellent on event_date, none on region_id."),
    g("Clustering key", "A column you ask Snowflake to keep the table sorted by.", "CLUSTER BY (cols) on a table; Automatic Clustering reorganises micro-partitions in the background, billed as serverless credits.", "CLUSTER BY (event_date) fixes the rebuild replay."),
    g("Column projection", "Reading only the columns you asked for.", "Because storage is columnar, a scan reads only the referenced columns of each micro-partition.", "4 of 18 columns, 341 MB."),
    g("Result cache", "A store of recent answers that are handed out again for free.", "Query results kept by cloud services for 24 h (renewed on reuse, up to 31 days), reused for identical queries on unchanged data.", "Step 16: 60 ms, no warehouse."),
    g("Local disk cache", "A warehouse's own copy of data it read recently.", "Micro-partition data cached on the warehouse nodes' SSD; dropped on suspend or resize. Also called warehouse or data cache.", "81% scanned from cache at 09:09."),
    g("Query Profile", "The page that shows how a query ran.", "Snowsight's graphical plan with operator timings and statistics: partitions scanned, bytes scanned, cache percentage, spill.", "Read in steps 10, 12 and 18."),
    g("Spilling", "Running out of memory and using disk instead.", "When an operator's data exceeds memory, Snowflake writes it to local SSD and then to remote storage; shown as bytes spilled.", "6.2 GB to remote storage on X-Small."),
    g("Queuing", "Waiting in line because the warehouse is full.", "Queries wait when a cluster's concurrency is used up; shown as queued overload time.", "The Monday 09:00 replay."),
    g("Scale up", "Use a bigger warehouse.", "Increase warehouse size for more compute and memory per query.", "X-Small back to Medium to stop spilling."),
    g("Scale out (multi-cluster)", "Add more copies of the warehouse at busy times.", "A multi-cluster warehouse runs between MIN and MAX clusters to serve concurrency; Enterprise Edition or higher.", "BI_WH with 1 to 3 clusters on Monday."),
    g("Workload isolation", "Different teams or jobs on different warehouses.", "Separate warehouses over shared storage, so workloads never compete for compute.", "ETL_WH and BI_WH."),
    g("DirectQuery", "Power BI asks the database live instead of storing a copy.", "A Power BI storage mode that sends queries to the source for each visual interaction.", "Every tile becomes a Snowflake query."),
    g("ACCOUNT_USAGE", "Snowflake's built-in history and billing views.", "The SNOWFLAKE.ACCOUNT_USAGE schema: QUERY_HISTORY, WAREHOUSE_METERING_HISTORY and more, with some latency.", "Used to price the morning at 1.27 credits.")
  ];

  M.flashcards = [
    { q: "Snowflake's three layers?", a: "Storage (micro-partitions in object storage), compute (virtual warehouses), cloud services (auth, metadata, optimiser, result cache)." },
    { q: "Which layer usually drives the bill?", a: "Compute: warehouses, billed per second by size. Storage is cheap; services only above 10% of daily warehouse credits." },
    { q: "Credits per hour for XS, S, M, L?", a: "1, 2, 4, 8 (standard warehouses). Each size doubles." },
    { q: "Billing rule for warehouses?", a: "Per second while running, 60-second minimum each time it starts. Idle time before auto-suspend is billed." },
    { q: "What is a micro-partition?", a: "An immutable, columnar, compressed file of about 50 to 500 MB uncompressed, with min/max and other stats per column." },
    { q: "What is pruning?", a: "Skipping micro-partitions whose metadata ranges cannot match the filter. Check partitions scanned vs total." },
    { q: "Why does a one-day filter prune well but a region filter not?", a: "Days were loaded in order, so each file holds one day; every file holds all regions." },
    { q: "Result cache: where, how long, when reused?", a: "Cloud services; 24 h, renewed on reuse up to 31 days; same query, unchanged data, role allowed, no non-deterministic functions. No warehouse needed." },
    { q: "Local disk cache: what and when lost?", a: "Micro-partition data on the warehouse SSD; lost on suspend or resize." },
    { q: "Signals in the Query Profile and their fix?", a: "Scanned ≈ total: layout or clustering. Remote spill: scale up. Queued: scale out." },
    { q: "Scale up vs scale out?", a: "Up = bigger size for one heavy query. Out = multi-cluster for many concurrent queries (Enterprise+)." },
    { q: "Why separate ETL_WH and BI_WH?", a: "Isolation: loads never slow dashboards, and each workload's cost is visible on its own." }
  ];

  M.summary = [
    "Snowflake separates storage, compute and services: data lives once, compute is switched on per workload.",
    "Tables are stored as immutable columnar micro-partitions with min/max metadata for every column.",
    "Cloud services authenticates, compiles, optimises and prunes before any warehouse is used.",
    "Pruning is the main speed trick; it depends on how the data was written (clustering), not on indexes.",
    "Columnar storage means only the columns you use are read: avoid SELECT *.",
    "Three caches: metadata answers simple counts, the result cache answers repeated queries for free, the local SSD cache speeds repeat reads while the warehouse is up.",
    "Warehouses bill per second with a 60-second minimum; auto-suspend idle time is often most of a BI bill.",
    "Slow query diagnosis: partitions scanned (layout), bytes spilled (size up), queued time (scale out)."
  ];

  M.cheatsheet = [
    "LAYERS     storage = micro-partitions in object storage · compute = virtual warehouses · services = auth, metadata, optimiser, result cache",
    "SIZES      XS 1 · S 2 · M 4 · L 8 · XL 16 credits/h (standard) · each size doubles compute",
    "BILLING    per second · 60 s minimum per start · idle until AUTO_SUSPEND is billed",
    "WAREHOUSE  CREATE WAREHOUSE BI_WH WAREHOUSE_SIZE='MEDIUM' AUTO_SUSPEND=300 AUTO_RESUME=TRUE INITIALLY_SUSPENDED=TRUE;",
    "SESSION    USE ROLE BI_READER; USE WAREHOUSE BI_WH; ALTER SESSION SET QUERY_TAG='powerbi:daily';",
    "PRUNING    filter on well-clustered columns · check Partitions scanned / Partitions total",
    "CLUSTER    SELECT SYSTEM$CLUSTERING_INFORMATION('db.sch.tbl','(col)'); · ALTER TABLE t CLUSTER BY (col);",
    "CACHES     result (24 h, free) · local SSD (until suspend) · metadata (COUNT, MIN, MAX)",
    "TESTING    ALTER SESSION SET USE_CACHED_RESULT = FALSE;  -- measure real work",
    "PROFILE    scanned ≈ total → fix layout · spilled remote > 0 → size up · queued → multi-cluster",
    "HISTORY    SNOWFLAKE.ACCOUNT_USAGE.QUERY_HISTORY · WAREHOUSE_METERING_HISTORY (latency up to a few hours)",
    "PREVIOUS   SELECT * FROM TABLE(RESULT_SCAN(LAST_QUERY_ID()));",
    "ISOLATE    one warehouse per workload: ETL_WH, BI_WH, ADHOC_WH"
  ];

  M.checklist = [
    { kind: "Explain", text: "the three layers and what each did for the 09:00 dashboard query" },
    { kind: "Explain", text: "micro-partitions and pruning, using 96 of 14,200" },
    { kind: "Explain", text: "the three caches and which one answered steps 16 and 18" },
    { kind: "Explain", text: "how the morning was billed, and what auto-suspend trades off" },
    { kind: "Do", text: "create a warehouse, run a query cold, cached and warm, and read its Query Profile (Lab 1)" },
    { kind: "Debug", text: "a lost-pruning scan, a spilling warehouse and a queue (replays and the Debug exercise)" }
  ];

  M.teachBack = "In chat, explain in your own words: in the 'Nightly rebuild sorted by viewer' replay, why did the same SQL on the same warehouse go from 4.7 s to 46 s, why would a bigger warehouse be the wrong fix, and what two changes put it right?";

  M.whatChanged = "What changed: one tap on a dashboard became one SQL query. Cloud services logged the user in, planned the query and used metadata to rule out 14,104 of 14,200 micro-partitions before any compute woke up. BI_WH read 341 MB out of 230 GB, turned 14.2 M rows into 12, and the result cache then served the next viewer in 60 ms for free. The whole morning cost about 1.27 credits, almost all of it idle time before auto-suspend.";

  M.progressNote = "PROGRESS NOTE · Snowflake course\nDone: Module 1 Foundations (three layers; virtual warehouses, sizes, credits, per-second billing, auto-resume and auto-suspend; micro-partitions, metadata, pruning, clustering; result, SSD and metadata caches; Query Profile signals; rebuild, spill and queue failures)\nLab 1: [done / not done]   Quiz 1: [score] of 5\nWeak spots: [fill in from quiz misses, or 'none']\nMini-project 1: [your dashboard's tiles: pruning, caching, warehouse plan]\nNext: Module 2 Loading data";

  M.next = { id: "m2", label: "Module 2", title: "Loading data",
    text: "We open the 05:30 step. You will follow one day of viewing files from a cloud bucket into Snowflake: external and internal stages, file formats, COPY INTO and why it never loads the same file twice, load history and ON_ERROR choices for bad rows, then Snowpipe for continuous loading and when Snowpipe Streaming or a connector such as Fivetran fits better.",
    how: "Take the 5-question quiz, send me your score, your teach-back and the mini-project, then say \"next module\"." };
})();
