/* ===== Module 1: compare tab and quiz (part G) ===== */
(function () {
  var M = window.COURSE.modules.f1, MIN = 60000, H = 3600000;

  M.compare = {
    bars: [
      { title: "Power BI storage modes: how long does 'refresh' take?",
        sub: "Time to make 18 Nov visible to reports for this model (about 50 M rows of history), log scale. E.G. illustrative, not a benchmark.",
        series: [["Refresh or framing time", "var(--c-write)"]],
        groups: [
          { label: "Import: full refresh", values: [25 * MIN], notes: ["copies every row into the model again"] },
          { label: "Import: incremental refresh", values: [3 * MIN], notes: ["only recent partitions"] },
          { label: "Direct Lake: framing", values: [6000], notes: ["metadata only"] },
          { label: "DirectQuery", values: [1], notes: ["no refresh, but every visual queries the source"] }
        ],
        note: "Direct Lake's refresh is seconds because no data moves. The cost reappears elsewhere: the first query after framing loads columns into memory, and DirectQuery pays on every single visual." },
      { title: "Where the time went for bill B-77019",
        sub: "Time per hop, log scale. E.G. typical values from the scene.",
        series: [["Time for this step", "var(--c-req)"]],
        groups: [
          { label: "Insert into sales DB", values: [12] },
          { label: "Warm Direct Lake visual", values: [40] },
          { label: "Cold visual (transcoding)", values: [1100] },
          { label: "Direct Lake framing", values: [6000] },
          { label: "Spark session start", values: [9000] },
          { label: "SQL endpoint metadata sync", values: [20000] },
          { label: "Copy from Azure SQL", values: [38000] },
          { label: "MERGE into silver", values: [52000] },
          { label: "Waiting for 02:00 schedule", values: [475 * MIN] }
        ],
        note: "Almost all the delay is waiting for the nightly schedule. Inside Fabric the hand-offs (endpoint sync, framing) take seconds, because no data is copied between engines." }
    ],
    grid: {
      title: "Which Fabric item fits which job",
      sub: "Best = usual first choice; Can = workable; · = poor fit. Typical, check current features.",
      lab: { Y: "Best", S: "Can", P: "·" },
      layers: ["Lakehouse (Spark)", "SQL analytics endpoint", "Warehouse", "Data pipeline", "Dataflow Gen2", "Eventhouse (KQL)", "Direct Lake model"],
      cols: ["Store raw files", "Python / Spark transforms", "T-SQL writes + transactions", "Read-only SQL for analysts", "Low-code ingestion", "Streaming events", "Fast Power BI"],
      cells: [
        ["Y", "Y", "P", "S", "P", "P", "S"],
        ["P", "P", "P", "Y", "P", "P", "S"],
        ["P", "P", "Y", "Y", "P", "P", "S"],
        ["S", "S", "S", "P", "Y", "P", "P"],
        ["S", "P", "S", "P", "Y", "P", "P"],
        ["P", "P", "P", "S", "P", "Y", "S"],
        ["P", "P", "P", "P", "P", "P", "Y"]
      ],
      note: "No single item does everything. A common pattern: pipeline or Dataflow Gen2 to land, lakehouse and Spark for bronze and silver, lakehouse or warehouse for gold, Direct Lake for reports, Eventhouse when events must be analysed within seconds."
    },
    tables: [
      { title: "Fabric experiences at a glance",
        head: ["Experience", "Main items", "Used for", "In this scene"],
        rows: [
          ["Data Factory", "Data pipeline, Copy job, Dataflow Gen2", "Ingest and orchestrate", "pl_nightly_sales"],
          ["Data Engineering", "Lakehouse, Notebook, Spark job definition", "Spark transforms, files and Delta tables", "lh_sales, nb_silver_gold"],
          ["Data Warehouse", "Warehouse, SQL analytics endpoint", "T-SQL analytics and loads", "lh_sales endpoint"],
          ["Data Science", "Notebook, ML model, Experiment", "Machine learning on OneLake data", "Not used"],
          ["Real-Time Intelligence", "Eventstream, Eventhouse, Activator, real-time dashboard", "Events in seconds; alerts", "Module 7"],
          ["Databases", "SQL database in Fabric, Mirrored database", "Operational SQL; replicate sources into OneLake", "Module 2 (mirroring)"],
          ["Power BI", "Semantic model, Report, App", "Models, measures and reports", "Store Sales, Daily store sales"]
        ] },
      { title: "Lakehouse vs warehouse vs SQL endpoint",
        head: ["", "Lakehouse", "SQL analytics endpoint", "Warehouse"],
        rows: [
          ["Storage", "OneLake: Files + Delta Tables", "Reads the lakehouse's Delta Tables", "OneLake: Delta Tables"],
          ["Write with", "Spark, pipelines, Dataflow Gen2", "Cannot write lakehouse tables", "T-SQL (INSERT, UPDATE, DELETE, MERGE, COPY INTO), pipelines"],
          ["Read with", "Spark, SQL endpoint, Power BI", "T-SQL", "T-SQL, Spark (read), Power BI"],
          ["Transactions", "Per Delta table", "Read only", "Multi-table T-SQL transactions"],
          ["Best for", "Engineers, raw and semi-structured data", "Analysts on lakehouse tables", "SQL teams, dimensional loading"]
        ] },
      { title: "Power BI storage modes",
        head: ["Mode", "Where data lives at query time", "Refresh", "Watch out for"],
        rows: [
          ["Import", "Copy inside the model", "Copies data again (minutes to hours)", "Refresh windows, a second copy, model size limits"],
          ["DirectQuery", "In the source; every visual queries it", "None needed", "Slow visuals, load on the source"],
          ["Direct Lake", "Delta files in OneLake, columns cached in memory on demand", "Framing (seconds)", "Guardrails per SKU, fallback to DirectQuery, cold first query"]
        ] }
    ]
  };

  M.quiz = { pass: 4, items: [
    { q: "Which statement about OneLake is correct?",
      options: ["Each workspace needs its own Azure storage account", "There is one OneLake per tenant, built on ADLS Gen2, and Fabric tables in it are stored as Delta Parquet", "OneLake stores data only for Power BI"], answer: 1,
      explain: "One lake per tenant, provisioned with Fabric. Workspaces are containers, items are folders, and every engine reads the same Delta Parquet files." },
    { q: "A SQL-only team needs UPDATE statements and multi-table transactions. Which item should hold their gold tables?",
      options: ["A lakehouse, written through its SQL analytics endpoint", "A warehouse", "A Dataflow Gen2"], answer: 1,
      explain: "The SQL analytics endpoint is read-only. A warehouse gives full T-SQL DML and transactions on Delta tables in OneLake." },
    { q: "In the 'Heavy backfill' replay, why were 09:00 reports throttled when the backfill finished before midnight?",
      options: ["The backfill locked the sales tables", "Background usage is smoothed over 24 hours, so the overspend carried into the morning, and every workspace on the F64 shares that budget", "Power BI reports always slow down after midnight"], answer: 1,
      explain: "Smoothing spreads cost forward. Once overage built up, Fabric delayed and then rejected interactive work on the whole capacity." },
    { q: "A Direct Lake model is built on a SQL view in the SQL analytics endpoint. What is the likely effect?",
      options: ["Nothing: views are fully supported in Direct Lake mode", "Queries on it fall back to DirectQuery through the endpoint, so reports get slower and use more CUs", "The model refuses to refresh"], answer: 1,
      explain: "Direct Lake on SQL reads Delta tables. Views and endpoint-defined security cause DirectQuery fallback. Model on tables and set 'Direct Lake only' to catch it." },
    { q: "Why does the notebook MERGE silver_sales on bill_id instead of appending?",
      options: ["MERGE is faster than append", "So a retry or rerun for the same day updates existing bills instead of adding duplicates", "Delta tables do not support append"], answer: 1,
      explain: "Idempotency: running the same load twice gives the same table. Appends double-count on retry." }
  ] };
})();
