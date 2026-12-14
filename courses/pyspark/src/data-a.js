/* ===== PYSPARK COURSE DATA: config, roadmap, tracker (part A) ===== */
(function () {
  var DAY = 86400000, BASE = 2 * 3600 * 1000; /* scene clock starts 02:00:00.000 IST on 19 Nov */
  function pad(n, w) { n = String(n); while (n.length < (w || 2)) n = "0" + n; return n; }
  window.COURSE = {
    title: "PySpark",
    current: "m1",
    storeKey: "pysx-",
    types: { req: "Plan / instruction", resp: "Result / status", write: "Shuffle / write", hit: "Bulk read (scan)", fail: "Failure" },
    fmtDur: function (v) {
      v = v || 0;
      if (v < 1) return (Math.round(v * 10) / 10) + " ms";
      if (v < 1000) return Math.round(v) + " ms";
      if (v < 60000) return (Math.round(v / 100) / 10) + " s";
      if (v < 3600000) return (Math.round(v / 6000) / 10) + " min";
      return (Math.round(v / 360000) / 10) + " h";
    },
    fmtAt: function (v) {
      var t = BASE + (v || 0), d = Math.floor(t / DAY), r = t % DAY;
      return (d ? "Day " + (d + 1) + " " : "") + pad(Math.floor(r / 3600000)) + ":" + pad(Math.floor(r / 60000) % 60) + ":" + pad(Math.floor(r / 1000) % 60) + "." + pad(Math.floor(r) % 1000, 3);
    },
    layers: [["all", "All"], ["code", "Your code"], ["driver", "Driver"], ["exec", "Executors"], ["store", "Storage"]],
    groups: [["all", "All"], ["core", "Foundations"], ["df", "DataFrames"], ["perf", "Performance"], ["prod", "Production"]],
    factLabels: [["problem", "Problem it solves"], ["useWhen", "Use when"], ["avoidWhen", "Avoid when"], ["numbers", "Typical numbers"], ["tools", "Common tools"], ["failsHow", "Fails how"]],
    upcomingNote: "Modules open one at a time. Finish this one, take the 5-question quiz, send me your score and your teach-back in chat, then say \"next module\". The new module is added to this same Explorer, and earlier modules stay playable as revision notes.",
    searchHint: "No match. Try driver, executor, lazy, action, partition, stage, task, shuffle, broadcast, collect, explain or AQE.",
    roadmap: [
      { id: "m1", n: "1", title: "Foundations: how a PySpark job runs", group: "core", gist: "Driver, executors and the cluster manager; lazy transformations vs actions; partitions, jobs, stages, tasks; narrow vs wide; the shuffle", status: "active" },
      { id: "m2", n: "2", title: "DataFrames: read, shape, write", group: "df", gist: "SparkSession, reading CSV, JSON and Parquet, schemas (never infer in production), select, filter, withColumn, nulls, write modes" },
      { id: "m3", n: "3", title: "Aggregations and joins", group: "df", gist: "groupBy and agg, join types, broadcast vs sort-merge joins, duplicate keys that multiply rows, anti and semi joins" },
      { id: "m4", n: "4", title: "Window functions and complex types", group: "df", gist: "row_number to dedupe, running totals, lag and lead; structs, arrays, maps, explode, JSON columns" },
      { id: "m5", n: "5", title: "Spark SQL and the query plan", group: "perf", gist: "Temp views, spark.sql, Catalyst, reading explain() bottom up, predicate and column pushdown, Adaptive Query Execution (AQE)" },
      { id: "m6", n: "6", title: "Performance tuning", group: "perf", gist: "Partition sizing, repartition vs coalesce, cache and persist, data skew and salting, spill, the Spark UI, small files" },
      { id: "m7", n: "7", title: "Python UDFs, pandas UDFs and Arrow", group: "perf", gist: "Why plain Python UDFs are slow, built-in functions first, vectorised pandas UDFs, applyInPandas, toPandas safely" },
      { id: "m8", n: "8", title: "Lakehouse writes with Delta Lake", group: "prod", gist: "Partitioned writes, dynamic partition overwrite, MERGE upserts, idempotent reruns, OPTIMIZE and compaction, time travel" },
      { id: "m9", n: "9", title: "Structured Streaming", group: "prod", gist: "Micro-batches, sources and sinks, checkpoints, event time, watermarks, exactly-once to Delta, foreachBatch. Streaming concepts are owned by the Kafka and Real-time Streaming course: this module is the Spark API only" },
      { id: "m10", n: "10", title: "Production PySpark and the interview round", group: "prod", gist: "Project layout, pytest with a local SparkSession, spark-submit and Databricks or Fabric jobs, config, and a 45-minute Spark interview. The interview case is an OTT play-events job" }
    ],
    tracker: {
      rows: [
        ["Course", "PySpark · 10 modules · started 19 Nov 2026"],
        ["Now", "Module 1 · Foundations: how a PySpark job runs"],
        ["Modules done", "0 of 10"],
        ["Hands-on labs", "0 of 1 · Lab 1: watch a PySpark job run on your laptop"],
        ["Quizzes", "None taken · Quiz 1 (5 questions) is in the Teach panel"]
      ],
      weak: ["Not measured yet. Your pre-check, quiz score and exercise answers set the baseline."],
      note: "Updated after every module from your actual answers. Under 4 of 5 on a quiz means I re-teach the weak part before the next module."
    },
    modules: {}
  };
})();
