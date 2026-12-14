/* ===== Module 1 steps 1-7 (part C). t is computed from ms and at. ===== */
(function () {
  var S = window.COURSE.modules.m1.steps, MIN = 60000, H = 3600000;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 1, from: "viewer", to: "collector", type: "req", at: 0, ms: 38, info: "POST /v1/events · play_start · 412 bytes",
    caption: "The viewer presses Play on 'Monsoon Files' episode 3. The TV app sends a small JSON event, play_start, to the company's event collector over HTTPS.",
    why: "Analytics starts with instrumentation. If the app never sends the event, or sends it without a user, title or time, no pipeline downstream can invent it.",
    deep: "This is the source stage. An event is an immutable record that something happened: who, what, when, where. Apps send many kinds (play_start, a heartbeat every 60 seconds while playing, pause, seek, stop). The collector is a thin, stateless HTTP API (it keeps nothing between requests, so you can run as many copies as needed). Two timestamps matter from here on: event_time, when it happened on the device, and later ingest_time, when we received it. The event carries a unique event_id generated on the device, which is what lets us remove duplicates later.",
    say: "I treat events as immutable facts with a device-generated id and an event timestamp; those two fields decide dedupe and late-data handling later.",
    tip: "Source: the app emits an event. Garbage here is garbage everywhere.",
    decode: {
      parts: [{ name: "Identity", share: 30, fields: [
        f("event_id", "7f3c9a1e-…-b21", "Unique per event, created on the TV. Retries resend the same id, so duplicates can be removed later.", true),
        f("user_id", "u_88412", "Pseudonymous id, not a name or email. Personal data handling is Module 9.", true)
      ] }, { name: "What happened", share: 40, fields: [
        f("event_type", "play_start", "One of a small agreed list. Adding a new type is a schema change."),
        f("content_id", "tt_monsoon_s1e3", "Which title and episode. Joined later to the title catalogue.", true),
        f("event_time", "2026-11-18T14:45:00.112Z", "When it happened on the device, in UTC. 14:45 UTC is 20:15 in India (UTC+5:30).", true)
      ] }, { name: "Context", share: 30, fields: [
        f("device / app", "smart_tv · app 5.1.0", "Lets you spot a bug that only one app version has.", true),
        f("Size", "412 bytes", "Small, but at 310 M events a day it is about 120 GB of JSON.", true)
      ] }],
      raw: "POST /v1/events HTTP/1.1\nHost: collect.streamco.example\nContent-Type: application/json\n\n{\n  \"event_id\":   \"7f3c9a1e-5b2d-4c11-9e0a-3d6f1c2a8b21\",\n  \"event_type\": \"play_start\",\n  \"user_id\":    \"u_88412\",\n  \"content_id\": \"tt_monsoon_s1e3\",\n  \"event_time\": \"2026-11-18T14:45:00.112Z\",\n  \"device\":     { \"type\": \"smart_tv\", \"app_version\": \"5.1.0\" },\n  \"position_s\": 0\n}"
    }
  });

  S.push({
    n: 2, from: "collector", to: "viewer", type: "resp", ms: 4, info: "202 Accepted · schema valid",
    caption: "The collector checks the event against the agreed schema, answers 202 Accepted at once, and the video starts. The viewer never waits for analytics.",
    why: "Collection must never slow the product. The collector only validates and hands off; all the heavy work happens later, away from the viewer.",
    deep: "202 means 'received, will be processed', not 'processed'. Validation here is the cheapest place to catch bad data: required fields present, types right, event_type known. This agreement on fields and types between the app team and the data team is a data contract (Module 8). Events that fail go to a quarantine (a side table or topic for rejected records) instead of being silently dropped.",
    say: "I validate at the edge against a versioned schema and quarantine failures, so producers find out about breaking changes immediately.",
    tip: "Fast acknowledgement, validation at the edge.",
    decode: {
      parts: [{ name: "Response", share: 50, fields: [
        f("Status", "202 Accepted", "Received and queued. 400 would mean the event broke the schema."),
        f("Time", "about 4 ms", "Validate and pass on, nothing more.", true)
      ] }, { name: "Checks done", share: 50, fields: [
        f("Required fields", "all present", "event_id, event_type, user_id, content_id, event_time."),
        f("Schema version", "play_event v3", "Versioned, so the app team can add fields without breaking anyone.", true)
      ] }],
      raw: "HTTP/1.1 202 Accepted\nContent-Type: application/json\n\n{ \"accepted\": 1, \"rejected\": 0 }"
    }
  });

  S.push({
    n: 3, from: "collector", to: "stream", type: "write", ms: 3, info: "Produce to topic play_events · partition 7 · offset 918,224,551",
    caption: "The collector writes the event to the play_events topic on the event stream. It goes to partition 7, chosen from the user_id, and gets offset 918,224,551.",
    why: "The stream is a durable buffer between producers and consumers. Apps can send bursts at 21:00, and the lake loader, fraud checks and live dashboards can each read at their own pace, without the collector knowing about any of them.",
    deep: "A stream such as Apache Kafka (or managed Kinesis, Event Hubs, Confluent) is an append-only log split into partitions. Each record gets an offset, its position in the partition. Records with the same key (here user_id) always go to the same partition, so one viewer's events stay in order. Consumers remember the last offset they read, so many independent consumers can read the same data. The topic keeps data for a retention period (E.G. 7 days), which means a broken consumer can catch up after a fix. Delivery is normally at-least-once: if an acknowledgement is lost, the producer retries and the same event can land twice.",
    say: "Kafka decouples producers from consumers; I key by user to keep per-user order and design consumers for at-least-once delivery.",
    tip: "Ingest: onto a durable, replayable log.",
    predict: { question: "Kafka stores the event, but the acknowledgement back to the collector is lost in a network blip. The collector retries. What is now on the stream?",
      options: ["Exactly one copy, Kafka notices it is the same", "Two copies of the same event, with the same event_id", "No copy, the first write is rolled back"], answer: 1,
      explain: "With plain at-least-once delivery, the retry writes a second copy. (Kafka's idempotent producer setting can prevent this particular case, but other retries, from the TV itself, still create duplicates.) This is why the silver layer removes duplicates by event_id, which you will see at step 7 and do yourself in the lab." },
    decode: {
      parts: [{ name: "Where it went", share: 45, fields: [
        f("Topic", "play_events", "A named stream, like a table name for events."),
        f("Partition", "7 of 12", "Chosen by hashing the key. Same user, same partition, so order is kept per viewer.", true),
        f("Offset", "918,224,551", "Position in partition 7. Consumers track the last offset they processed.", true)
      ] }, { name: "Guarantees", share: 55, fields: [
        f("Delivery", "at least once", "No loss, but duplicates are possible. Downstream must dedupe."),
        f("Retention", "7 days", "A consumer that breaks on Monday can replay from Monday after the fix.", true),
        f("Replication", "3 copies on 3 brokers", "One broker can fail without losing the event.", true)
      ] }],
      raw: "topic=play_events  partition=7  offset=918224551\nkey=u_88412\ntimestamp=2026-11-18T14:45:00.131Z   (broker time)\nvalue={\"event_id\":\"7f3c9a1e-…\",\"event_type\":\"play_start\",…}\n\n# kafka-console-consumer --topic play_events --partition 7 --offset 918224551 --max-messages 1"
    }
  });

  S.push({
    n: 4, from: "stream", to: "lake", type: "hit", at: 5 * MIN, ms: 2400, info: "Flush 5 min of events → bronze Parquet file (61 MB)",
    caption: "Every 5 minutes a sink connector reads the newest events from the stream and writes them as one compressed Parquet file into the lake's bronze area, in the folder for 18 November, hour 20.",
    why: "Bronze is the raw, untouched copy. If any later step has a bug, we can fix the code and rebuild everything from bronze, because the stream only keeps 7 days.",
    deep: "The data lake is cheap object storage (S3, Azure Data Lake Storage, Google Cloud Storage, OneLake) holding files. Writing every event as its own file would create millions of tiny files, which are slow to list and read; so events are buffered and written in batches (micro-batches). Parquet is a columnar file format: values of each column are stored together and compressed, so it is typically about 10 times smaller than JSON and a query reading 3 of 20 columns reads only those 3. Folders named dt=2026-11-18/hour=20 are partitions: a reader asking for one day skips every other folder. Bronze data is append-only and immutable.",
    say: "I land raw data immutably in bronze, in Parquet, partitioned by date, in files of tens to hundreds of megabytes, so it is cheap to keep and fast to replay.",
    tip: "Store: raw copy in the lake (bronze).",
    decode: {
      parts: [{ name: "The file", share: 45, fields: [
        f("Path", "bronze/play_events/dt=2026-11-18/hour=20/part-00031.parquet", "Folder names are partitions: date and hour.", true),
        f("Rows", "about 1.46 M events", "5 minutes of evening peak traffic.", true),
        f("Size", "61 MB Parquet", "Same events as JSON would be about 600 MB.", true)
      ] }, { name: "Layer rules", share: 55, fields: [
        f("Layer", "bronze (raw)", "Exactly as received, plus ingest_time and source offset."),
        f("Changes allowed", "append only", "Never edited, so it is a trustworthy replay source."),
        f("Kept for", "13 months", "A business choice: long enough to rebuild any report of the last year.", true)
      ] }],
      raw: "s3://streamco-lake/bronze/play_events/\n  dt=2026-11-18/\n    hour=20/\n      part-00030.parquet   58 MB\n      part-00031.parquet   61 MB   <- our event is in here\n    hour=21/\n      ...\n\nparquet schema: event_id string, event_type string, user_id string,\n  content_id string, event_time timestamp, device struct<...>,\n  position_s int, ingest_time timestamp, kafka_offset bigint"
    }
  });

  S.push({
    n: 5, from: "orch", to: "spark", type: "req", at: 5 * H + 45 * MIN, ms: 500, info: "02:00 · DAG daily_watch_time starts for ds = 2026-11-18",
    caption: "At 02:00 the next night the orchestrator starts the daily_watch_time pipeline for the date 18 November. It runs the tasks in dependency order: extract subscriptions, build silver, build gold, run checks, refresh the dashboard.",
    why: "Someone has to run the steps in the right order, retry the ones that fail, and alert a human when it cannot recover. That is the orchestrator's whole job.",
    deep: "A DAG (directed acyclic graph) is a set of tasks with arrows for 'must finish before': no loops allowed. The orchestrator (Airflow, Dagster, Prefect, or Fabric and Azure Data Factory pipelines) runs each DAG on a schedule or when data arrives, passes the logical date (ds = the day being processed, not today's date), retries failed tasks, and records every run. Using the logical date makes backfills easy: to rebuild 1 November, run the same DAG with ds = 2026-11-01. 02:00 is chosen so that most of the previous day's late events have arrived.",
    say: "Each run is parameterised by its logical date, which is what makes reruns and backfills the same operation.",
    tip: "Orchestrate: a scheduled DAG run for one day.",
    decode: {
      parts: [{ name: "The run", share: 40, fields: [
        f("DAG", "daily_watch_time", "One pipeline definition, run once per day.", true),
        f("Logical date (ds)", "2026-11-18", "The day being processed. The run itself happens on the 19th.", true),
        f("Retries", "3, 5 min apart", "Most failures are temporary: a lost worker, a network timeout.", true)
      ] }, { name: "Task order", share: 60, fields: [
        f("1", "extract_subscriptions", "Copy changed subscription rows from the app database."),
        f("2", "build_silver", "Clean and dedupe yesterday's events."),
        f("3", "build_gold", "Turn events into viewing sessions joined with titles and plans."),
        f("4", "quality_checks → refresh_bi", "Only refresh the dashboard if the checks pass.")
      ] }],
      raw: "with DAG(\"daily_watch_time\", schedule=\"0 2 * * *\",   # 02:00 every day\n         start_date=datetime(2026, 1, 1), catchup=False,\n         default_args={\"retries\": 3, \"retry_delay\": timedelta(minutes=5)}):\n\n    extract  = extract_subscriptions(ds=\"{{ ds }}\")\n    silver   = build_silver(ds=\"{{ ds }}\")\n    gold     = build_gold(ds=\"{{ ds }}\")\n    checks   = quality_checks(ds=\"{{ ds }}\")\n    refresh  = refresh_bi()\n\n    [extract, silver] >> gold >> checks >> refresh"
    }
  });

  S.push({
    n: 6, from: "appdb", to: "lake", type: "hit", ms: 95000, info: "Incremental extract · 41,208 changed subscriptions",
    caption: "The first task copies only the subscription rows that changed since the last run (new sign-ups, upgrades, cancellations) from a read replica of the app's PostgreSQL database into the lake.",
    why: "Copying all 9 million rows every night would be slow and would load the production database. Copying only what changed since a saved high-water mark is fast and gentle.",
    deep: "This is an incremental batch load. The pipeline stores a watermark (the highest updated_at it has already copied) and next time asks only for rows newer than that. It reads from a read replica (a copy of the database that serves reads), never the primary that serves the app, so the extract cannot slow down sign-ups. The catch: deletes are invisible to 'updated_at > watermark', and a row updated twice shows only its latest state. Change data capture (CDC), reading the database's own change log with a tool like Debezium, solves both, and is Module 2.",
    say: "I extract incrementally from a replica using a watermark, and move to log-based CDC when deletes or every intermediate change matter.",
    tip: "Ingest, batch style: only what changed, from a replica.",
    decode: {
      parts: [{ name: "Source", share: 35, fields: [
        f("Database", "subs-replica:5432 / subscriptions", "A read replica, so production users are unaffected.", true),
        f("Table size", "9.0 M rows", "All subscriptions ever.", true)
      ] }, { name: "Incremental logic", share: 40, fields: [
        f("Last watermark", "2026-11-18 02:00:07", "Saved by the previous run.", true),
        f("New watermark", "2026-11-19 02:00:04", "Saved only after this load succeeds.", true),
        f("Rows copied", "41,208", "0.46% of the table.", true)
      ] }, { name: "Blind spots", share: 25, fields: [
        f("Deleted rows", "not seen", "A hard-deleted row never has a new updated_at. CDC fixes this (Module 2).")
      ] }],
      raw: "SELECT subscription_id, user_id, plan, status, price_inr,\n       started_at, cancelled_at, updated_at\n  FROM subscriptions\n WHERE updated_at >  '2026-11-18 02:00:07'\n   AND updated_at <= '2026-11-19 02:00:04';\n-- 41208 rows → bronze/subscriptions/extract_dt=2026-11-19/part-0.parquet"
    }
  });

  S.push({
    n: 7, from: "lake", to: "spark", type: "req", ms: 40000, info: "Read bronze dt=2026-11-18 · 312.4 M events · 12.4 GB",
    caption: "The transform job reads only the bronze folders for 18 November, and only the 7 columns it needs: 312.4 million raw events, 12.4 GB of Parquet.",
    why: "Partition pruning and column pruning mean the job reads one day out of 13 months, and 7 columns out of 20. The less you read, the faster and cheaper the job.",
    deep: "Apache Spark is a distributed engine: it splits the work into tasks, one per chunk of file, and runs them in parallel on many workers (here 8 machines). Partition pruning skips folders that cannot match WHERE dt = '2026-11-18'. Column pruning reads only the Parquet column chunks named in the query. Many teams write these steps in SQL (Spark SQL, dbt, warehouse SQL) rather than Python; the engine decides the parallel plan, much as a database optimizer does.",
    say: "I design storage so the common query reads the minimum: partition by date, columnar files, and select only needed columns.",
    tip: "Transform reads: one day, seven columns.",
    decode: {
      parts: [{ name: "What is read", share: 50, fields: [
        f("Partitions", "dt=2026-11-18, hours 00 to 23", "Plus a few minutes of the 19th for events that arrived late.", true),
        f("Columns", "7 of 20", "event_id, event_type, user_id, content_id, event_time, position_s, device.", true),
        f("Rows", "312.4 M", "Includes duplicates and test devices, removed next.", true)
      ] }, { name: "How", share: 50, fields: [
        f("Engine", "Spark, 8 workers × 16 cores", "128 tasks run at the same time.", true),
        f("Read time", "about 40 s", "Parallel reads straight from object storage.", true)
      ] }],
      raw: "events = (spark.read.parquet(\"s3://streamco-lake/bronze/play_events/\")\n          .where(\"dt = '2026-11-18'\")          # partition pruning\n          .select(\"event_id\", \"event_type\", \"user_id\", \"content_id\",\n                  \"event_time\", \"position_s\", \"device\"))   # column pruning\n# == Physical plan ==\n# FileScan parquet [7 cols] PartitionFilters: [dt = 2026-11-18]  files=289"
    }
  });
})();
