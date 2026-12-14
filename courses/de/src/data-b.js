/* ===== Module 1 core: overview, scene layout, load model (part B) ===== */
window.COURSE.modules.m1 = {
  id: "m1",
  label: "Module 1",
  duration: "about 35 minutes plus a 30-minute lab",
  title: "The life of one event",
  subtitle: "One 'play' on a streaming app, from TV remote to morning dashboard",
  scenario: "At 20:15 on 18 November, a viewer in Kolkata presses Play on episode 3 of 'Monsoon Files' on a smart TV. That tap becomes an event. It is collected, put on a stream, landed raw in a data lake, joined overnight with the subscriptions database, cleaned, checked and modelled into a warehouse table, and at 09:30 the next morning a content analyst sees it as part of a bar on the 'Daily watch time' dashboard. Every hop is a different data engineering job, and the decode shows the real payload, file, SQL or DAG at each one.",
  fits: "Module 1 is the map for the whole course. The collector and stream become Modules 2 and 7 (ingestion, streaming), the lake becomes Module 3 (storage and formats), the transform job Modules 4 and 5 (modelling, transformation), the orchestrator Module 6, the checks Module 8 and the access rules Module 9. Module 10 puts it all into interview-ready designs.",
  whyDefault: "Following one event end to end shows what a data engineer actually owns: not one tool, but a reliable path from 'something happened' to 'a number someone trusts'.",
  goal: [
    "Explain what data engineering is, and name the five stages every pipeline has: source, ingest, store, transform, serve",
    "Tell batch from streaming, and ETL from ELT, and say which fits a given requirement and why",
    "Describe a data lake, a warehouse and a lakehouse, and the bronze, silver and gold layers, with what lives in each",
    "Explain idempotency and why a pipeline that is rerun must give the same answer, and spot the three classic failures: double counting, silent schema change, late data"
  ],
  essential: [
    ["Essential", "Data engineering = building and running reliable paths from source data to trusted, usable data"],
    ["Essential", "Five stages: source, ingest, store, transform, serve (plus orchestration and quality across all of them)"],
    ["Essential", "Batch (every N hours, big chunks) vs streaming (continuously, event by event)"],
    ["Essential", "ETL (transform before loading) vs ELT (load raw, transform inside the platform)"],
    ["Essential", "Bronze (raw), silver (clean), gold (business-ready) layers"],
    ["Essential", "Idempotency: running the same job twice gives the same result"],
    ["Good to know", "Event time vs processing time, and why late events matter"],
    ["Good to know", "Row formats (JSON, CSV) vs columnar formats (Parquet)"],
    ["Optional now", "Product-by-product feature comparisons (they change often; Modules 3, 6 and 7 cover the main tools)"]
  ],
  preCheck: [
    { q: "A nightly job loads yesterday's watch events into a table. It crashes halfway, and the scheduler retries it from the start. The job uses plain INSERT (append). What is the most likely result?",
      options: ["The table has exactly yesterday's events", "Part of yesterday is counted twice", "The retry fails because the rows already exist"], answer: 1,
      explain: "The first half-run already inserted some rows, and the retry inserts all of them again. Plain appends are not idempotent. Pipelines are built so a rerun replaces, not adds (the main failure in this module)." },
    { q: "The business wants a dashboard of yesterday's watch time by 07:00 every day. Which processing style is the simplest fit?",
      options: ["Streaming, so every event is processed within a second", "A daily batch job that runs overnight", "Manual export to Excel every morning"], answer: 1,
      explain: "The requirement is 'by 07:00 for yesterday'. A nightly batch meets it at a fraction of the cost and complexity of streaming. Pick streaming only when someone acts on data within seconds or minutes." },
    { q: "What is the main difference between ETL and ELT?",
      options: ["ELT is just ETL spelled differently", "In ELT, raw data is loaded first and transformed inside the warehouse or lakehouse; in ETL it is transformed before loading", "ETL is for SQL, ELT is for Python"], answer: 1,
      explain: "The letters say the order. ELT became the default with cheap cloud storage and powerful warehouses: keep the raw copy, transform with SQL where the data already lives, and re-transform any time the logic changes." }
  ],
  analogy: {
    text: "Think of a city's water system. Rain and rivers are the sources: apps, databases, files, APIs, each producing water at its own pace. Pipes and pumps are ingestion: they carry water in, either in tanker loads (batch) or through a constantly flowing main (streaming). The reservoir is the data lake: it holds everything, muddy or not, cheaply and in bulk. The treatment plant is transformation: it filters (removes duplicates and junk), tests (quality checks) and treats water in stages, raw, filtered, drinkable (bronze, silver, gold). The taps in homes are the serving layer: the warehouse tables and dashboards people actually drink from. The control room that opens valves in the right order at the right time is the orchestrator. A data engineer designs and runs the whole system so that when someone turns on the tap, the water is there, on time, and safe to drink.",
    breaksWhen: "Water is all alike, but data is not: one bad record can be copied into a thousand reports, and data can be reprocessed (you cannot un-drink water, but you can rerun yesterday's pipeline from the raw copy). That ability to replay from bronze is why we keep raw data, and why every step must give the same answer when rerun."
  },
  overview: {
    simple: "Data engineering is the work of getting data from where it is created to where it is useful, reliably. Data is created in many places: apps send events, business databases hold customers and orders, partners send files. A data engineer builds pipelines that collect it (ingest), keep it safely (store), clean and reshape it (transform), and hand it to dashboards, analysts, data scientists and other apps (serve). A good pipeline runs on its own, every day or every second, gives the same answer when it is rerun, and shouts when something looks wrong, so nobody finds out from a wrong number in a meeting.",
    detailed: "Every pipeline has five stages. Source systems produce data: application events (clickstream, playback heartbeats), operational databases (OLTP, online transaction processing: the app's own PostgreSQL or MySQL), SaaS APIs and files. Ingestion moves it in, either in batches (scheduled extracts, every hour or night) or as a stream (an append-only log such as Apache Kafka, read continuously). Storage is usually a data lake (cheap object storage such as S3, ADLS or OneLake holding files, ideally in a columnar format like Parquet) and a warehouse or lakehouse (tables with SQL on top). Transformation cleans, deduplicates, joins and aggregates data, typically through layers: bronze (raw as received), silver (cleaned, typed, deduplicated) and gold (modelled for the business: facts and dimensions). Serving hands gold data to BI tools, notebooks, ML features or reverse-ETL into apps. Across all stages run orchestration (a scheduler that runs tasks in dependency order, as a DAG: directed acyclic graph), data quality checks, monitoring, lineage and access control. ELT (extract, load, transform inside the platform) is the modern default; ETL (transform before load) still fits when data must be cleaned or masked before it lands.",
    interview: "Frame data engineering as owning the path from source to trusted data with clear guarantees: freshness (how late may data be), completeness and correctness (no loss, no double count), and cost. Drive the design from the consumer's latency need: a daily dashboard is batch; fraud blocking is streaming; most companies run a lambda-free mix, a stream into the lake plus batch transforms. Name the reliability principles out loud: keep immutable raw data so you can replay, make every task idempotent (overwrite a partition or MERGE on a key, never blind append), partition by event date and reprocess a lookback window for late events, validate schema at the edge with a data contract, and put quality checks between silver and gold so bad data stops before a dashboard. Avoid tool-first answers: 'we use Spark and Airflow' says nothing; 'a daily idempotent job overwriting yesterday's partition, with a three-day lookback and freshness alerts by 06:00' says everything."
  },
  tradeoffs: [
    "Batch is cheaper, simpler and easier to rerun; streaming gives seconds-level freshness but costs more to build, run and debug. Choose by how fast someone acts on the data",
    "ELT keeps raw data and lets you re-transform later, but stores more and can expose raw sensitive fields; ETL lands only clean data but loses the ability to replay",
    "Keeping bronze, silver and gold triples storage, but storage is cheap and the ability to replay and debug is not",
    "Overwriting a partition is simple and idempotent; MERGE (upsert) handles corrections to old rows but is slower and needs a reliable key",
    "Waiting longer before computing 'yesterday' catches more late events; computing early gives fresher but less complete numbers"
  ],
  facts: {
    problem: "Data is created in many systems, in many shapes, at different speeds. People need it combined, clean, on time and trustworthy, without slowing down the systems that create it.",
    useWhen: "More than one source must be combined; reports must not run on production databases; numbers must be repeatable and auditable; data volume outgrows spreadsheets and one-off scripts.",
    avoidWhen: "A one-time analysis on a single small export, or a question a source system's own report already answers. Avoid streaming when a daily or hourly batch meets the need.",
    numbers: "E.G. 3.2 M daily viewers, about 310 M events a day, peak about 11,000 events/s; event about 400 bytes as JSON; a day is about 120 GB of JSON or about 12 GB of Parquet; nightly batch 70 min; dashboard query 1 to 2 s.",
    tools: "Ingest: Kafka, Kinesis, Event Hubs, Fivetran, Airbyte, Debezium. Store: S3, ADLS, OneLake, Parquet, Delta Lake, Iceberg. Transform: SQL, dbt, Spark. Orchestrate: Airflow, Dagster, Fabric and Azure Data Factory pipelines. Serve: Snowflake, BigQuery, Databricks, Fabric, Power BI.",
    failsHow: "Double counting after a retry (non-idempotent loads), silent nulls after an upstream schema change, undercounting from late events, stale dashboards when a job fails with no alert, and production databases slowed by heavy extracts."
  },
  layers: { src: ["viewer", "appdb"], ingest: ["collector", "stream"], lake: ["lake", "spark", "orch"], serve: ["wh", "bi", "analyst"] },
  seqOrder: ["viewer", "collector", "stream", "appdb", "lake", "orch", "spark", "wh", "bi", "analyst"],
  zones: [
    { id: "srcz", x: 12, y: 18, w: 136, h: 470, label: "SOURCES", cls: "az" },
    { id: "ingz", x: 156, y: 18, w: 144, h: 470, label: "INGEST", cls: "region" },
    { id: "lakez", x: 308, y: 18, w: 332, h: 470, label: "STORE + TRANSFORM", cls: "region" },
    { id: "servez", x: 648, y: 18, w: 220, h: 470, label: "SERVE", cls: "az" }
  ],
  nodes: [
    { id: "viewer", kind: "phone", label: "Viewer TV app", short: "Viewer", sub: "smart TV · Kolkata", x: 80, y: 150 },
    { id: "appdb", kind: "cylinder", label: "Subscriptions DB", short: "App DB", sub: "PostgreSQL · 9 M rows", x: 80, y: 385 },
    { id: "collector", kind: "gateway", label: "Event collector", short: "Collector", sub: "HTTPS API · 3 pods", x: 228, y: 150 },
    { id: "stream", kind: "tray", label: "Event stream", short: "Stream", sub: "Kafka · 12 partitions", x: 228, y: 320 },
    { id: "lake", kind: "lake", label: "Data lake", short: "Lake", sub: "object storage · bronze/silver", x: 405, y: 140 },
    { id: "spark", kind: "fleet", label: "Transform job", short: "Transform", sub: "Spark + SQL · 8 workers", x: 520, y: 300 },
    { id: "orch", kind: "chip", label: "Orchestrator", short: "Orchestrator", sub: "Airflow · DAG at 02:00", x: 400, y: 425 },
    { id: "wh", kind: "cylinder", label: "Warehouse · gold", short: "Warehouse", sub: "columnar · star schema", x: 720, y: 140 },
    { id: "bi", kind: "chart", label: "BI dashboard", short: "Dashboard", sub: "Power BI · refresh 05:30", x: 805, y: 300 },
    { id: "analyst", kind: "person", label: "Content analyst", short: "Analyst", sub: "09:30 stand-up", x: 720, y: 425 }
  ],
  links: [
    { from: "viewer", to: "collector" }, { from: "collector", to: "stream" }, { from: "stream", to: "lake" }, { from: "appdb", to: "lake" },
    { from: "orch", to: "spark" }, { from: "lake", to: "spark" }, { from: "spark", to: "wh" }, { from: "wh", to: "bi" }, { from: "bi", to: "analyst" }
  ],
  infoAt: [14, 508],
  load: { min: 1000, max: 200000, start: 45, unit: "events/s at peak" },
  loadModel: function (r, f) {
    var use = {}, day = r * 86400 / 3, dayM = Math.round(day / 1e6), mins = Math.round(70 * r / 11000);
    use.collector = r / 40000; use.stream = r / 120000;
    use.spark = mins / 210; use.wh = r / 400000;
    var over = Object.keys(use).some(function (k) { return use[k] >= 1; });
    return { use: use, ok: !over,
      line1: r.toLocaleString("en-IN") + " EVENTS/S PEAK · ABOUT " + dayM.toLocaleString("en-IN") + " M EVENTS A DAY · NIGHTLY JOB ABOUT " + mins + " MIN",
      line2: use.collector >= 1 ? "E.G. 3 collector pods handle about 40,000 events/s: add pods (it is stateless, so it scales out easily)" :
        use.spark >= 1 ? "The nightly job no longer fits the 02:00 to 05:30 window: add workers, process incrementally, or move heavy steps to streaming" :
        use.spark >= 0.6 ? "Still fits the 3.5 hour batch window, but one retry would make the dashboard late" :
        "E.G. the nightly job takes about " + mins + " min of a 210 min window: plenty of room for a retry" };
  },
  steps: []
};
