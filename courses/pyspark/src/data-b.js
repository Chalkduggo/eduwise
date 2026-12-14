/* ===== Module 1 core: overview, scene layout, load model (part B) ===== */
window.COURSE.modules.m1 = {
  id: "m1",
  label: "Module 1",
  duration: "about 35 minutes plus a 30-minute lab",
  title: "How a PySpark job runs",
  subtitle: "One nightly job: 310 million order lines become a 320-row revenue table",
  scenario: "At 02:00 on 19 November, the scheduler starts daily_revenue.py for a retail chain with 1,200 stores. The script is 12 lines of PySpark: read yesterday's order lines (41 GB of Parquet in the data lake), keep paid orders, join each line to its store to get the region, sum net revenue by region and category, and write the result to a gold table. At 05:30 Power BI refreshes the 'Daily net revenue' dashboard from that table. You follow the job from your code to the driver, the cluster manager, three executors, the shuffle and the lake, and the decode shows the real code, plan, task metrics or error at every hop.",
  fits: "Module 1 is the map for the whole course. The read and write calls become Module 2, the join and groupBy Module 3, the plan the driver prints becomes Module 5, the stages, partitions and shuffle become Module 6 (tuning), the collect() failure leads to Module 7 (pandas and Arrow), the gold write to Module 8 (Delta Lake) and the same job run every minute to Module 9 (streaming).",
  whyDefault: "Almost every PySpark mistake at work, slow jobs, out-of-memory errors, surprise costs, comes from not knowing where your code actually runs. Following one job end to end fixes that picture before you learn any more API.",
  goal: [
    "Explain what the driver, the executors and the cluster manager each do, and which one runs your Python code, the plan and the data work",
    "Tell a transformation from an action, explain lazy evaluation, and predict exactly when a job starts",
    "Explain partitions, jobs, stages and tasks, and why a groupBy or join creates a shuffle and a new stage while filter and withColumn do not",
    "Spot the three classic beginner failures: collecting big data to the driver, recomputing because nothing is cached, and one skewed task holding up a whole stage"
  ],
  essential: [
    ["Essential", "Spark splits data into partitions and processes them in parallel on many machines"],
    ["Essential", "Driver = the brain (your script, the plan, scheduling). Executors = the workers (read, compute, write)"],
    ["Essential", "Transformations (filter, select, join, groupBy) are lazy: they only build a plan"],
    ["Essential", "Actions (count, show, collect, write) start a job"],
    ["Essential", "One task per partition; tasks of a stage run in parallel on executor cores"],
    ["Essential", "Narrow (no data movement) vs wide (shuffle): a shuffle starts a new stage"],
    ["Good to know", "Catalyst optimises your plan: column pruning, filter pushdown, join choice"],
    ["Good to know", "Adaptive Query Execution (AQE) re-plans at shuffle boundaries using real sizes"],
    ["Optional now", "RDDs, the older low-level API. You will rarely write them; DataFrames sit on top of them"]
  ],
  preCheck: [
    { q: "You run orders = spark.read.parquet(path) and then paid = orders.filter(\"status = 'paid'\") on a 40 GB table. Both lines return in under a second. Why?",
      options: ["Spark is fast enough to filter 40 GB in a second", "Nothing has been read or filtered yet: transformations are lazy and only build a plan", "Spark only kept the first 1,000 rows"], answer: 1,
      explain: "Transformations record what you want, not do it. Spark reads only file metadata at read time, and starts real work when an action such as count(), show() or write asks for a result. This is the single most important idea in this module." },
    { q: "Which of these is most likely to crash a Spark job with an out-of-memory error on a large table?",
      options: ["df.groupBy('region').count().show()", "df.toPandas() on all 310 million rows", "df.filter(df.amount > 100).write.parquet(path)"], answer: 1,
      explain: "toPandas() and collect() bring every row back to one machine, the driver. Grouping and writing happen in parallel on the executors and only small results come back. Bring data to the driver only after it is aggregated down to something small." },
    { q: "A Spark job's plan shows the word Exchange. What does it mean?",
      options: ["Data is moved between executors over the network (a shuffle)", "Spark swapped two columns", "The job switched to a different cluster"], answer: 0,
      explain: "Exchange is how a plan shows a shuffle: rows are redistributed so that all rows with the same key end up in the same partition, which groupBy and most joins need. Shuffles are the expensive part of most jobs, and each one starts a new stage." }
  ],
  analogy: {
    text: "Think of a national exam board marking 310,000 answer booklets overnight. The chief examiner (the driver) does not mark anything. They read the marking instructions (your code), plan the work, cut the pile into bundles of about a thousand booklets (partitions) and hand bundles to marking rooms (executors), each with a few markers at desks (cores). Each marker works through one bundle at a time (a task). Writing a subtotal on each bundle needs no talking between rooms (a narrow step). But to get totals per district, every room must sort its subtotals and send each district's slips to the room that owns that district (a shuffle), which is slow because it means walking paper between rooms. The facilities office (the cluster manager) only provides rooms and markers. Nothing starts until someone asks for a result (an action), and if a room's lights go out, the chief examiner simply re-hands those bundles to another room, because the instructions say exactly how to redo them.",
    breaksWhen: "Real markers remember what they marked; Spark does not keep results between actions unless you cache them, so asking for two different results can redo the whole marking twice. And unlike paper, Spark can move a small reference sheet (a broadcast table) to every room in one go, which is why joins with small tables are cheap."
  },
  overview: {
    simple: "PySpark is the Python way to use Apache Spark, an engine that processes data too big or too slow for one machine by splitting it into pieces and working on the pieces in parallel on many machines. You write ordinary-looking Python with DataFrames, a lot like pandas or SQL: read, filter, join, group, write. But your Python script does not touch the data itself. It describes what you want, and Spark turns that description into a plan and runs it on a group of worker machines. The work only starts when you ask for a result, such as writing a table or showing rows. Knowing where each line runs, on your machine or on the workers, is what makes the difference between a job that takes 4 minutes and one that crashes.",
    detailed: "A Spark application has one driver and many executors. The driver is the process running your script: it holds the SparkSession, turns your DataFrame code into a logical plan, lets the Catalyst optimiser rewrite it (prune columns, push filters into the file scan, pick join strategies), and produces a physical plan. Transformations (select, filter, withColumn, join, groupBy) are lazy and only extend the plan. An action (count, show, collect, take, toPandas, write) makes the driver submit a job. The DAG scheduler cuts the job into stages at shuffle boundaries: narrow transformations, where each output partition depends on one input partition, are pipelined together inside a stage; wide transformations (groupBy, join, distinct, orderBy, repartition) need an Exchange, a shuffle that writes rows to local disk grouped by key so the next stage can fetch them. Each stage runs one task per partition; a file scan makes about one partition per 128 MB (spark.sql.files.maxPartitionBytes), and shuffles default to 200 partitions (spark.sql.shuffle.partitions), which Adaptive Query Execution (AQE, on by default since Spark 3.2) coalesces using the real sizes. The cluster manager (YARN, Kubernetes, Spark standalone, or a managed platform such as Databricks or Microsoft Fabric) only starts executor processes; it does not run your logic. PySpark DataFrame operations run inside the JVM executors, not in Python, which is why built-in functions are fast and Python UDFs (Module 7) are slower.",
    interview: "Explain Spark as a distributed, lazily evaluated dataflow engine: the driver builds and optimises a DAG, the DAG scheduler splits it into stages at shuffle boundaries, and executors run one task per partition. Then show you know where cost comes from: shuffles (network and disk), skew (one task far bigger than the rest), too many small or too few big partitions, spills when a task's data does not fit in memory, and pulling data to the driver. Say how you investigate: explain('formatted') for the plan, the Spark UI for stages, task-time distribution, shuffle read and write, and spill. Mention fault tolerance correctly: Spark recomputes lost partitions from lineage, and shuffle files let a failed stage restart without re-reading everything. Strong candidates also say what they would not do: collect() a large DataFrame, call count() just to debug inside a pipeline, use a Python UDF when a built-in exists, or set shuffle partitions without looking at data size."
  },
  tradeoffs: [
    "Spark scales to terabytes, but for a few gigabytes a single machine with pandas, Polars or DuckDB is often faster and far simpler. Spark starts paying off when data or compute no longer fits one machine",
    "Laziness lets Catalyst optimise the whole query, but errors appear only when an action runs, often far from the line that caused them",
    "More partitions mean more parallelism but more scheduling overhead and more small files; fewer partitions mean less overhead but bigger tasks that may spill. Aim for roughly 100 to 200 MB per partition and at least 2 to 3 tasks per core",
    "A broadcast join avoids shuffling the big table, but the small table must fit in every executor's memory (and in the driver while it is built)",
    "Caching saves recomputation when a DataFrame is reused, but costs memory and can evict other data; cache only what is reused and unpersist after"
  ],
  facts: {
    problem: "One machine cannot read, join and aggregate hundreds of gigabytes in time. Spark splits the data and the work across many machines, keeps going when one fails, and lets you write it all as simple DataFrame code.",
    useWhen: "Data is tens of gigabytes or more per run, transforms need joins and aggregations over large tables, jobs must scale as data grows, or the platform already runs Spark (Databricks, Fabric, EMR, Synapse, Dataproc).",
    avoidWhen: "Data fits comfortably in one machine's memory (a few GB): pandas, Polars or DuckDB will be faster to write and run. Also avoid it for low-latency lookups of single rows; that is a database's job.",
    numbers: "E.G. 41 GB of Parquet, 310 M order lines, 328 files; 128 MB per scan partition gives 328 tasks; 3 executors × 4 cores = 12 slots; stage 1 about 3.7 min; shuffle only 5.1 MB after partial aggregation; 320 output rows; whole job about 3.8 min plus about 40 s of start-up.",
    tools: "Apache Spark 3.5 and 4.x with PySpark; Databricks, Microsoft Fabric, Azure Synapse, AWS EMR and Glue, Google Dataproc; Delta Lake and Apache Iceberg tables; the Spark UI; spark-submit; Airflow or Databricks Workflows to schedule.",
    failsHow: "Driver out of memory from collect() or toPandas(); 'maxResultSize' errors; one skewed task running for 30 minutes while others take seconds; disk spill; executors lost and tasks retried; jobs recomputed many times because nothing is cached; thousands of tiny output files."
  },
  layers: { code: ["script", "bi"], driver: ["driver", "cm"], exec: ["execA", "execB", "execC", "shuffle"], store: ["lake", "stores", "gold", "bi"] },
  seqOrder: ["script", "driver", "cm", "execA", "execB", "execC", "shuffle", "lake", "stores", "gold", "bi"],
  zones: [
    { id: "codez", x: 12, y: 18, w: 136, h: 470, label: "YOUR CODE", cls: "az" },
    { id: "drvz", x: 156, y: 18, w: 178, h: 470, label: "DRIVER + CLUSTER MANAGER", cls: "region" },
    { id: "exz", x: 342, y: 18, w: 290, h: 470, label: "EXECUTORS (THE WORK)", cls: "region" },
    { id: "stz", x: 640, y: 18, w: 228, h: 470, label: "STORAGE + SERVE", cls: "az" }
  ],
  nodes: [
    { id: "script", kind: "laptop", label: "daily_revenue.py", short: "Your script", sub: "PySpark · 12 lines", x: 80, y: 200 },
    { id: "driver", kind: "chip", label: "Driver", short: "Driver", sub: "plans + schedules · 8 GB", x: 245, y: 130 },
    { id: "cm", kind: "scale", label: "Cluster manager", short: "Cluster mgr", sub: "YARN / K8s / Databricks", x: 245, y: 385 },
    { id: "execA", kind: "fleet", label: "Executor 1", short: "Executor 1", sub: "4 cores · 16 GB", x: 425, y: 105 },
    { id: "execB", kind: "fleet", label: "Executor 2", short: "Executor 2", sub: "4 cores · 16 GB", x: 425, y: 255 },
    { id: "execC", kind: "fleet", label: "Executor 3", short: "Executor 3", sub: "4 cores · 16 GB", x: 425, y: 405 },
    { id: "shuffle", kind: "tray", label: "Shuffle files", short: "Shuffle", sub: "executor local disk", x: 565, y: 255 },
    { id: "lake", kind: "lake", label: "Lake · orders", short: "Orders", sub: "41 GB Parquet · 328 files", x: 760, y: 72 },
    { id: "stores", kind: "doc", label: "Lake · stores", short: "Stores", sub: "1,200 rows · 2 MB", x: 760, y: 183 },
    { id: "gold", kind: "cylinder", label: "Gold · daily_revenue", short: "Gold", sub: "Parquet · by dt", x: 760, y: 294 },
    { id: "bi", kind: "chart", label: "Power BI", short: "Power BI", sub: "refresh 05:30", x: 760, y: 405 }
  ],
  links: [
    { from: "script", to: "driver" }, { from: "driver", to: "cm" },
    { from: "cm", to: "execA" }, { from: "cm", to: "execB" }, { from: "cm", to: "execC" },
    { from: "driver", to: "execA" }, { from: "driver", to: "execB" }, { from: "driver", to: "execC" },
    { from: "driver", to: "lake" }, { from: "driver", to: "stores" },
    { from: "lake", to: "execA" }, { from: "lake", to: "execB" }, { from: "lake", to: "execC" },
    { from: "execA", to: "shuffle" }, { from: "execB", to: "shuffle" }, { from: "execC", to: "shuffle" },
    { from: "execC", to: "gold" }, { from: "gold", to: "bi" }
  ],
  infoAt: [14, 508],
  load: { min: 1, max: 5000, start: 44, unit: "GB of orders per night" },
  loadModel: function (gb, f) {
    var use = {}, tasks = Math.max(1, Math.ceil(gb * 8)), slots = 12, waves = Math.ceil(tasks / slots),
      mins = Math.round((waves * 8 + 15) / 6) / 10;
    if (f && f.id === "lost") slots = 8;
    var e = (waves * 8 + 15) / 60 / 210;
    use.execA = use.execB = use.execC = Math.min(1.2, e);
    if (f && f.id === "lost") { use.execB = null; use.execA = use.execC = Math.min(1.2, e * 1.5); }
    use.driver = (f && f.id === "collect") ? Math.min(1.5, gb / 6) : tasks / 400000;
    use.shuffle = (f && f.id === "skew") ? Math.min(1.2, gb / 60) : tasks / 2000000;
    var over = Object.keys(use).some(function (k) { return use[k] != null && use[k] >= 1; });
    return { use: use, ok: !over,
      line1: gb.toLocaleString("en-IN") + " GB · " + tasks.toLocaleString("en-IN") + " SCAN TASKS ON 12 SLOTS · " + waves.toLocaleString("en-IN") + " WAVES · STAGE 1 ABOUT " + mins + " MIN",
      line2: (f && f.id === "collect" && use.driver >= 1) ? "toPandas() pulls every row into one 8 GB driver: it fails long before the executors are busy" :
        e >= 1 ? "The job no longer fits the 02:00 to 05:30 window: add executors (more slots), or read less (partition pruning, fewer columns)" :
        e >= 0.6 ? "Still fits the 3.5 hour window, but a retry or a lost executor would make the dashboard late" :
        gb < 4 ? "E.G. at this size one laptop with pandas, Polars or DuckDB would be simpler; Spark's start-up time dominates" :
        "E.G. 12 slots each finishing a 128 MB task in about 8 s: plenty of room in the window" };
  },
  steps: []
};
