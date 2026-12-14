/* ===== Module 1 steps 1-10 (part C). t is computed from ms and at. ===== */
(function () {
  var S = window.COURSE.modules.m1.steps, H = 3600000;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }
  var SQL = "SELECT r.region_name,\n       SUM(f.watch_minutes)       AS watch_minutes,\n       COUNT(DISTINCT f.viewer_id) AS viewers\nFROM   GOLD.FACT_VIEWING f\nJOIN   GOLD.DIM_REGION   r ON f.region_id = r.region_id\nWHERE  f.event_date = '2026-11-18'\nGROUP  BY r.region_name\nORDER  BY watch_minutes DESC;";
  window.COURSE.modules.m1.code = SQL;

  S.push({
    n: 1, from: "etl", to: "fact", type: "write", at: 0, ms: 95000, info: "05:30 · ETL_WH inserts 18 Nov · 14.2 M rows → 96 new micro-partitions",
    caption: "At 05:30 the nightly load runs on its own warehouse, ETL_WH (Large). It inserts yesterday's 14.2 million viewing sessions into FACT_VIEWING. Snowflake writes them as 96 brand-new micro-partitions in cloud storage.",
    why: "Loads and dashboards use different warehouses, so a heavy load never takes compute from the analysts. They share only the storage, and storage has no 'busy' limit for readers.",
    deep: "Micro-partitions are immutable. An INSERT writes new files; an UPDATE or DELETE rewrites the affected micro-partitions as new files and marks the old ones as no longer current (they are kept for Time Travel, Module 7). Snowflake decides partition boundaries itself, in the order the rows arrive: there is no CREATE INDEX and no manual partitioning. Because the load inserts one day at a time, each new micro-partition holds rows from a single event_date. That natural ordering is what makes pruning work later, and losing it is the first 'What breaks' replay. The 95 seconds are E.G.: ETL_WH bills 8 credits per hour while it runs.",
    say: "Data is written once to central storage as immutable, columnar micro-partitions; each warehouse is separate compute over that same storage.",
    tip: "The load writes 96 new partitions on its own compute.",
    decode: {
      parts: [{ name: "Load", share: 45, fields: [
        f("Warehouse", "ETL_WH · Large · 8 credits/h", "Its own compute. Sized for the load, not for dashboards.", true),
        f("Rows inserted", "14,213,880", "One day of viewing sessions.", true),
        f("Duration", "about 95 s", "Billed per second while ETL_WH runs.", true)
      ] }, { name: "Storage", share: 55, fields: [
        f("New micro-partitions", "96", "About 148,000 rows each. Snowflake chooses the size: 50 to 500 MB before compression.", true),
        f("Compressed size", "about 1.5 GB", "Columnar files compress very well; you pay storage on the compressed size.", true),
        f("Table now", "2.1 B rows · 14,200 micro-partitions", "History since mid-June, one day after another.", true)
      ] }],
      raw: "USE WAREHOUSE ETL_WH;\n\nINSERT INTO GOLD.FACT_VIEWING\nSELECT session_id, viewer_id, title_id, region_id, device, event_date,\n       started_at, watch_minutes, /* ... 18 columns ... */\nFROM   SILVER.VIEWING_SESSIONS\nWHERE  event_date = '2026-11-18';\n\n-- number of rows inserted: 14,213,880 · 1m 35s"
    }
  });

  S.push({
    n: 2, from: "etl", to: "meta", type: "resp", ms: 400, info: "Commit · new table version · min/max recorded for every column of the 96 partitions",
    caption: "When the insert commits, the cloud services layer records metadata for each new micro-partition: the min and max value, distinct count and null count of every column. FACT_VIEWING now has a new version.",
    why: "This metadata is what lets Snowflake skip whole files later without opening them. It is also how Snowflake knows the table changed, so any cached results on FACT_VIEWING from yesterday are now stale.",
    deep: "Transactions are coordinated by cloud services, so readers see either the old table version or the new one, never half a load. The metadata is small and lives in the services layer, not in the files, which is why queries such as SELECT COUNT(*) FROM FACT_VIEWING or MAX(event_date) can be answered from metadata alone, with no warehouse running. Each new version also becomes a point you can query with Time Travel (AT or BEFORE, Module 7).",
    say: "Cloud services keeps per-micro-partition statistics, which drive pruning, metadata-only answers and cache invalidation.",
    tip: "Metadata updated. Old cached results are now stale.",
    decode: {
      parts: [{ name: "Per partition", share: 60, fields: [
        f("event_date min / max", "2026-11-18 / 2026-11-18", "One day per partition, because rows arrived one day at a time.", true),
        f("region_id min / max", "1 / 12", "Every region appears in every partition: no help for pruning on region.", true),
        f("row count", "about 148,000", "Lets COUNT(*) be answered without reading data.", true)
      ] }, { name: "Table", share: 40, fields: [
        f("Version", "new, committed 05:31:35", "Readers switch to it atomically.", true),
        f("Result cache on this table", "invalidated", "Any stored result built on the old version will not be reused.")
      ] }],
      raw: "-- conceptual view of what cloud services stores (not a real table you query)\npartition  event_date(min,max)       region_id(min,max)  rows     bytes\nMP-14105   2026-11-18, 2026-11-18   1, 12               148,061  16.1 MB\nMP-14106   2026-11-18, 2026-11-18   1, 12               148,190  16.0 MB\n...        (96 new partitions for 2026-11-18)\n\n-- you can see clustering quality with:\nSELECT SYSTEM$CLUSTERING_INFORMATION('GOLD.FACT_VIEWING', '(event_date)');"
    }
  });

  S.push({
    n: 3, from: "analyst", to: "bi", type: "req", at: 3.5 * H, ms: 800, info: "09:00 · analyst opens 'Daily watch time by region'",
    caption: "At 09:00 the content analyst opens the Power BI report. The report is in DirectQuery mode, so it holds no copy of the data: every tile must ask Snowflake.",
    why: "DirectQuery means every page view becomes SQL on the warehouse. That is why warehouse sleep, size and caching directly decide how the dashboard feels, and what it costs.",
    deep: "Power BI has two main modes for Snowflake. Import copies the data into the Power BI model on a refresh schedule; tiles are then answered by Power BI itself and Snowflake only works during refresh. DirectQuery sends SQL to Snowflake on every interaction, so data is always current but each click costs warehouse time. Many teams use Import or composite models for big summary tables and DirectQuery for near-real-time views. In this scene we follow one tile of a DirectQuery page.",
    say: "In DirectQuery every interaction becomes a Snowflake query, so BI design and warehouse design are one problem.",
    tip: "One tile on screen = one SQL query to Snowflake.",
    decode: {
      parts: [{ name: "Report", share: 100, fields: [
        f("Mode", "DirectQuery", "No data stored in Power BI; queries go live to Snowflake.", true),
        f("Tile", "Watch minutes and viewers by region, for yesterday", "Bar chart with 12 bars.", true),
        f("Filter", "Date = yesterday (18 Nov)", "Becomes the WHERE clause in the next step.")
      ] }],
      raw: "Power BI · report 'Daily watch time'\n  Page: Overview\n  Visual: Clustered bar · Axis: DIM_REGION[region_name]\n          Values: SUM(watch_minutes), DISTINCTCOUNT(viewer_id)\n  Slicer: event_date = 2026-11-18\n  Storage mode: DirectQuery (Snowflake connector)"
    }
  });

  S.push({
    n: 4, from: "bi", to: "cs", type: "req", ms: 350, info: "Login as BI_READER · warehouse BI_WH · send SQL",
    caption: "Power BI connects to the Snowflake account URL, signs in (single sign-on), sets the session's role to BI_READER and warehouse to BI_WH, and sends the SQL for the tile.",
    why: "Everything starts at the cloud services layer. Nothing touches data until it knows who you are, what your role may read, and which warehouse should pay for the work.",
    deep: "A Snowflake connection names an account (a URL such as myorg-myaccount.snowflakecomputing.com), a user, a role, a warehouse and optionally a database and schema. The role decides what you can see (Module 8). The warehouse decides which compute runs the query and so which budget pays. Power BI generates its own SQL, often wrapped in nested subqueries; the Snowflake optimiser flattens that, so the plan is the same as the clean SQL shown here. Authentication itself (SSO with OAuth, or key pair for service users) is handled by cloud services and uses no warehouse.",
    say: "Every session carries a user, role and warehouse; cloud services authenticates and authorises before any compute is involved.",
    tip: "Who you are, what you may read, who pays.",
    decode: {
      parts: [{ name: "Session", share: 45, fields: [
        f("Account", "streamco-analytics.snowflakecomputing.com", "Your company's Snowflake address.", true),
        f("Role", "BI_READER", "Read-only access to GOLD tables.", true),
        f("Warehouse", "BI_WH", "The compute this query will run on and bill to.", true)
      ] }, { name: "Query", share: 55, fields: [
        f("Columns used", "region_name, watch_minutes, viewer_id, region_id, event_date", "4 of FACT_VIEWING's 18 columns. Only these will be read."),
        f("Filter", "event_date = '2026-11-18'", "The predicate pruning will use."),
        f("Query tag", "powerbi:daily_watch", "Optional label that makes the query easy to find in history.", true)
      ] }],
      raw: "USE ROLE BI_READER;\nUSE WAREHOUSE BI_WH;\nALTER SESSION SET QUERY_TAG = 'powerbi:daily_watch';\n\n" + SQL
    }
  });

  S.push({
    n: 5, from: "cs", to: "meta", type: "req", ms: 110, info: "Parse · check privileges · optimise · look up FACT_VIEWING metadata",
    caption: "Cloud services parses the SQL, checks that BI_READER may select from both tables, builds a plan and asks the metadata store about FACT_VIEWING's 14,200 micro-partitions.",
    why: "Planning happens in the brain, for free in most accounts. The plan decides how little data the warehouse will have to touch.",
    deep: "The optimiser is cost based: it uses metadata (row counts, value ranges, distinct counts) to choose join order and join method. Here DIM_REGION has 12 rows, so it is broadcast to every node and joined with a hash join, and the aggregation happens in parallel. Cloud services compute is billed only for the amount above 10% of the account's daily warehouse credits, so ordinary compiling is effectively free; accounts with huge numbers of tiny queries can exceed that.",
    say: "Compilation and optimisation run in cloud services using metadata, before any warehouse is used.",
    tip: "Plan the query using metadata only.",
    decode: {
      parts: [{ name: "Checks", share: 40, fields: [
        f("Privilege", "SELECT on GOLD.FACT_VIEWING, GOLD.DIM_REGION", "Granted to BI_READER. Missing it fails here with 'does not exist or not authorized'.", true),
        f("Compile time", "about 110 ms", "Shown as 'Compilation' in Query History.", true)
      ] }, { name: "Plan", share: 60, fields: [
        f("Join", "hash join, DIM_REGION broadcast", "The small table is copied to every node; the big one never moves."),
        f("Aggregate", "parallel GROUP BY region_name", "Each node sums its share, then partial results combine."),
        f("Columns", "projection: 4 of 18", "Columnar storage means the other 14 are never read.")
      ] }],
      raw: "EXPLAIN USING TEXT\n" + SQL + "\n\n-- output simplified; numbers E.G.\nGlobalStats:\n    partitionsTotal=14201\n    partitionsAssigned=97\n    bytesAssigned=357,433,344\nOperations:\n1:0     ->Result\n1:1          ->Sort\n1:2               ->Aggregate\n1:3                    ->InnerJoin  joinKey: (R.REGION_ID = F.REGION_ID)\n1:4                         ->TableScan  GOLD.DIM_REGION  {partitionsTotal=1, partitionsAssigned=1}\n1:5                         ->Filter  F.EVENT_DATE = '2026-11-18'\n1:6                              ->TableScan  GOLD.FACT_VIEWING  {partitionsTotal=14200, partitionsAssigned=96}"
    }
  });

  S.push({
    n: 6, from: "meta", to: "cs", type: "resp", ms: 40, info: "Pruning: 96 of 14,200 micro-partitions can match · 99.3% skipped",
    caption: "The metadata says only 96 micro-partitions have an event_date range that includes 18 November. The other 14,104 cannot contain a single matching row, so they are crossed off without being opened.",
    why: "This is Snowflake's main performance trick. It has no indexes; instead it avoids reading data. A query is fast when 'partitions scanned' is a small share of 'partitions total'.",
    deep: "Pruning compares each predicate with each micro-partition's min and max. It works well when values of the filter column are grouped together across partitions, which happens naturally for a date column loaded day by day (the table is 'well clustered' on event_date). It works badly when every partition holds every value: region_id has min 1 and max 12 everywhere, so WHERE region_id = 5 would prune nothing. For large tables where the natural order does not match the filters, you can define a clustering key and let Automatic Clustering keep it sorted (Module 5), at a cost in background credits.",
    say: "Snowflake prunes micro-partitions using min/max metadata; performance depends on how well the data is clustered on the filter columns.",
    tip: "Skip 99.3% of the table without opening it.",
    predict: { question: "FACT_VIEWING has 14,200 micro-partitions. The query filters event_date = '2026-11-18' and the table was loaded one day at a time. Roughly how many micro-partitions will the warehouse read?",
      options: ["All 14,200: SQL has to check every row", "About 96: only those whose event_date range includes 18 Nov", "About 1,183: one twelfth, for the 12 regions"], answer: 1,
      explain: "About 96. Because each day was loaded on its own, each micro-partition's event_date min and max are the same single day. The metadata rules out every partition from other days. Region does not help at all: every partition contains all 12 regions." },
    decode: {
      parts: [{ name: "Pruning", share: 60, fields: [
        f("Partitions total", "14,200", "Every micro-partition in the table.", true),
        f("Partitions scanned", "96", "Only those whose event_date range contains 18 Nov.", true),
        f("Skipped", "14,104 (99.3%)", "Never opened, never billed.", true)
      ] }, { name: "Why it worked", share: 40, fields: [
        f("Clustering on event_date", "excellent (one day per partition)", "Natural result of daily loads."),
        f("Clustering on region_id", "none (1 to 12 everywhere)", "A filter on region alone would scan everything.")
      ] }],
      raw: "-- from the Query Profile, TableScan [FACT_VIEWING]\nPartitions scanned   96\nPartitions total     14,200\n\n-- check clustering yourself\nSELECT SYSTEM$CLUSTERING_INFORMATION('GOLD.FACT_VIEWING', '(event_date)');\n-- \"average_depth\": 1.0x   <- close to 1 means values do not overlap between partitions (E.G.)"
    }
  });

  S.push({
    n: 7, from: "cs", to: "rcache", type: "req", ms: 5, info: "Result cache lookup · MISS (table changed at 05:31)",
    caption: "Before waking any compute, cloud services checks the result cache: has this exact query run in the last 24 hours on data that has not changed since? Yesterday's run exists, but FACT_VIEWING got a new version at 05:31. Miss.",
    why: "A cache hit would cost nothing. Checking is cheap, so Snowflake always checks first; the 05:30 load is what forces real work this morning.",
    deep: "A stored result is reused only if: the new query text matches the earlier one (after Snowflake normalises it; different spacing or aliases can still miss), the tables it read have not changed, the role has the privileges needed, the query has no functions that must be evaluated at run time such as RANDOM() or CURRENT_TIMESTAMP(), and the result is less than 24 hours past its last use (each reuse extends that, up to 31 days from the first run). You can switch it off for testing with ALTER SESSION SET USE_CACHED_RESULT = FALSE. Results are kept by cloud services and are available to any warehouse and, with the right privileges, to other users.",
    say: "The result cache lives in cloud services, is checked before compute, and is invalidated when underlying data changes.",
    tip: "Cache checked first. Data changed, so: miss.",
    decode: {
      parts: [{ name: "Lookup", share: 100, fields: [
        f("Same query text", "yes (yesterday 09:00)", "Power BI sends the same SQL every day.", true),
        f("Data unchanged", "no: FACT_VIEWING new version 05:31:35", "Any change to a table used invalidates the result."),
        f("Deterministic", "yes", "No CURRENT_TIMESTAMP() or RANDOM() in the query."),
        f("Outcome", "MISS", "Work must go to a warehouse.")
      ] }],
      raw: "result cache check\n  query hash            9f2c...e1 (same as 2026-11-18 09:00:04)\n  FACT_VIEWING version  changed at 2026-11-19 05:31:35\n  -> MISS\n\n-- to test without the result cache:\nALTER SESSION SET USE_CACHED_RESULT = FALSE;"
    }
  });

  S.push({
    n: 8, from: "cs", to: "wh", type: "req", ms: 1500, info: "BI_WH is SUSPENDED → auto-resume · billing starts (60 s minimum)",
    caption: "BI_WH has been asleep since last night. Because it has AUTO_RESUME = TRUE, the query wakes it up. Snowflake gives it ready compute nodes in about a second or two, and the meter starts.",
    why: "A suspended warehouse costs nothing. You pay from the moment it resumes, per second, with a 60-second minimum each time it starts.",
    deep: "A warehouse is defined by its size and settings, not by machines you own. When it resumes, Snowflake attaches compute from a pool it keeps warm, which is why a resume usually takes a second or two, not minutes. Sizes double each step: Medium has twice the compute of Small and bills 4 credits per hour (standard warehouses; newer generation warehouses and other warehouse types bill at different rates, so check your account). If a query arrives while the warehouse is resizing or busy, it may queue (the third 'What breaks' replay). AUTO_SUSPEND is in seconds; 600 is the default when you create a warehouse with SQL.",
    say: "Warehouses auto-resume on demand and are billed per second after a 60-second minimum; suspended warehouses cost nothing.",
    tip: "Wake the compute. The meter starts.",
    decode: {
      parts: [{ name: "Warehouse", share: 55, fields: [
        f("Name", "BI_WH", "The warehouse named in the session.", true),
        f("Size", "MEDIUM · 4 credits/h", "4 times X-Small. Each size up doubles compute and price.", true),
        f("State", "SUSPENDED → STARTED", "Auto-resume on the first query."),
        f("Resume time", "about 1.5 s", "Part of the first user's wait.", true)
      ] }, { name: "Billing", share: 45, fields: [
        f("Rule", "per second, 60 s minimum per resume", "A 3-second query on a cold warehouse bills at least 60 s."),
        f("Auto-suspend", "600 s", "It will keep running, idle, for 10 minutes after the last query.", true)
      ] }],
      raw: "CREATE WAREHOUSE BI_WH\n  WAREHOUSE_SIZE = 'MEDIUM'\n  AUTO_SUSPEND   = 600        -- seconds idle before suspending\n  AUTO_RESUME    = TRUE\n  INITIALLY_SUSPENDED = TRUE;\n\nSHOW WAREHOUSES LIKE 'BI_WH';\n-- state: STARTED · size: Medium · auto_suspend: 600 · running: 1 · queued: 0"
    }
  });

  S.push({
    n: 9, from: "wh", to: "ssd", type: "req", ms: 10, info: "Local disk cache check · EMPTY (cleared when BI_WH suspended)",
    caption: "Each warehouse node has fast local SSD where it keeps micro-partition columns it has read recently. BI_WH just woke up, so the cache is empty: everything must come from remote storage.",
    why: "This is the 'warehouse cache'. It makes repeat reads fast, but it belongs to running compute and is lost when the warehouse suspends. That is the price of auto-suspend.",
    deep: "The local disk cache (also called the warehouse or data cache) holds file data, not query results, so a different query that touches the same columns of the same micro-partitions can still benefit. In the Query Profile it shows as 'Percentage scanned from cache'. Suspending or resizing a warehouse drops it. That is the trade-off behind auto-suspend: a 60-second auto-suspend saves idle credits but forgets the cache often; a longer one keeps it warm for the next query. For BI warehouses with steady traffic, a few minutes is often a good balance.",
    say: "Warehouses cache remote data on local SSD; the cache is per warehouse and is lost on suspend.",
    tip: "Cold warehouse, cold cache.",
    decode: {
      parts: [{ name: "Cache", share: 100, fields: [
        f("Holds", "column files of recently read micro-partitions", "Not results: raw table data, so other queries can reuse it."),
        f("State", "empty", "Cleared at last night's suspend."),
        f("Will show as", "Percentage scanned from cache: 0%", "In this query's Query Profile.", true)
      ] }],
      raw: "Query Profile · Statistics (this query)\n  Percentage scanned from cache   0.00%\n  Bytes scanned                   341 MB\n\n-- a later query on the same columns and partitions should show a much higher percentage"
    }
  });

  S.push({
    n: 10, from: "fact", to: "wh", type: "hit", ms: 1400, info: "Remote read: 96 partitions × 4 of 18 columns · 341 MB · 14.2 M rows",
    caption: "The warehouse's nodes fetch the 96 micro-partitions from cloud storage in parallel, and only the 4 columns the query needs. 341 MB instead of the table's 230 GB. A copy lands on the local SSD as it arrives.",
    why: "Reading less is what makes Snowflake fast: pruning removed 99.3% of the files, and columnar storage removed 14 of 18 columns inside the files that remain.",
    deep: "A Medium warehouse spreads the 96 partitions across its nodes, each reading several files at once from object storage. Columnar storage means each column of a micro-partition is stored and compressed separately, so SELECT of 4 columns reads roughly 4/18 of the bytes. This is also why SELECT * on a wide table is expensive even with LIMIT: it reads every column of every partition it touches. Bytes scanned in the Query Profile is the number to watch; it tracks cost far better than row counts.",
    say: "Warehouses read only the needed columns of unpruned micro-partitions, in parallel, from remote storage, and cache them locally.",
    tip: "341 MB read out of 230 GB.",
    decode: {
      parts: [{ name: "Read", share: 60, fields: [
        f("Partitions", "96 of 14,200", "Result of pruning in step 6.", true),
        f("Columns", "event_date, region_id, watch_minutes, viewer_id", "The other 14 columns stay in storage."),
        f("Bytes scanned", "341 MB", "About 0.15% of the table's compressed size.", true)
      ] }, { name: "Rows", share: 40, fields: [
        f("Rows read", "14.2 M", "All of yesterday.", true),
        f("Time", "about 1.4 s", "Remote reads are the slowest part of a cold query.", true)
      ] }],
      raw: "Query Profile · TableScan [GOLD.FACT_VIEWING]\n  Partitions scanned   96\n  Partitions total     14,200\n  Bytes scanned        341.2 MB\n  Output rows          14,213,880\n  Percentage scanned from cache  0.00%"
    }
  });
})();
