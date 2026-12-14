/* ===== Module 1: glossary, flashcards, wrap-up, next (part F) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function g(term, plain, formal, example) { return { term: term, plain: plain, formal: formal, example: example }; }

  M.glossary = [
    g("Apache Spark", "An engine that processes big data by splitting it across many machines.", "A distributed, in-memory dataflow engine with SQL, DataFrame, streaming and ML APIs, running on a cluster.", "The whole scene: 41 GB processed by 3 executors in 3.8 min."),
    g("PySpark", "The Python way to write Spark jobs.", "Spark's Python API; DataFrame operations are planned in Python and executed in the JVM.", "daily_revenue.py, 12 lines."),
    g("SparkSession", "Your entry point to Spark.", "The object that creates DataFrames, runs SQL and holds configuration for an application.", "spark = SparkSession.builder.getOrCreate()"),
    g("Driver", "The planner and coordinator.", "The process running the main program; builds and optimises plans, schedules tasks, collects results.", "The 8 GB driver that never touched the 310 M rows."),
    g("Executor", "A worker process that does the data work.", "A JVM on a cluster node with a set of cores (task slots) and memory, running tasks and storing cache and shuffle data.", "Executor 2: 4 cores, 16 GB."),
    g("Cluster manager", "The service that hands out machines.", "Allocates resources for executors: YARN, Kubernetes, standalone, or a managed platform.", "Databricks, Fabric Spark pools, EMR."),
    g("DataFrame", "A table described by Spark, not stored in your Python memory.", "A distributed, immutable collection of rows with a schema, backed by a logical plan.", "orders: 22 columns, about 310 M rows."),
    g("Partition", "One slice of the data, worked on by one task.", "A chunk of a dataset processed independently; the unit of parallelism.", "One 128 MB split of the orders files."),
    g("Transformation", "An instruction that describes a new DataFrame.", "A lazy operation that returns a new DataFrame and extends the plan: select, filter, withColumn, join, groupBy.", ".filter(F.col('status') == 'paid')"),
    g("Action", "A request for a result, which starts the work.", "An operation that triggers a job and returns a value or writes output: count, show, collect, take, toPandas, write.", "daily.write.parquet(...)"),
    g("Lazy evaluation", "Spark waits until you ask for a result.", "Deferred execution: transformations build a plan; actions execute it.", "Five lines in 3 ms, then 3.8 min at the write."),
    g("Job", "All the work for one action.", "The set of stages the scheduler runs to compute one action's result.", "Job 0 for the write."),
    g("Stage", "A run of work that needs no data from other partitions.", "A set of tasks executing the same pipelined narrow operations; stages are split at shuffle boundaries.", "Stage 1: scan to shuffle write. Stage 2: shuffle read to write."),
    g("Task", "One partition's worth of work on one core.", "The smallest unit of execution: one stage's operations applied to one partition.", "Task 117: 23 MB in, 320 subtotals out, 8 s."),
    g("Narrow transformation", "Works inside each slice, no data movement.", "Each output partition depends on at most one input partition: select, filter, withColumn, coalesce.", "Computing net = amount - discount."),
    g("Wide transformation", "Needs rows from many slices to meet.", "Output partitions depend on many input partitions, requiring a shuffle: groupBy, join, distinct, orderBy, repartition.", "groupBy(region, category)."),
    g("Shuffle", "Moving rows between machines so that equal keys meet.", "Redistribution of data across partitions by key: map-side write to local disk, reduce-side fetch over the network.", "5.1 MB of subtotals; 7.1 GB in the skew replay."),
    g("Exchange", "How a plan shows a shuffle.", "Physical operator that repartitions data (hashpartitioning, rangepartitioning, single partition).", "Exchange hashpartitioning(region, category, 200)."),
    g("Partial aggregation", "Each task pre-sums its own rows before sharing them.", "Map-side combine: partial aggregate before the Exchange, final aggregate after.", "285 M rows → 104,960 subtotals."),
    g("Catalyst", "Spark's query optimiser.", "Rule- and cost-based optimiser: analysis, logical optimisation, physical planning, code generation.", "Pruned 22 columns to 5, chose a broadcast join."),
    g("Column pruning / predicate pushdown", "Read only the columns and rows you need.", "Optimisations that limit the scan's ReadSchema and push filters into the data source.", "ReadSchema 5 columns; PushedFilters status = paid."),
    g("Broadcast join", "Copy a small table to every worker instead of shuffling the big one.", "Join where the small side is built into a hash table and sent to all executors; default under 10 MB.", "stores, 1,200 rows."),
    g("Sort-merge join", "Shuffle and sort both sides by the key, then merge.", "Default join for two large inputs; needs an Exchange and Sort on each side.", "The 'Old cluster config' replay."),
    g("AQE", "Spark adjusting its plan while the job runs.", "Adaptive Query Execution: re-optimises at stage boundaries using runtime statistics (coalesce, broadcast switch, skew join).", "200 shuffle partitions coalesced to 1."),
    g("Skew", "One key has far more rows than the rest.", "Uneven data distribution causing one partition and task to dominate a stage's runtime.", "store_id 9001: 41% of lines, 34-minute task."),
    g("Spill", "Data overflowing memory onto disk during a task.", "Writing intermediate data to local disk when execution memory is exhausted; slows tasks.", "9 GB spill in task 113."),
    g("Lineage", "The recipe for rebuilding any partition.", "The chain of transformations from source data that defines a partition; used to recompute lost data.", "Executor 2 lost: 74 tasks recomputed."),
    g("Cache / persist", "Keep a computed DataFrame in memory for reuse.", "Stores partitions in executor memory or disk after the first action; released with unpersist().", "Lab 1: count after cache is faster."),
    g("collect / toPandas", "Bring rows back to your Python process.", "Actions that transfer all result rows to the driver; bounded by spark.driver.maxResultSize (1 GB default).", "Safe on 320 rows; fatal on 285 M."),
    g("Spark UI", "The built-in web page that shows what a job did.", "Web UI (port 4040 locally) with jobs, stages, task metrics, storage, executors and SQL plans.", "Stage 1 task summary: median 8 s, max 9 s.")
  ];

  M.flashcards = [
    { q: "Driver vs executor?", a: "Driver: runs your script, plans, schedules, collects small results. Executors: do the data work, one task per core." },
    { q: "What does the cluster manager do?", a: "Only allocates executor processes (YARN, Kubernetes, standalone, Databricks, Fabric). It knows nothing about your query." },
    { q: "Transformation or action: filter, groupBy, count, show, join, write?", a: "Transformations: filter, groupBy, join. Actions: count, show, write." },
    { q: "Why is Spark lazy?", a: "So Catalyst can optimise the whole query (prune, push down, pick joins) before running anything." },
    { q: "Job, stage, task?", a: "Action = job. Job splits into stages at shuffles. Stage = one task per partition." },
    { q: "How many tasks does a 41 GB Parquet scan create?", a: "About one per 128 MB split: about 328. Parallelism is limited by total cores." },
    { q: "Narrow vs wide?", a: "Narrow: no data movement (filter, select, withColumn). Wide: shuffle needed (groupBy, join, distinct, orderBy, repartition)." },
    { q: "What does Exchange mean in explain()?", a: "A shuffle, and so a stage boundary." },
    { q: "Why is groupBy on region cheap but a big-big join expensive?", a: "groupBy does a partial aggregate before shuffling; a join must shuffle every row of both sides (unless one is broadcast)." },
    { q: "When is a join broadcast automatically?", a: "When one side is estimated under spark.sql.autoBroadcastJoinThreshold (10 MB default), or AQE finds it small at run time." },
    { q: "What does AQE do?", a: "Re-plans at shuffle boundaries with real sizes: coalesces partitions, switches to broadcast, splits skewed join partitions." },
    { q: "Signature of skew in the Spark UI?", a: "Max task time far above the median in one stage, often with spill." }
  ];

  M.summary = [
    "PySpark is Python on top of Spark, a distributed engine that splits data into partitions and works on them in parallel.",
    "The driver plans and schedules; executors do all the data work; the cluster manager only provides executors.",
    "Transformations are lazy and only build a plan; actions (count, show, collect, toPandas, write) start a job.",
    "Catalyst optimises the whole plan: it prunes columns, pushes filters into the scan and picks join strategies.",
    "A job is split into stages at shuffles; each stage runs one task per partition on the available cores.",
    "Narrow operations are pipelined inside a stage; wide ones (groupBy, join, distinct) need a shuffle, the expensive part.",
    "Partial aggregation and broadcast joins keep shuffles small; AQE fixes partition counts and skewed joins at run time.",
    "Lost executors are recovered by recomputing from lineage; the driver must not be lost.",
    "Never collect big data to the driver; cache only what you reuse; watch max vs median task time for skew."
  ];

  M.cheatsheet = [
    "ROLES    driver = plan + schedule (your script) · executors = do the work · cluster manager = hands out executors",
    "LAZY     transformations: select filter withColumn join groupBy agg orderBy union  →  only build the plan",
    "ACTIONS  count show collect take first toPandas foreach write saveAsTable  →  start a job",
    "SHAPE    action = 1 job → stages split at shuffles → 1 task per partition per stage",
    "TASKS    file scan ≈ size / 128 MB · shuffle = spark.sql.shuffle.partitions (200) → AQE coalesces",
    "SLOTS    parallel tasks = executors × cores · waves = tasks / slots",
    "NARROW   filter select withColumn coalesce union      (no data movement)",
    "WIDE     groupBy join distinct orderBy repartition   (Exchange = shuffle = new stage)",
    "",
    "PLAN     df.explain('formatted')  read bottom up: FileScan (ReadSchema, PushedFilters) → ... → Exchange",
    "JOINS    small side < 10 MB → BroadcastHashJoin · else SortMergeJoin · hint F.broadcast(small)",
    "AQE      spark.sql.adaptive.enabled = true (default since 3.2): coalesce, broadcast switch, skew join",
    "",
    "RULES",
    "  1  aggregate in Spark, collect only small results (maxResultSize 1 GB)",
    "  2  one action per output; no count()/show() debugging left in jobs",
    "  3  no Python loops of actions: use groupBy / join / window",
    "  4  cache only what is reused, then unpersist()",
    "  5  read Parquet, few columns, filtered partitions",
    "  6  Spark UI: max vs median task time (skew), shuffle size, spill",
    "  7  write per-day partitions with overwrite so reruns are safe",
    "  8  small data (a few GB): pandas, Polars or DuckDB instead"
  ];

  M.checklist = [
    { kind: "Explain", text: "what the driver, executors and cluster manager each do, using the nightly revenue job" },
    { kind: "Explain", text: "lazy evaluation, and which lines are transformations and which are actions" },
    { kind: "Explain", text: "jobs, stages, tasks and partitions, and why a shuffle starts a new stage" },
    { kind: "Explain", text: "broadcast joins, partial aggregation and AQE, and what each saves" },
    { kind: "Do", text: "run a PySpark job locally, time definition vs action, and read its plan (Lab 1)" },
    { kind: "Debug", text: "a driver-side collect, an uncached recompute and a skewed stage (replays and Lab 1)" }
  ];

  M.teachBack = "In chat, explain in your own words: in the 'Old cluster config + skewed key' replay, why did one task take 34 minutes while 199 took 4 seconds, why did the healthy job not have this problem at all, and which two settings or code changes fix it?";

  M.whatChanged = "What changed: 12 lines of Python became one plan, one job, two stages and 329 tasks. 41 GB on disk became 7.4 GB actually read, 285 M paid lines, 104,960 subtotals in a 5 MB shuffle, and 320 rows in one gold file, in 3.8 minutes. Your script never held a single order line: the data went from the lake, through the executors, back to the lake, and only status came back to the driver.";

  M.progressNote = "PROGRESS NOTE · PySpark course\nDone: Module 1 Foundations (driver, executors, cluster manager; lazy transformations vs actions; jobs, stages, tasks, partitions; narrow vs wide; shuffle; broadcast; AQE; collect, recompute and skew failures)\nLab 1: [done / not done]   Quiz 1: [score] of 5\nWeak spots: [fill in from quiz misses, or 'none']\nMini-project 1: [your report as a PySpark skeleton]\nNext: Module 2 DataFrames: read, shape, write";

  M.next = { id: "m2", label: "Module 2", title: "DataFrames: read, shape, write",
    text: "We open the left and right ends of the job. You will read CSV, JSON and Parquet with explicit schemas (and see why inferSchema betrays you), shape data with select, filter, withColumn, when and cast, handle nulls without losing rows, and write with the right mode and partitioning so reruns are safe. The scene follows one messy supplier CSV into a clean silver table.",
    how: "Take the 5-question quiz, send me your score, your teach-back and the mini-project, then say \"next module\"." };
})();
