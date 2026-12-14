/* ===== Module 1: failures, practice, mistakes, interview (part E) ===== */
(function () {
  var M = window.COURSE.modules.m1, MIN = 60000, H = 3600000;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }
  function dec(raw, fields) { return { parts: [{ name: "In this variant", share: 100, fields: fields }], raw: raw }; }

  M.failures = [
    { id: "none", label: "Healthy morning", note: "" },
    { id: "rebuild", label: "Nightly rebuild sorted by viewer", killNodes: [],
      note: "To pick up late corrections, a colleague changed the 05:30 job: instead of inserting yesterday, it now rebuilds the whole table every night with INSERT OVERWRITE ... ORDER BY viewer_id. The numbers are still right. The dashboard is not fast any more.",
      fix: "Fix: stop destroying the natural date order. Load incrementally (insert only the new day, or MERGE only the last few days for corrections), and if you must rebuild, ORDER BY event_date. For a large table whose arrival order does not match the filters, define a clustering key, ALTER TABLE GOLD.FACT_VIEWING CLUSTER BY (event_date), and let Automatic Clustering maintain it (it costs background credits, Module 5). Prove it with the Query Profile (partitions scanned vs total) and SYSTEM$CLUSTERING_INFORMATION. A bigger warehouse would only halve the 46 seconds at twice the price per hour: the problem is reading 150 times too much, not computing too slowly.",
      patch: {
        1: { info: "05:30 · ETL_WH rebuilds all 2.1 B rows · INSERT OVERWRITE ... ORDER BY viewer_id · 22 min", ms: 22 * MIN,
             caption: "The new job rewrites the entire table every night, sorted by viewer_id. All 14,200 micro-partitions are replaced. Each one now holds a narrow range of viewers, but sessions from every date since June.",
             why: "Snowflake builds micro-partitions in the order rows arrive. Sorting by viewer_id groups viewers together and scatters dates across every file.", tip: "Whole table rewritten, sorted by the wrong column.",
             decode: dec("INSERT OVERWRITE INTO GOLD.FACT_VIEWING\nSELECT * FROM SILVER.VIEWING_SESSIONS\nORDER BY viewer_id;      -- <- destroys date clustering\n\n-- rows inserted: 2,104,330,112 · 22m 10s on ETL_WH (Large)",
               [f("Rows written", "2.1 B every night", "Instead of 14.2 M.", true), f("ETL_WH time", "about 22 min · about 2.9 credits", "Instead of 95 s. The load alone now costs more than all the dashboards.", true), f("Side effect", "much more Time Travel and Fail-safe storage", "Every replaced micro-partition is kept for the retention period (Module 7).")]) },
        2: { info: "Commit · every partition now spans event_date 2026-06-14 to 2026-11-18",
             caption: "The metadata is recorded as usual, but now every micro-partition's event_date min is mid-June and max is 18 November.",
             why: "Min/max metadata can only skip a file if the value you want lies outside its range. Now no file can be ruled out by date.", tip: "Every file covers every date." },
        6: { info: "Pruning: 14,200 of 14,200 can match · 0% skipped",
             caption: "The optimiser compares event_date = '2026-11-18' with each file's range. Every range includes 18 November, so nothing can be skipped. The warehouse must open every micro-partition.",
             why: "Same SQL, same data, same warehouse, but pruning depends on physical order, and the order changed.", tip: "Pruning lost: 0% skipped.",
             predict: { question: "Every micro-partition now has event_date min 2026-06-14 and max 2026-11-18. How many will the 18 Nov query read?",
               options: ["About 96, as before", "All 14,200", "None: the result cache answers"], answer: 1,
               explain: "All of them. Each file's range includes the date, so metadata cannot exclude any file, even though only about 1 in 150 rows really matches. The result cache cannot help either: the table changed at 05:30." },
             decode: dec("Query Profile · TableScan [GOLD.FACT_VIEWING]\n  Partitions scanned   14,200\n  Partitions total     14,200\n\nSELECT SYSTEM$CLUSTERING_INFORMATION('GOLD.FACT_VIEWING','(event_date)');\n-- \"average_depth\": 14200.0   <- every partition overlaps every other on event_date (E.G.)",
               [f("Partitions scanned", "14,200 of 14,200", "The number that gives it away.", true), f("Clustering depth on event_date", "very high", "Values overlap across all files."), f("Rows that match", "about 0.7%", "The warehouse reads 150 times more than it needs.", true)]) },
        10: { info: "Remote read: all 14,200 partitions × 4 columns · about 51 GB · 2.1 B rows", ms: 38000,
              caption: "BI_WH reads all 14,200 micro-partitions, still only 4 columns, but that is about 51 GB instead of 341 MB, and 2.1 billion rows to filter down to 14.2 million.",
              why: "Column pruning still works; partition pruning does not. Bytes scanned jumps about 150 times.", tip: "51 GB read for a one-day question." },
        12: { info: "Filter keeps 14.2 M of 2.1 B rows · aggregate · 12 rows", ms: 6000,
              caption: "The warehouse throws away 99.3% of what it read, then aggregates exactly as before. Same 12 rows.",
              why: "The answer is identical, which is why this kind of regression often goes unnoticed until someone complains about speed or the bill.", tip: "Same answer, far more work." },
        14: { info: "12 rows to Power BI · first viewer waited about 46 s",
              caption: "The first viewer waits about 46 seconds instead of 4.7. Every different filter or drill-down also takes tens of seconds, because each one scans the whole table again.",
              why: "DirectQuery users feel every scan. The fix is physical (data order), not a bigger warehouse.", tip: "46 s for the first bar chart." },
        18: { info: "SSD cache: about 30% from cache (51 GB does not fit well) · 29 s", ms: 29000,
              caption: "The drill-down reads the whole table again. Only part of the 51 GB is still on BI_WH's local SSD, so it takes about 29 seconds.",
              why: "Caches help when the working set is small. Losing pruning makes the working set the whole table.", tip: "Even the warm query is slow." },
        19: { info: "09:19 · suspend · BI_WH about 20 min = 1.3 credits · but ETL_WH now 2.9 credits every night",
              caption: "BI_WH's bill barely changed this morning, because it was idle most of the time anyway. The real cost is the nightly 22-minute rebuild on a Large warehouse, plus every user's slower day.",
              why: "Cost and speed problems in Snowflake often come from how data is written, not how it is queried.", tip: "Look at the load, not only the dashboard." }
      } },
    { id: "spill", label: "Downsized to X-Small + 90-day tile", killNodes: [],
      note: "To save money, someone resized BI_WH from Medium to X-Small. The same week, a new tile is added: unique viewers over the last 90 days, COUNT(DISTINCT viewer_id) over about 1.3 billion rows.",
      fix: "Fix: size the warehouse for the heaviest regular query. Run it on Small, Medium and Large and compare elapsed time and 'Bytes spilled to local / remote storage' in the Query Profile; scale up until remote spill is gone. Each size doubles credits per hour but often more than halves the time once spilling stops, so the bigger size is frequently cheaper per query. Also reduce the work: APPROX_COUNT_DISTINCT for a dashboard, or a small daily summary table maintained by a task or dynamic table (Module 6). Keep the light tiles on a separate small warehouse if you want.",
      patch: {
        4: { info: "Login · BI_WH · new tile SQL: COUNT(DISTINCT viewer_id) for the last 90 days",
             caption: "The new tile asks for distinct viewers per region across 90 days: about 1.3 billion rows, with a set of millions of viewer IDs to remember per region.",
             why: "Distinct counts over long ranges need memory proportional to the number of distinct values, not the number of result rows.", tip: "A heavy new question.",
             decode: dec("SELECT r.region_name, COUNT(DISTINCT f.viewer_id) AS viewers_90d\nFROM   GOLD.FACT_VIEWING f JOIN GOLD.DIM_REGION r ON f.region_id = r.region_id\nWHERE  f.event_date BETWEEN '2026-08-21' AND '2026-11-18'\nGROUP  BY r.region_name;",
               [f("Rows in range", "about 1.3 B", "90 days × about 14 M.", true), f("Distinct viewers", "about 6.8 M", "The set the warehouse must hold and merge.", true), f("Warehouse", "BI_WH, now X-Small", "1 credit/h, a quarter of Medium's memory and CPU.", true)]) },
        6: { info: "Pruning: 8,640 of 14,200 partitions can match (90 days)", caption: "Pruning still works: only the last 90 days of micro-partitions are kept, 8,640 of 14,200.", why: "Pruning is fine. The problem will be memory, not reading too many files.", tip: "Pruning fine: 90 days of files." },
        8: { info: "BI_WH SUSPENDED → auto-resume · now X-SMALL · 1 credit/h", caption: "BI_WH resumes as usual, but it is now an X-Small: one quarter of the compute and memory of the Medium it used to be.", why: "Size controls memory per query as well as speed.", tip: "Smaller room, same work." },
        10: { info: "Remote read: 8,640 partitions × 3 columns · about 25 GB on X-Small", ms: 160000, caption: "Reading 25 GB on an X-Small takes minutes, because there is a quarter of the parallelism.", why: "Read time scales roughly with warehouse size: one size down, about twice as slow.", tip: "Slow read on a small warehouse." },
        12: [
          { from: "wh", to: "ssd", type: "write", ms: 120000, info: "COUNT DISTINCT does not fit in memory → spill 14 GB to local SSD",
            caption: "The sets of viewer IDs per region outgrow the X-Small's memory. Snowflake does not fail: it spills intermediate data to the local SSD and keeps going, much slower.",
            why: "Spilling to local disk is the first warning sign. The query still works, so nobody notices until it is slow.", tip: "Spill to local disk." },
          { from: "wh", to: "fact", type: "fail", ms: 240000, info: "Local SSD full → spill 6 GB to REMOTE storage · very slow",
            caption: "The local SSD fills up too, so Snowflake spills the rest to remote cloud storage, the slowest place it can put data. The query crawls.",
            why: "'Bytes spilled to remote storage' above zero is the clearest signal that a warehouse is too small for a query.", tip: "Spill to remote storage: the red flag.",
            decode: dec("Query Profile · Statistics\n  Bytes spilled to local storage    14.1 GB\n  Bytes spilled to remote storage    6.2 GB\n  Most expensive node: Aggregate [1:2] 88%\n  Total elapsed                     9 min 40 s",
              [f("Local spill", "14.1 GB", "Slower, but tolerable in small amounts.", true), f("Remote spill", "6.2 GB", "Fix this first: scale up or reduce the work.", true), f("Elapsed", "9 min 40 s", "On Medium the same query would be about 40 s with no spill (E.G.).", true)]) },
          { from: "wh", to: "cs", type: "resp", ms: 18000, info: "12 rows · finished after 9 min 40 s", caption: "Eventually the 12 rows come back.", why: "Correct, but nearly ten minutes for one tile.", tip: "Finished, very late." }
        ],
        14: { info: "Power BI shows the tile after almost 10 min, or times out", caption: "Depending on Power BI's query timeout settings, the tile either appears after almost ten minutes or shows an error and the analyst refreshes, starting another 10-minute query.", why: "A downsize that causes spilling can cost more and annoy everyone.", tip: "Tile late or timed out." },
        15: null, 16: null, 17: null, 18: null,
        19: { info: "09:19 · suspend · X-Small about 19 min = 0.32 credits · the heavy query alone 0.16 credits vs about 0.05 on Medium", caption: "Ten minutes after the heavy query finally finished, BI_WH suspends. At 1 credit per hour the morning cost about 0.32 credits, but the heavy query alone used about 0.16 credits (9 min 40 s on X-Small). On Medium it would take about 40 seconds with no spill: about 0.05 credits, three times cheaper and 14 times faster.", why: "Per query, a warehouse that spills is often more expensive than a bigger one that does not.", tip: "Smaller was not cheaper per query." }
      } },
    { id: "queue", label: "Monday 09:00 rush on one cluster", killNodes: [],
      note: "Monday's weekly review: 120 people open the 'Weekly content review' page within a minute, each picking their own region, genre and device filters, so most queries are different and the result cache cannot help. BI_WH is a single-cluster Medium.",
      fix: "Fix: scale out, not up. A multi-cluster warehouse (Enterprise Edition or above), for example MIN_CLUSTER_COUNT = 1, MAX_CLUSTER_COUNT = 3, SCALING_POLICY = 'STANDARD', starts extra clusters when queries queue and shuts them down when the rush ends, so you pay for 3 clusters only for those minutes. A bigger size would make each query faster but still run a limited number at once. Also: separate warehouses for different teams, Import mode or aggregations in Power BI for the heaviest pages, and a STATEMENT_QUEUED_TIMEOUT_IN_SECONDS so runaway queues fail clearly. Watch QUEUED_OVERLOAD_TIME in QUERY_HISTORY.",
      patch: {
        3: { info: "09:00 Monday · 120 people open the review page · 6 tiles each · 720 queries in about 30 s",
             caption: "A whole department opens the same page at 09:00. Each page has 6 tiles, and each person filters differently, so about 720 mostly different queries arrive within half a minute.",
             why: "Concurrency, many queries at the same moment, is a different problem from one heavy query.", tip: "720 queries in 30 seconds." },
        12: [
          { from: "cs", to: "wh", type: "fail", ms: 45000, info: "BI_WH runs about 8 at a time · hundreds QUEUED (overload)",
            caption: "One Medium cluster runs a limited number of queries at once (the MAX_CONCURRENCY_LEVEL default is 8; real concurrency depends on query size). The rest wait in a queue. Each query is quick, but the line is long.",
            why: "Queued time is pure waiting: the user sees a spinner, the warehouse is at full speed. Size is not the bottleneck; the number of clusters is.", tip: "Queries wait in line.",
            decode: dec("SHOW WAREHOUSES LIKE 'BI_WH';\n-- running: 8 · queued: 412 (E.G.)\n\nSELECT query_id, queued_overload_time, execution_time\nFROM   SNOWFLAKE.ACCOUNT_USAGE.QUERY_HISTORY\nWHERE  warehouse_name = 'BI_WH' AND start_time >= '2026-11-23 09:00'\nORDER  BY queued_overload_time DESC;",
              [f("Running", "about 8", "Concurrency level of one cluster for queries like these.", true), f("Queued", "hundreds at the peak", "Visible in SHOW WAREHOUSES and Snowsight.", true), f("Signal", "QUEUED_OVERLOAD_TIME > 0", "In QUERY_HISTORY: time spent waiting because the warehouse was full.")]) },
          { from: "wh", to: "cs", type: "resp", ms: 60000, info: "Queue drains over about 90 s · results return one batch at a time", caption: "The queue drains as running queries finish. The last tiles appear more than a minute after the page was opened.", why: "Users judge the dashboard by its slowest tile.", tip: "Slow drain." }
        ],
        14: { info: "Average tile waits about 40 s, the slowest about 90 s", caption: "On a normal day a tile takes a second or two. On Monday at 09:00 the average tile waits about 40 seconds, almost all of it in the queue.", why: "That is the classic scale-out case: many small queries, not one big one.", tip: "Spinners everywhere." }
      } }
  ];

  M.practice = [
    { level: "Easy", task: "Which part of Snowflake answers each query, and does a warehouse run? (a) SELECT COUNT(*) FROM GOLD.FACT_VIEWING;  (b) the 09:00 dashboard query run again at 11:00, no load since 05:30;  (c) a new drill-down at 09:12 on the same columns and days, BI_WH still running;  (d) the same drill-down at 14:00, after BI_WH suspended at 09:19.",
      hint1: "Three caches: metadata, result cache, local SSD. Then remote storage.",
      hint2: "COUNT(*) with no filter can be answered from row counts in metadata.",
      solution: "(a) Metadata in cloud services, no warehouse. (b) Result cache, no warehouse: same text, same data, within 24 h. (c) BI_WH runs, mostly from its local SSD cache. (d) BI_WH resumes (60 s minimum billed) and reads from remote storage again, because the SSD cache was dropped at suspend.",
      why: "Predicting which cache answers is how you predict both speed and cost." },
    { level: "Medium", task: "A Large warehouse (8 credits/h) has AUTO_SUSPEND = 300. Queries: 10:00:00 (runs 20 s), 10:02:00 (runs 40 s), 10:30:00 (runs 5 s). (a) How many seconds are billed, and how many credits? (b) Same with AUTO_SUSPEND = 60. (c) Which setting would you choose for this workload, and what do you give up?",
      hint1: "Draw a timeline: running from resume until the auto-suspend timer runs out after the last query.",
      hint2: "60-second minimum per resume. With 300 s the 10:02 query arrives while still running.",
      solution: "(a) 10:00:00 to 10:02:40 busy, then 300 s idle → suspend 10:07:40: 460 s. Resume 10:30:00, 5 s, then 300 s → 10:35:05: 305 s. Total 765 s × 8 / 3600 = 1.70 credits. (b) 10:00:00 to 10:01:20 (20 s + 60 s) = 80 s; 10:02:00 to 10:03:40 = 100 s; 10:30:00 to 10:31:05 = 65 s. Total 245 s = 0.54 credits. (c) 60 s: a third of the cost. You give up the SSD cache between 10:01 and 10:02 and pay a 1 to 2 s resume twice more. For spiky ad hoc work that is a good deal; for a BI warehouse queried every minute, a longer suspend may be better.",
      why: "Most Snowflake bills are explained by this arithmetic: runtime, not query count." },
    { level: "Interview", task: "'Explain Snowflake's architecture and how a query is executed. How is it different from a traditional data warehouse appliance?' Give a 90-second answer.",
      hint1: "Three layers; what each does for one query; why separation matters.",
      hint2: "Contrast with shared-nothing MPP where data lives on the compute nodes.",
      solution: "Snowflake separates storage, compute and services. Storage is centralised in cloud object storage as immutable, compressed, columnar micro-partitions with min/max metadata. Compute is virtual warehouses: independent clusters you size and switch on per workload, billed per second. Cloud services handles authentication, metadata, optimisation, transactions and the result cache. A query is compiled in services, pruned using metadata, checked against the result cache, and only then run on a warehouse, which reads just the needed columns of the remaining micro-partitions, caches them on local SSD and returns the result. In a classic shared-nothing appliance, data is distributed across the compute nodes, so scaling compute means redistributing data, and every workload competes for the same cluster. In Snowflake, two warehouses can read the same table at the same time without affecting each other, and compute can be resized or suspended in seconds.",
      why: "This is the opening question in most Snowflake interviews, and every later answer builds on it." },
    { level: "Debug", task: "A DirectQuery dashboard got slow last week. The Query Profile for its main tile shows: Partitions scanned 14,200, Partitions total 14,200, Bytes scanned 51 GB, Bytes spilled 0, elapsed 46 s. The filter is WHERE event_date = '2026-11-18'. A teammate proposes resizing BI_WH from Medium to X-Large. What is wrong, how do you prove it, and what do you fix?",
      hint1: "Look at partitions scanned versus total for a one-day filter.",
      hint2: "What changed in how the table is written? Check the load job's history and SYSTEM$CLUSTERING_INFORMATION.",
      solution: "Pruning is gone: a one-day filter should scan about 96 of 14,200 partitions. No spill means memory is fine, so a bigger warehouse would only cut the time to about 12 s at 4 times the hourly rate. Prove it: SYSTEM$CLUSTERING_INFORMATION('GOLD.FACT_VIEWING', '(event_date)') shows a very high average depth; QUERY_HISTORY shows the 05:30 job changed to INSERT OVERWRITE ... ORDER BY viewer_id. Fix: load incrementally (or ORDER BY event_date on rebuilds), and for big tables whose natural order does not match the filter, add CLUSTER BY (event_date) with Automatic Clustering. Recheck: partitions scanned about 96, elapsed back to a few seconds.",
      why: "Reading 'partitions scanned' and 'bytes spilled' tells you whether to fix data layout or warehouse size. Getting that right is most of Snowflake tuning." },
    { level: "Mini-project", task: "Mini-project 1 (keep it, every module builds on it): pick one dashboard or report you build at work. List each tile's query (or the table it reads). For each: which column the filter uses and whether the table is likely clustered on it (how is it loaded?), whether repeat views would hit the result cache (how often is the table loaded?), and which warehouse it should run on. Then propose a warehouse plan: names, sizes, AUTO_SUSPEND and why. Acceptance: at least 4 tiles, a clear answer for pruning and caching for each, load and BI on separate warehouses, and one sentence on the expected monthly credits.",
      hint1: "Start from the busiest tile.", hint2: "If you do not know how a table is loaded, that is the first question to ask the data engineer.",
      solution: "Send it to me in chat. I will check the pruning and caching reasoning and the warehouse plan, and Module 4 will turn it into a cost estimate.", why: "Applying the three layers to your own reports is what makes this stick." }
  ];

  M.mistakes = [
    { m: "Making the warehouse bigger to fix every slow query.", fix: "Read the Query Profile first. Scanned almost all partitions: fix layout or filters. Remote spill: scale up. Queued: scale out. Bigger only helps the middle case." },
    { m: "Running loads and dashboards on the same warehouse.", fix: "One warehouse per workload (ETL_WH, BI_WH, ADHOC_WH). Isolation is free in Snowflake; only running time costs." },
    { m: "Turning auto-suspend off, or setting it to hours, so 'dashboards are always fast'.", fix: "A Medium left running costs 96 credits a day. Use a few minutes for BI, 60 s for loads and ad hoc, and a scheduled warm-up query if the first view must be instant." },
    { m: "SELECT * on wide tables, even with LIMIT.", fix: "Select only the columns you need. Storage is columnar: every extra column is extra bytes read." },
    { m: "Wrapping the filter column in an expression or casting it in a way that hides its range, then wondering why pruning stopped.", fix: "Filter on the stored column with a literal of the same type where you can, and check partitions scanned in the Query Profile. Snowflake can prune through some expressions but not all." },
    { m: "Rebuilding big tables every night 'to be safe'.", fix: "Load incrementally or MERGE recent days. Full rewrites cost credits, add Time Travel and Fail-safe storage, invalidate caches and can destroy clustering." },
    { m: "Expecting the result cache after every load or for queries with RANDOM() or UUID_STRING().", fix: "Any change to a table invalidates results built on it, and non-deterministic functions are never reused. Schedule loads to suit the cache, or use Import mode for very busy reports." },
    { m: "Treating credits as the only cost.", fix: "Storage (including Time Travel and Fail-safe), serverless features (Snowpipe, Automatic Clustering, tasks) and cloud services above 10% also bill. Module 4 reads a full bill." }
  ];

  M.daily = [
    { p: "'The dashboard is slow this week.'", fix: "Open Query History for the dashboard's queries (filter by user or QUERY_TAG). In the Query Profile check, in order: queued time (scale out), partitions scanned vs total (pruning, layout), bytes spilled to remote storage (scale up), the most expensive operator (often a join explosion or COUNT DISTINCT). Compare with last week's run of the same query." },
    { p: "'Why did our Snowflake bill jump this month?'", fix: "Query SNOWFLAKE.ACCOUNT_USAGE.WAREHOUSE_METERING_HISTORY grouped by warehouse and day. Look for a warehouse with auto-suspend changed, a new long-running job, a resize, or serverless features (Automatic Clustering, Snowpipe) in METERING_DAILY_HISTORY." },
    { p: "A manager asks why the 08:55 first view takes 5 seconds but later ones are instant.", fix: "Explain cold start: the warehouse resumes, its SSD cache is empty and the result cache was invalidated by the 05:30 load. Options: a scheduled warm-up query at 08:50, a longer auto-suspend during working hours, or Import mode refreshed after the load." }
  ];

  M.spoken60 = "Snowflake is a cloud data warehouse built on three separate layers. Storage keeps every table once, in the cloud provider's object storage, as immutable compressed columnar files called micro-partitions, each with metadata such as min and max values per column. Compute is virtual warehouses: independent clusters, sized from X-Small up, each size doubling compute and credits, billed per second with a 60-second minimum and able to auto-resume and auto-suspend. Cloud services is the brain: authentication, access control, query compilation and optimisation, transactions, metadata and the result cache. When a query arrives, services compiles it, uses metadata to prune micro-partitions that cannot match, and checks the result cache; only then does a warehouse read the needed columns of the remaining partitions, caching them on local SSD. Because storage is shared and compute is separate, loads and dashboards can run on their own warehouses without slowing each other. To tune it I look at the Query Profile: partitions scanned versus total for layout and clustering, bytes spilled for warehouse size, and queuing for whether to scale out with a multi-cluster warehouse.";

  M.interview = [
    { q: "Describe Snowflake's architecture.",
      a: "Three layers that scale independently. Storage: centralised in cloud object storage, tables as immutable, compressed, columnar micro-partitions with rich metadata; billed per compressed terabyte per month. Compute: virtual warehouses, independent MPP clusters you size and start or stop on demand, billed per second in credits. Cloud services: authentication, access control, metadata, query optimisation, transactions and the result cache. The key consequence is that many warehouses can work on the same data at the same time with no contention for compute, and compute can be resized or suspended in seconds.",
      followUp: "What does cloud services cost? (Only the amount above 10% of the day's warehouse credits is billed; accounts with huge numbers of tiny queries or heavy metadata operations can exceed it.)" },
    { q: "What are micro-partitions, and how does Snowflake make queries fast without indexes?",
      a: "Snowflake automatically divides tables into micro-partitions of about 50 to 500 MB uncompressed, stored column by column, and records per-column metadata such as min, max, distinct and null counts. The optimiser uses that metadata to prune: it skips any micro-partition whose range cannot match the filter. Then column projection reads only the columns the query uses. So speed comes from reading less. It works best when the table is well clustered on the columns you filter by, which often happens naturally for dates loaded in order; for large tables where it does not, you can define a clustering key and use Automatic Clustering.",
      followUp: "How do you check clustering? (SYSTEM$CLUSTERING_INFORMATION for depth and overlaps, and partitions scanned vs total in the Query Profile.)" },
    { q: "Explain Snowflake's caches.",
      a: "Three. The result cache in cloud services stores query results for 24 hours, renewed on reuse up to 31 days; it is reused when the query matches, the underlying data has not changed and the role has access, and it needs no warehouse. The warehouse local disk cache stores micro-partition data on the warehouse's SSD, helps any later query on the same data, and is lost on suspend or resize. And the metadata layer answers some queries outright, like COUNT(*) or MIN and MAX on a table. When I test performance I disable the result cache with USE_CACHED_RESULT = FALSE so I measure real work.",
      followUp: "Why might a dashboard never hit the result cache? (The table is reloaded every few minutes, the SQL text differs per user, or the query uses non-deterministic functions.)" },
    { q: "When do you scale up and when do you scale out?",
      a: "Scale up, a bigger size, when a single query is slow because it is heavy: large scans, big joins or aggregations, especially if the profile shows spilling to remote storage. Scale out, a multi-cluster warehouse, when many queries queue at the same time, like a 9 a.m. dashboard rush; extra clusters start when queuing begins and stop afterwards. Neither helps when the query scans far more partitions than it needs; that is a data layout problem. I also separate workloads into different warehouses for isolation and clear cost ownership.",
      followUp: "Which edition do you need for multi-cluster warehouses? (Enterprise Edition or higher.)" },
    { q: "How is Snowflake compute billed, and how would you cut a warehouse bill?",
      a: "Credits per hour by size, XS 1, S 2, M 4, L 8 and doubling upward for standard warehouses, billed per second with a 60-second minimum each time a warehouse starts. So the bill is driven by running time, including idle time before auto-suspend. To cut it: set auto-suspend per workload, right-size by testing (a bigger warehouse that stops spilling can be cheaper per query), consolidate tiny scheduled jobs, fix pruning so queries read less, use the result cache by scheduling loads sensibly, and put resource monitors and budgets on warehouses. I measure with WAREHOUSE_METERING_HISTORY and QUERY_HISTORY in ACCOUNT_USAGE.",
      followUp: "What else is on the bill besides warehouses? (Storage including Time Travel and Fail-safe, serverless features such as Snowpipe, tasks and Automatic Clustering, cloud services above 10%, and data transfer across regions.)" },
    { q: "Trap: 'Our main dashboard went from 3 seconds to 45. The fix is obvious: resize BI_WH from Medium to 2X-Large.' Agree?",
      a: "Not before reading the Query Profile. If partitions scanned jumped to nearly all of them, the table lost its clustering, often because a load started rewriting it in a different order, and a 2X-Large would cost 8 times as much per hour to read the same 150 times too much data. If bytes spilled to remote storage, sizing up is right. If queued time is high, it is concurrency, and multi-cluster is the fix. Changing size without a diagnosis is the most expensive way to guess.",
      followUp: "What is the first number you look at? (Partitions scanned vs total, then spilled bytes, then queued time.)",
      trap: "The trap is reaching for size first. Size fixes only one of the three causes of a slow query." }
  ];
})();
