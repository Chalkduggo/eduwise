/* ===== Module 1 core: overview, scene layout, load model (part B) ===== */
window.COURSE.modules.m1 = {
  id: "m1",
  label: "Module 1",
  duration: "about 35 minutes plus a 40-minute lab",
  title: "The life of one event",
  subtitle: "One heartbeat from a TV during a live cricket final travels through Kafka to a live concurrency wall and, separately, to the data lake",
  scenario: "It is 21:14 on match night, India against Australia, and 18.4 million people are watching on your OTT app. Every 30 seconds each player sends a heartbeat: 'session s-7f3a is still playing title LIVE-T20-FINAL on a TV in Kolkata'. You follow one heartbeat. The collector API hands it to a Kafka producer, which picks partition 7 of the topic player-heartbeats from the session key, and sends it to the broker that leads that partition. Two other brokers copy it before the producer gets its acknowledgement. A stream processor in the consumer group concurrency-live reads it within a second, adds it to a 10-second window and updates the number on the concurrency wall the control room watches. Forty seconds later a completely separate consumer, the lake sink, reads the same event from the same partition and writes it into the bronze layer of the lake. The decode shows the real record, config, offset or command at every hop.",
  fits: "Module 1 is the map. The producer's key, batching and acks become Module 2, the leader, followers and the log become Module 3, the consumer group, commits and lag become Module 4, the JSON payload becomes a governed schema in Module 5, the 10-second window becomes Module 6, the duplicate risk on retries becomes Module 7, the lake sink becomes Module 8, the broker count and partition sizing become Module 9. This course owns streaming concepts across your Explorers: Data Engineering Module 7, Data Architecture Module 6, PySpark Module 9 (Structured Streaming), Fabric Module 7 (Real-Time Intelligence) and System Architecture Module 4 send you here for the fundamentals.",
  whyDefault: "Most Kafka confusion, 'is it a queue?', 'why is my data out of order?', 'why did my consumer read the same event twice?', 'why is the dashboard four minutes behind?', comes from not having one picture of topics, partitions, offsets and consumer groups. Following one event end to end gives you that picture before any tuning.",
  goal: [
    "Explain what Kafka is: a durable, replicated, append-only log split into partitions, which many independent consumers read at their own pace",
    "Explain how a key decides the partition, why that gives ordering per key, and what an offset is",
    "Explain replication: leader and followers, the in-sync replica set, acks=all and why an acknowledged event survives a broker failure",
    "Explain consumer groups: how partitions are shared, what a committed offset and lag are, and why committing before or after processing changes what can be lost or duplicated"
  ],
  essential: [
    ["Essential", "A topic is a named stream of events; it is split into partitions, each an ordered, append-only log"],
    ["Essential", "Each event in a partition has an offset: its position number. Consumers track where they are by offset"],
    ["Essential", "The key decides the partition (hash of key modulo partition count), so events with the same key stay in order"],
    ["Essential", "Each partition has one leader broker and follower replicas; acks=all waits for the in-sync replicas before confirming"],
    ["Essential", "A consumer group shares a topic's partitions among its members; each partition is read by one member of a group at a time"],
    ["Essential", "Kafka keeps events for a retention period whether or not they were read, so different groups read the same data independently"],
    ["Good to know", "Lag = latest offset in the partition minus the group's committed offset: how far behind a consumer is"],
    ["Good to know", "Kafka 4.x runs without ZooKeeper; KRaft controllers inside the cluster keep the metadata"],
    ["Optional now", "Schemas, exactly-once transactions, Kafka Connect and stream processing frameworks. Each has its own module"]
  ],
  preCheck: [
    { q: "A dashboard consumer reads an event from a Kafka topic and commits its offset. What happens to the event in Kafka?",
      options: ["It is deleted, like a message taken off a queue", "It stays until the topic's retention period ends, so other consumer groups can still read it", "It moves to an archive topic"], answer: 1,
      explain: "Kafka is a log, not a queue. Reading does not remove anything; each consumer group only moves its own bookmark (offset). Events are deleted by retention (time or size) or compaction, not by consumption." },
    { q: "All heartbeats for one viewing session must be processed in order (start, heartbeats, stop). How do you get that?",
      options: ["Use one partition for the whole topic", "Use the session ID as the key, so all its events go to the same partition", "Sort events in the consumer every minute"], answer: 1,
      explain: "Kafka orders events within a partition, not across a topic. Using the session as the key sends all of one session's events to one partition, in order, while different sessions spread across many partitions for throughput. One partition would also be ordered but could not scale." },
    { q: "A topic has 24 partitions. You run 30 instances of the same consumer group to go faster. What happens?",
      options: ["Each instance gets 0.8 of a partition", "24 instances get one partition each and 6 sit idle", "Kafka creates 6 more partitions"], answer: 1,
      explain: "Within one group, a partition is assigned to at most one member, so the partition count caps a group's parallelism. That is why partition count is a design decision (Module 2 and 9). Newer 'share groups' (queues for Kafka) relax this for some use cases." }
  ],
  analogy: {
    text: "Think of the match-night control room's ledger books. There is not one book but 24 (partitions), and each page line is numbered (offsets). A clerk at the door (the producer) writes each incoming note into the book chosen by the viewer's session number, so all notes from one session are in one book, in order. Each book has a master copy kept by one librarian (the leader) and two photocopies kept by other librarians in other rooms (followers); the clerk only gets a receipt once the copies are made (acks=all), so a fire in one room loses nothing. Readers never tear pages out. The live-numbers team keeps a bookmark in each book (committed offset), and the archive team keeps its own, different bookmarks. If the live team falls behind, the gap between their bookmark and the last line written is the lag. Old books are shredded after seven days whether anyone read them or not (retention).",
    breaksWhen: "Real books are read by anyone in any order. In Kafka each book is read by only one member of a team at a time, so 24 books means at most 24 readers per team. And unlike paper, the books are written hundreds of thousands of lines a second, so batching notes before writing matters."
  },
  overview: {
    simple: "Kafka is a system for moving streams of events, like 'this viewer is still watching', from the apps that produce them to the systems that need them, quickly and without losing any. It stores events in topics. Each topic is split into partitions, which are logs: new events are added at the end and each gets a position number called an offset. Kafka keeps the events for days, copied on several servers (brokers) so one failure loses nothing. Many different consumers can read the same topic, each keeping its own place, so the live dashboard, the lake and a fraud check can all use the same events without slowing each other down.",
    detailed: "A Kafka cluster is a set of brokers storing partitions; KRaft controllers (a Raft quorum) hold cluster metadata: topics, partition leaders, in-sync replica sets. A producer serialises a record (key, value, headers, timestamp), picks a partition (by default a murmur2 hash of the key modulo the partition count; with no key, a sticky partitioner fills batches), groups records per partition into batches (batch.size, linger.ms), compresses them (lz4, zstd) and sends them to each partition's leader. The leader appends the batch to the partition's active log segment; followers fetch from the leader and append the same bytes. The high watermark is the highest offset copied to all in-sync replicas (ISR); consumers only read up to it. With acks=all, the leader replies once every ISR member has the batch, and min.insync.replicas (often 2 of 3) sets how small the ISR may become before writes are refused. Producers are idempotent by default in modern clients, so retries do not duplicate records within a partition. Consumers in a group are assigned partitions by a group coordinator broker, poll batches from the leaders, process them and commit offsets to the internal __consumer_offsets topic. Lag is log-end offset minus committed offset. Retention deletes whole old segments after retention.ms or retention.bytes; compacted topics keep the latest value per key.",
    interview: "Describe Kafka as a distributed, partitioned, replicated commit log that decouples producers from consumers in time and rate. Be precise about guarantees: ordering is per partition; durability comes from replication with acks=all and min.insync.replicas=2 on a replication factor of 3; consumers read only committed data up to the high watermark; delivery is at-least-once by default (commit after processing), at-most-once if you commit first, and exactly-once only within Kafka using transactions plus idempotent producers, or end to end with idempotent sinks. Explain scaling: partitions are the unit of parallelism for both producers and consumer groups, so choose the count from target throughput and future consumers, and choose keys for ordering and even spread (avoid hot keys such as a single match ID for all events). Name failure handling: leader election from the ISR when a broker dies, rebalances when consumers join or leave, lag monitoring and alerting, retention as a replay buffer. Compare with alternatives: a queue (RabbitMQ, SQS) deletes on acknowledgement and suits task distribution; Kafka suits high-volume event streams with many independent readers and replay. Mention managed options (Confluent Cloud, Amazon MSK, Azure Event Hubs with its Kafka endpoint) and that operating Kafka yourself is real work."
  },
  tradeoffs: [
    "More partitions give more parallelism for producers and consumer groups, but cost more open files, slower leader elections and more rebalance work; adding partitions later also changes which partition a key maps to",
    "acks=all with min.insync.replicas=2 means an acknowledged event survives a broker loss, at the price of a few milliseconds more latency than acks=1",
    "Keying by session keeps each session in order and spreads load; keying by match would keep everything in order but send all 18 million viewers to one partition (a hot partition)",
    "Committing offsets after processing never loses events but can process some twice after a crash; committing before processing never duplicates but can lose events",
    "Long retention gives replay and backfill for days, but costs disk; tiered storage moves old segments to object storage to make long retention cheaper"
  ],
  facts: {
    problem: "Many systems need the same events at once, at different speeds, and none of them should slow down or break the app that produces them. Kafka stores the events durably in order and lets each consumer read at its own pace, replaying history when needed.",
    useWhen: "High-volume event streams (clicks, plays, heartbeats, payments, logs, change data capture), several independent consumers of the same data, real-time dashboards and alerts, decoupling microservices, feeding a lakehouse continuously, and when replaying the last days of events must be possible.",
    avoidWhen: "A handful of jobs a minute that one worker queue handles (use a queue), request-reply calls that need an answer now (use an API), small batch loads once a day (use a batch pipeline), or no team to own the cluster and no budget for a managed service.",
    numbers: "E.G. one broker handles hundreds of MB/s; producer-to-consumer latency of 5 to 50 ms at the 99th percentile on a healthy cluster; replication factor 3; min.insync.replicas 2; retention 7 days; 18.4 M viewers × 1 heartbeat per 30 s ≈ 613,000 events/s ≈ 245 MB/s at about 400 bytes each; a consumer instance doing simple counting handles about 120,000 events/s.",
    tools: "Apache Kafka (4.x, KRaft mode), Confluent Platform and Confluent Cloud, Amazon MSK, Azure Event Hubs (Kafka-compatible endpoint), Redpanda (Kafka API compatible); clients in Java, Python (confluent-kafka), Go; Kafka Streams, Apache Flink, Spark Structured Streaming; Kafka Connect, Debezium; Schema Registry. Versions and managed features change often; check current docs.",
    failsHow: "Consumer lag grows during spikes and dashboards fall behind; a hot key overloads one partition; a broker dies and producers with acks=1 lose acknowledged events; auto-commit before processing loses events after a crash; constant rebalances stall a group; retention deletes data a slow consumer had not read yet; a schema change breaks consumers."
  },
  layers: { prod: ["tv", "gw"], cluster: ["b1", "b2", "b3"], cons: ["proc", "sink"], dest: ["serve", "wall", "lake"] },
  seqOrder: ["tv", "gw", "b1", "b2", "b3", "proc", "serve", "wall", "sink", "lake"],
  zones: [
    { id: "prodz", x: 12, y: 18, w: 128, h: 470, label: "PRODUCERS", cls: "az" },
    { id: "clz", x: 148, y: 18, w: 236, h: 470, label: "KAFKA CLUSTER · 3 BROKERS", cls: "region" },
    { id: "consz", x: 392, y: 18, w: 196, h: 470, label: "CONSUMER GROUPS", cls: "region" },
    { id: "destz", x: 596, y: 18, w: 272, h: 470, label: "DESTINATIONS", cls: "az" }
  ],
  nodes: [
    { id: "tv", kind: "laptop", label: "Viewer's TV app", short: "TV app", sub: "session s-7f3a · Kolkata", x: 76, y: 140 },
    { id: "gw", kind: "gateway", label: "Collector API", short: "Collector", sub: "producer · acks=all", x: 76, y: 360 },
    { id: "b1", kind: "tray", label: "Broker 1", short: "Broker 1", sub: "leader · p7", x: 266, y: 110 },
    { id: "b2", kind: "tray", label: "Broker 2", short: "Broker 2", sub: "follower · p7", x: 266, y: 275 },
    { id: "b3", kind: "tray", label: "Broker 3", short: "Broker 3", sub: "follower · p7", x: 266, y: 430 },
    { id: "proc", kind: "chip", label: "Stream processor", short: "Processor", sub: "group concurrency-live · 6 pods", x: 490, y: 150 },
    { id: "sink", kind: "rocket", label: "Kafka Connect sink", short: "Lake sink", sub: "group lake-sink", x: 490, y: 390 },
    { id: "serve", kind: "cylinder", label: "Redis live counter", short: "Redis", sub: "concurrency:T20-FINAL", x: 680, y: 120 },
    { id: "wall", kind: "chart", label: "Concurrency wall", short: "Wall", sub: "control room · 5 s refresh", x: 810, y: 270 },
    { id: "lake", kind: "lake", label: "Bronze lake", short: "Bronze", sub: "Parquet · every 5 min", x: 690, y: 420 }
  ],
  links: [
    { from: "tv", to: "gw" }, { from: "gw", to: "b1" }, { from: "b1", to: "b2" }, { from: "b1", to: "b3" }, { from: "b2", to: "b3" },
    { from: "gw", to: "b2" }, { from: "b1", to: "proc" }, { from: "b1", to: "sink" }, { from: "b2", to: "proc" }, { from: "b2", to: "sink" },
    { from: "proc", to: "serve" }, { from: "serve", to: "wall" }, { from: "sink", to: "lake" }
  ],
  infoAt: [14, 508],
  load: { min: 10, max: 3000, start: 613, unit: "thousand events per second" },
  loadModel: function (k, f) {
    var use = {}, id = f && f.id, mbs = k * 0.4, perPart = Math.round(k / 24 * 10) / 10,
      consCap = 6 * 120, brokerCap = 3 * 600;
    use.proc = Math.min(1.4, k / consCap);
    use.b1 = Math.min(1.4, mbs * 3 / brokerCap); use.b2 = use.b1; use.b3 = use.b1;
    use.sink = Math.min(1.4, k / (4 * 250)); use.gw = Math.min(1.3, k / 2400);
    use.serve = 0.1; use.wall = 0.05; use.lake = 0.1; use.tv = 0.02;
    if (id === "broker") { use.b1 = null; use.b2 = Math.min(1.4, use.b2 * 1.5); use.b3 = use.b2; }
    if (id === "lag") use.proc = Math.max(use.proc, 1.3);
    if (id === "commit") use.proc = 1.1;
    var over = Object.keys(use).some(function (q) { return use[q] != null && use[q] >= 1; }),
      lagGrowth = Math.max(0, k - consCap);
    return { use: use, ok: !over,
      line1: k.toLocaleString("en-IN") + "K EVENTS/S · " + Math.round(mbs) + " MB/S IN · " + Math.round(mbs * 3) + " MB/S WITH 3 REPLICAS · " + perPart + "K/S PER PARTITION (24) · CONSUMERS 6 × 120K/S",
      line2: id === "broker" ? "With one broker gone, the other two carry all leaders and replication: fine at this load only if each was below about 60% before" :
        id === "lag" ? "The group cannot keep up: lag grows every second and the wall shows older and older numbers" :
        id === "commit" ? "Size does not matter here: committing before processing loses whatever was in flight when a pod dies" :
        lagGrowth > 0 ? "Consumers fall behind by about " + lagGrowth.toLocaleString("en-IN") + "K events every second: add pods (up to 24, one per partition), or the wall drifts minutes behind the match" :
        use.b1 >= 0.7 ? "Brokers above 70%: losing one broker would overload the other two. Add brokers before the final, not during it" :
        k < 100 ? "E.G. a quiet weekday: the cluster is mostly idle, which is normal; it is sized for the peak" :
        "E.G. comfortable: consumers have headroom for the toss and the last over, when viewers jump" };
  },
  steps: []
};
