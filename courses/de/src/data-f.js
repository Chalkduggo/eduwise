/* ===== Module 1: glossary, flashcards, wrap-up, next (part F) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function g(term, plain, formal, example) { return { term: term, plain: plain, formal: formal, example: example }; }

  M.glossary = [
    g("Data engineering", "Building and running the paths data takes from where it is created to where it is used.", "Design, build and operation of systems for ingesting, storing, transforming and serving data with defined freshness, quality and cost.", "The whole scene: TV event to dashboard bar."),
    g("Pipeline", "An automated series of steps that moves and changes data.", "A set of dependent tasks that read inputs, transform them and write outputs, run on a schedule or trigger.", "daily_watch_time: extract, silver, gold, checks, refresh."),
    g("Source system", "Where data is born.", "An application, database, SaaS tool, device or file feed that produces data the pipeline consumes.", "The TV app; the subscriptions PostgreSQL database."),
    g("Event", "A record that something happened.", "An immutable fact with an id, a type, a subject and a timestamp.", "play_start by u_88412 at 20:15 IST."),
    g("Ingestion", "Bringing data into the platform.", "Moving data from sources into storage, by batch extracts, change data capture or streaming.", "Kafka sink every 5 min; nightly subscription extract."),
    g("Batch", "Processing data in scheduled chunks.", "Bounded inputs (a day, an hour) processed together on a schedule.", "The 02:00 job for 18 November."),
    g("Streaming", "Processing data continuously as it arrives.", "Unbounded inputs processed record by record or in small windows, with seconds-level latency.", "A 'trending now' counter updated every minute."),
    g("Event stream (Kafka)", "A durable, replayable queue of events.", "An append-only, partitioned log; producers write, consumers read independently by offset; data kept for a retention period.", "Topic play_events, 12 partitions, 7-day retention."),
    g("Offset", "A record's position in a stream partition.", "Monotonic number per partition; consumers commit the last processed offset to resume.", "Partition 7, offset 918,224,551."),
    g("At-least-once", "Nothing is lost, but some things may arrive twice.", "Delivery guarantee in which retries can produce duplicates; consumers must deduplicate.", "Lost acknowledgement → collector retries → two copies."),
    g("Data lake", "Cheap storage that holds files of any kind.", "Object storage (S3, ADLS, GCS, OneLake) holding raw and processed data as files, read by many engines.", "s3://streamco-lake/bronze/..."),
    g("Data warehouse", "A database built for analysis.", "Columnar, SQL-queried store optimised for large scans and aggregations over modelled data.", "Snowflake, BigQuery, Redshift, Fabric Warehouse."),
    g("Lakehouse", "A lake that behaves like a warehouse.", "Open table formats (Delta Lake, Iceberg, Hudi) on lake files, adding transactions, schema and time travel for SQL engines. Module 3.", "Databricks, Fabric Lakehouse, Iceberg on S3."),
    g("Parquet", "A compact column-by-column file format.", "Open columnar format with per-column compression and statistics, enabling column and row-group pruning.", "61 MB Parquet vs about 600 MB of JSON."),
    g("Partition", "A folder that holds one slice, usually one day.", "Physical split of a table by a column's value so readers can skip irrelevant data.", "dt=2026-11-18/hour=20/"),
    g("Bronze, silver, gold", "Raw, cleaned, business-ready.", "Medallion layers: bronze = as received, append-only; silver = conformed and deduplicated; gold = modelled facts, dimensions, aggregates.", "bronze.play_events → silver.play_events → gold.fact_viewing_session."),
    g("ETL / ELT", "Transform before loading, or load then transform.", "Extract-transform-load vs extract-load-transform; ELT transforms inside the target platform, usually in SQL.", "Our scene is ELT: raw lands first, SQL transforms later."),
    g("Idempotent", "Safe to run again: same input, same result.", "An operation whose repeated execution has the same effect as a single execution.", "INSERT OVERWRITE PARTITION (dt = '2026-11-18')."),
    g("Grain", "What one row of a table means.", "The level of detail of a fact table, defined by its key.", "One row per viewing session."),
    g("Orchestrator / DAG", "The scheduler that runs tasks in the right order.", "Runs a directed acyclic graph of tasks with dependencies, schedules, retries, logical dates and run history.", "Airflow DAG daily_watch_time at 02:00."),
    g("Logical date (ds)", "The day a run is about, not the day it runs.", "Run parameter identifying the data interval processed; enables reruns and backfills.", "Run on 19 Nov with ds = 2026-11-18."),
    g("Backfill", "Running the pipeline again for past dates.", "Executing historical runs over a date range, to load history or apply corrected logic.", "Rebuild 1 to 17 November after a bug fix."),
    g("Watermark (incremental)", "A bookmark of how far you have already copied.", "Stored high-water value (timestamp or id) used to select only newer rows on the next run.", "updated_at > '2026-11-18 02:00:07'."),
    g("CDC", "Copying every change from a database's own change log.", "Change data capture: reading inserts, updates and deletes from the transaction log (WAL, binlog). Module 2.", "Debezium reading PostgreSQL's WAL."),
    g("Event time vs processing time", "When it happened vs when we saw it.", "Device or business timestamp vs ingest or compute timestamp; they differ for late and out-of-order data.", "Offline play on the 18th uploaded on the 20th."),
    g("Data quality check", "An automatic test on data, not code.", "Assertion on schema, validity, uniqueness, volume, freshness or reconciliation, blocking or warning.", "unique(session_id) on the gold day."),
    g("Data contract", "A written agreement on what producers send.", "Versioned schema, semantics, owners and change rules between producing and consuming teams. Module 8.", "play_event v3: content_id required."),
    g("Freshness / SLA", "How up to date data must be, and the promise about it.", "Maximum acceptable age of data at the consumer, monitored with alerts.", "Yesterday's data by 06:00 IST."),
    g("Lineage", "The family tree of a number.", "Record of which datasets and jobs produced each dataset or column.", "Dashboard bar ← agg ← fact ← silver ← bronze ← collector.")
  ];

  M.flashcards = [
    { q: "The five stages of a pipeline?", a: "Source, ingest, store, transform, serve. Orchestration and quality run across all of them." },
    { q: "Batch vs streaming: the deciding question?", a: "How quickly does someone act on the result? Seconds or minutes: streaming. Hours or days: batch." },
    { q: "ETL vs ELT?", a: "ETL transforms before loading. ELT loads raw first and transforms inside the platform, usually with SQL. ELT is the modern default." },
    { q: "Bronze, silver, gold?", a: "Raw as received (append-only) · cleaned and deduplicated · modelled for the business." },
    { q: "Idempotent means?", a: "Running it again with the same input gives the same result. Overwrite a partition or MERGE on a key; never blind append." },
    { q: "Why keep raw (bronze) data?", a: "So any bug in later steps can be fixed and replayed from the original." },
    { q: "Why does the stream create duplicates?", a: "At-least-once delivery: a lost acknowledgement makes the producer retry. Dedupe by event_id downstream." },
    { q: "Event time vs processing time?", a: "When it happened vs when we received or processed it. Count business days by event time." },
    { q: "How do you handle late events in a daily batch?", a: "Partition by event date and rebuild a lookback window (for example the last 3 days) on each run." },
    { q: "Why Parquet over JSON or CSV for analytics?", a: "Columnar and compressed: often about 10 times smaller, and queries read only the columns they need." },
    { q: "Grain?", a: "What one row means, for example 'one row per viewing session'. State it for every fact table." },
    { q: "'The run was green' means the data is right?", a: "No. Add blocking checks: uniqueness, nulls, volume vs history, freshness." }
  ];

  M.summary = [
    "Data engineering builds and runs reliable paths from where data is created to where it is used.",
    "Every pipeline has five stages, source, ingest, store, transform, serve, with orchestration and quality checks across them.",
    "Choose batch or streaming from how fast someone acts on the data; batch is the cheaper default.",
    "ELT (load raw, transform inside the platform) is the modern default; ETL fits when data must be cleaned or masked before landing.",
    "Lakes hold files cheaply (ideally Parquet, partitioned by date); warehouses and lakehouses add SQL tables on top.",
    "Bronze keeps raw data for replay, silver holds one clean deduplicated version, gold is modelled for business questions at a stated grain.",
    "Make every write idempotent, handle late data by event time with a lookback window, enforce schemas at the edge, and put blocking checks between build and publish.",
    "A green run is not correct data: watch uniqueness, volume and freshness."
  ];

  M.cheatsheet = [
    "STAGES   source → ingest → store → transform → serve   (+ orchestrate, quality, lineage)",
    "INGEST   batch extract (watermark) · CDC from the log · stream (Kafka, at-least-once)",
    "STORE    lake = object storage files (Parquet, partition dt=) · warehouse / lakehouse = SQL tables",
    "LAYERS   bronze raw, append-only · silver clean, deduped, typed · gold facts + dims + aggregates",
    "STYLE    batch: hours/days, cheap, rerunnable · streaming: seconds, costly, stateful",
    "ORDER    ETL transform then load · ELT load raw then transform with SQL (default)",
    "",
    "RELIABILITY RULES",
    "  1  keep bronze immutable: it is the replay source",
    "  2  every write idempotent: INSERT OVERWRITE partition · DELETE+INSERT in 1 txn · MERGE on key",
    "  3  runs take a logical date (ds); backfill = same job, older ds",
    "  4  partition by event time; rebuild a lookback window for late data",
    "  5  validate schema at the edge; quarantine, do not drop",
    "  6  blocking checks before publish: unique(grain) · not_null · volume vs history · freshness",
    "  7  alert on freshness vs SLA, not only on task failure",
    "  8  extract from replicas or CDC, never hammer the production primary",
    "",
    "SAY IT   'one row per ___' (grain) · 'by ___ IST' (SLA) · 'rerun-safe because ___' (idempotency)",
    "TOOLS    Kafka · Debezium · Fivetran/Airbyte · S3/ADLS/OneLake · Delta/Iceberg · Spark · dbt · Airflow/Dagster/ADF · Snowflake/BigQuery/Databricks/Fabric · Power BI"
  ];

  M.checklist = [
    { kind: "Explain", text: "what data engineering is, and the five stages, using the streaming-app scene" },
    { kind: "Explain", text: "batch vs streaming and ETL vs ELT, with one example of each" },
    { kind: "Explain", text: "lake, warehouse, lakehouse, and bronze, silver, gold" },
    { kind: "Explain", text: "idempotency, event time vs processing time, and why a green run can still be wrong" },
    { kind: "Do", text: "build bronze Parquet partitions, dedupe, and a gold daily table with DuckDB (Lab 1)" },
    { kind: "Debug", text: "a double count caused by a rerun, and fix it with an idempotent write plus a uniqueness check (Lab 1)" }
  ];

  M.teachBack = "In chat, explain in your own words: in the 'Retry appends twice' replay, why did 'Monsoon Files' show 61% more minutes, why did every task still go green, and which two changes stop it from happening again?";

  M.whatChanged = "What changed: one tap on a TV remote became one event on the stream, one row in a bronze Parquet file, one deduplicated silver row, one 47-minute gold session joined with its title and plan, and one small part of the 4.1 million minutes on the analyst's dashboard. Every write on the way was rerun-safe and checked.";

  M.progressNote = "PROGRESS NOTE · Data Engineering course\nDone: Module 1 Foundations (five stages; batch vs streaming; ETL vs ELT; lake, warehouse, lakehouse; bronze, silver, gold; idempotency; late data)\nLab 1: [done / not done]   Quiz 1: [score] of 5\nWeak spots: [fill in from quiz misses, or leave for me to fill]\nMini-project 1 (my work report as a pipeline): [sent / not sent]\nNext: Module 2 Ingestion (full vs incremental, watermarks, CDC, APIs and files, dedupe)";

  M.next = { id: "m2", label: "Module 2", title: "Ingestion",
    text: "We open the left side of the map. You will compare full and incremental loads, see why a watermark misses deletes, watch change data capture read every insert, update and delete from PostgreSQL's log, pull from a paginated API without losing or repeating records, and handle files that arrive late, twice or half-written. Your mini-project's ingestion gets redesigned.",
    how: "Take the 5-question quiz, send me your score, your teach-back and the mini-project, then say \"next module\"." };
})();
