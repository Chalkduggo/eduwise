/* ===== Module 1 steps 1-8 (part C). t is computed from ms and at. ===== */
(function () {
  var S = window.COURSE.modules.m1.steps;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }
  var CODE = "from pyspark.sql import SparkSession, functions as F\n\nspark = SparkSession.builder.appName(\"daily_revenue\").getOrCreate()\nds   = \"2026-11-18\"\nLAKE = \"abfss://lake@retailco.dfs.core.windows.net\"\n\norders = spark.read.parquet(f\"{LAKE}/silver/orders/dt={ds}\")\nstores = spark.read.parquet(f\"{LAKE}/silver/stores\")\n\ndaily = (orders\n    .filter(F.col(\"status\") == \"paid\")\n    .withColumn(\"net\", F.col(\"amount\") - F.col(\"discount\"))\n    .join(stores.select(\"store_id\", \"region\"), \"store_id\")\n    .groupBy(\"region\", \"category\")\n    .agg(F.sum(\"net\").alias(\"net_revenue\"),\n         F.count(\"*\").alias(\"lines\")))\n\ndaily.write.mode(\"overwrite\").parquet(f\"{LAKE}/gold/daily_revenue/dt={ds}\")\nspark.stop()";
  window.COURSE.modules.m1.code = CODE;

  S.push({
    n: 1, from: "script", to: "driver", type: "req", at: 0, ms: 4200, info: "spark-submit daily_revenue.py · SparkSession starts",
    caption: "At 02:00 the scheduler runs daily_revenue.py. The first line that matters, SparkSession.builder...getOrCreate(), starts the driver: the process that will plan and coordinate everything.",
    why: "Your Python script and the driver live together. Everything you write is turned into instructions here, but the heavy data work will happen somewhere else.",
    deep: "A Spark application is one driver plus a set of executors. In PySpark, your Python process talks to a JVM (Java virtual machine) driver through a bridge called Py4J; on Spark Connect (Spark 3.4 and later, and Databricks serverless) the Python client sends the plan to a remote driver instead. The SparkSession is your handle on everything: reading data, building DataFrames, running SQL and reading configuration such as spark.sql.shuffle.partitions. getOrCreate() reuses a session if one already exists, which is why notebooks on Databricks or Fabric give you a ready-made spark variable.",
    say: "The driver hosts the SparkSession and my script's logic; it plans and schedules but should never hold the big data itself.",
    tip: "Your script starts the driver: the planner, not the worker.",
    decode: {
      parts: [{ name: "Command", share: 35, fields: [
        f("Launcher", "spark-submit --deploy-mode cluster", "Cluster mode runs the driver on the cluster, so the job keeps running if the scheduler machine disconnects.", true),
        f("App name", "daily_revenue", "Shows in the Spark UI and logs. Name jobs so you can find them at 03:00 when one fails.")
      ] }, { name: "Session", share: 35, fields: [
        f("Spark version", "4.0 (3.5 behaves the same here)", "Everything in this module works the same on Spark 3.x.", true),
        f("Driver memory", "8 GB", "Enough for plans, task bookkeeping and small results. Not enough to hold 310 M rows.", true)
      ] }, { name: "Code", share: 30, fields: [
        f("Script", "12 lines of DataFrame code", "Shown in the raw view. Every line before the write only builds a plan."),
        f("Start-up", "about 4 s", "Starting the JVM and the session. Spark always has a fixed start-up cost, which is why tiny jobs feel slow.", true)
      ] }],
      raw: "$ spark-submit --deploy-mode cluster --num-executors 3 \\\n    --executor-cores 4 --executor-memory 16g --driver-memory 8g \\\n    daily_revenue.py\n\n# daily_revenue.py\n" + CODE
    }
  });

  S.push({
    n: 2, from: "driver", to: "cm", type: "req", ms: 60, info: "Request 3 executors × 4 cores × 16 GB",
    caption: "The driver asks the cluster manager for workers: three executors, each with 4 CPU cores and 16 GB of memory.",
    why: "The driver cannot do the data work alone. The cluster manager owns the machines and hands out slices of them; that is its only job.",
    deep: "The cluster manager is whatever allocates machines: YARN on Hadoop clusters, Kubernetes, Spark's own standalone manager, or a managed platform (Databricks clusters, Fabric Spark pools, EMR, Dataproc). It knows nothing about DataFrames or your logic. An executor is a JVM process with a fixed number of cores (task slots) and a fixed heap. 3 executors × 4 cores = 12 tasks can run at the same moment. Dynamic allocation (spark.dynamicAllocation.enabled) lets Spark add and remove executors as the queue of tasks grows and shrinks.",
    say: "Parallelism is total executor cores: here 3 × 4 = 12 slots, so 12 tasks run at once.",
    tip: "Ask for workers: 12 task slots in total.",
    decode: {
      parts: [{ name: "Request", share: 60, fields: [
        f("Executors", "3", "Worker processes. Usually one or more per machine.", true),
        f("Cores each", "4", "Each core runs one task at a time, so this is 4 task slots per executor.", true),
        f("Memory each", "16 GB", "Shared by the 4 tasks for execution, caching and shuffle buffers. About 4 GB per running task.", true)
      ] }, { name: "Result", share: 40, fields: [
        f("Total slots", "12", "The most tasks that can run at once. A stage of 328 tasks runs in about 28 waves of 12."),
        f("Who decides", "cluster manager", "YARN, Kubernetes or the platform. It finds machines with free capacity.")
      ] }],
      raw: "spark.executor.instances = 3\nspark.executor.cores     = 4\nspark.executor.memory    = 16g\nspark.driver.memory      = 8g\nspark.dynamicAllocation.enabled = false   # fixed size for this example"
    }
  });

  S.push({
    n: 3, from: "cm", to: "execB", type: "resp", ms: 38000, info: "3 executors started · registered with the driver",
    caption: "The cluster manager starts three executor processes on worker machines. Each one connects back to the driver and says: I have 4 free cores.",
    why: "Executors work for the driver, not for the cluster manager. From now on the driver talks to them directly and hands out tasks.",
    deep: "Start-up takes seconds on a warm cluster and a few minutes when machines must be provisioned (cold Databricks or EMR clusters, Fabric pools without a warm starter pool). That fixed cost is one reason to batch work into fewer, larger jobs. Each executor runs a block manager (stores cached and shuffle data) and sends the driver a heartbeat every 10 seconds; a missing heartbeat for spark.network.timeout (120 s by default) marks it lost, which the 'Executor lost' replay shows.",
    say: "Executors register with the driver and heartbeat to it; the cluster manager only provides the containers.",
    tip: "Workers are up: 12 slots waiting.",
    decode: {
      parts: [{ name: "Executors", share: 60, fields: [
        f("Executor 1", "10.2.4.11 · 4 cores · 16 GB", "Each has its own address; the Spark UI Executors tab lists them.", true),
        f("Executor 2", "10.2.4.12 · 4 cores · 16 GB", "Same size. Spark assumes executors are equal.", true),
        f("Executor 3", "10.2.4.13 · 4 cores · 16 GB", "Same size.", true)
      ] }, { name: "Timing", share: 40, fields: [
        f("Start-up", "about 38 s", "Containers or VMs starting. Can be minutes on a cold managed cluster.", true),
        f("Heartbeat", "every 10 s", "How the driver knows an executor is alive.")
      ] }],
      raw: "INFO StandaloneSchedulerBackend: Granted executor ID 0 on hostPort 10.2.4.11 with 4 core(s), 16.0 GiB RAM\nINFO StandaloneSchedulerBackend: Granted executor ID 1 on hostPort 10.2.4.12 with 4 core(s), 16.0 GiB RAM\nINFO StandaloneSchedulerBackend: Granted executor ID 2 on hostPort 10.2.4.13 with 4 core(s), 16.0 GiB RAM\nINFO ...SchedulerBackend: Registered executor 0, 1, 2"
    }
  });

  S.push({
    n: 4, from: "driver", to: "lake", type: "req", ms: 1800, info: "spark.read.parquet(orders/dt=2026-11-18) · list 328 files · read schema only",
    caption: "The script reaches spark.read.parquet(...). The driver lists the 328 files in yesterday's folder and reads the schema from Parquet metadata. Not one row of order data is read.",
    why: "Spark needs the column names and types to check your code and plan the query. It does not need the rows yet, so it does not read them.",
    deep: "Parquet stores its schema and per-column statistics in a footer at the end of each file, so the schema is cheap to read. Reading CSV or JSON with schema inference is different: Spark must scan data to guess types, which is slow on big inputs and can guess wrong. In production you pass an explicit schema (Module 2). The DataFrame you get back is not data; it is a description, a logical plan with one node: 'scan these files'. Pointing at the dt=2026-11-18 folder means only that day is listed at all (partition pruning, Module 5).",
    say: "Reading Parquet is lazy apart from listing files and reading footers; a DataFrame is a plan, not a container of rows.",
    tip: "read() returns a plan, not data.",
    decode: {
      parts: [{ name: "Files", share: 40, fields: [
        f("Folder", "silver/orders/dt=2026-11-18/", "One folder per day, so only yesterday is listed.", true),
        f("Files", "328 × about 128 MB = 41 GB", "Written that way by the upstream job. File layout drives how many tasks you get.", true)
      ] }, { name: "Schema", share: 40, fields: [
        f("Columns", "22", "order_id, line_no, store_id, sku, category, qty, amount, discount, status, and 13 more.", true),
        f("Rows", "about 310 M (from footers)", "Known from metadata, not counted. Nothing has been read.", true)
      ] }, { name: "Result", share: 20, fields: [
        f("orders", "DataFrame[22 columns]", "Printing it shows the schema only. Call .show() and you trigger work.")
      ] }],
      raw: ">>> orders = spark.read.parquet(f\"{LAKE}/silver/orders/dt={ds}\")\n>>> orders\nDataFrame[order_id: bigint, line_no: int, store_id: int, sku: string,\n          category: string, qty: int, amount: decimal(12,2),\n          discount: decimal(12,2), status: string, ... 13 more fields]\n\n# Time taken: 1.8 s. Bytes of row data read: 0"
    }
  });

  S.push({
    n: 5, from: "script", to: "driver", type: "req", ms: 3, info: "filter · withColumn · join · groupBy · agg  →  plan grows, 0 bytes read",
    caption: "The next five lines (filter paid orders, compute net, join stores, group by region and category, sum) all return in about 3 milliseconds. Each one just adds a node to the plan.",
    why: "These are transformations, and transformations are lazy. Waiting lets Spark see the whole query before running it, so it can optimise across all the lines together.",
    deep: "Transformations return a new DataFrame describing 'the old one, plus this operation'. They never change the original (DataFrames are immutable) and they do no work. The driver does check them against the schema straight away (analysis), so a misspelled column fails here, but wrong logic, bad data or out-of-memory only show up when an action runs. Common actions: show(), count(), collect(), take(n), first(), toPandas(), and every write. Anything that must return a value to Python or write to storage is an action.",
    say: "Transformations are lazy and immutable; only actions trigger jobs, which lets Catalyst optimise the full query.",
    tip: "Transformations only describe. Nothing runs.",
    predict: { question: "After these five lines, how many order rows has Spark read from the lake?",
      options: ["All 310 million: the filter had to look at every row", "None: only the schema, from file metadata", "The first 1,000, to check the filter works"], answer: 1,
      explain: "None. filter, withColumn, join, groupBy and agg are transformations; they only build a plan. The first row is read when an action, here the write, starts a job. That is why a 'fast' notebook cell can hide a slow job that appears later." },
    decode: {
      parts: [{ name: "Narrow", share: 40, fields: [
        f("filter(status == 'paid')", "narrow", "Each partition can be filtered on its own. No data moves."),
        f("withColumn('net', amount - discount)", "narrow", "Row by row inside a partition."),
        f("select(store_id, region)", "narrow", "Just keeps fewer columns.")
      ] }, { name: "Wide", share: 40, fields: [
        f("join(stores, 'store_id')", "wide or broadcast", "Normally needs both sides arranged by store_id. Because stores is tiny, Spark will broadcast it instead (step 8)."),
        f("groupBy(region, category).agg(...)", "wide", "All rows for one region and category must meet in one partition: a shuffle.")
      ] }, { name: "Cost so far", share: 20, fields: [
        f("Time", "about 3 ms", "Plan building only.", true),
        f("Rows read", "0", "Not a single row.")
      ] }],
      raw: ">>> daily = (orders.filter(F.col(\"status\") == \"paid\")\n...     .withColumn(\"net\", F.col(\"amount\") - F.col(\"discount\"))\n...     .join(stores.select(\"store_id\", \"region\"), \"store_id\")\n...     .groupBy(\"region\", \"category\")\n...     .agg(F.sum(\"net\").alias(\"net_revenue\"), F.count(\"*\").alias(\"lines\")))\n>>> daily\nDataFrame[region: string, category: string, net_revenue: decimal(22,2), lines: bigint]\n\n# Lab 1 on a laptop: define transforms 0.175 s, action 2.05 s"
    }
  });

  S.push({
    n: 6, from: "script", to: "driver", type: "req", ms: 600, info: "ACTION daily.write.mode('overwrite').parquet(...) · job 0 · Catalyst optimises",
    caption: "The write is an action. Now the driver submits job 0. First the Catalyst optimiser rewrites the plan: it keeps only the 5 columns the query uses, pushes the 'paid' filter into the file scan, and chooses a broadcast join because stores is only 2 MB.",
    why: "You wrote what you want; Catalyst decides how. That is why the same query is fast whether you filter first or last in your code.",
    deep: "Catalyst goes through four phases: analysis (resolve names and types), logical optimisation (rules such as column pruning, predicate pushdown and constant folding), physical planning (pick join strategies: broadcast hash join when one side is under spark.sql.autoBroadcastJoinThreshold, 10 MB by default, otherwise sort-merge join), and code generation (whole-stage codegen compiles each stage into one Java function). Read the plan with daily.explain('formatted') from the bottom up. Each Exchange is a shuffle and therefore a stage boundary. AdaptiveSparkPlan means AQE will re-plan at those boundaries with real sizes.",
    say: "I read explain() bottom up: FileScan with ReadSchema and PushedFilters, then narrow operators, and every Exchange marks a shuffle and a new stage.",
    tip: "Action! Catalyst rewrites the plan before anything runs.",
    decode: {
      parts: [{ name: "Optimised", share: 55, fields: [
        f("Column pruning", "5 of 22 columns", "ReadSchema lists only store_id, category, amount, discount, status. Parquet is columnar, so the other 17 are never read."),
        f("Filter pushdown", "status = 'paid' in the scan", "Parquet row-group statistics can skip groups with no paid rows. Here status is mixed in every group, so it skips little, but it filters early."),
        f("Join strategy", "BroadcastHashJoin", "stores is 2 MB, under the 10 MB default threshold, so it is copied to every executor and orders is not shuffled.")
      ] }, { name: "Shape", share: 45, fields: [
        f("Exchanges", "1 (hashpartitioning region, category)", "One shuffle, so the job has 2 stages."),
        f("Partial aggregate", "before the Exchange", "Each task sums its own rows first, so only small subtotals are shuffled (step 11)."),
        f("AdaptiveSparkPlan", "isFinalPlan=false", "AQE may still change partition counts and join types once real sizes are known.")
      ] }],
      raw: ">>> daily.explain()\n== Physical Plan ==\nAdaptiveSparkPlan isFinalPlan=false\n+- HashAggregate(keys=[region, category], functions=[sum(net), count(1)])\n   +- Exchange hashpartitioning(region, category, 200), ENSURE_REQUIREMENTS\n      +- HashAggregate(keys=[region, category], functions=[partial_sum(net), partial_count(1)])\n         +- Project [category, net, region]\n            +- BroadcastHashJoin [store_id], [store_id], Inner, BuildRight\n               :- Project [store_id, category, (amount - discount) AS net]\n               :  +- Filter (isnotnull(status) AND (status = paid) AND isnotnull(store_id))\n               :     +- FileScan parquet [store_id,category,amount,discount,status]\n               :          PushedFilters: [IsNotNull(status), EqualTo(status,paid), IsNotNull(store_id)]\n               :          ReadSchema: struct<store_id:int,category:string,amount:decimal(12,2),\n               :                      discount:decimal(12,2),status:string>\n               +- BroadcastExchange HashedRelationBroadcastMode(List(store_id))\n                  +- Filter isnotnull(store_id)\n                     +- FileScan parquet [store_id,region]\n\n(E.G. trimmed; real output also shows expression ids like region#12)"
    }
  });

  S.push({
    n: 7, from: "stores", to: "driver", type: "hit", ms: 900, info: "Read stores (1,200 rows, 2 MB) · build hash table on the driver",
    caption: "For the broadcast join, Spark first reads the small stores table, 1,200 rows, and collects it to the driver, which builds an in-memory lookup table: store_id → region.",
    why: "Copying a 2 MB table to every executor is far cheaper than shuffling 7 GB of orders so the join keys line up.",
    deep: "Strictly, a short job on the executors reads stores and sends the rows to the driver, which builds a hashed relation and then broadcasts it. That is why a broadcast table must fit in driver memory too, and why forcing broadcast on a large table (F.broadcast(big_df)) can crash the driver. Broadcasts are also capped (8 GB hard limit; practical limits are far lower). AQE can switch a sort-merge join to broadcast at run time if a side turns out small after filtering.",
    say: "Broadcast joins avoid shuffling the large side; the small side is collected to the driver and shipped to every executor, so it must be genuinely small.",
    tip: "Small table: read once, build a lookup.",
    decode: {
      parts: [{ name: "Stores", share: 60, fields: [
        f("Rows", "1,200", "One per store.", true),
        f("Columns used", "store_id, region", "Pruned from 14 columns.", true),
        f("Size", "about 2 MB on disk, about 1 MB as a hash table", "Well under the 10 MB autoBroadcastJoinThreshold.", true)
      ] }, { name: "Rule", share: 40, fields: [
        f("Threshold", "spark.sql.autoBroadcastJoinThreshold = 10 MB", "The default. Tables estimated below it are broadcast automatically."),
        f("Force it", "orders.join(F.broadcast(stores), 'store_id')", "A hint you add when you know the table is small but Spark's estimate is not.")
      ] }],
      raw: "INFO DAGScheduler: Job 1 (broadcast exchange) finished: took 0.9 s\nINFO TorrentBroadcast: Started reading broadcast variable 3 with 1 pieces (estimated total size 4.0 MiB)\n\n# stores sample\nstore_id | region\n      17 | East\n     402 | North\n     918 | Metro"
    }
  });

  S.push({
    n: 8, from: "driver", to: "execA", type: "req", ms: 120, info: "Broadcast store_id → region (about 1 MB) to all 3 executors",
    caption: "The driver sends the lookup table to every executor once. Each of the 12 tasks that runs on an executor will reuse the same copy.",
    why: "Now every task can look up a store's region locally, in memory, without waiting for any other machine.",
    deep: "Spark broadcasts with a BitTorrent-like protocol, so executors also share pieces with each other and the driver is not a bottleneck. The copy stays in each executor's memory for the life of the job. This is the same idea as a lookup or a small dimension in a BI model: bring the small table to the big one, never the other way round.",
    say: "Each executor gets one copy of the broadcast and every task on it reuses it.",
    tip: "One copy of the small table on every executor.",
    decode: {
      parts: [{ name: "Broadcast", share: 100, fields: [
        f("Payload", "about 1 MB hashed relation", "The lookup structure, not the raw file.", true),
        f("Copies", "3, one per executor", "Not one per task. 328 tasks share 3 copies."),
        f("Saved", "a shuffle of about 7.4 GB", "Without broadcast, both sides would be shuffled by store_id (the 'Old cluster config' replay).", true)
      ] }],
      raw: "BroadcastExchange HashedRelationBroadcastMode(List(store_id))\n  data size: 1.1 MiB · time to build: 41 ms · time to broadcast: 120 ms"
    }
  });
})();
