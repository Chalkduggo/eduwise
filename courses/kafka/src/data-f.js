/* ===== Module 1: glossary, flashcards, wrap-up, next (part F) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function g(term, plain, formal, example) { return { term: term, plain: plain, formal: formal, example: example }; }

  M.glossary = [
    g("Apache Kafka", "A system that stores streams of events durably and lets many readers consume them at their own pace.", "A distributed, partitioned, replicated commit log with publish-subscribe clients.", "player-heartbeats during the final."),
    g("Event (record)", "One fact that happened, sent as a message.", "A key, value, headers and timestamp appended to a partition.", "The s-7f3a heartbeat."),
    g("Topic", "A named stream of one kind of event.", "A logical collection of partitions with its own configuration.", "player-heartbeats"),
    g("Partition", "One ordered, append-only slice of a topic.", "A replicated log; the unit of ordering and parallelism.", "Partition 7 of 24."),
    g("Offset", "An event's position number in its partition.", "A monotonically increasing 64-bit integer per partition.", "88,412,907"),
    g("Key", "The value that decides which partition an event goes to.", "Bytes hashed (murmur2) modulo the partition count by the default partitioner.", "session_id s-7f3a"),
    g("Producer", "The client that writes events.", "A client that batches, compresses and sends records to partition leaders.", "The collector API."),
    g("Broker", "A Kafka server.", "A node that stores partition replicas and serves produce and fetch requests.", "Brokers 1, 2, 3."),
    g("Leader / follower", "The main copy of a partition and its backups.", "The replica that handles reads and writes, and replicas that fetch from it.", "Broker 1 leads p7; 2 and 3 follow."),
    g("Replication factor", "How many copies of each partition exist.", "The number of replicas per partition.", "3"),
    g("ISR", "The copies that are caught up.", "In-sync replica set: replicas within replica.lag.time.max.ms of the leader.", "[1, 2, 3]"),
    g("acks", "How long a producer waits for confirmation.", "Producer setting: 0, 1 or all (all in-sync replicas).", "acks=all"),
    g("min.insync.replicas", "The fewest caught-up copies allowed for a write.", "Topic or broker setting used with acks=all.", "2"),
    g("High watermark", "The point up to which events are safely copied and readable.", "The highest offset replicated to all ISR members.", "Moved past 88,412,907 in step 4."),
    g("Consumer group", "A team of consumers sharing a topic's work.", "Consumers with the same group.id; each partition is assigned to one member.", "concurrency-live with 6 pods."),
    g("Committed offset", "A group's bookmark in a partition.", "The next offset to consume, stored in __consumer_offsets.", "p7 → 88,413,110"),
    g("Lag", "How far behind a consumer group is.", "Log-end offset minus committed offset, per partition.", "41 M records in the spike replay."),
    g("Rebalance", "Reassigning partitions when group members change.", "The group coordinator's protocol for redistributing partition ownership.", "Pod 4 taking over after pod 2 crashed."),
    g("Retention", "How long Kafka keeps events.", "Deletion of whole log segments by time (retention.ms) or size.", "7 days."),
    g("Compaction", "Keeping only the latest event per key.", "cleanup.policy=compact: older records with the same key are removed.", "__consumer_offsets."),
    g("KRaft", "Kafka's built-in way to manage cluster metadata.", "A Raft-based controller quorum that replaced ZooKeeper (Kafka 4.x is KRaft only).", "The controller that elected broker 2."),
    g("Kafka Connect", "A framework for moving data in and out of Kafka with ready-made connectors.", "A distributed runtime for source and sink connectors.", "The lake sink.")
  ];

  M.flashcards = [
    { q: "Kafka vs a queue in one line?", a: "A queue deletes on acknowledgement; Kafka keeps a log for its retention and each group reads it independently." },
    { q: "What decides the partition?", a: "The key: hash(key) modulo the partition count. No key: sticky batching across partitions." },
    { q: "Where is order guaranteed?", a: "Within one partition only." },
    { q: "What is an offset?", a: "A record's position number in its partition." },
    { q: "acks=all with min.insync.replicas=2 and RF 3 means?", a: "Acknowledged only when all in-sync replicas (at least 2) have it; survives one broker loss." },
    { q: "What can a consumer read?", a: "Records up to the high watermark: copied to all in-sync replicas." },
    { q: "Max useful consumers in one group?", a: "The number of partitions. Extras sit idle." },
    { q: "What is lag?", a: "Log-end offset minus the group's committed offset." },
    { q: "Commit after processing gives?", a: "At-least-once: repeats possible after a crash, no loss." },
    { q: "Commit before processing gives?", a: "At-most-once: loss possible after a crash, no repeats." },
    { q: "What happens when a leader broker dies?", a: "The controller elects a new leader from the ISR; clients refresh metadata and continue." },
    { q: "What deletes events?", a: "Retention (time or size) or compaction. Never reading." }
  ];

  M.summary = [
    "Kafka is a replicated, partitioned log: producers append, consumers pull at their own pace.",
    "Topics are split into partitions; each event has an offset in its partition.",
    "The key decides the partition, giving order per key and spread across keys.",
    "Each partition has a leader and followers; acks=all and min.insync.replicas make acknowledged events survive a broker failure.",
    "Consumers read up to the high watermark; leader changes are handled by the clients.",
    "A consumer group shares partitions, one member per partition; partitions cap parallelism.",
    "Committed offsets are bookmarks; commit after processing for at-least-once.",
    "Groups are independent: the wall and the lake read the same events; retention, not reading, deletes data.",
    "Real-time numbers come from consumers that window and serve results, not from Kafka itself."
  ];

  M.cheatsheet = [
    "MODEL    topic → partitions (ordered logs) → records at offsets      key → partition = murmur2(key) % N",
    "",
    "DURABLE  replication.factor=3 · min.insync.replicas=2 · producer acks=all · enable.idempotence=true",
    "         leader + followers · ISR · high watermark = readable line",
    "",
    "PRODUCER linger.ms=5 · batch.size=131072 · compression.type=lz4 · retries bounded by delivery.timeout.ms",
    "",
    "CONSUMER group.id · one member per partition · enable.auto.commit=false · commit AFTER output",
    "         auto.offset.reset=earliest|latest (only when no committed offset)",
    "         lag = log-end offset - committed offset",
    "",
    "CLI      kafka-topics.sh --bootstrap-server H --create --topic T --partitions 24 --replication-factor 3",
    "         kafka-topics.sh --describe --topic T",
    "         kafka-console-producer.sh --topic T --reader-property parse.key=true --reader-property key.separator=:",
    "         kafka-console-consumer.sh --topic T --group G --from-beginning --formatter-property print.key=true",
    "         kafka-consumer-groups.sh --describe --group G",
    "         kafka-consumer-groups.sh --reset-offsets --group G --topic T --to-earliest --execute",
    "",
    "SIZING   events/s × bytes = MB/s in; × RF = MB/s written; partitions ≥ peak events/s ÷ per-consumer rate × headroom",
    "",
    "RULES",
    "  1  key by the entity that needs order, with many distinct values",
    "  2  RF 3, min ISR 2, acks=all for anything you count",
    "  3  commit after processing; make outputs idempotent",
    "  4  partitions are hard to change: size for next year's peak",
    "  5  alert on lag in seconds and on under-replicated partitions",
    "  6  dashboards read a serving store, not Kafka"
  ];

  M.checklist = [
    { kind: "Explain", text: "topics, partitions, offsets and keys, using the heartbeat of session s-7f3a" },
    { kind: "Explain", text: "leaders, followers, ISR, acks=all and why the event survived broker 1 dying" },
    { kind: "Explain", text: "consumer groups, committed offsets, lag and why two groups read the same event" },
    { kind: "Explain", text: "at-most-once vs at-least-once and where the commit goes" },
    { kind: "Do", text: "run a broker, produce keyed events, consume as a group and read lag (Lab 1)" },
    { kind: "Debug", text: "consumer lag in a spike, a broker failure and an early commit (the three replays)" }
  ];

  M.teachBack = "In chat, explain in your own words: in the 'Offsets committed before processing' replay, why was our heartbeat never counted even though Kafka still had it, what would have happened instead with commit-after-processing, and why a distinct count makes that safer?";

  M.whatChanged = "What changed: one 412-byte heartbeat from a TV in Kolkata became record 88,412,907 in partition 7, chosen by its session key. Three brokers in three zones held it within 9 ms, before the producer was told. The live processor read it 12 ms after arrival, counted it into 1.84 crore concurrent viewers and committed its bookmark after saving the result; the wall showed it 12 seconds later. A separate group read the same record 40 seconds later and wrote it to the lake in a 47 MB Parquet file. Nobody deleted it: it stays for seven days.";

  M.progressNote = "PROGRESS NOTE · Kafka and real-time streaming course\nDone: Module 1 Foundations (topics, partitions, offsets, keys; leaders, followers, ISR, acks, high watermark; consumer groups, commits, lag; independent groups and retention; spike lag, broker failure, early commit)\nLab 1: [done / not done]   Quiz 1: [score] of 5\nWeak spots: [fill in from quiz misses, or 'none']\nMini-project 1: [your real-time question as topic, key, partitions and groups]\nNext: Module 2 Producers";

  M.next = { id: "m2", label: "Module 2", title: "Producers",
    text: "We zoom into the collector's producer. You will choose keys for heartbeats, payments and CDC events, see batching and compression change throughput, compare acks=0, 1 and all under a broker failure, watch idempotence stop duplicates on retry, and size a topic for next season's final.",
    how: "Take the 5-question quiz, send me your score, your teach-back, your Lab 1 output and the mini-project, then say \"next module\"." };
})();
