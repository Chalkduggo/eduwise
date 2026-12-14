/* ===== Module 1 steps 9-15 (part D) ===== */
(function () {
  var M = window.COURSE.modules.m1, S = M.steps;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 9, from: "proc", to: "b1", type: "req", ms: 4, info: "Commit offsets for group concurrency-live: partition 7 → 88,413,110 (after the window was written)",
    caption: "Only after the window result is safely in Redis does pod 2 commit its position: 'group concurrency-live has processed partition 7 up to offset 88,413,110'. The commit is stored in Kafka's internal topic __consumer_offsets.",
    why: "The committed offset is the group's bookmark. Where it is committed relative to processing decides what a crash can lose or repeat.",
    deep: "A commit records the next offset to read, per partition, for the group. If pod 2 crashes, the partitions move to another pod, which resumes from the last committed offset. Commit after processing gives at-least-once: a crash between processing and commit means a few records are processed again (here a session might be counted twice in one window, so the counting logic should tolerate repeats, which distinct counting does). Commit before processing, or auto-commit on a timer, gives at-most-once: a crash can skip records. Exactly-once within Kafka needs transactions (Module 7).",
    say: "I commit offsets after the output is written, so a crash causes reprocessing, never loss, and I make the output tolerate repeats.",
    tip: "Bookmark moved after the work was saved.",
    predict: { question: "Suppose pod 2 had committed the offsets first and then crashed before writing to Redis. What happens to those 500 heartbeats when another pod takes over partition 7?",
      options: ["They are processed again from the old position", "They are skipped: the new pod starts after the committed offset, so they never reach the count", "Kafka notices the crash and re-sends them automatically"], answer: 1,
      explain: "The new owner of partition 7 starts at the committed offset. If that was moved before the work was saved, the work is lost: at-most-once. Committing after processing means the new pod redoes the batch: at-least-once. Kafka does not track whether you processed anything, only what you committed." },
    decode: {
      parts: [{ name: "Commit", share: 60, fields: [
        f("Group", "concurrency-live", "Each group has its own offsets; the lake sink's are separate."),
        f("Offset", "p7 → 88,413,110", "The next offset to read, not the last one read.", true),
        f("Stored in", "__consumer_offsets", "An internal compacted topic: the latest commit per group and partition is kept.")
      ] }, { name: "Semantics", share: 40, fields: [
        f("After processing", "at-least-once", "Possible repeats after a crash. Our choice."),
        f("Before processing", "at-most-once", "Possible loss after a crash."),
        f("Transactions", "exactly-once within Kafka", "Module 7.")
      ] }],
      raw: "consumer.commit(asynchronous=False)   # after redis write succeeded\n\nkafka-consumer-groups.sh --bootstrap-server b1:9092 --describe --group concurrency-live\nGROUP             TOPIC              PARTITION  CURRENT-OFFSET  LOG-END-OFFSET  LAG\nconcurrency-live  player-heartbeats  7          88413110        88413402        292"
    }
  });

  S.push({
    n: 10, from: "wall", to: "serve", type: "req", at: 12000, ms: 3, info: "Concurrency wall polls Redis every 5 s · GET concurrency:LIVE-T20-FINAL:total",
    caption: "In the control room the concurrency wall asks Redis for the latest total every five seconds. At 21:14:12 it picks up the window that closed two seconds earlier.",
    why: "The wall never talks to Kafka. A serving store between the stream and the screen keeps the dashboard fast and lets many screens read the same number cheaply.",
    deep: "Real-time systems separate the pipeline from serving: Kafka carries events, processors compute results, a low-latency store (Redis, a real-time OLAP database such as Pinot, Druid or ClickHouse, or Fabric's Eventhouse) serves queries. Data freshness on the wall = window length + processing delay + poll interval: about 10 to 17 seconds here, which is plenty for a control room deciding whether to add CDN capacity.",
    say: "Dashboards read from a serving store fed by the stream processor, not from Kafka directly.",
    tip: "The wall reads Redis, not Kafka.",
    decode: {
      parts: [{ name: "Read", share: 100, fields: [
        f("Store", "Redis", "Answers in under a millisecond for a single key.", true),
        f("Interval", "5 s", "Matches the 10-s window: faster polling would show the same number.", true),
        f("Freshness", "about 12 s behind the heartbeat", "Window + processing + poll.", true)
      ] }],
      raw: "GET concurrency:LIVE-T20-FINAL:total\n-> \"18412340\"   (window_end 21:14:10)"
    }
  });

  S.push({
    n: 11, from: "serve", to: "wall", type: "resp", ms: 1, info: "Wall shows 1.84 crore watching · +2.1 lakh in the last minute (last over)",
    caption: "The wall shows 1.84 crore concurrent viewers, up 2.1 lakh in a minute as the last over begins. The CDN team sees the curve and adds capacity in two cities before viewers notice buffering.",
    why: "This is the real-time use: a decision made in seconds that a nightly batch report could never support.",
    deep: "The same events support other real-time consumers: a quality-of-experience monitor (bitrate drops by city and ISP), ad-break targeting, and fraud checks on account sharing. Each is a separate consumer group reading the same topic at its own pace, with no change to the producer.",
    say: "Many teams consume the same stream for different real-time decisions, each as its own consumer group.",
    tip: "A number people act on in seconds.",
    decode: {
      parts: [{ name: "Display", share: 100, fields: [
        f("Concurrent viewers", "18,412,340 (1.84 crore)", "From window 21:14:00 to 21:14:10.", true),
        f("Change", "+2.1 lakh per minute", "Computed on the wall from successive values.", true),
        f("Action", "CDN capacity added in Kolkata and Mumbai", "The decision this pipeline exists for.", true)
      ] }],
      raw: "CONCURRENCY · IND vs AUS · T20 FINAL\n21:14:10  18,412,340  ▲ 210,400/min\nTop cities: Mumbai 2.1M · Delhi 1.9M · Kolkata 1.3M   (E.G.)"
    }
  });

  S.push({
    n: 12, from: "sink", to: "b1", type: "req", at: 47000, ms: 2, info: "Separate group lake-sink fetches partition 7 from its own offset 88,401,000 · about 40 s behind, by design",
    caption: "Forty seconds after the heartbeat, a completely different consumer, the Kafka Connect lake sink in group lake-sink, fetches partition 7 from its own position. It is happily 40 seconds behind the live processor.",
    why: "Nothing was removed when the live processor read the event. Each group has its own offsets, so the lake can lag, pause or replay without affecting the wall.",
    deep: "This is the core difference from a queue. Kafka retains events for the topic's retention (7 days here), and any number of groups read independently. A brand-new group could start at the earliest offset and replay the whole week, for example to rebuild a table after a bug. Kafka Connect is a framework of reusable source and sink connectors running as workers; a sink connector is a consumer group under the hood. Module 8 covers Connect and CDC.",
    say: "Consumer groups are independent: the lake sink reads the same partitions at its own pace and can replay within retention.",
    tip: "A second reader, its own bookmark.",
    decode: {
      parts: [{ name: "Second group", share: 100, fields: [
        f("group.id", "connect-lake-sink", "Kafka Connect names sink groups connect-<connector name>.", true),
        f("Offset", "88,401,000", "Far behind concurrency-live's, and that is fine.", true),
        f("Lag", "about 12,000 records (≈ 40 s)", "Intentional: it batches into big files.", true),
        f("Retention", "7 days", "How long a group can fall behind before data is deleted under it.")
      ] }],
      raw: "kafka-consumer-groups.sh --bootstrap-server b1:9092 --describe --group connect-lake-sink\nGROUP              TOPIC              PARTITION  CURRENT-OFFSET  LOG-END-OFFSET  LAG\nconnect-lake-sink  player-heartbeats  7          88401000        88413402        12402"
    }
  });

  S.push({
    n: 13, from: "b1", to: "sink", type: "hit", ms: 3, info: "Same record, offset 88,412,907, delivered to the lake sink · buffered with 5 minutes of partition 7",
    caption: "Broker 1 serves the same bytes for offset 88,412,907 to the lake sink. The sink buffers records per partition until it has five minutes or about 50 MB of them.",
    why: "Exactly the same event reaches two places with different needs: seconds for the wall, large efficient files for the lake.",
    deep: "Small files are bad for a lake (slow queries, high metadata cost), so sinks flush on time or size. The sink converts JSON to Parquet with a schema; if a producer changes the JSON shape without warning, the sink can fail or write nulls, which is why Module 5 introduces a schema registry and compatibility rules.",
    say: "The lake sink batches the same events into large columnar files, trading latency for efficient storage.",
    tip: "Same event, second destination.",
    decode: {
      parts: [{ name: "Sink buffer", share: 100, fields: [
        f("Flush rule", "every 5 min or 50 MB per partition", "Big enough files for efficient queries.", true),
        f("Format", "JSON in, Parquet out", "Schema matters here; Module 5.", true),
        f("Our record", "partition 7, offset 88,412,907", "Identical bytes to what the processor read.")
      ] }],
      raw: "# connector config (excerpt, E.G.)\n{\n  \"name\": \"lake-sink\",\n  \"connector.class\": \"io.confluent.connect.s3.S3SinkConnector\",\n  \"topics\": \"player-heartbeats\",\n  \"tasks.max\": \"4\",\n  \"format.class\": \"io.confluent.connect.s3.format.parquet.ParquetFormat\",\n  \"flush.size\": \"150000\",\n  \"rotate.interval.ms\": \"300000\"\n}"
    }
  });

  S.push({
    n: 14, from: "sink", to: "lake", type: "write", at: 300000, ms: 1800, info: "21:19:00 · write bronze/player_heartbeats/date=2026-11-21/hour=21/p07-88401000.parquet (47 MB)",
    caption: "At 21:19 the sink writes one 47 MB Parquet file for partition 7, covering offsets 88,401,000 onwards, into the bronze layer, partitioned by date and hour. Our heartbeat is now in the lake as well.",
    why: "The file name carries the partition and starting offset, so a retry rewrites the same file instead of adding a duplicate: the sink is idempotent.",
    deep: "Writing the offset range into the file name or a table's commit metadata lets the sink recover after a crash without duplicates. Delta Lake and Iceberg sinks can record Kafka offsets in the table's own transaction, giving exactly-once into the lake. From bronze, the batch side of your stack takes over: the nightly dbt or Databricks jobs read these files. That is where this course hands over to your Data Engineering course.",
    say: "The sink writes large partitioned files named by offset range so retries are idempotent; downstream batch jobs read bronze from there.",
    tip: "In the lake, safely, once.",
    decode: {
      parts: [{ name: "File", share: 100, fields: [
        f("Path", "bronze/player_heartbeats/date=2026-11-21/hour=21/", "Partitioned for the batch jobs that read it.", true),
        f("Name", "p07-88401000.parquet", "Partition and first offset: a retry overwrites, never duplicates.", true),
        f("Size", "47 MB · 148,900 records", "One of 24 files for these 5 minutes.", true)
      ] }],
      raw: "21:19:00 INFO  Committing file bronze/player_heartbeats/date=2026-11-21/hour=21/p07-88401000.parquet\n              records=148900 bytes=47,218,904 offsets=[88401000, 88549899]"
    }
  });

  S.push({
    n: 15, from: "sink", to: "b1", type: "req", ms: 5, info: "Commit lake-sink offset p7 → 88,549,900 after the file is committed · event retained in Kafka until 28 Nov",
    caption: "Only after the file is safely written does the sink commit its offsets. The event itself stays in Kafka for seven days, until 28 November, whether or not anyone else reads it, then its old segment is deleted.",
    why: "Two groups, two bookmarks, one copy of the data. Retention, not reading, decides when an event disappears.",
    deep: "Recap: 15 steps. One key chose one partition; one leader and two followers made it durable before the acknowledgement; two independent consumer groups read the same offset, one for a live number in about 12 seconds and one for the lake in about 5 minutes; each committed after its work was safe. Every later module zooms into one part: producers, brokers, consumers, schemas, processing, exactly-once, Connect, operations, design.",
    say: "Kafka retained one replicated copy; two groups consumed it independently with at-least-once commits; retention, not consumption, controls deletion.",
    tip: "Read twice, stored once, deleted by retention.",
    decode: {
      parts: [{ name: "End state", share: 100, fields: [
        f("concurrency-live", "committed past 88,412,907", "Done with our event.", true),
        f("connect-lake-sink", "committed past 88,412,907", "Also done, five minutes later.", true),
        f("Retention", "until about 28 Nov 21:14", "Then the whole segment file is deleted.", true),
        f("Replay", "possible until then", "A new group with auto.offset.reset=earliest reads the whole week.")
      ] }],
      raw: "kafka-configs.sh --bootstrap-server b1:9092 --describe --entity-type topics --entity-name player-heartbeats\n  retention.ms=604800000 cleanup.policy=delete min.insync.replicas=2"
    }
  });
})();
