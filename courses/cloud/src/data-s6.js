/* ===== Session 1.6 Data engineering on the cloud (one file) ===== */
(function () {
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }
  function fd(raw, k, v, note) { return { parts: [{ name: "Failure", share: 100, fields: [f(k, v, note, true)] }], raw: raw }; }
  var PLAY = 300000;       /* 20:00 */
  var LATE = 20100000;     /* 01:30 */
  var BATCH = 21900000;    /* 02:00 */
  var AM = 47100000;       /* 09:00 */

  var M = window.COURSE.modules.s6 = {
    id: "s6",
    label: "Session 1.6",
    duration: "about 50 minutes plus a 40-minute lab",
    title: "Data engineering on the cloud",
    subtitle: "From raw play events to a trusted dashboard: lake, pipeline, warehouse, BI",
    scenario: "The last mile. Play events captured during the IPL final land raw in bronze. At 02:00 a pipeline copies changed subscriptions from the app database, a Spark job cleans and de-duplicates events into silver and builds business tables in gold, quality checks gate the run, the catalog records lineage, and at 09:00 the morning dashboard reads 18 MB instead of 3 GB. Every block from Sessions 1.1 to 1.5 shows up, and at each step you see the Azure, AWS and Fabric names side by side.",
    fits: "Session 6 of 6, the end of Part 1. It assembles regions (1.1), private networking (1.2), scripting (1.3), identities (1.4) and building blocks (1.5) into a data platform, then hands over to Part 2 (Azure in depth, from 2.1) and Part 3 (AWS in depth, from 3.1). The Data Engineering Explorer owns pipeline design and the medallion pattern in depth, and Data Modelling owns star schemas; here you get the cloud services that implement them and how the clouds compare.",
    whyDefault: "This is your job: turning raw events into numbers people trust, on cloud services, at a sensible cost. One night's pipeline shows which service does what on each cloud and where things usually go wrong.",
    goal: [
      "Explain data lake, data warehouse and lakehouse, and why storage and compute are separate in the cloud",
      "Walk through a batch pipeline bronze → silver → gold with orchestration, idempotent writes and quality checks",
      "Map each pipeline stage to Azure, AWS and Microsoft Fabric services and say where they genuinely differ",
      "Plan your next steps: Part 2 and Part 3 sessions, and a certification path for a cloud data engineer"
    ],
    essential: [
      ["Essential", "Lake (files, cheap, any format) vs warehouse (tables, SQL, fast) vs lakehouse (tables on lake files: Delta, Iceberg)"],
      ["Essential", "Medallion recap: bronze raw, silver cleaned, gold business-ready (depth: Data Engineering Explorer)"],
      ["Essential", "Orchestration, incremental loads (watermarks), idempotency, data quality gates"],
      ["Essential", "Parquet + partitioning: why queries read MB instead of GB"],
      ["Essential", "Service map: ADF/Fabric pipelines vs Glue/Step Functions; Databricks/Fabric Spark vs Glue/EMR; Fabric/Synapse vs Redshift/Athena"],
      ["Good to know", "Streaming vs batch, late data, schema evolution, catalogs and lineage (Purview, Unity Catalog, Glue Data Catalog)"],
      ["Good to know", "Certifications: DP-900, DP-700, AZ-900, AZ-104; AWS CLF-C02, SAA-C03, DEA-C01"],
      ["Optional now", "Table format internals, Kafka (new Kafka course), dbt (new dbt course)"]
    ],
    recall: [
      { q: "Recall 1.5: where do raw play events land, and why there?",
        options: ["In Cosmos DB, because it is fast", "In object storage (bronze), because it is cheap, durable and every engine can read it", "On the VM's disk"], answer: 1,
        explain: "Object storage is the foundation of the lake. Today it gets layers: bronze, silver, gold." },
      { q: "Recall 1.4: the Spark job reads bronze and writes silver and gold. What identity setup fits?",
        options: ["One account key shared by everything", "A managed identity with Reader on bronze and Contributor on silver and gold", "Owner on the subscription"], answer: 1,
        explain: "Least privilege per workload: read raw, write curated. Analysts get Reader on gold only." },
      { q: "Recall 1.3: why does an idempotent job matter for nightly pipelines?",
        options: ["It runs faster", "Re-running for the same date gives the same result, so retries and backfills cannot double-count", "It needs no logs"], answer: 1,
        explain: "Today you will see the same idea in Spark: MERGE on event_id and overwrite by partition." },
      { q: "Recall 1.1: the dashboard query read only 410 MB of 3.1 GB. Why?",
        options: ["Compression only", "Parquet is columnar, so the engine reads only the needed columns", "The query was cached"], answer: 1,
        explain: "Columnar files skip unneeded columns. Today partitioning skips unneeded files too, cutting it to 18 MB." }
    ],
    preCheck: [
      { q: "Which layer should a business dashboard read?",
        options: ["Bronze", "Silver", "Gold"], answer: 2,
        explain: "Gold holds business-ready, aggregated and modelled tables. Bronze is raw; silver is cleaned but detailed." },
      { q: "A lakehouse table format like Delta Lake adds what to files in a lake?",
        options: ["Nothing, it is just Parquet", "Transactions (ACID), schema enforcement and time travel on top of Parquet files", "Encryption"], answer: 1,
        explain: "Delta, Iceberg and Hudi keep a transaction log next to Parquet files, so updates, merges and consistent reads work like a database table." },
      { q: "Which is Microsoft Fabric's single storage layer called?",
        options: ["OneLake", "Blob Gen3", "Data Lake Store"], answer: 0,
        explain: "OneLake is Fabric's tenant-wide lake (built on ADLS Gen2), storing tables in Delta format. Part 2 Session 2.10 covers it in depth." }
    ],
    analogy: {
      text: "Think of a newsroom on match night. Bronze is the pile of raw reporter notes, kept exactly as they came in, duplicates and typos included, because you may need to check them later. Silver is the sub-editors' desk: facts checked, duplicates removed, names spelled one way. Gold is the printed front page: the few numbers and stories readers need, laid out for them. The orchestrator is the night editor's schedule saying who works on what, in what order, and what happens if a story is late. Quality checks are the fact-checker who can stop the presses. The catalog is the archive index saying where every story came from.",
      breaksWhen: "A newspaper prints once. A data platform re-prints: late notes arrive after the deadline, a source changes its format, and yesterday's front page must be corrected without printing duplicates. That is why idempotent writes, schema checks and reprocessing windows matter."
    },
    overview: {
      simple: "Data engineering on the cloud means getting data from where it is created (apps, databases, devices) into a shape people can use (dashboards, reports, models), reliably and cheaply. Raw data lands in a data lake on object storage. Scheduled pipelines clean it and turn it into business tables. A warehouse or lakehouse serves those tables with SQL to BI tools. Because storage and compute are separate, you keep lots of data cheaply and pay for compute only while it runs.",
      detailed: "A data lake stores files (JSON, CSV, Avro, Parquet) on object storage; a warehouse stores managed tables optimised for SQL; a lakehouse puts an open table format (Delta Lake, Apache Iceberg) on lake files so one copy serves both Spark and SQL. Ingestion is batch (copy changed rows since a watermark) or streaming (Event Hubs capture, Kinesis Firehose). Transformation runs in Spark (Databricks, Fabric, Synapse, Glue, EMR) or SQL (warehouse, dbt). An orchestrator (Data Factory, Fabric pipelines, Airflow, Step Functions, Glue workflows) schedules, retries and alerts. The medallion pattern layers it: bronze raw and append-only, silver cleaned, de-duplicated and conformed, gold modelled for consumers. Quality checks gate promotion between layers; a catalog (Purview, Unity Catalog, Glue Data Catalog, Lake Formation) tracks schemas, owners, lineage and access.",
      interview: "I design pipelines around three guarantees: every run is idempotent, so retries and backfills never double-count; every layer has quality gates, so bad data stops before gold; and everything is observable, with freshness and row-count alerts. On Azure that is typically ADLS Gen2 or OneLake, Data Factory or Fabric pipelines, Spark in Databricks or Fabric with Delta, a Fabric warehouse or SQL endpoint, Power BI, and Purview or Unity Catalog. On AWS: S3, Glue or Step Functions, Glue or EMR Spark with Iceberg, Athena or Redshift, QuickSight, and the Glue Data Catalog with Lake Formation. The patterns are the same; the service names change."
    },
    tradeoffs: [
      "Lake vs warehouse vs lakehouse: cheapest and most flexible vs fastest SQL with less flexibility vs one copy for both, with table-format discipline",
      "Batch vs streaming: simpler and cheaper vs fresher data with more moving parts (late events, state, exactly-once concerns)",
      "ETL vs ELT: transform before loading vs load raw then transform in the platform (the cloud default)",
      "Fabric (SaaS, one capacity) vs Azure PaaS pieces vs Databricks: least to operate vs most control per service vs best-in-class Spark across clouds",
      "Spark vs SQL for transforms: any data and complex logic vs simpler, cheaper, easier to hire for (dbt)"
    ],
    facts: {
      problem: "Raw operational data is messy, duplicated, scattered and too big to query directly; people need fresh, trusted, fast numbers.",
      useWhen: "Any analytics, reporting or ML on data from more than one system or beyond a few GB.",
      avoidWhen: "Do not build a lakehouse for one small database and three reports; a managed SQL database and Power BI may be enough.",
      numbers: "E.G. 41 M events/night ≈ 3.1 GB Parquet · target file size 128 MB to 1 GB · partition by date (not by user) · Spark cluster start 3 to 7 min · Athena/BigQuery-style billing ≈ per TB scanned · Fabric capacities billed per CU-hour.",
      tools: "ADLS Gen2, OneLake, Data Factory, Fabric (pipelines, lakehouse, warehouse, Power BI), Databricks, Synapse, Purview · S3, Glue, EMR, Athena, Redshift, Kinesis Firehose, Lake Formation, QuickSight · Delta Lake, Iceberg, dbt, Airflow.",
      failsHow: "Duplicates from at-least-once delivery, silent schema changes, thousands of tiny files, late data never reprocessed, no quality gate, full reloads that grow cost every month.",
      azure: "ADLS Gen2 / OneLake · Data Factory or Fabric Data pipelines · Databricks or Fabric Spark (Delta) · Fabric Warehouse / SQL endpoint, Synapse · Power BI · Purview, Unity Catalog.",
      aws: "S3 · Glue workflows, Step Functions, MWAA (Airflow) · Glue Spark, EMR (Iceberg/Delta/Hudi) · Athena, Redshift · QuickSight · Glue Data Catalog, Lake Formation."
    },
    layers: { people: ["de", "bi"], net: ["orch"], compute: ["spark", "wh"], data: ["hub", "crm", "bronze", "silver", "gold", "cat"] },
    seqOrder: ["hub", "crm", "orch", "spark", "bronze", "silver", "gold", "cat", "wh", "bi", "de"],
    zones: [
      { id: "zb", x: 300, y: 40, w: 140, h: 280, label: "BRONZE · RAW", cls: "az" },
      { id: "zs", x: 456, y: 40, w: 140, h: 280, label: "SILVER · CLEAN", cls: "az" },
      { id: "zg", x: 612, y: 40, w: 150, h: 400, label: "GOLD · BUSINESS", cls: "az" },
      { id: "lake", x: 288, y: 16, w: 486, h: 436, label: "LAKE / ONELAKE · CENTRAL INDIA", cls: "region" }
    ],
    nodes: [
      { id: "hub", kind: "tray", label: "Event Hubs capture", short: "Events", sub: "Session 1.5 stream", x: 90, y: 110 },
      { id: "crm", kind: "cylinder", label: "Subscriptions DB", short: "App DB", sub: "Azure SQL", x: 90, y: 270 },
      { id: "orch", kind: "rocket", label: "Orchestrator", short: "Pipeline", sub: "ADF / Fabric · 02:00", x: 200, y: 470 },
      { id: "de", kind: "laptop", label: "Data engineer", short: "You", sub: "on call", x: 76, y: 470 },
      { id: "bronze", kind: "lake", label: "Bronze", short: "Bronze", sub: "as received", x: 370, y: 180 },
      { id: "spark", kind: "chip", label: "Spark job", short: "Spark", sub: "Databricks / Fabric", x: 450, y: 370 },
      { id: "silver", kind: "lake", label: "Silver", short: "Silver", sub: "Delta · deduped", x: 526, y: 180 },
      { id: "gold", kind: "lake", label: "Gold", short: "Gold", sub: "fact_play · dims", x: 687, y: 140 },
      { id: "wh", kind: "cylinder", label: "SQL endpoint / warehouse", short: "SQL", sub: "Fabric WH / Synapse", x: 687, y: 330 },
      { id: "bi", kind: "chart", label: "Power BI", short: "Dashboard", sub: "09:00 refresh", x: 830, y: 330 },
      { id: "cat", kind: "lens", label: "Catalog", short: "Catalog", sub: "Purview / Unity", x: 830, y: 120 }
    ],
    links: [
      { from: "hub", to: "bronze" }, { from: "crm", to: "bronze" }, { from: "orch", to: "crm" }, { from: "orch", to: "spark" }, { from: "spark", to: "bronze" },
      { from: "spark", to: "silver" }, { from: "spark", to: "gold" }, { from: "gold", to: "wh" }, { from: "wh", to: "bi" }, { from: "cat", to: "gold" }, { from: "orch", to: "de" }
    ],
    infoAt: [280, 500],
    load: { min: 1, max: 500, start: 60, unit: "M events/day" },
    loadModel: function (r, f) {
      var gb = r * 0.075, files = f.id === "small" ? r * 1000 : Math.max(24, Math.ceil(gb / 0.25));
      var nodes = Math.min(16, Math.max(2, Math.ceil(gb / 4))), minutes = Math.round(8 + gb * 60 / (nodes * 12) + (f.id === "small" ? files / 120 : 0));
      var use = { spark: minutes / 120, wh: f.id === "small" ? 0.95 : 0.05 + r / 2000, bronze: 0.05 + gb / 800 };
      var ok = minutes <= 120 && f.id !== "schema" && f.id !== "dupes";
      return { use: use, ok: ok,
        line1: r + " M EVENTS → " + gb.toFixed(1) + " GB PARQUET · " + files.toLocaleString("en-IN") + " FILES · " + nodes + " SPARK NODES",
        line2: minutes > 120 ? "Run ~" + minutes + " min: misses the 04:00 window · compact files or add nodes" :
          f.id === "small" ? "Tiny files: listing and opening them dominates (" + minutes + " min) · compact to 128 MB to 1 GB" :
          "E.G. nightly run ~" + minutes + " min · compute ≈ ₹" + Math.round(nodes * minutes / 60 * 45).toLocaleString("en-IN") + " · storage grows ~" + gb.toFixed(1) + " GB/day" };
    },
    steps: []
  };
  var S = M.steps;

  S.push({ n: 1, from: "hub", to: "bronze", type: "write", at: PLAY, ms: 300000, info: "Capture: one Avro file per partition every 5 min",
    caption: "All evening, Event Hubs Capture (Session 1.5's stream) writes the raw events into bronze as Avro files, one per partition every five minutes, under date and hour folders.",
    why: "Bronze keeps data exactly as received. If a later step has a bug, you can rebuild everything downstream from it.",
    deep: "Bronze is append-only and immutable: never edit it, only add. Formats are whatever arrives (Avro, JSON, CSV). AWS: Kinesis Data Firehose delivers to S3 the same way. In Fabric, Eventstream can land events into a lakehouse table directly.",
    say: "Bronze is our replayable source of truth: raw, append-only, partitioned by arrival date, with tight access because it can contain personal data.",
    tip: "Raw events land, untouched.",
    decode: { parts: [{ name: "Bronze", share: 100, fields: [f("Path", "bronze/play_events/date=2026-11-19/hour=20/17_05.avro", "", true), f("Format", "Avro (as captured)", "", true), f("Access", "pipelines + small DE group", "Session 1.4.", true), f("AWS twin", "Firehose → s3://lake/bronze/…", "")] }],
      raw: "bronze/play_events/date=2026-11-19/hour=20/\n  00_00.avro  00_05.avro … 31_55.avro   (32 partitions × 12 files/hour)" } });

  S.push({ n: 2, from: "orch", to: "crm", type: "req", at: BATCH, ms: 30000, info: "Copy subscriptions WHERE updated_at > last watermark",
    caption: "02:00. The orchestrator starts the nightly pipeline. First, a copy activity reads only the subscription rows that changed since the last run, using a watermark column.",
    why: "Incremental loads keep the source database calm and the run fast. Copying the whole table every night costs more every month.",
    deep: "The watermark (last max updated_at) is stored by the pipeline. Change data capture (CDC) is the more robust option: it also sees deletes. The pipeline uses a managed identity to read the database through a private endpoint (Sessions 1.2 and 1.4). AWS: Glue job or AWS DMS. Fabric: Data pipeline copy activity or mirroring.",
    say: "I load incrementally with a watermark or CDC, never full reloads by default, and I make sure deletes are handled.",
    tip: "Only what changed.",
    decode: { parts: [{ name: "Copy", share: 100, fields: [f("Source", "sql-app.subscriptions", "", true), f("Filter", "updated_at > '2026-11-19 02:00:04'", "Last watermark.", true), f("Rows", "18,402", "", true), f("Auth", "managed identity, private endpoint", "", true)] }],
      raw: "SELECT * FROM dbo.subscriptions\nWHERE updated_at > @last_watermark AND updated_at <= @run_start;\n-- 18,402 rows · new watermark 2026-11-20 02:00:00" } });

  S.push({ n: 3, from: "crm", to: "bronze", type: "write", ms: 12000, info: "→ bronze/subscriptions/date=2026-11-20/part-0.parquet",
    caption: "The changed rows are written to bronze as Parquet.",
    why: "Every source lands in bronze first, so all transformation happens in one place with one set of tools.",
    deep: "This is ELT: load raw, transform later in the platform. Keep the source's column names in bronze; renaming happens in silver.",
    say: "Sources land raw in bronze; transformation happens in Spark or SQL on the platform, not inside the copy tool.",
    tip: "Second source lands.",
    decode: { parts: [{ name: "Output", share: 100, fields: [f("Rows", "18,402", "", true), f("Size", "2.1 MB", "", true)] }], raw: "bronze/subscriptions/date=2026-11-20/part-0.parquet  2.1 MB" } });

  S.push({ n: 4, from: "orch", to: "spark", type: "req", ms: 240000, info: "Run notebook silver_play_events (job cluster)",
    caption: "Next, the orchestrator starts a Spark job on a job cluster that exists only for this run.",
    why: "Separate compute from storage: the cluster starts, works, and disappears; the data stays in the lake.",
    deep: "Databricks job clusters or Fabric Spark sessions start in minutes (pools make it faster) and auto-terminate. The job runs with its own identity: Reader on bronze, Contributor on silver and gold. AWS: Glue job (serverless Spark) or EMR Serverless.",
    say: "Batch jobs run on ephemeral job clusters with their own identity, so cost stops when the job stops.",
    tip: "Compute starts for the job.",
    decode: { parts: [{ name: "Job", share: 100, fields: [f("Cluster", "4 × 8-core workers, auto-terminate", "E.G.", true), f("Start time", "~4 min", "", true), f("Identity", "id-spark-prod", "", true)] }],
      raw: "Run silver_play_events · run_id 88124 · cluster job-88124 (4 workers) · state RUNNING" } });

  S.push({ n: 5, from: "spark", to: "bronze", type: "req", ms: 60000, info: "Read hour=* for date=2026-11-19 · 41.2 M events",
    caption: "Spark reads yesterday's bronze files: 384 Avro files, 41.2 million events.",
    why: "Reading one date partition, not the whole history, keeps the run proportional to one day's data.",
    deep: "Partition folders (date=…/hour=…) let engines skip everything else. Partition by low-cardinality columns you filter on (date), never by high-cardinality ones like user, which creates millions of tiny folders.",
    say: "I partition by date because every job and most queries filter by it.",
    tip: "Read one day.",
    decode: { parts: [{ name: "Read", share: 100, fields: [f("Files", "384", "", true), f("Events", "41,206,118", "", true), f("Partition filter", "date = 2026-11-19", "", true)] }],
      raw: "df = spark.read.format('avro').load('abfss://bronze@stlake.dfs.core.windows.net/play_events/date=2026-11-19/')" } });

  S.push({ n: 6, from: "spark", to: "silver", type: "write", ms: 420000, info: "Parse, cast, dedupe on event_id, quarantine bad rows → MERGE into Delta",
    caption: "Spark parses the JSON body, fixes types, removes duplicate events by event_id, sends rows that fail validation to a quarantine table, and MERGEs the rest into the silver Delta table.",
    why: "Silver is where data becomes trustworthy: one row per real event, correct types, consistent names.",
    deep: "The stream delivers at least once (Session 1.5), so retries create duplicates; MERGE on event_id makes the write idempotent, so re-running the job never doubles counts. Delta Lake keeps a transaction log, so readers never see half-written data and you can time-travel to yesterday's version. AWS: the same with Iceberg or Delta on S3 via Glue or EMR.",
    say: "Silver writes are idempotent MERGEs on a business key, bad rows go to quarantine with a reason, and the table format gives ACID and time travel.",
    tip: "Clean, dedupe, merge.",
    predict: { question: "Why MERGE on event_id instead of simply appending to silver?",
      options: ["MERGE is faster", "At-least-once delivery and job retries create duplicates; MERGE on the event's id keeps one row per real event", "Append is not allowed in Delta"], answer: 1,
      explain: "Duplicates come from the stream (retries) and from re-running jobs. Keying on event_id makes the write idempotent: same input, same table, however many times it runs." },
    decode: { parts: [{ name: "Silver rules", share: 100, fields: [f("Duplicates removed", "781,204 (1.9%)", "Client and stream retries.", true), f("Quarantined", "3,118", "Missing title_id or bad timestamps.", true), f("Rows merged", "40,421,796", "", true), f("Format", "Delta (Parquet + log)", "", true)] }],
      raw: "MERGE INTO silver.play_events t\nUSING staged s ON t.event_id = s.event_id\nWHEN NOT MATCHED THEN INSERT *;\n-- numInsertedRows 40,421,796 · numSkipped (already present) 0" } });

  S.push({ n: 7, from: "spark", to: "gold", type: "write", ms: 300000, info: "fact_play_hourly + dim_title + dim_subscription",
    caption: "From silver, the job builds gold: a fact table of plays by title, hour and plan, joined to title and subscription dimensions. It overwrites only yesterday's partition.",
    why: "Gold is shaped for the questions people ask. Small, modelled tables make dashboards fast and numbers consistent.",
    deep: "A star schema (facts with measures, dimensions with descriptions) is the usual gold shape; the Data Modelling Explorer owns the details. 'Overwrite partition date=2026-11-19' (replaceWhere in Delta) is idempotent too. Gold contains no viewer-level personal data, so analysts can read it (Session 1.4).",
    say: "Gold is modelled for consumers, built by partition overwrite so it is idempotent, and free of personal data so access can be broad.",
    tip: "Business tables.",
    decode: { parts: [{ name: "Gold", share: 100, fields: [f("fact_play_hourly", "title × hour × plan × device", "", true), f("Rows for the day", "118,402", "From 40 M events.", true), f("Write mode", "replaceWhere date = 2026-11-19", "", true), f("Personal data", "none", "", true)] }],
      raw: "(silver_df.groupBy('event_date','event_hour','title_id','plan','device')\n   .agg(F.count('*').alias('plays'), F.sum('watch_s').alias('watch_s'))\n   .write.format('delta').mode('overwrite')\n   .option('replaceWhere', \"event_date = '2026-11-19'\").saveAsTable('gold.fact_play_hourly'))" } });

  S.push({ n: 8, from: "cat", to: "gold", type: "req", ms: 20000, info: "Scan: schema, lineage bronze → silver → gold, classification",
    caption: "The catalog records the new table versions, lineage from bronze to gold, owners, and classifications (silver has a personal user_key; gold does not).",
    why: "When a number looks wrong, lineage tells you where it came from. When an auditor asks where personal data lives, classification answers.",
    deep: "Unity Catalog (Databricks), Purview (Microsoft, also scans Fabric), Glue Data Catalog plus Lake Formation (AWS). Catalogs also enforce access in some platforms (Unity Catalog grants, Lake Formation permissions). Governance details belong to the Data Governance Explorer.",
    say: "Every table is registered with an owner, description, classification and lineage, so people can find and trust it.",
    tip: "Know where data came from.",
    decode: { parts: [{ name: "Catalog entry", share: 100, fields: [f("Table", "gold.fact_play_hourly", "", true), f("Owner", "data-platform", "", true), f("Lineage", "bronze.play_events → silver.play_events → gold", "", true), f("Classification", "silver.user_key: personal (pseudonymous)", "", true)] }],
      raw: "Lineage: eh-plays → bronze/play_events → silver.play_events → gold.fact_play_hourly → 'Match Night' report" } });

  S.push({ n: 9, from: "spark", to: "orch", type: "resp", ms: 30000, info: "Quality gate: rows in = merged + dupes + quarantined · null rate 0.01% · pass",
    caption: "Before the run is marked successful, checks compare counts across layers and test key rules. All pass, so the orchestrator marks the run green and records the new watermark.",
    why: "A pipeline that 'succeeds' with wrong data is worse than one that fails. Gates stop bad data before people see it.",
    deep: "Checks: row reconciliation, null and range rules, uniqueness of keys, freshness, and comparison with the same weekday last week. Tools: Delta constraints, Great Expectations, dbt tests, Databricks expectations, Glue Data Quality. On failure: stop, keep yesterday's gold, alert.",
    say: "Every layer has quality gates that fail the run loudly, so dashboards show yesterday's correct data rather than today's wrong data.",
    tip: "Checks gate the run.",
    decode: { parts: [{ name: "Checks", share: 100, fields: [f("Reconciliation", "41,206,118 = 40,421,796 + 781,204 + 3,118", "", true), f("title_id null rate", "0.01% (limit 1%)", "", true), f("vs last Thursday", "+6%", "Within ±30%.", true), f("Result", "PASS", "", true)] }],
      raw: "check reconcile ............ PASS\ncheck not_null(title_id) .... PASS (0.01%)\ncheck unique(event_id) ...... PASS\ncheck volume_vs_lastweek .... PASS (+6%)\nrun 88124 SUCCEEDED in 41 min" } });

  S.push({ n: 10, from: "bi", to: "wh", type: "req", at: AM, ms: 300, info: "Top titles last night (Direct Lake / SQL endpoint)",
    caption: "09:00. The 'Match Night' Power BI report asks for top titles by plays for last night.",
    why: "BI reads gold through a SQL endpoint or warehouse; analysts never touch raw files.",
    deep: "In Fabric, Power BI Direct Lake reads Delta tables in OneLake directly; the SQL analytics endpoint serves T-SQL. On Databricks, Databricks SQL warehouses. On AWS, Athena queries S3 tables in place (pay per TB scanned) or Redshift serves loaded or external tables, with QuickSight on top.",
    say: "Consumers read gold through SQL engines and semantic models; storage format and engine are chosen so the same tables serve BI and data science.",
    tip: "The dashboard asks.",
    decode: { parts: [{ name: "Query", share: 100, fields: [f("Engine", "Fabric SQL endpoint / Direct Lake", "", true), f("Filter", "event_date = '2026-11-19'", "", true)] }],
      raw: "SELECT TOP 10 t.title_name, SUM(f.plays) AS plays\nFROM gold.fact_play_hourly f JOIN gold.dim_title t ON t.title_id = f.title_id\nWHERE f.event_date = '2026-11-19'\nGROUP BY t.title_name ORDER BY plays DESC;" } });

  S.push({ n: 11, from: "wh", to: "gold", type: "req", ms: 900, info: "Reads 18 MB of 3.1 GB (partition + column pruning)",
    caption: "The engine reads only yesterday's partition and only the three columns it needs: about 18 MB instead of 3.1 GB.",
    why: "In pay-per-scan engines this is the bill; in capacity engines it is speed and capacity units. Either way, layout is cost.",
    deep: "Partition pruning skips folders for other dates; column pruning skips unneeded columns inside Parquet; file statistics skip row groups that cannot match. Session 1.1 read 410 MB from silver-level detail; gold plus partitioning cuts it further.",
    say: "I design layouts for the queries: partition by the common filter, keep files 128 MB to 1 GB, aggregate in gold, and check bytes scanned.",
    tip: "Read only what is needed.",
    predict: { question: "The same query against bronze Avro (all dates, row-based) would scan roughly...",
      options: ["The same 18 MB", "Many GB, because row formats and missing partition filters force reading everything", "Nothing; it would fail"], answer: 1,
      explain: "Row-based files must be read whole, and without a date partition filter every file is read. That is why BI never reads bronze." },
    decode: { parts: [{ name: "Scan", share: 100, fields: [f("Partitions read", "1 of 412 days", "", true), f("Columns read", "3 of 14", "", true), f("Bytes", "18 MB", "", true)] }],
      raw: "Query stats: files scanned 1 · bytes read 18.2 MB · partitions pruned 411 · duration 0.9 s" } });

  S.push({ n: 12, from: "wh", to: "bi", type: "resp", ms: 400, info: "10 rows · 1.3 s end to end",
    caption: "Ten rows back. The IPL final leads with 31.8 million plays.",
    why: "The whole chain, from a tap on a phone at 20:00 to a number at 09:00, is your platform.",
    deep: "Freshness for this report is 'yesterday by 04:00'. If the business needs minutes, a streaming path (Fabric Real-Time Intelligence, Databricks Structured Streaming, Kinesis + Flink) adds a hot layer; the Kafka and streaming course covers it.",
    say: "I agree freshness with the business per report: batch by morning is cheap; minutes needs a streaming path.",
    tip: "Numbers people trust.",
    decode: { parts: [{ name: "Result", share: 100, fields: [f("#1", "ipl-2026-final · 31.8 M plays", "", true), f("Freshness", "data complete to 23:59, ready 02:41", "", true)] }], raw: "title_name             plays\nIPL 2026 Final    31,804,117\nKBC S17 E44        1,203,551\n…" } });

  S.push({ n: 13, from: "orch", to: "de", type: "resp", ms: 0, info: "Run report: 41 min · ~₹1,300 compute · cluster terminated",
    caption: "The run summary reaches the data engineer: duration, cost, rows per layer, and that the cluster shut itself down. Nobody needed to wake up.",
    why: "Visibility of time and cost per run is how you keep a platform affordable as data grows.",
    deep: "Tag jobs and clusters with team and pipeline so cost reports split by owner (Session 1.1). Watch the trend: if run time grows faster than data, look for full reloads, tiny files or skew.",
    say: "Each pipeline reports duration, rows and cost per run, so we notice growth before finance does.",
    tip: "Done, measured, shut down.",
    decode: { parts: [{ name: "Run", share: 100, fields: [f("Duration", "41 min", "", true), f("Compute", "≈ ₹1,300 (E.G.)", "", true), f("Cluster", "terminated 02:42", "", true), f("Alert", "none", "", true)] }], raw: "Pipeline nightly_plays · Succeeded · 02:00:04 → 02:41:37\nActivities: copy_subscriptions ✓  silver_play_events ✓  gold_build ✓  quality_gate ✓" } });

  M.failures = [
    { id: "none", label: "Healthy", note: "" },
    { id: "dupes", label: "No dedupe: retried events counted twice",
      note: "An earlier version of the silver job simply appended. During the final, retries from phones and the stream duplicated 1.9% of events.",
      fix: "Make silver idempotent: MERGE on event_id (or dropDuplicates within a watermark window), overwrite gold by partition, and add a uniqueness check on event_id that fails the run.",
      patch: {
        6: { info: "APPEND without dedupe: 41.2 M rows (781k duplicates)", caption: "Every row is appended, duplicates included.", why: "At-least-once delivery means duplicates are normal; ignoring them is the bug." },
        9: { info: "No uniqueness check · run marked success", caption: "There is no check on event_id uniqueness, so the run passes.", why: "Missing gates let wrong data through quietly." },
        12: { type: "fail", info: "IPL final shows 32.4 M plays (overstated by ~600k)", caption: "The dashboard overstates plays. Marketing quotes the number in a press release.", why: "Wrong numbers travel fast and are expensive to correct." }
      } },
    { id: "schema", label: "App 8.5 renames title_id → content_id",
      note: "A new app version shipped at 21:00 with the field renamed. Nobody told the data team.",
      fix: "Agree a data contract with the app team, validate schema in silver, route unknown shapes to quarantine, and fail the run when null rates jump. The gate here did its job: gold kept yesterday's correct data.",
      patch: {
        6: { type: "fail", info: "title_id NULL for 38% of rows", caption: "Events from the new app have no title_id, so 38% of rows have nulls in the key column.", why: "Schema changes upstream are the most common pipeline breaker." },
        7: null,
        9: { type: "fail", info: "Quality gate FAIL: null rate 38% > 1% · run stopped, gold untouched, alert sent", caption: "The null-rate check fails, the run stops before gold, and on-call gets an alert at 02:31.", why: "Failing loudly kept wrong numbers off the dashboard." },
        12: { info: "Dashboard shows data up to 2026-11-18 with a 'stale' banner", caption: "Users see slightly old but correct numbers and a freshness warning.", why: "Stale and labelled beats fresh and wrong." }
      } },
    { id: "small", label: "Thousands of tiny files",
      note: "Capture was set to write every 10 seconds, so bronze and silver hold over 40,000 files of a few hundred KB per day. Move the Load slider.",
      fix: "Write fewer, larger files (capture window, batching), compact regularly (OPTIMIZE in Delta, auto-compaction, Iceberg rewrite), and target 128 MB to 1 GB per file.",
      patch: {
        5: { type: "fail", info: "Read 41,000 files: listing and opening take 9 min", caption: "Spark spends more time listing and opening files than reading data.", why: "Each file has fixed overhead. Thousands of tiny files are slow and costly." },
        11: { type: "fail", info: "Query opens 12,000 files: 38 s", caption: "The dashboard query is slow because even gold was written as many small files.", why: "Small files hurt every reader, not just the job." }
      } },
    { id: "late", label: "Late events after the outage",
      note: "Remember the region-outage variant in Session 1.1: phones buffered events and sent them hours later.",
      fix: "Reprocess a window (for example the last 3 days) by event date each night, MERGE so it stays idempotent, and track late-arrival rates. Decide with the business how long numbers may change.",
      patch: {
        2: [{ n: "1b", from: "hub", to: "bronze", type: "fail", at: LATE, ms: 60000, info: "1.2 M buffered events arrive at 01:30 with event_ts 20:00 to 21:00",
          caption: "Phones that were offline flush their buffers. These events happened during the final but arrive five hours late, in bronze folder hour=01.",
          why: "Arrival time and event time differ. Jobs that only read 'new arrival folders' put them on the wrong day or miss them.", tip: "Late data arrives." }, {}],
        7: { info: "Gold rebuilt for event dates 2026-11-17 to 19 (3-day window)", caption: "Because the job reprocesses a three-day window by event date, the final's hour now includes the late plays.", why: "Without the window, the final would be undercounted forever." }
      } }
  ];

  M.practice = [
    { level: "Easy", task: "Put each in bronze, silver or gold: (a) raw Avro from Event Hubs, (b) plays per title per hour, (c) events with duplicates removed and types fixed, (d) a copy of yesterday's subscriptions table as extracted, (e) a star schema for finance, (f) quarantined bad rows.",
      hint1: "Raw as received, cleaned detail, business-ready.", hint2: "Quarantine sits next to the layer whose rules it failed.",
      solution: "Bronze: (a), (d). Silver: (c), and (f) as silver's quarantine table. Gold: (b), (e).",
      why: "Interviewers use this to check you know what each layer promises." },
    { level: "Medium", task: "Map this pipeline to AWS services, one per stage: stream capture, raw storage, orchestration, Spark transform, catalog and access, SQL for BI, dashboard.",
      hint1: "Firehose, S3, Glue…", hint2: "Two SQL options: query in place or a warehouse.",
      solution: "Kinesis Data Streams + Firehose → S3 (bronze/silver/gold prefixes) → orchestration with Glue workflows, Step Functions or MWAA → Glue Spark jobs or EMR Serverless with Iceberg or Delta → Glue Data Catalog + Lake Formation permissions → Athena (in place, per TB scanned) or Redshift (Serverless) → QuickSight. Identity: IAM roles per job (Part 3 Session 3.1).",
      why: "Being able to translate a design between clouds is exactly what Part 3 builds on." },
    { level: "Hard", task: "The nightly run takes 41 min today and grows 4 minutes every month while data grows 3% a month. List likely causes and what you would measure.",
      hint1: "Run time growing faster than data means work is not proportional to the new data.", hint2: "Full reloads, small files, skew, and growing MERGE targets.",
      solution: "Likely: a full reload or full-table MERGE scan instead of incremental (check bytes read vs new bytes), small-file buildup (count files per partition, run OPTIMIZE), data skew (one huge title or device; check task-time distribution in the Spark UI), MERGE without partition pruning on the target (add event_date to the join condition), and slow source extraction. Measure bytes read per stage, files per partition and task skew; fix the biggest first.",
      why: "Performance work is about proportionality: daily work should scale with daily data." },
    { level: "Debug", task: "Finance says yesterday's revenue by plan in gold is 4% lower than the billing system. Walk through your investigation.",
      hint1: "Lineage, then reconcile layer by layer.", hint2: "Timing and late data, deletes, and join keys.",
      solution: "Use lineage to find gold's sources. Reconcile counts and sums per layer for that day: subscriptions in bronze vs the source (watermark gap? deletes or plan changes missed because no CDC?), silver vs bronze (quarantined rows? duplicates dropped wrongly?), gold vs silver (inner join to dim_subscription dropping rows with unknown plan?). Check time zones (IST vs UTC day boundary) and late updates after 02:00. Fix the cause, backfill idempotently, add a reconciliation check against billing totals.",
      why: "Reconciliation questions are daily work for data engineers and a favourite interview scenario." }
  ];

  M.mistakes = [
    { m: "Treating bronze as a place to fix data.", fix: "Bronze is raw and append-only. Fix in silver, keep bronze replayable." },
    { m: "Appending in silver and gold.", fix: "MERGE on keys or overwrite by partition so retries and backfills are safe." },
    { m: "No quality gates.", fix: "Reconciliation, null, uniqueness and volume checks that fail the run before gold." },
    { m: "Partitioning by user or another high-cardinality column.", fix: "Partition by date (and maybe one low-cardinality column); use clustering/Z-order for the rest." },
    { m: "Full reloads every night.", fix: "Watermarks or CDC; full reloads only for small dimensions." },
    { m: "BI or analysts reading bronze.", fix: "Serve gold through SQL engines and semantic models; restrict bronze." },
    { m: "Thinking Fabric removes all responsibility.", fix: "SaaS still leaves you data, access, capacity sizing, quality and cost (Session 1.1)." },
    { m: "Ignoring time zones.", fix: "Store UTC, derive IST dates explicitly, and document the day boundary used by finance." }
  ];

  M.daily = [
    { p: "The 02:00 pipeline failed on the copy step with 'login failed'.", fix: "Check the pipeline's identity still has a database user and role, and that the private endpoint and DNS work from its runtime (Sessions 1.2 and 1.4)." },
    { p: "A dashboard is slow after months of daily writes.", fix: "Small files and no compaction. Run OPTIMIZE / enable auto-compaction; check partition and file counts." },
    { p: "Business asks for 'live' match numbers.", fix: "Agree freshness. Minutes needs a streaming path (Fabric Real-Time Intelligence, Structured Streaming, Kinesis + Flink) next to the batch path." },
    { p: "A source team adds a column.", fix: "Allow additive schema evolution in silver, keep a contract, and alert on removed or renamed fields." },
    { p: "Fabric capacity is throttling at 09:00.", fix: "Spread refreshes, move heavy transforms off peak, check CU usage in the capacity metrics app, size or schedule the capacity." }
  ];

  M.interview = [
    { q: "Explain lake, warehouse and lakehouse.",
      a: "A lake stores files of any format cheaply on object storage; flexible but without table guarantees. A warehouse stores managed tables optimised for SQL with strong guarantees, but data must be loaded into it. A lakehouse adds an open table format such as Delta or Iceberg on lake files, giving ACID transactions, schema enforcement and time travel, so one copy serves Spark, SQL and BI. Fabric and Databricks are lakehouse-first; Redshift and Synapse dedicated pools are warehouse-first, with lake access.",
      followUp: "Why did the industry move this way? (Separate cheap storage from elastic compute, avoid copying data between lake and warehouse, open formats avoid lock-in.)" },
    { q: "Walk me through a medallion pipeline you would build for streaming app events.",
      a: "Events land in bronze through stream capture, raw and append-only, partitioned by arrival date. A scheduled Spark job parses and validates them, quarantines bad rows, removes duplicates by event_id with an idempotent MERGE into silver Delta tables, and reprocesses a short window by event date for late arrivals. Gold builds star-schema tables by partition overwrite. Quality gates between layers stop the run on failure, a catalog tracks lineage and classification, and BI reads gold through a SQL endpoint. Orchestration handles retries, alerts and watermarks.",
      followUp: "How do you handle a source schema change? (Contract, schema validation, quarantine, additive evolution allowed, alerts on breaking changes.)" },
    { q: "How do Azure, AWS and Fabric compare for a data platform?",
      a: "The patterns are identical; the packaging differs. Azure PaaS: ADLS Gen2, Data Factory, Databricks or Synapse, Purview, Power BI, each a separate resource you wire together. Fabric: one SaaS with OneLake, pipelines, Spark, warehouse, real-time and Power BI on one capacity, least to operate. AWS: S3, Glue, EMR, Athena, Redshift, Lake Formation, QuickSight, very granular and pay-per-use. I choose by the organisation's existing cloud, skills, governance needs and cost model rather than by features alone.",
      followUp: "Where does Databricks fit? (A Spark/lakehouse platform that runs on Azure, AWS and GCP, often chosen for portability and Spark depth.)" },
    { q: "What makes a pipeline idempotent and why do you care?",
      a: "Running it again with the same inputs produces the same outputs: deterministic paths per date, MERGE on business keys or overwrite by partition, no blind appends, and watermarks updated only after success. It matters because retries, reruns and backfills are routine, and without idempotency each one risks double counting.",
      followUp: "Give a non-idempotent example. (Appending yesterday's aggregates to gold every time the job runs.)" },
    { q: "How do you keep a cloud data platform's cost under control?",
      a: "Separate storage and compute and make compute ephemeral (job clusters, auto-pause, serverless SQL), process incrementally, lay out data for pruning (Parquet, date partitions, right-sized files), tier old raw data, schedule heavy work off-peak, tag everything by team and pipeline, set budgets and alerts, and review the top cost drivers weekly. In Fabric, size and schedule capacity; in pay-per-scan engines, watch bytes scanned.",
      followUp: "What usually drives the bill? (Always-on clusters, full reloads and unpartitioned scans.)" },
    { q: "Which certifications would you take as a cloud data engineer, and in what order?",
      a: "On Azure: AZ-900 or DP-900 for fundamentals if new, then DP-700 (Fabric Data Engineer), which replaced the retired DP-203, and AZ-104 if I own infrastructure. On AWS: CLF-C02 if new, then DEA-C01 (Data Engineer Associate) and SAA-C03 for architecture depth. Databricks Data Engineer Associate if the role uses Databricks. I pick based on the stack the target employers use, and pair each with a portfolio project.",
      followUp: "Why pair certs with projects? (Certs show breadth; a project shows you can build.)" }
  ];

  M.spoken60 = "Data engineering on the cloud turns raw events into trusted numbers. Raw data lands in a lake on object storage, in bronze, untouched and replayable. A scheduled pipeline loads only what changed, then Spark or SQL cleans, de-duplicates and conforms it into silver with idempotent merges, and builds modelled gold tables by partition overwrite. Quality gates between layers stop bad data before anyone sees it, and a catalog keeps lineage and classification. BI reads gold through a SQL endpoint, and layout, Parquet with date partitions and right-sized files, keeps queries fast and cheap. On Azure that is ADLS or OneLake, Data Factory or Fabric pipelines, Databricks or Fabric Spark, Fabric warehouse and Power BI; on AWS, S3, Glue, EMR, Athena or Redshift and QuickSight. Same patterns, different names.";

  M.glossary = [
    { term: "Data lake", plain: "Cheap storage for files of any kind.", formal: "Object storage holding raw and processed data in open file formats.", example: "ADLS Gen2, S3, OneLake." },
    { term: "Data warehouse", plain: "Database built for analytics SQL.", formal: "Columnar, MPP store of modelled tables optimised for scans and aggregates.", example: "Fabric Warehouse, Redshift." },
    { term: "Lakehouse", plain: "Warehouse-like tables on lake files.", formal: "Open table format (Delta, Iceberg) providing ACID tables over object storage.", example: "Fabric lakehouse, Databricks." },
    { term: "Medallion", plain: "Bronze raw, silver clean, gold business.", formal: "Layered refinement pattern with quality increasing per layer.", example: "bronze/silver/gold containers." },
    { term: "ETL vs ELT", plain: "Transform before vs after loading.", formal: "Extract-transform-load vs extract-load-transform in the target platform.", example: "Copy raw, then Spark." },
    { term: "Watermark", plain: "Bookmark of what was already loaded.", formal: "Stored high-water value used to select new or changed records.", example: "updated_at > last run." },
    { term: "CDC", plain: "Capture every insert, update and delete.", formal: "Change data capture from a source's log or change tables.", example: "Fabric mirroring, AWS DMS." },
    { term: "Idempotent pipeline", plain: "Re-running gives the same result.", formal: "Writes keyed or partition-scoped so repeated execution does not change the outcome.", example: "MERGE on event_id." },
    { term: "Delta Lake / Iceberg", plain: "Table formats for lake files.", formal: "Transaction-log-based open table formats with ACID, schema and time travel.", example: "silver.play_events (Delta)." },
    { term: "Parquet", plain: "Columnar file format.", formal: "Column-oriented, compressed format with statistics for pruning.", example: "Gold files." },
    { term: "Partition pruning", plain: "Skipping folders you do not need.", formal: "Excluding partitions by predicate before reading.", example: "Read 1 of 412 days." },
    { term: "Quality gate", plain: "A check that can stop the run.", formal: "Automated assertions between layers that fail the pipeline on violation.", example: "Null rate ≤ 1%." },
    { term: "Orchestrator", plain: "The schedule and order of jobs.", formal: "Workflow engine managing dependencies, retries, parameters and alerts.", example: "Data Factory, Airflow, Step Functions." },
    { term: "Catalog and lineage", plain: "Index of data and where it came from.", formal: "Metadata service of schemas, owners, classifications and data flow graph.", example: "Purview, Unity Catalog, Glue Catalog." },
    { term: "OneLake", plain: "Fabric's single lake for the whole organisation.", formal: "Tenant-wide logical lake on ADLS Gen2 storing Delta tables, with shortcuts to other stores.", example: "Fabric lakehouse tables." }
  ];

  M.flashcards = [
    { q: "Bronze, silver, gold in one line each?", a: "Raw as received · cleaned and deduped · modelled for business." },
    { q: "Lake vs warehouse vs lakehouse?", a: "Files · managed SQL tables · ACID tables on lake files." },
    { q: "What makes silver writes idempotent?", a: "MERGE on a business key (event_id)." },
    { q: "What makes gold writes idempotent?", a: "Overwrite by partition (replaceWhere)." },
    { q: "Why Parquet + date partitions?", a: "Read only needed columns and days: MB instead of GB." },
    { q: "Target file size?", a: "~128 MB to 1 GB." },
    { q: "Watermark vs CDC?", a: "Changed rows by a column vs every change incl. deletes from the log." },
    { q: "AWS twin of Data Factory?", a: "Glue workflows / Step Functions / MWAA." },
    { q: "AWS twin of ADLS + Purview access?", a: "S3 + Glue Data Catalog + Lake Formation." },
    { q: "Fabric's storage and BI read mode?", a: "OneLake; Direct Lake." },
    { q: "Successor to DP-203?", a: "DP-700 (Fabric Data Engineer)." },
    { q: "AWS data engineer cert?", a: "DEA-C01." }
  ];

  M.cheatsheet = [
    "Sources → BRONZE (raw, append) → SILVER (clean, dedupe, MERGE) → GOLD (model, overwrite partition) → SQL → BI",
    "Every hop: idempotent · quality gate · lineage · least-privilege identity · private network",
    "Azure:  ADLS/OneLake · ADF/Fabric pipelines · Databricks/Fabric Spark · Fabric WH/Synapse · Power BI · Purview/Unity",
    "AWS:    S3 · Glue/Step Functions/MWAA · Glue/EMR · Athena/Redshift · QuickSight · Glue Catalog + Lake Formation",
    "Layout: Parquet/Delta/Iceberg · partition by date · 128 MB to 1 GB files · compact",
    "Load:   watermark or CDC · reprocess late window by event date",
    "Cost:   ephemeral compute · incremental · pruning · tiering · tags + budgets",
    "Certs:  AZ-900/DP-900 → DP-700 (+AZ-104) · CLF-C02 → DEA-C01 (+SAA-C03)"
  ];

  M.checklist = [
    { kind: "Explain", text: "Lake vs warehouse vs lakehouse, and why storage and compute are separate" },
    { kind: "Explain", text: "The medallion layers and what each promises" },
    { kind: "Explain", text: "The same pipeline on Azure, Fabric and AWS" },
    { kind: "Do", text: "Build bronze → silver → gold with an idempotent dedupe and a quality check" },
    { kind: "Do", text: "Show bytes scanned dropping with Parquet and partitions" },
    { kind: "Debug", text: "Reconcile a wrong number layer by layer" }
  ];

  M.summary = [
    "A cloud data platform = object storage for data + ephemeral compute + an orchestrator + SQL serving + BI, all secured and private.",
    "Bronze keeps raw data replayable; silver makes it trustworthy; gold makes it useful.",
    "Idempotent writes (MERGE, partition overwrite) make retries and backfills safe; quality gates make 'success' mean 'correct'.",
    "Layout is cost: Parquet or Delta, date partitions, right-sized files.",
    "Azure, Fabric and AWS implement the same pattern with different services; learn the pattern once, map the names.",
    "Part 1 complete: Parts 2 and 3 now build each block in depth on Azure and AWS."
  ];

  M.teachBack = "In chat, explain in your own words how the 'schema change' variant ended with correct but stale numbers instead of wrong ones, and why the 'no dedupe' variant ended with wrong numbers and no alert. Then map three pipeline stages to their Azure and AWS services.";

  M.next = { id: "az1", label: "Session 2.1", how: "Part 1 is complete after this quiz. Send your score and Lab 1.6 results. Part 2 (Azure) and Part 3 (AWS) are already open in the list; say \"next\" in either to continue there.", title: "Part 2 · Azure: subscriptions, management groups, resource groups", text: "Part 2 takes each Part 1 block and builds it properly on Azure: 2.2 identity (from 1.4), 2.3 networking (from 1.2), 2.4 storage (from 1.5 and 1.6), 2.7 to 2.10 the data services from this session. Part 3 does the same on AWS. The roadmap table in the Compare tab shows which later session builds on which Part 1 session." };

  M.compare = {
    bars: [
      { title: "Bytes read for the morning top-titles query", sub: "MB, log scale (E.G., same data, different layouts)", log: true,
        rows: [
          { label: "Bronze Avro, no partition filter", value: 64000, show: "~64 GB (all days)", color: "var(--c-fail)" },
          { label: "Bronze, one day", value: 3100, show: "~3.1 GB", color: "var(--c-write)" },
          { label: "Silver Parquet, one day, 3 columns", value: 410, show: "~410 MB (Session 1.1)", color: "var(--c-resp)" },
          { label: "Gold aggregate, one day", value: 18, show: "~18 MB" }
        ],
        read: "Each layer and layout choice cuts the data read by an order of magnitude. In pay-per-scan engines (Athena, serverless SQL) that is the bill; in capacity engines (Fabric) it is speed and capacity units." }
    ],
    tables: [
      { title: "One pipeline, three platforms",
        head: ["Stage", "Azure (PaaS)", "Microsoft Fabric (SaaS)", "AWS", "Real difference"],
        rows: [
          ["Stream capture", "Event Hubs Capture", "Eventstream", "Kinesis Firehose", "Fabric lands straight into tables"],
          ["Lake storage", "ADLS Gen2", "OneLake (on ADLS)", "S3", "OneLake is one lake per tenant; shortcuts avoid copies"],
          ["Batch copy / CDC", "Data Factory", "Data pipelines, mirroring", "Glue, DMS", "Mirroring replicates DBs into OneLake continuously"],
          ["Orchestration", "Data Factory, Airflow", "Data pipelines", "Step Functions, Glue workflows, MWAA", "Same idea"],
          ["Spark", "Databricks, Synapse Spark", "Fabric Spark (notebooks)", "Glue, EMR", "Glue is serverless Spark; EMR gives clusters"],
          ["Table format", "Delta (Databricks), Iceberg support growing", "Delta (native)", "Iceberg (native in Athena/Glue), Delta and Hudi", "Delta on Microsoft, Iceberg on AWS"],
          ["SQL serving", "Synapse, Databricks SQL", "Warehouse, SQL endpoint", "Athena, Redshift", "Athena bills per TB scanned"],
          ["BI", "Power BI", "Power BI (Direct Lake)", "QuickSight", "Direct Lake reads Delta without import"],
          ["Catalog / access", "Purview, Unity Catalog", "OneLake catalog, Purview", "Glue Data Catalog, Lake Formation", "Lake Formation enforces column/row access"]
        ] },
      { title: "How Parts 2 and 3 build on Part 1",
        head: ["Part 1 session", "Part 2 · Azure", "Part 3 · AWS"],
        rows: [
          ["1.1 Cloud, regions, shared responsibility", "2.1 Subscriptions, management groups, resource groups", "3.1 IAM (region choice, shared responsibility)"],
          ["1.2 Networking", "2.3 VNet, NSGs, private endpoints", "3.3 VPC, security groups, Route 53, ELB"],
          ["1.3 Linux, CLI, scripting", "az CLI in every lab; 2.6 KQL in Log Analytics", "aws CLI in every lab; 3.4 EC2 and Lambda"],
          ["1.4 Identity and security", "2.2 Entra ID, RBAC, managed identities · 2.5 Key Vault · 2.12 governance", "3.1 IAM, roles, STS · 3.10 Organizations and SCPs"],
          ["1.5 Building blocks and IaC", "2.4 Blob/ADLS · 2.6 Monitor · 2.11 cost, Bicep and Terraform", "3.2 S3 · 3.4 EC2/Lambda · 3.5 RDS/DynamoDB · 3.9 CloudWatch · 3.10 IaC"],
          ["1.6 Data engineering on the cloud", "2.7 Data Factory · 2.8 Synapse · 2.9 Databricks · 2.10 Fabric", "3.6 Glue and Athena · 3.7 Redshift · 3.8 Kinesis"],
          ["All of Part 1", "Azure cheat sheet after 2.12", "C1 to C4: capstone on both clouds, comparison, interview prep, cert revision"]
        ] },
      { title: "Certification path for a cloud data engineer",
        head: ["Cert", "Level", "Covers", "When"],
        rows: [
          ["AZ-900 / DP-900", "Fundamentals", "Cloud and data basics on Azure", "Optional if Part 1 is solid"],
          ["DP-700 (Fabric Data Engineer)", "Associate", "Fabric ingestion, transformation, lakehouse, warehouse, monitoring", "After Part 2 (2.7 to 2.10); fits your Fabric study"],
          ["AZ-104", "Associate", "Azure administration: identity, network, storage, compute", "If you own Azure infrastructure"],
          ["CLF-C02", "Foundational", "AWS basics", "Optional"],
          ["DEA-C01 (Data Engineer)", "Associate", "Ingestion, transformation, stores, operations on AWS", "After Part 3 (3.2, 3.6 to 3.8)"],
          ["SAA-C03 (Solutions Architect)", "Associate", "AWS architecture across services", "For broader cloud roles"],
          ["Databricks DE Associate", "Associate", "Spark, Delta, Unity Catalog, workflows", "If target jobs use Databricks"]
        ] },
      { title: "Batch or streaming?",
        head: ["Need", "Batch", "Streaming"],
        rows: [["Freshness", "Hours (e.g. by 04:00)", "Seconds to minutes"], ["Cost and complexity", "Lower", "Higher: state, late events, always-on"], ["Typical use", "Daily reporting, finance, ML training", "Live match dashboards, alerts, personalisation"], ["Azure / Fabric", "ADF, Spark jobs", "Event Hubs + Stream Analytics, Fabric Real-Time Intelligence, Structured Streaming"], ["AWS", "Glue, EMR", "Kinesis + Managed Flink, Lambda"]] }
    ]
  };

  M.lab = {
    title: "Lab 1.6 · A mini medallion pipeline, then (optionally) the same in Fabric",
    time: "about 40 minutes · ₹0 (Cloud Shell or your laptop with DuckDB; the optional Fabric trial is free for 60 days)",
    intro: "You will generate a night of play events with duplicates, late events and bad rows, build bronze → silver → gold with DuckDB and Parquet, add a quality gate that fails the run, prove the job is idempotent, and compare bytes read. Optionally repeat the gold step in a Fabric trial lakehouse and clean up the trial workspace.",
    steps: [
      { t: "Budget check", body: "Confirm the ₹500 budget and alerts exist. This lab creates no Azure resources unless you do the optional Fabric step." },
      { t: "Set up", body: "In Cloud Shell (or WSL / a Mac terminal):",
        code: "mkdir -p ~/lab16 && cd ~/lab16\npython3 -m pip install --user --quiet duckdb==1.1.3" },
      { t: "Bronze: generate raw events", body: "Two million events for 2026-11-19 with ~2% duplicates, some bad rows (missing title) and some late events arriving the next day.",
        code: "cat > bronze.py <<'EOF'\nimport duckdb\ncon = duckdb.connect()\ncon.sql(\"\"\"\nCREATE TABLE ev AS\nSELECT 'e' || i AS event_id, 'u' || (i % 50000) AS user_key,\n  CASE WHEN i % 997 = 0 THEN NULL WHEN i % 5 = 0 THEN 'ipl-2026-final' ELSE 't' || (i % 40) END AS title_id,\n  TIMESTAMP '2026-11-19 18:00:00' + INTERVAL (i % 21600) SECOND AS event_ts,\n  CASE WHEN i % 100 = 0 THEN DATE '2026-11-20' ELSE DATE '2026-11-19' END AS arrival_date\nFROM range(2000000) t(i)\n\"\"\")\ncon.sql(\"INSERT INTO ev SELECT * FROM ev USING SAMPLE 2 PERCENT (bernoulli, 42)\")\ncon.sql(\"COPY ev TO 'bronze' (FORMAT parquet, PARTITION_BY (arrival_date), OVERWRITE_OR_IGNORE)\")\nprint(con.sql(\"SELECT count(*) rows, count(DISTINCT event_id) uniq FROM ev\"))\nEOF\npython3 bronze.py && find bronze -name '*.parquet' | head" },
      { t: "Silver: clean, dedupe, quarantine", body: "Reads all arrival dates (so late events are included), removes duplicates by event_id, sends rows without title_id to quarantine.",
        code: "cat > silver.py <<'EOF'\nimport duckdb\ncon = duckdb.connect()\ncon.sql(\"CREATE VIEW b AS SELECT * FROM read_parquet('bronze/*/*.parquet', hive_partitioning=true)\")\ncon.sql(\"COPY (SELECT * FROM b WHERE title_id IS NULL) TO 'quarantine.parquet' (FORMAT parquet)\")\ncon.sql(\"\"\"COPY (SELECT * EXCLUDE (rn) FROM (SELECT *, row_number() OVER (PARTITION BY event_id ORDER BY arrival_date) rn FROM b WHERE title_id IS NOT NULL) WHERE rn = 1)\n  TO 'silver.parquet' (FORMAT parquet)\"\"\")\nfor t in ['bronze/*/*.parquet', 'silver.parquet', 'quarantine.parquet']:\n    print(t, con.sql(f\"SELECT count(*) FROM read_parquet('{t}')\").fetchone()[0])\nEOF\npython3 silver.py" },
      { t: "Gold + quality gate", body: "Build plays by title and hour by event date, and fail (exit 1) if reconciliation does not hold.",
        code: "cat > gold.py <<'EOF'\nimport duckdb, sys\ncon = duckdb.connect()\nb = con.sql(\"SELECT count(*) FROM read_parquet('bronze/*/*.parquet')\").fetchone()[0]\ns = con.sql(\"SELECT count(*), count(DISTINCT event_id) FROM 'silver.parquet'\").fetchone()\nq = con.sql(\"SELECT count(*) FROM 'quarantine.parquet'\").fetchone()[0]\nif s[0] != s[1]: print('FAIL duplicates in silver'); sys.exit(1)\nif q / b > 0.01: print('FAIL quarantine rate', q / b); sys.exit(1)\ncon.sql(\"\"\"COPY (SELECT CAST(event_ts AS DATE) event_date, hour(event_ts) hr, title_id, count(*) plays\n  FROM 'silver.parquet' GROUP BY ALL) TO 'gold.parquet' (FORMAT parquet)\"\"\")\nprint('PASS', 'bronze', b, 'silver', s[0], 'quarantine', q)\nprint(con.sql(\"SELECT title_id, sum(plays) p FROM 'gold.parquet' GROUP BY 1 ORDER BY p DESC LIMIT 3\"))\nEOF\npython3 gold.py; echo \"exit: $?\"" },
      { t: "Prove idempotency and compare bytes", body: "Run silver and gold again: the numbers must not change. Then compare file sizes, the 'bytes read' proxy for each layer.",
        code: "python3 silver.py && python3 gold.py\ndu -sh bronze silver.parquet gold.parquet" },
      { t: "Optional: Fabric trial", body: "If you have a work or school account: start the Fabric trial, create a workspace 'ws-lab16', a lakehouse, upload gold.parquet to Files, 'Load to Tables', and query it in the SQL analytics endpoint. Clean-up: Workspace settings → Remove this workspace, and if you do not need the trial any more, end it from the account manager. The trial is free but the workspace and data persist until you remove them." },
      { t: "Clean up", body: "Delete the local files. Nothing in Azure was created unless you did the Fabric step.",
        code: "cd ~ && rm -rf ~/lab16" }
    ],
    done: "Send in chat: the bronze, silver and quarantine counts, the gold gate result and exit code, the top-3 titles, whether re-running changed anything, the du -sh sizes, and (if you did it) confirmation the Fabric workspace is removed."
  };

  M.quiz = {
    pass: 5,
    items: [
      { q: "Where should duplicates from at-least-once delivery be removed?",
        options: ["Bronze, as they arrive", "Silver, with an idempotent MERGE or dedupe on event_id", "In the Power BI report"], answer: 1,
        explain: "Bronze stays raw and replayable; silver is where data becomes trustworthy. Fixing it in reports means every report must remember to." },
      { q: "A pipeline loads only rows with updated_at greater than the last run's maximum. This is...",
        options: ["A full reload", "An incremental load with a watermark", "Change data capture from the log"], answer: 1,
        explain: "A watermark column selects changed rows. CDC reads the database's change log and also sees deletes." },
      { q: "Which AWS service pairing matches 'Fabric SQL endpoint over lake tables, billed by capacity' most closely in role?",
        options: ["Athena over S3 tables (billed per TB scanned)", "DynamoDB", "SQS"], answer: 0,
        explain: "Both query tables in the lake with SQL without loading them into a separate warehouse. The billing models differ: capacity units in Fabric, data scanned in Athena." },
      { q: "The schema-change variant ended with stale but correct numbers. What made that happen?",
        options: ["Luck", "A quality gate on null rate failed the run before gold was overwritten", "Delta time travel restored the data"], answer: 1,
        explain: "Gates between layers stop promotion. Gold kept the last good data and the dashboard showed a freshness warning." },
      { q: "Why partition lake tables by date rather than by user_key?",
        options: ["Dates are shorter strings", "Queries and jobs filter by date; user_key would create millions of tiny partitions", "Parquet cannot store user keys"], answer: 1,
        explain: "Partition by low-cardinality columns you filter on. High-cardinality partitions create tiny files and slow everything." },
      { q: "You use Fabric and want a role-based Microsoft certification for data engineering. Which?",
        options: ["DP-203", "DP-700", "AZ-305"], answer: 1,
        explain: "DP-700 (Fabric Data Engineer Associate) is the current one; DP-203 was retired in 2025. AZ-305 is an architect certification." }
    ]
  };
})();
