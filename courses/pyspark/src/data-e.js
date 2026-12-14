/* ===== Module 1: failures, practice, mistakes, interview (part E) ===== */
(function () {
  var M = window.COURSE.modules.m1, MIN = 60000, H = 3600000;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }
  function dec(raw, fields) { return { parts: [{ name: "In this variant", share: 100, fields: fields }], raw: raw }; }

  M.failures = [
    { id: "none", label: "Healthy job", note: "" },
    { id: "collect", label: "toPandas() on the big table", killNodes: [],
      note: "A colleague who knows pandas better 'simplifies' the job: join the lines to stores in Spark, then pull everything into pandas and group there. The new line is pdf = orders.filter(...).join(stores, 'store_id').toPandas().",
      fix: "Fix: let Spark do the heavy work and bring back only the small result. Aggregate first, then collect: daily.toPandas() returns 320 rows. If you need pandas logic on big data, use a pandas UDF or applyInPandas on the executors (Module 7), or write the result and read it from the lake. Never just raise spark.driver.maxResultSize: the 1 GB limit protects an 8 GB driver; the next failure is a driver out-of-memory crash.",
      patch: {
        5: { info: "filter · join  →  plan grows (no groupBy any more)", caption: "The transformations are now only filter and join. The grouping is planned to happen later, in pandas, on the driver.",
             why: "Moving the groupBy out of Spark means Spark can no longer shrink the data before it leaves the executors.", tip: "No aggregation in Spark." },
        6: { info: "ACTION toPandas() · job 0 · collect every row to the driver", caption: "toPandas() is an action. It asks for every row, all 23 columns, to be sent to the driver and turned into one pandas DataFrame.",
             why: "Catalyst can still prune and push filters, but a query that asks for all rows and all columns leaves it nothing to save.", tip: "Every row, to one machine.",
             decode: dec("pdf = (orders.filter(F.col(\"status\") == \"paid\")\n         .join(stores, \"store_id\")\n         .toPandas())          # <- action: collect to driver\n\nresult = pdf.groupby([\"region\", \"category\"])[\"net\"].sum()",
               [f("Rows requested", "about 285 M", "Every paid line.", true), f("Columns", "23 (22 + region)", "No pruning possible: you asked for everything."), f("Destination", "the 8 GB driver", "One machine, while 3 × 16 GB executors sit idle.", true)]) },
        7: null, 8: null,
        9: { info: "1 stage · 328 tasks · results go straight to the driver", caption: "There is no shuffle any more, so the job has one stage of 328 tasks. Each task's output, its share of the rows, is returned to the driver.", why: "The executors still read in parallel, but every result funnels into one process.", tip: "One stage, one funnel." },
        10: [
          { from: "lake", to: "execA", type: "hit", ms: 40000, info: "Tasks read all 22 columns: about 125 MB per task",
            caption: "Each task now reads every column of its split, because the result needs every column, and serialises its rows to send to the driver.", why: "Reading all columns from Parquet loses the columnar advantage.", tip: "Full width read." },
          { from: "execA", to: "driver", type: "fail", ms: 9000, info: "After 14 tasks: 1,026 MB of results > spark.driver.maxResultSize (1 GB) · job aborted",
            caption: "After only 14 of 328 tasks, the serialised results already pass 1 GB. The driver refuses to take more and aborts the job. The full result would be well over 40 GB in pandas, five times the driver's memory.",
            why: "maxResultSize is a guard rail. Without it, the driver would run out of memory and the whole application would die.", tip: "Driver limit hit after 4% of the data.",
            decode: dec("org.apache.spark.SparkException: Job aborted due to stage failure:\nTotal size of serialized results of 14 tasks (1026.4 MiB) is bigger than\nspark.driver.maxResultSize (1024.0 MiB)",
              [f("Error", "Total size of serialized results ... is bigger than spark.driver.maxResultSize", "The exact text to recognise in logs."), f("Limit", "1 GB (default)", "Raising it only moves the crash to java.lang.OutOfMemoryError on the driver."), f("Real fix", "aggregate before collecting", "daily.toPandas() is 320 rows.")]) }
        ],
        11: null, 12: null, 13: null,
        14: { from: "driver", to: "script", type: "fail", ms: 200, info: "Py4JJavaError in toPandas() · script exits with code 1",
              caption: "The exception reaches your Python code on the toPandas() line. The script crashes and exits with code 1. Nothing was written to gold.", why: "Errors surface at the action, not at the line that caused the design problem.", tip: "Crash at the action." },
        15: { from: "driver", to: "cm", type: "fail", ms: 3 * 5 * MIN, info: "Scheduler retries 3 times · same error each time",
              caption: "The scheduler retries three times, each one paying start-up and reading again, and each one fails the same way.", why: "Retries help with flaky machines, never with a design that cannot fit.", tip: "Retries cannot fix it." },
        16: { type: "fail", info: "05:30 · refresh finds no 18 Nov data · dashboard shows the day before",
              caption: "At 05:30 Power BI refreshes and finds no new partition. Regional managers see 17 November's numbers labelled as the latest. Someone notices at 10:00.", why: "A failed job is bad; a dashboard that silently shows stale data is worse. Alert on freshness.", tip: "Stale dashboard." }
      } },
    { id: "lost", label: "Executor lost mid-stage", killNodes: ["execB"],
      note: "The cluster runs its executors on cheaper spot (preemptible) machines. At 02:02, about two thirds of the way through stage 1, the cloud provider takes Executor 2's machine back.",
      fix: "Nothing is wrong with the code: Spark recovered by recomputing the lost partitions from lineage, and the overwrite write kept the result correct. To harden it: keep the driver on an on-demand machine (losing the driver kills the job), allow headroom in the 02:00 to 05:30 window, consider graceful decommissioning (spark.decommission.enabled) so shuffle files are migrated before a spot machine leaves, and make sure every write is rerun-safe.",
      patch: {
        3: { to: "execA", info: "3 executors started (Executor 2 on a spot machine)" },
        9: { to: "execA" },
        10: [
          { from: "lake", to: "execA", type: "hit", ms: 150000, info: "Stage 1 runs normally · 210 of 328 tasks done",
            caption: "Stage 1 starts as usual on all 12 cores. After 2.5 minutes, 210 tasks have finished, about 70 of them on Executor 2, whose shuffle output sits on that machine's disk.", why: "So far so good. Note where the finished work is stored.", tip: "Two thirds done." },
          { from: "execB", to: "driver", type: "fail", ms: 120000, info: "Executor 2 lost: no heartbeat for 120 s · 4 running tasks fail · its shuffle files are gone",
            caption: "The spot machine disappears. The driver hears nothing for 120 seconds (spark.network.timeout), then marks Executor 2 lost. Its 4 running tasks failed, and the shuffle files of the 70 tasks it had finished are gone with its disk.",
            why: "Machines fail all the time at scale. What matters is what the engine does next.", tip: "A worker vanishes.",
            decode: dec("WARN HeartbeatReceiver: Removing executor 1 with no recent heartbeats: 120023 ms exceeds timeout 120000 ms\nERROR TaskSchedulerImpl: Lost executor 1 on 10.2.4.12: Executor heartbeat timed out\nWARN TaskSetManager: Lost task 214.0 in stage 1.0 (TID 216): ExecutorLostFailure\nINFO DAGScheduler: Shuffle files lost for executor: 1 (epoch 3)",
              [f("Detected after", "120 s", "spark.network.timeout default.", true), f("Lost", "4 running tasks + 70 finished map outputs", "Finished work is lost too, because shuffle files live on the executor's local disk.", true), f("Slots left", "8", "2 executors × 4 cores.")]) },
          { from: "driver", to: "execA", type: "req", ms: 50, info: "Resubmit 4 failed + 70 lost tasks · lineage says how to rebuild them",
            caption: "The driver does not panic. Each partition's lineage, read this split, filter, join, partial sum, is in the plan, so it simply queues those 74 tasks again on the two healthy executors.",
            why: "This is why Spark does not need to copy data for safety: it can always recompute a lost partition from its inputs.", tip: "Recompute from lineage." },
          { from: "lake", to: "execC", type: "hit", ms: 192000, info: "192 remaining tasks on 8 slots · about 3.2 min",
            caption: "Executors 1 and 3 work through the 118 tasks that had not finished plus the 74 being redone: 192 tasks on 8 slots, about 24 waves of 8 seconds.", why: "Slower, but correct. Fault tolerance costs time, not data.", tip: "Slower, still correct." }
        ],
        11: { from: "execA", info: "Partial aggregate → shuffle write · same 104,960 subtotals · 5.1 MB" },
        14: { info: "Task results + commit · job 0 SUCCEEDED in 7.8 min (was 3.8)", caption: "The job succeeds 7.8 minutes after the action instead of 3.8. The 320 rows are exactly the same as on a healthy night.", why: "Recompute plus an idempotent overwrite gives the same answer however many tasks had to be retried.", tip: "Same result, 4 minutes later." }
      } },
    { id: "skew", label: "Old cluster config + skewed key", killNodes: [],
      note: "The job is moved to an old shared cluster whose settings were copied from a 2019 setup: spark.sql.autoBroadcastJoinThreshold = -1 (never broadcast) and spark.sql.adaptive.enabled = false. Also, every online order uses one virtual store, store_id 9001: 41% of all lines.",
      fix: "Fix: remove the legacy settings so AQE is on (default since Spark 3.2; its skew-join handling splits the giant partition) and broadcasting works, or hint it: orders.join(F.broadcast(stores), 'store_id'). Then the big table is never shuffled by store_id at all. When skew remains in a shuffle you cannot avoid, salt the hot key (add a random 0 to N suffix, aggregate twice). Always check the stage's task summary: max time far above the median is the signature of skew.",
      patch: {
        6: { info: "ACTION write · Catalyst picks SortMergeJoin · 3 stages", caption: "Broadcast is switched off, so Catalyst must use a sort-merge join: shuffle both orders and stores by store_id into 200 partitions, sort each, then merge. With AQE off, the 200 is fixed.",
             why: "The plan now moves every paid line across the network just to line up join keys with a 1,200-row table.", tip: "Sort-merge join: shuffle both sides.",
             decode: dec("+- SortMergeJoin [store_id], [store_id], Inner\n   :- Sort [store_id ASC]\n   :  +- Exchange hashpartitioning(store_id, 200)      <- shuffle the big side\n   :     +- Filter (status = paid)\n   :        +- FileScan parquet [store_id,category,amount,discount,status]\n   +- Sort [store_id ASC]\n      +- Exchange hashpartitioning(store_id, 200)\n         +- FileScan parquet [store_id,region]",
               [f("Join", "SortMergeJoin", "Used when neither side may be broadcast."), f("Exchanges", "3 (orders, stores, then groupBy)", "Three shuffles instead of one."), f("AQE", "off", "Nothing will re-plan or split skewed partitions.")]) },
        7: null, 8: null,
        9: { info: "DAG scheduler: 4 stages · 328 scan tasks, 1 stores task, 200 join tasks, 200 aggregate tasks" },
        11: { info: "Shuffle write 7.1 GB: every paid line, keyed by store_id", ms: 25000, caption: "No partial aggregate can happen before a join, so every one of 285 M paid lines is written to shuffle files, hashed by store_id. 7.1 GB instead of 5 MB.",
              why: "Shuffling the big side of a join is often the single most expensive thing a Spark job does.", tip: "7.1 GB shuffle." },
        12: [
          { from: "shuffle", to: "execC", type: "req", ms: 70000, info: "Join stage · 199 of 200 tasks finish in about 4 s each",
            caption: "The join stage runs 200 tasks. 199 of them get about 21 MB of rows each and finish in seconds.", why: "Hashing spreads keys evenly only if the rows are spread evenly across keys.", tip: "199 quick tasks." },
          { from: "shuffle", to: "execC", type: "fail", ms: 34 * MIN, info: "Task 113 (store_id 9001) gets 2.9 GB, 41% of all rows · spills about 9 GB to disk · 34 min",
            caption: "All 117 M online lines share store_id 9001, so they hash to the same partition. One task receives 2.9 GB, cannot sort it in memory, spills to disk, and runs for 34 minutes while 11 cores sit idle.",
            why: "A stage ends only when its slowest task ends. One hot key turned a 4-minute job into a 40-minute one.", tip: "One straggler holds everyone up.",
            decode: dec("Stage 4 · 200/200 tasks · 35.2 min\nSummary metrics   Min    Median  75th   Max\nDuration          2 s    4 s     5 s    34 min\nShuffle read      9 MB   21 MB   24 MB  2.9 GB\nSpill (disk)      0 B    0 B     0 B    9.1 GB",
              [f("Median task", "4 s", "Normal.", true), f("Max task", "34 min", "About 500 times the median: classic skew.", true), f("Hot key", "store_id 9001 (online)", "41% of lines in one partition.", true), f("Spill", "about 9 GB", "Data that did not fit in the task's memory and went to disk.", true)]) }
        ],
        13: { info: "Aggregate shuffle, then write · 200 tiny files (AQE off)", caption: "After another shuffle for the groupBy, 200 tasks write 200 files of about 100 bytes each for 320 rows. Without AQE nothing coalesces them.",
              why: "Small files make every later read slower. Here they are a symptom of the fixed 200 shuffle partitions.", tip: "200 files for 320 rows." },
        14: { info: "Job 0 SUCCEEDED in 38 min (was 3.8)", caption: "The job succeeds, ten times slower than on the modern config. The numbers are right; the cost and the risk are not.", why: "On Black Friday, with three times the online lines, the same straggler would push the job past the 05:30 refresh.", tip: "Correct but 10× slower." }
      } }
  ];

  M.practice = [
    { level: "Easy", task: "For each line, say transformation or action, and how many jobs run in total: (1) df = spark.read.parquet(p)  (2) paid = df.filter(\"status = 'paid'\")  (3) print(paid.count())  (4) by_region = paid.groupBy('region').count()  (5) by_region.show()  (6) by_region.write.mode('overwrite').parquet(q)",
      hint1: "Ask of each line: does Python need a value back, or does something get written? If yes, it is an action.",
      hint2: "count(), show() and write are actions. read is lazy (it may run a tiny metadata job).",
      solution: "Transformations: 2 and 4 (and 1 is lazy). Actions: 3, 5 and 6. So at least 3 jobs (with AQE you may see a few extra small jobs in the UI, one per stage). Each action re-reads and re-filters from the files, because nothing is cached: the filter in line 2 runs three times.",
      why: "Knowing which lines start work is how you predict cost and spot accidental recomputation." },
    { level: "Medium", task: "A job reads 120 GB of Parquet. Splits are 128 MB. The cluster has 5 executors with 4 cores each, and each scan task takes about 10 s. (a) How many scan tasks? (b) How long does the scan stage take? (c) What happens to (b) if you double the executors? (d) What if the data was one 120 GB gzip CSV file?",
      hint1: "Tasks = size / split size. Slots = executors × cores. Waves = tasks / slots.",
      hint2: "A gzip file cannot be split: one file, one task.",
      solution: "(a) 120 GB / 128 MB = 960 tasks. (b) 20 slots, 48 waves × 10 s = 8 min. (c) 40 slots, 24 waves, about 4 min: the scan scales almost linearly until something else (storage throughput, the shuffle) becomes the bottleneck. (d) gzip is not splittable, so the whole file is one partition and one task on one core, for hours, however big the cluster. Store data as Parquet in many files of 128 MB to 1 GB, or repartition right after reading.",
      why: "Back-of-envelope sizing is a favourite interview question and the first thing you do when a job is slow." },
    { level: "Interview", task: "'Walk me through what happens when you run df.groupBy(\"region\").agg(F.sum(\"amount\")).show() on a cluster.' Give a 90-second answer.",
      hint1: "Driver, plan, action, job, stages, tasks, shuffle, result.",
      hint2: "Mention partial aggregation and why show() is safe here.",
      solution: "groupBy and agg are lazy and only extend the logical plan. show() is an action, so the driver runs Catalyst: it resolves columns, prunes to region and amount, pushes any filters into the scan and creates a physical plan with a partial HashAggregate, an Exchange hash-partitioned on region, and a final HashAggregate. The DAG scheduler cuts it at the Exchange into two stages. Stage 1 runs one task per input partition on the executors: read the columns, sum per region locally, write shuffle files. Stage 2 tasks fetch the subtotals for their regions, add them up, and since show() only needs 20 rows, those few rows are sent back to the driver and printed. With AQE, the 200 shuffle partitions are coalesced because the subtotals are tiny.",
      why: "This one answer proves you understand laziness, the driver/executor split, stages and shuffles." },
    { level: "Debug", task: "This 'monthly report' takes 45 minutes on 9 regions:  for r in regions:  total = df.filter(F.col('region') == r).agg(F.sum('amount')).collect()[0][0];  print(r, total)  where df = spark.read.parquet(big_path).withColumn('amount', parse_amount('raw')). What is wrong, how do you prove it, and how do you fix it?",
      hint1: "How many actions run inside the loop?",
      hint2: "Open the Spark UI Jobs tab and count jobs and input bytes.",
      solution: "Each loop iteration is an action, so the job reads and parses the whole dataset 9 times (the UI shows 9 or more jobs, each with the full input size). Fix with one pass: totals = df.groupBy('region').agg(F.sum('amount').alias('total')).collect() and loop over the 9 small rows in Python. If you truly need several different actions on the same expensive DataFrame, df.cache() it once, trigger it, and unpersist() at the end.",
      why: "Python loops around Spark actions are the most common 'my job is slow' cause in real codebases." },
    { level: "Mini-project", task: "Mini-project 1 (keep it, every module builds on it): pick one SQL query or Power BI dataset you build at work on a large table. Write it as a PySpark script skeleton (read, filter, join, group, write). Then mark each line T (transformation) or A (action), say how many jobs and stages it would have and where every shuffle is, and estimate the scan tasks from the table's size. Acceptance: exactly one action that writes the output, no collect() or toPandas() on unaggregated data, and every join marked broadcast or shuffle with a reason.",
      hint1: "Start from the output table and its grain: one row per what?",
      hint2: "A small dimension (under about 10 MB) is a broadcast; two big tables mean a shuffle on the join key.",
      solution: "No single answer. Send it to me in chat and I will review it against the acceptance criteria. In Module 2 you will add an explicit schema and proper write modes; in Module 3 you will tune its joins.",
      why: "Turning your own SQL into Spark is exactly the move from BI developer to data engineer, and a strong interview story." }
  ];

  M.mistakes = [
    { m: "Calling collect() or toPandas() on a large DataFrame.", fix: "Aggregate or limit in Spark first; write big results to storage. Collect only small results." },
    { m: "Thinking a fast notebook cell means the work is done.", fix: "Transformations are lazy. The cost appears at the next action. Time the action, not the definition." },
    { m: "Putting count() or show() everywhere to debug a pipeline.", fix: "Each one is a full job. Use explain(), a sample (limit, sample) or one final check; remove debug actions from production code." },
    { m: "Looping in Python over values and running a Spark action per value.", fix: "Express it as one groupBy, join or window. One job instead of N." },
    { m: "Reusing an expensive DataFrame in several actions without caching.", fix: "cache() or persist() it once, trigger it, unpersist() when done. Do not cache everything by habit." },
    { m: "Leaving spark.sql.shuffle.partitions at 200 with AQE off, or copying old configs blindly.", fix: "Keep AQE on (the default since 3.2). Review legacy settings; aim for about 100 to 200 MB per partition." },
    { m: "Using Spark for a 500 MB file.", fix: "Use pandas, Polars or DuckDB on one machine. Spark's start-up and coordination costs dominate small data." },
    { m: "Writing with mode('append') in a daily job.", fix: "Overwrite the day's partition (or MERGE with Delta) so reruns do not double count." }
  ];

  M.daily = [
    { p: "A job that used to take 5 minutes now takes 50.", fix: "Open the Spark UI: find the slowest stage, compare max and median task time (skew), check shuffle read and write sizes and spill, then compare the SQL plan with last week's (a broadcast that became a sort-merge join is common when a 'small' table grows)." },
    { p: "The driver crashes with OutOfMemoryError or a maxResultSize error.", fix: "Search for collect(), toPandas(), take(big n) or a broadcast of a large table. Aggregate before collecting or write the result out instead." },
    { p: "A colleague asks why their 3-line PySpark cell takes 0.1 s but the next .show() takes 6 minutes.", fix: "Explain laziness: the first cell built a plan; show() ran the whole thing. Suggest explain() to see what will run." }
  ];

  M.spoken60 = "PySpark is the Python API for Apache Spark, a distributed engine that splits data into partitions and processes them in parallel. A Spark application has one driver and many executors. The driver runs my script, builds a plan from my DataFrame code, lets the Catalyst optimiser prune columns, push filters into the scan and choose join strategies, and then schedules the work. Executors are the worker processes; each core runs one task on one partition. Transformations like filter, join and groupBy are lazy and only build the plan; actions like count, show, collect and write start a job. The scheduler cuts each job into stages at shuffle boundaries: narrow operations are pipelined inside a stage, while wide ones such as groupBy and joins need a shuffle, which moves data between executors and is usually the most expensive part. Adaptive Query Execution re-plans at those boundaries using real sizes. If an executor dies, Spark recomputes lost partitions from lineage. The classic mistakes I watch for are collecting big data to the driver, recomputing because nothing is cached, and skewed keys that create one straggler task.";

  M.interview = [
    { q: "What are the driver and the executors, and what runs where?",
      a: "The driver is the process that runs my main program. It holds the SparkSession, turns DataFrame code into an optimised plan, splits jobs into stages and tasks, schedules them and collects small results. Executors are worker processes on the cluster; each has a number of cores, so it runs that many tasks at once, and memory for processing, caching and shuffle buffers. All the data work, reading, filtering, joining, aggregating and writing, happens in executors. The cluster manager, like YARN, Kubernetes or Databricks, only allocates the executor processes. In PySpark, DataFrame operations run in the executors' JVMs; only Python UDFs need Python worker processes there.",
      followUp: "What happens if the driver dies? (The whole application fails, unlike an executor, which is why the driver should not run on spot machines.)" },
    { q: "What is lazy evaluation and why does Spark use it?",
      a: "Transformations don't execute; they build a logical plan. Execution only happens when an action needs a result, like count, show, collect or a write. Laziness lets Catalyst see the whole query, so it can prune unused columns, push filters down to the file scan, reorder or combine operations and pick a join strategy for the whole pipeline instead of line by line. The downside is that errors and cost show up at the action, which can be far from the line that caused them.",
      followUp: "Name five actions. (count, show, collect, take, first, toPandas, foreach, and every write such as write.parquet or saveAsTable.)" },
    { q: "Explain jobs, stages and tasks. What decides the number of tasks?",
      a: "Each action creates a job. The DAG scheduler splits a job into stages wherever a wide dependency, a shuffle, is needed. A stage runs one task per partition, so the number of tasks equals the number of partitions: for file reads about one per 128 MB split, set by spark.sql.files.maxPartitionBytes and the files' layout; after a shuffle, spark.sql.shuffle.partitions, 200 by default, which AQE can coalesce or split. Parallelism is capped by total executor cores, so 328 tasks on 12 cores run in about 28 waves.",
      followUp: "Why would a job have far more stages than you expect? (Several actions, several shuffles, or AQE running each stage as its own job in the UI.)" },
    { q: "Narrow vs wide transformations: give examples and explain why it matters.",
      a: "Narrow transformations produce each output partition from a single input partition, so they need no data movement: select, filter, withColumn, map-like operations, union. Spark pipelines them inside one stage. Wide transformations need rows with the same key from many partitions: groupBy, join (unless broadcast), distinct, orderBy, repartition. They require a shuffle, where rows are written to local disk partitioned by key and fetched over the network by the next stage. Shuffles cost disk, network and serialisation, so the main tuning levers are to shuffle less data, filter and aggregate before the shuffle, broadcast small tables, and keep partitions balanced.",
      followUp: "Is coalesce narrow or wide? (Narrow: it merges partitions without a shuffle; repartition is wide.)" },
    { q: "How does Spark handle a lost executor?",
      a: "Each DataFrame partition has lineage, the chain of operations from its source data, so Spark doesn't replicate data for fault tolerance. When an executor stops sending heartbeats, the driver marks it lost, retries its running tasks elsewhere, and because shuffle files on that executor's disk are gone, re-runs the map tasks that produced them. The job is slower but the result is the same. Task failures are retried up to spark.task.maxFailures, 4 by default. Losing the driver, however, ends the application.",
      followUp: "How do you reduce the cost of losing an executor? (Graceful decommissioning or an external shuffle service, checkpoints for long lineages, and on-demand machines for the driver.)" },
    { q: "Trap: 'Our job crashes with maxResultSize, so let's set spark.driver.maxResultSize to 0 (unlimited) and give the driver 64 GB. Good fix?'",
      a: "No. That error means the code is pulling a large result to the driver with collect, toPandas or a large take. Raising the limit just turns it into a driver out-of-memory crash on a bigger, more expensive machine, and it serialises the work through one process while the executors sit idle. The fix is to keep the work distributed: aggregate before collecting, write large outputs to storage, use pandas UDFs or applyInPandas if pandas logic is needed, and only collect small results.",
      followUp: "When is collecting fine? (When the result is known to be small, like a 320-row aggregate, a config lookup or a sample for a chart.)",
      trap: "The trap is treating a guard rail as the problem. The design, not the limit, is wrong." }
  ];
})();
