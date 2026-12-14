/* ===== Module 1 steps 11-19 (part D) ===== */
(function () {
  var S = window.COURSE.modules.m1.steps, MIN = 60000, H = 3600000;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 11, from: "dim", to: "wh", type: "hit", ms: 60, info: "Read DIM_REGION · 12 rows · broadcast to every node",
    caption: "The warehouse also reads DIM_REGION, all 12 rows in a single micro-partition, and gives every node its own copy so each can join its share of the fact rows locally.",
    why: "Copying a tiny table to every node is far cheaper than moving 14 million fact rows around to meet it. This is the same broadcast idea as in Spark.",
    deep: "For each join the optimiser chooses whether to broadcast the smaller side or to redistribute both sides by the join key. Star schemas, a big fact table joined to small dimensions, almost always broadcast. The Query Profile shows the join as a Join operator with the dimension's TableScan feeding the build side. A join that suddenly produces far more rows than its inputs (a 'join explosion', from duplicate keys) is one of the most common slow-query causes in Module 5.",
    say: "Small dimension tables are broadcast for hash joins, so the fact table never moves between nodes.",
    tip: "Copy the 12-row table to every node.",
    decode: {
      parts: [{ name: "Dimension", share: 100, fields: [
        f("Rows", "12", "One per region.", true),
        f("Partitions", "1 of 1", "Small tables fit in a single micro-partition.", true),
        f("Join method", "hash join, build side = DIM_REGION", "Each node builds a tiny hash table and probes it with fact rows.")
      ] }],
      raw: "Query Profile · Join [1:3]\n  Join type        INNER\n  Join condition   R.REGION_ID = F.REGION_ID\n  Input rows       14,213,880 (probe) · 12 (build)\n  Output rows      14,213,880"
    }
  });

  S.push({
    n: 12, from: "wh", to: "cs", type: "resp", ms: 1100, info: "Join · aggregate in parallel · 12 result rows · execution done",
    caption: "Each node filters, joins and partially sums its rows; the partial results are combined into 12 rows, one per region, with watch minutes and distinct viewers. The result goes back to cloud services.",
    why: "14.2 million rows went in, 12 rows come out. Only the small answer leaves the warehouse.",
    deep: "COUNT(DISTINCT viewer_id) is the most expensive part: every node must keep the set of viewers it has seen per region, and the sets must be merged. On a big date range this is the operator most likely to run out of memory and spill to local and then remote storage (the second 'What breaks' replay). For dashboards, APPROX_COUNT_DISTINCT (HyperLogLog, about 1.6% typical error per Snowflake's documentation) is much cheaper when an exact number is not required. The Query Profile breaks execution time into processing, local disk I/O, remote disk I/O, network communication, synchronisation and initialisation.",
    say: "Aggregation runs in parallel across warehouse nodes; only the small result returns to cloud services.",
    tip: "14.2 M rows in, 12 rows out.",
    decode: {
      parts: [{ name: "Result", share: 45, fields: [
        f("Rows", "12", "One per region.", true),
        f("Top region", "West · 41.8 M minutes · 1.92 M viewers", "Fictional data.", true)
      ] }, { name: "Query Profile", share: 55, fields: [
        f("Total elapsed", "about 4.7 s", "Including the 1.5 s resume. The same query warm would be about 1.5 s.", true),
        f("Most expensive", "Aggregate (COUNT DISTINCT) · 52%", "Typical for distinct counts.", true),
        f("Bytes spilled", "0", "Everything fit in memory. Any spill is a sign the warehouse is too small for this query.")
      ] }],
      raw: "REGION_NAME   WATCH_MINUTES   VIEWERS\nWest             41,812,400   1,921,350\nSouth            38,905,120   1,804,977\nNorth            33,450,880   1,532,014\n...              (12 rows)\n\nQuery Profile · most expensive nodes\n  Aggregate [1:2]   52.1%\n  TableScan [1:6]   38.4%\n  Join [1:3]         7.9%"
    }
  });

  S.push({
    n: 13, from: "cs", to: "rcache", type: "write", ms: 5, info: "Store result in the result cache · valid 24 h unless the data changes",
    caption: "Cloud services keeps the 12-row result in the result cache, tied to the query text and the table versions it used.",
    why: "The first viewer paid for the work. Anyone asking exactly the same question before the next load can now get the answer for free.",
    deep: "Results are kept for 24 hours; each reuse resets the 24-hour clock, up to 31 days after the query first ran. The cache is account wide: another user with a role that may read the same tables gets the hit even on a different warehouse, or with no warehouse running at all. Results are also what powers RESULT_SCAN(LAST_QUERY_ID()), which lets you query the output of a previous query, for example to post-process SHOW command output.",
    say: "Results are cached per query and table version for 24 hours, renewed on reuse, shareable across users with privileges.",
    tip: "Save the answer for the next person.",
    decode: {
      parts: [{ name: "Entry", share: 100, fields: [
        f("Key", "query text + table versions + role checks", "Change any of these and it will not match."),
        f("Size", "12 rows", "Tiny. Large results are cached too.", true),
        f("Valid until", "about 09:00 tomorrow, or the next write to either table", "The 05:30 load will invalidate it again tomorrow.", true)
      ] }],
      raw: "-- you can query a previous result directly:\nSELECT * FROM TABLE(RESULT_SCAN(LAST_QUERY_ID()));"
    }
  });

  S.push({
    n: 14, from: "cs", to: "bi", type: "resp", ms: 150, info: "12 rows to Power BI · bars drawn · first viewer waited about 4.7 s",
    caption: "The 12 rows travel back to Power BI, which draws the bars. From click to chart, the first viewer of the day waited about 4.7 seconds, a third of it for the warehouse to wake up.",
    why: "The first query of the morning is always the slowest: cold warehouse, cold SSD cache, no result cache. Everything after it can be faster.",
    deep: "Results are returned in chunks (connectors may use Apache Arrow format for speed). If the slowest part were the resume, keeping the warehouse running would help, but that costs credits all night. Teams that need an instant first view either schedule a cheap 'warm-up' query just before people arrive, or use Import mode with a refresh after the load, so the dashboard never waits for Snowflake.",
    say: "The first query pays the cold-start costs; subsequent queries benefit from caches.",
    tip: "First viewer: 4.7 s, a third of it wake-up.",
    decode: {
      parts: [{ name: "Timeline", share: 100, fields: [
        f("Login + SQL", "about 0.35 s", "Step 4.", true),
        f("Compile + prune + cache check", "about 0.16 s", "Steps 5 to 7: cloud services only.", true),
        f("Resume BI_WH", "about 1.5 s", "Step 8.", true),
        f("Read + compute", "about 2.6 s", "Steps 9 to 12.", true),
        f("Return", "about 0.15 s", "This step.", true)
      ] }],
      raw: "Query History (Snowsight · Monitoring)\n  Status        Success\n  Warehouse     BI_WH (Medium)\n  Duration      4.7 s\n    Compilation   110 ms\n    Queued (provisioning)  1.5 s\n    Execution     2.6 s\n  Rows          12\n  Bytes scanned 341.2 MB"
    }
  });

  S.push({
    n: 15, from: "bi", to: "cs", type: "req", at: 3.5 * H + 5 * MIN, ms: 40, info: "09:05 · head of content opens the same report · identical SQL",
    caption: "At 09:05 the head of content opens the same dashboard. Power BI sends exactly the same SQL, with the same role, BI_READER.",
    why: "Busy BI mornings are mostly the same few questions asked by many people. That pattern is exactly what the result cache is for.",
    deep: "Whether repeat views reach Snowflake at all depends on Power BI too: Power BI has its own query caching for some modes and capacities. In pure DirectQuery each visual query is sent to Snowflake, so the result cache does the heavy lifting. Small differences such as a different date literal or a user-specific filter (row-level security) make the SQL text different, so they are separate cache entries.",
    say: "Identical queries from many BI users are the ideal case for the result cache.",
    tip: "Same question, five minutes later.",
    decode: {
      parts: [{ name: "Query", share: 100, fields: [
        f("Text", "identical to 09:00", "Same tile, same slicer value.", true),
        f("Role", "BI_READER", "Same privileges, so a stored result may be reused."),
        f("Tables changed since 09:00?", "no", "No load runs between 05:30 and tomorrow 05:30.", true)
      ] }],
      raw: SQLref()
    }
  });

  S.push({
    n: 16, from: "rcache", to: "cs", type: "hit", ms: 60, info: "RESULT CACHE HIT · 12 rows back to Power BI in about 60 ms · no warehouse used",
    caption: "The result cache has a valid entry. Cloud services returns the stored 12 rows straight to Power BI. BI_WH is not asked to do anything; no micro-partition is read.",
    why: "The cheapest query is the one that does not run. A hit costs no warehouse credits and returns in milliseconds.",
    deep: "In the Query Profile a hit shows a single node, QUERY RESULT REUSE, and Query History shows the warehouse as used for 0 seconds of execution. If BI_WH had been suspended, a hit would not even wake it.",
    say: "A result cache hit is served by cloud services with no warehouse compute.",
    tip: "Answer from the tray: 60 ms, zero compute.",
    predict: { question: "The 09:05 viewer sends exactly the same query as at 09:00, and no data has changed. What does BI_WH do?",
      options: ["Runs the query again, but faster thanks to its SSD cache", "Nothing: cloud services answers from the result cache", "Queues the query until the 09:00 one is finished"], answer: 1,
      explain: "Nothing. The result cache is checked before any compute is used, and this query matches: same text, same role, same table versions, within 24 hours. The SSD cache would only matter if the query were different, which is the next thing that happens." },
    decode: {
      parts: [{ name: "Hit", share: 100, fields: [
        f("Query Profile", "QUERY RESULT REUSE", "The only node in the profile."),
        f("Warehouse time", "0 s", "No credits for this query.", true),
        f("Latency", "about 60 ms", "Mostly network to and from Power BI.", true)
      ] }],
      raw: "Query Profile\n  [1:0] QUERY RESULT REUSE\n\nQuery History\n  Duration       62 ms\n  Execution      0 ms\n  Bytes scanned  0"
    }
  });

  S.push({
    n: 17, from: "cs", to: "wh", type: "req", at: 3.5 * H + 9 * MIN, ms: 30, info: "09:09 · analyst drills into 'West' by device · new SQL · cache MISS · BI_WH is still awake",
    caption: "At 09:09 the analyst clicks the West bar to see watch minutes by device. That is new SQL (an extra filter and a different GROUP BY), so the result cache misses and the query goes to BI_WH, which is still running.",
    why: "A different question cannot use a stored answer. But it reads the same columns of the same 96 micro-partitions, so the warehouse's SSD cache can help.",
    deep: "The warehouse has been running since 09:00, so no resume is needed and no new 60-second minimum applies. Pruning still uses event_date (96 partitions); the West filter cannot prune further because every partition contains every region. The new column, device, has to come from remote storage; the rest is on SSD.",
    say: "A new query misses the result cache but can reuse data in a running warehouse's local disk cache.",
    tip: "New question: warehouse needed, but it is warm.",
    decode: {
      parts: [{ name: "Query", share: 100, fields: [
        f("New filter", "region_name = 'West'", "Applied after the join; no extra pruning.", true),
        f("New group by", "device", "One more column to read: device.", true),
        f("Warehouse", "BI_WH · STARTED", "Still within the 600 s idle window from step 12.")
      ] }],
      raw: "SELECT f.device, SUM(f.watch_minutes) AS watch_minutes\nFROM   GOLD.FACT_VIEWING f\nJOIN   GOLD.DIM_REGION r ON f.region_id = r.region_id\nWHERE  f.event_date = '2026-11-18'\n  AND  r.region_name = 'West'\nGROUP  BY f.device;"
    }
  });

  S.push({
    n: 18, from: "ssd", to: "wh", type: "hit", ms: 450, info: "SSD cache: 81% scanned from cache · 0.5 s · 7 rows back to Power BI",
    caption: "Most of the data is already on BI_WH's local SSD. Only the device column is fetched from remote storage. The query finishes in about half a second and 7 rows (one per device type) go back to the chart.",
    why: "The local disk cache turned a 2.6-second read-and-compute into 0.5 s. This only works while the warehouse stays awake, which is the trade-off auto-suspend controls.",
    deep: "'Percentage scanned from cache' in the Query Profile shows how much came from local SSD. Warehouses that serve the same tables all day (BI) gain the most from a warm cache; warehouses that run one big job and stop (loads) gain little, so they should suspend quickly. Resizing a warehouse also clears its cache, because the nodes change.",
    say: "Local disk cache hits cut remote I/O; they depend on the warehouse staying up.",
    tip: "Warm cache: 0.5 s.",
    decode: {
      parts: [{ name: "Query Profile", share: 100, fields: [
        f("Partitions scanned", "96 of 14,200", "Same pruning as before.", true),
        f("Percentage scanned from cache", "81%", "4 of 5 columns were already on SSD.", true),
        f("Elapsed", "about 0.5 s", "Compared with 2.6 s for read and compute at 09:00.", true)
      ] }],
      raw: "Query Profile · TableScan [GOLD.FACT_VIEWING]\n  Partitions scanned            96\n  Partitions total              14,200\n  Bytes scanned                 402.6 MB\n  Percentage scanned from cache 81.0%\n\nDEVICE        WATCH_MINUTES\nsmart_tv         22,406,300\nmobile            9,880,150\n...  (7 rows)"
    }
  });

  S.push({
    n: 19, from: "cs", to: "wh", type: "resp", at: 3.5 * H + 19 * MIN + 1000, ms: 200, info: "09:19 · 600 s idle → AUTO-SUSPEND · SSD cache dropped · billed about 19 min = 1.27 credits",
    caption: "Nobody runs another uncached query, so ten minutes after the last one BI_WH suspends itself. Its SSD cache is gone. The morning's bill for BI_WH: about 19 minutes at 4 credits per hour, about 1.27 credits, for about 3 seconds of real work.",
    why: "On a quiet BI warehouse, idle time before auto-suspend is usually most of the bill. Seeing that number is the first step in every Snowflake cost review.",
    deep: "Credits used: (09:19:01 - 09:00:01) = 1,140 s × 4 credits/h ÷ 3,600 = 1.27 credits. At an E.G. price of 3 US dollars per credit, about 3.80 dollars; real prices depend on edition, cloud, region and contract. Lowering AUTO_SUSPEND to 120 s would have billed about 11 minutes (09:00 to 09:11), but the 09:09 drill-down would then have been cheaper only if it came after a suspend, at the cost of a cold cache and a new 60-second minimum. You see this in SNOWFLAKE.ACCOUNT_USAGE.WAREHOUSE_METERING_HISTORY (up to a few hours of latency) or in Snowsight's cost management pages.",
    say: "Warehouses bill for running time, including idle time before auto-suspend; tune auto-suspend per workload.",
    tip: "Asleep again. About 1.27 credits for the morning.",
    decode: {
      parts: [{ name: "Runtime", share: 50, fields: [
        f("Resumed", "09:00:01", "Step 8.", true),
        f("Suspended", "09:19:01", "600 s after the last real query ended.", true),
        f("Busy", "about 3.1 s", "Only steps 9 to 12 and 18 used compute.", true)
      ] }, { name: "Bill", share: 50, fields: [
        f("Credits", "1,140 s × 4/h ÷ 3,600 = 1.27", "Per second after the first minute.", true),
        f("E.G. cost", "about 3.80 USD at 3 USD per credit", "Your price depends on contract and edition.", true),
        f("Idle share", "over 99%", "The lever is auto-suspend, not warehouse size.", true)
      ] }],
      raw: "SELECT warehouse_name, start_time, end_time, credits_used\nFROM   SNOWFLAKE.ACCOUNT_USAGE.WAREHOUSE_METERING_HISTORY\nWHERE  warehouse_name = 'BI_WH'\n  AND  start_time >= '2026-11-19 09:00:00'\nORDER  BY start_time;\n\nWAREHOUSE_NAME  START_TIME  END_TIME  CREDITS_USED\nBI_WH           09:00       10:00     1.27   (E.G.; rows are hourly)"
    }
  });

  function SQLref() { return window.COURSE.modules.m1.code; }
})();
