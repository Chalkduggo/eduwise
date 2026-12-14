/* ===== Module 1 steps 9-16 (part D) ===== */
(function () {
  var S = window.COURSE.modules.m1.steps, MIN = 60000, H = 3600000;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 9, from: "driver", to: "execB", type: "req", ms: 40, info: "DAG scheduler: 2 stages · stage 1 = 328 tasks, sent to 12 slots",
    caption: "The DAG scheduler cuts job 0 into two stages at the shuffle. Stage 1 has 328 tasks, one per 128 MB file split. The task scheduler sends the first 12 to the 12 free cores.",
    why: "A stage is a run of work that needs no data from other partitions. The moment rows must regroup by key, the stage has to end and wait for all its tasks.",
    deep: "Job → stages → tasks. A job is everything one action needs. Stages are split at wide dependencies (shuffles). Inside a stage, narrow operations are pipelined: one task reads its partition and runs scan, filter, compute net, broadcast join and partial aggregate in a single pass, row by row, with no intermediate tables. The number of tasks equals the number of partitions: for files about one per spark.sql.files.maxPartitionBytes (128 MB); for shuffles spark.sql.shuffle.partitions (200), adjusted by AQE. 328 tasks on 12 slots run in about 28 waves. Spark prefers to schedule a task where its data is (data locality), though with cloud object storage every read is remote anyway.",
    say: "One action is one job, split into stages at shuffles; each stage runs one task per partition across the available cores.",
    tip: "Job 0 = 2 stages. Stage 1 = 328 tasks.",
    decode: {
      parts: [{ name: "Job 0", share: 50, fields: [
        f("Stage 1", "328 tasks · scan → filter → join → partial agg → shuffle write", "All narrow steps fused into one pass per partition."),
        f("Stage 2", "200 tasks planned (AQE will shrink it)", "Shuffle read → final aggregate → write.")
      ] }, { name: "Scheduling", share: 50, fields: [
        f("Slots", "12 (3 executors × 4 cores)", "At most 12 tasks run at once."),
        f("Waves", "about 28 (328 / 12)", "When a task finishes, the next one starts on that core.", true),
        f("Why 328", "41 GB / 128 MB per split", "File size and maxPartitionBytes decide the count, not your code.", true)
      ] }],
      raw: "INFO DAGScheduler: Got job 0 (parquet at daily_revenue.py:21) with 328 output partitions\nINFO DAGScheduler: Final stage: ResultStage 2 (parquet at daily_revenue.py:21)\nINFO DAGScheduler: Parents of final stage: List(ShuffleMapStage 1)\nINFO DAGScheduler: Submitting 328 missing tasks from ShuffleMapStage 1\nINFO TaskSchedulerImpl: Adding task set 1.0 with 328 tasks"
    }
  });

  S.push({
    n: 10, from: "lake", to: "execA", type: "hit", ms: 222000, info: "Stage 1 · 328 tasks read 7.4 of 41 GB (5 of 22 columns) · about 8 s each",
    caption: "Every task reads its 128 MB file split, but only the 5 needed columns, about 23 MB, and runs scan, filter, net, join and partial sum in one pass. 328 tasks finish in about 3.7 minutes.",
    why: "This is where the parallelism pays off: 12 cores each chew through their own slice, and nobody waits for anybody until the stage ends.",
    deep: "Each task is a thread on an executor core running compiled code for the whole stage. Of 310 M lines, about 92% are paid. Typical task metrics: input 23 MB, records read about 945,000, duration 6 to 10 s. In the Spark UI's stage page, look at the task duration summary: if the median is 8 s and the max is 9 s, the stage is healthy. If the max is 10 times the median, you have skew or a slow machine (the 'Old cluster config' replay). Filtering early and reading few columns from Parquet are the cheapest speed-ups in all of Spark.",
    say: "In the stage view I compare median and max task time: a balanced stage has them close; a long tail means skew.",
    tip: "The real work: 12 cores, 328 slices, 3.7 minutes.",
    decode: {
      parts: [{ name: "Input", share: 35, fields: [
        f("Bytes read", "7.4 GB of 41 GB", "Columnar pruning. CSV or JSON would have to read all 41 GB.", true),
        f("Records", "310 M lines in, 285 M paid", "The filter keeps about 92%.", true)
      ] }, { name: "Per task", share: 35, fields: [
        f("Median duration", "8 s", "Healthy and even across tasks.", true),
        f("Max duration", "9 s", "Close to the median: no skew.", true),
        f("Spill", "0 B", "Everything fitted in memory. Spill means data overflowed to disk, a sign of too-big partitions.")
      ] }, { name: "Stage", share: 30, fields: [
        f("Wall time", "about 3.7 min", "28 waves × about 8 s.", true),
        f("CPU busy", "about 95% on all 12 cores", "The cluster is used well.", true)
      ] }],
      raw: "Stage 1 (ShuffleMapStage) · 328/328 tasks · 3.7 min\nInput: 7.4 GiB / 310,112,904 records\nShuffle write: 5.1 MiB / 104,960 records\n\nSummary metrics   Min    25th   Median  75th   Max\nDuration          6 s    7 s    8 s     8 s    9 s\nInput size        19 MB  22 MB  23 MB   24 MB  25 MB\nGC time           0.1 s  0.2 s  0.2 s   0.3 s  0.5 s"
    }
  });

  S.push({
    n: 11, from: "execB", to: "shuffle", type: "write", ms: 2500, info: "Partial aggregate → shuffle write · 285 M rows become 104,960 · 5.1 MB",
    caption: "Before anything crosses the network, each task has already summed its own rows by region and category. Each of the 328 tasks writes at most 320 subtotals to local shuffle files, split by which stage-2 partition will need them.",
    why: "The shuffle is the expensive part of most Spark jobs: disk writes, network transfer, then disk reads. Shrinking what is shuffled is the biggest single lever you have.",
    deep: "A shuffle has two halves. Shuffle write (end of stage 1): each task hashes every row's key (region, category) to pick a target partition, and writes the rows into one sorted file per task plus an index. Shuffle read (start of stage 2): each task fetches its piece from every map task's file, across the network. Because sum and count can be combined, Spark adds a partial aggregate before the shuffle (like a combiner in MapReduce), so 285 M rows become 328 × 320 = 104,960 subtotals. Without that, all 285 M rows (several GB) would be shuffled. Shuffle files stay on the executors' disks, which is also what lets a failed stage 2 retry without redoing stage 1.",
    say: "groupBy causes a shuffle, but Spark does a map-side partial aggregation first, so only subtotals move; joins and distinct on high-cardinality keys are where shuffles stay big.",
    tip: "Subtotals first, then a small shuffle.",
    predict: { question: "Every task has summed its own rows by region and category before the shuffle. Roughly how much data now crosses the network?",
      options: ["About 41 GB, the whole table", "About 7.4 GB, the columns that were read", "About 5 MB of subtotals"], answer: 2,
      explain: "About 5 MB. 8 regions × 40 categories = 320 keys, and each of 328 tasks sends at most 320 subtotals: about 105,000 small rows. Partial aggregation is why groupBy on a low-cardinality key is cheap. A join of two big tables, or a groupBy on order_id, would shuffle far more." },
    decode: {
      parts: [{ name: "Before", share: 35, fields: [
        f("Rows per task", "about 870,000 paid lines", "After filter and join.", true),
        f("Keys per task", "up to 320 (8 regions × 40 categories)", "Partial sums are kept in an in-memory hash map.", true)
      ] }, { name: "Written", share: 40, fields: [
        f("Rows", "104,960 subtotals", "328 tasks × 320 keys.", true),
        f("Bytes", "5.1 MB in total", "Compared with 7.4 GB read. The shuffle is tiny here.", true),
        f("Layout", "1 data file + 1 index file per task", "Target partition chosen by hash(region, category) mod 200.")
      ] }, { name: "Where", share: 25, fields: [
        f("Location", "local disk of each executor", "Not the lake. If an executor dies, its shuffle files are lost too.")
      ] }],
      raw: "Exchange hashpartitioning(region, category, 200)\n  shuffle records written: 104,960\n  shuffle bytes written:   5.1 MiB\n  shuffle write time:      0.4 s\n\n# partial row example (task 117)\nregion=East  category=Grocery  partial_sum(net)=1,842,310.55  partial_count=10,877"
    }
  });

  S.push({
    n: 12, from: "shuffle", to: "execC", type: "req", ms: 1200, info: "Stage 2 · AQE coalesces 200 shuffle partitions → 1 · fetch 5.1 MB",
    caption: "Stage 2 should have 200 tasks, the default shuffle partition count. Adaptive Query Execution sees that the whole shuffle is only 5.1 MB and merges it into one partition, so a single task on Executor 3 fetches every subtotal.",
    why: "200 tasks for 5 MB would be 200 tiny tasks and 200 tiny output files. AQE uses real sizes, measured after stage 1, to fix the plan while the job runs.",
    deep: "AQE (spark.sql.adaptive.enabled, on by default since Spark 3.2) re-optimises at each stage boundary. Its three main tricks: coalesce small shuffle partitions toward spark.sql.adaptive.advisoryPartitionSizeInBytes (64 MB by default), switch a sort-merge join to a broadcast join when one side turns out small, and split skewed partitions in joins. Without AQE you would tune spark.sql.shuffle.partitions by hand for each job, which most old Spark code still does. In Lab 1 you will see the same thing: 8 shuffle partitions become 1.",
    say: "AQE re-plans at shuffle boundaries using runtime statistics: it coalesces partitions, converts joins to broadcast, and handles skewed joins.",
    tip: "AQE: 200 planned partitions, 1 actually needed.",
    decode: {
      parts: [{ name: "Before AQE", share: 40, fields: [
        f("Planned", "200 partitions", "spark.sql.shuffle.partitions default."),
        f("Average size", "about 26 KB each", "Far too small. Each task has overhead of a few milliseconds plus a file.", true)
      ] }, { name: "After AQE", share: 60, fields: [
        f("Actual", "1 partition", "Target is about 64 MB, and the whole shuffle is 5.1 MB.", true),
        f("Shuffle read", "5.1 MB from 328 map outputs", "One task fetches its piece from every stage-1 task."),
        f("Plan line", "AQEShuffleRead coalesced", "Shows in explain() after the job runs (isFinalPlan=true).")
      ] }],
      raw: "AdaptiveSparkPlan isFinalPlan=true\n+- == Final Plan ==\n   HashAggregate(keys=[region, category], functions=[sum(net), count(1)])\n   +- AQEShuffleRead coalesced\n      +- ShuffleQueryStage 0\n         +- Exchange hashpartitioning(region, category, 200)\n            ...\n\nStage 2 (ResultStage) · 1/1 tasks · shuffle read 5.1 MiB / 104,960 records"
    }
  });

  S.push({
    n: 13, from: "execC", to: "gold", type: "write", ms: 1400, info: "Final aggregate · write 320 rows · 1 Parquet file · overwrite dt=2026-11-18",
    caption: "The stage-2 task adds up the 328 subtotals for each of the 320 region and category pairs and writes one Parquet file to gold/daily_revenue/dt=2026-11-18, replacing whatever was there.",
    why: "Writing with mode('overwrite') to the day's own folder makes the job safe to rerun: a retry or a rerun next week replaces the day instead of adding to it.",
    deep: "Each write task produces one file, so the number of output files equals the number of partitions in the last stage. That is why AQE's coalescing also protects you from the small-files problem. Spark writes to a temporary folder and commits by moving files at the end, so readers do not see half a day; table formats like Delta Lake make that commit truly atomic and add MERGE and time travel (Module 8). Careful: mode('overwrite') on a table root, not a day folder, replaces the whole table unless you set spark.sql.sources.partitionOverwriteMode=dynamic.",
    say: "I write each run's output to its own partition with overwrite, so retries and backfills are idempotent; on a partitioned table I use dynamic partition overwrite or a Delta replaceWhere.",
    tip: "320 rows, 1 file, rerun-safe overwrite.",
    decode: {
      parts: [{ name: "Output", share: 50, fields: [
        f("Rows", "320", "8 regions × 40 categories. 310 M lines in, 320 rows out.", true),
        f("Files", "1 × about 18 KB", "One per final partition.", true),
        f("Path", "gold/daily_revenue/dt=2026-11-18/", "One folder per day.", true)
      ] }, { name: "Write mode", share: 50, fields: [
        f("mode", "overwrite", "Replace the target. Other modes: append (adds, not rerun-safe), ignore, error (the default: fail if it exists)."),
        f("Commit", "write to _temporary, then move", "Readers never see a half-written day. A _SUCCESS marker file is written at the end.")
      ] }],
      raw: "gold/daily_revenue/dt=2026-11-18/\n  _SUCCESS\n  part-00000-3f9c...-c000.snappy.parquet   18.4 KB\n\nregion | category  | net_revenue      | lines\nNorth  | Grocery   |   61,904,118.20  | 4,882,310\nEast   | Apparel   |   38,220,904.75  | 1,201,877\n... 318 more rows (E.G. figures)"
    }
  });

  S.push({
    n: 14, from: "execC", to: "driver", type: "resp", ms: 80, info: "Task results + commit · job 0 SUCCEEDED in 3.8 min",
    caption: "Executor 3 reports success. The driver commits the write and marks job 0 as succeeded, 3.8 minutes after the action started.",
    why: "Only status and tiny metadata travel back to the driver. The data went from the lake to executors to the lake, never through your script.",
    deep: "Task results going to the driver are small for a write (file names and statistics). For collect(), take() or toPandas(), the results are the rows themselves, which is how big collects run the driver out of memory (spark.driver.maxResultSize, 1 GB by default, is the safety limit). The Spark UI keeps the job's DAG, stage timings and SQL plan; on managed platforms the history stays after the cluster shuts down.",
    say: "In a well-shaped job only metadata returns to the driver; data flows storage → executors → storage.",
    tip: "Done. Only status came back to the driver.",
    decode: {
      parts: [{ name: "Job 0", share: 60, fields: [
        f("Status", "SUCCEEDED", "Every task in both stages finished."),
        f("Duration", "3.8 min", "Planning 0.6 s, broadcast 1 s, stage 1 3.7 min, stage 2 2.6 s.", true),
        f("Tasks", "329 (328 + 1)", "Plus one small job for the broadcast.", true)
      ] }, { name: "Returned", share: 40, fields: [
        f("To driver", "a few KB of commit metadata", "Never the rows."),
        f("Spark UI", "SQL / DataFrame tab shows the final plan", "With real row counts on every operator.")
      ] }],
      raw: "INFO DAGScheduler: ResultStage 2 (parquet at daily_revenue.py:21) finished in 2.6 s\nINFO DAGScheduler: Job 0 finished: parquet at daily_revenue.py:21, took 228.4 s\nINFO FileFormatWriter: Write Job 6a1d... committed. Elapsed time: 212 ms."
    }
  });

  S.push({
    n: 15, from: "driver", to: "script", type: "resp", ms: 300, info: "spark.stop() · executors released · exit code 0",
    caption: "The script's last line stops the session. Executors are released back to the cluster manager, and the scheduler sees exit code 0 at about 02:04:30.",
    why: "Idle executors cost money on a cloud cluster. A job should finish and hand its machines back.",
    deep: "Exit code 0 tells the scheduler (Airflow, Databricks Workflows, Fabric pipelines) that the run succeeded, so downstream tasks such as the Power BI refresh can start. If any action had thrown an exception, the script would exit non-zero and the scheduler would retry or alert. On shared notebooks you normally do not call spark.stop(), because the platform manages the session.",
    say: "Jobs should release resources on completion and signal success or failure through the exit code to the orchestrator.",
    tip: "Release the cluster. Tell the scheduler: success.",
    decode: {
      parts: [{ name: "Finish", share: 100, fields: [
        f("Ended", "about 02:04:30", "Start-up 44 s plus job 3.8 min.", true),
        f("Exit code", "0", "Success. Downstream tasks may run."),
        f("Cost", "3 executors × about 5 min", "Pay-per-use clusters bill this time; a forgotten interactive cluster bills all night.", true)
      ] }],
      raw: "INFO SparkContext: Successfully stopped SparkContext\nINFO ShutdownHookManager: Shutdown hook called\n[scheduler] daily_revenue ds=2026-11-18 · success · 4 min 30 s"
    }
  });

  S.push({
    n: 16, from: "gold", to: "bi", type: "resp", at: 3.5 * H, ms: 1800, info: "05:30 · Power BI refresh reads 320 rows · 'Daily net revenue' updated",
    caption: "At 05:30 Power BI's scheduled refresh reads the 320 rows for 18 November. When the regional managers open the dashboard at 09:00, every bar comes from this job.",
    why: "The consumer only ever sees the small gold table. Spark did the heavy lifting overnight so the dashboard query takes a second, not an hour.",
    deep: "Import-mode Power BI copies the rows in; DirectQuery or Direct Lake (Fabric) reads the table where it lives. Either way, pre-aggregating with Spark keeps the semantic model small and fast. If the job had failed, the refresh would show yesterday's data: that is why the orchestrator should alert on freshness, not only on failure.",
    say: "Spark produces small, modelled gold tables; BI tools query those, not the raw lines.",
    tip: "320 rows feed the morning dashboard.",
    decode: {
      parts: [{ name: "Refresh", share: 100, fields: [
        f("Rows read", "320 for the day", "Tiny compared with 310 M lines.", true),
        f("Refresh time", "about 2 s", "The work was done by Spark at 02:00.", true),
        f("Mode", "Import (or Direct Lake in Fabric)", "Both read the gold table, not the lake's raw lines.", true)
      ] }],
      raw: "SELECT region, category, net_revenue, lines\nFROM gold.daily_revenue\nWHERE dt = '2026-11-18'\n-- 320 rows · 1.8 s"
    }
  });
})();
