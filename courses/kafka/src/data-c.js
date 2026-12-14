/* ===== Module 1 steps 1-8 (part C). t is computed from ms and at. ===== */
(function () {
  var M = window.COURSE.modules.m1, S = M.steps;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }
  var EVT = "{\n  \"event\": \"heartbeat\",\n  \"session_id\": \"s-7f3a\",\n  \"user_id\": \"u-2231907\",\n  \"title_id\": \"LIVE-T20-FINAL\",\n  \"device\": \"tv\",\n  \"city\": \"Kolkata\",\n  \"position_s\": 5412,\n  \"bitrate_kbps\": 4800,\n  \"event_time\": \"2026-11-21T21:14:07.000+05:30\"\n}";
  var PROD = "# collector's producer settings (Java client names; Python confluent-kafka uses the same keys)\nbootstrap.servers  = b1:9092,b2:9092,b3:9092\nacks               = all          # wait for all in-sync replicas\nenable.idempotence = true         # retries cannot duplicate (default in modern clients)\nlinger.ms          = 5            # wait up to 5 ms to fill a batch\nbatch.size         = 131072       # up to 128 KB per partition batch\ncompression.type   = lz4\nkey.serializer     = StringSerializer\nvalue.serializer   = StringSerializer   # JSON for now; Module 5 adds a schema";
  M.code = PROD;

  S.push({
    n: 1, from: "tv", to: "gw", type: "req", at: 7000, ms: 140, info: "HTTPS POST /v1/events · 1 heartbeat · session s-7f3a · LIVE-T20-FINAL",
    caption: "At 21:14:07 the TV app in Kolkata sends its 30-second heartbeat to the collector API: this session is still playing the final, at 4.8 Mbps, 5,412 seconds in.",
    why: "Apps rarely talk to Kafka directly. A thin collector API authenticates devices, validates the payload and hides the Kafka cluster from the public internet.",
    deep: "Heartbeats are the basis of concurrency: a session counts as watching if it sent a heartbeat in the last window. Players also send start, pause, seek, bitrate-change and stop events. The collector is stateless and horizontally scaled behind a load balancer; each instance runs a Kafka producer. It returns 202 Accepted to the app quickly and does not wait for downstream systems, which is the point of putting Kafka in the middle.",
    say: "Devices post to a stateless collector that validates events and produces them to Kafka; Kafka decouples the app from every downstream consumer.",
    tip: "One heartbeat leaves the TV.",
    decode: {
      parts: [{ name: "Event", share: 70, fields: [
        f("event", "heartbeat", "Sent every 30 s while playing. 18.4 M sessions ≈ 613,000 heartbeats per second.", true),
        f("session_id", "s-7f3a", "Will become the Kafka key, so this session's events stay in order.", true),
        f("title_id", "LIVE-T20-FINAL", "The live stream being watched.", true),
        f("event_time", "21:14:07.000+05:30", "When it happened on the device. Module 6 separates this from when it arrives.", true)
      ] }, { name: "Transport", share: 30, fields: [
        f("Endpoint", "POST /v1/events", "A public HTTPS API, not Kafka itself.", true),
        f("Reply", "202 Accepted", "The app does not wait for the dashboard or the lake.")
      ] }],
      raw: "POST /v1/events HTTP/1.1\nHost: collect.ott.example\nAuthorization: Bearer <device token>\nContent-Type: application/json\n\n" + EVT
    }
  });

  S.push({
    n: 2, from: "gw", to: "b1", type: "req", ms: 6, info: "Produce to player-heartbeats · key s-7f3a → partition 7 · batched (lz4) · sent to partition 7's leader, broker 1",
    caption: "The collector's producer turns the heartbeat into a Kafka record with key s-7f3a. Hashing the key picks partition 7 of 24. The record waits up to 5 ms to share a compressed batch with other partition-7 records, then goes to broker 1, the leader for partition 7.",
    why: "The key is the most important choice a producer makes: it decides ordering (same key, same partition) and load spread (many keys, many partitions).",
    deep: "The default partitioner computes murmur2(key bytes) modulo the number of partitions, so the mapping is stable as long as the partition count does not change. Records without a key use a sticky partitioner that fills one batch at a time. The producer keeps cluster metadata (which broker leads each partition) and sends each batch directly to that leader; there is no central router. Batching (linger.ms, batch.size) and compression trade a few milliseconds of latency for much higher throughput. With enable.idempotence the producer tags batches with a producer ID and sequence number, so a retried batch is not written twice.",
    say: "I key by session so each session is ordered within one partition, while millions of sessions spread evenly over 24 partitions.",
    tip: "The key picks the partition.",
    predict: { question: "Thirty seconds later the same TV sends its next heartbeat, still with session s-7f3a. Which partition does it go to?",
      options: ["Partition 7 again, because the key is the same", "The next partition, 8, to spread load", "Whichever partition is least busy at that moment"], answer: 0,
      explain: "Same key, same hash, same partition, as long as the topic keeps 24 partitions. That is how Kafka keeps start, heartbeats and stop for one session in order. Load spreads because there are millions of different session keys." },
    decode: {
      parts: [{ name: "Record", share: 45, fields: [
        f("Topic", "player-heartbeats", "24 partitions, replication factor 3, retention 7 days.", true),
        f("Key", "s-7f3a", "Bytes hashed to choose the partition."),
        f("Partition", "murmur2('s-7f3a') % 24 = 7", "The hash result here is illustrative.", true),
        f("Value", "the JSON event (412 bytes)", "Kafka treats it as bytes; it does not parse it.", true)
      ] }, { name: "Batch", share: 30, fields: [
        f("linger.ms", "5", "Waits up to 5 ms to collect more partition-7 records."),
        f("Batch", "about 300 records · 120 KB → 31 KB with lz4", "Fewer, bigger requests: the main throughput lever.", true)
      ] }, { name: "Routing", share: 25, fields: [
        f("Leader of p7", "broker 1", "From the producer's cached metadata."),
        f("Idempotence", "producer id 40021 · seq 88310", "Lets broker 1 drop a duplicate if this batch is retried.", true)
      ] }],
      raw: PROD + "\n\n# the produce call (Python, confluent-kafka)\nproducer.produce(\"player-heartbeats\", key=\"s-7f3a\", value=json.dumps(event))"
    }
  });

  S.push({
    n: 3, from: "b1", to: "b2", type: "write", ms: 2, info: "Broker 1 appends the batch at offsets 88,412,640 to 88,412,939 · follower broker 2 fetches and appends the same bytes",
    caption: "Broker 1 appends the batch to the end of partition 7's log; our heartbeat gets offset 88,412,907. Broker 2, a follower for partition 7, is constantly asking the leader for anything new, and copies the batch into its own log.",
    why: "The offset is the event's permanent address in this partition. Replication to followers is what makes the event survive the loss of broker 1.",
    deep: "A partition on disk is a directory of segment files (for example 1 GB each) with offset and time indexes. Appends go to the active segment through the operating system's page cache; Kafka relies on replication, not on flushing every write to disk, for durability. Followers send fetch requests to the leader just as consumers do, and append exactly the same bytes, so replicas are identical logs. A follower that keeps up stays in the ISR (in-sync replica set); one that falls behind for longer than replica.lag.time.max.ms (30 s by default) is removed from it.",
    say: "The leader appends to the partition log and followers pull and append the same bytes; the event's identity is topic, partition and offset.",
    tip: "Written at offset 88,412,907, copied to broker 2.",
    decode: {
      parts: [{ name: "Log", share: 55, fields: [
        f("Offset", "88,412,907", "Unique and increasing within partition 7 only. Partition 8 has its own numbers.", true),
        f("Segment", "00000000000088000000.log", "Files named by their first offset; old ones are deleted by retention.", true),
        f("Timestamp", "CreateTime 21:14:07.000", "Producer time by default; can be broker time (LogAppendTime).")
      ] }, { name: "Replication", share: 45, fields: [
        f("Replicas", "[1, 2, 3]", "Replication factor 3: leader plus two followers on other brokers."),
        f("ISR", "[1, 2, 3]", "Replicas that are caught up. Only these count for acks=all."),
        f("Follower", "broker 2 fetch from offset 88,412,640", "Followers pull; the leader does not push.", true)
      ] }],
      raw: "kafka-topics.sh --bootstrap-server b1:9092 --describe --topic player-heartbeats\nTopic: player-heartbeats  PartitionCount: 24  ReplicationFactor: 3  Configs: min.insync.replicas=2,retention.ms=604800000\n  Topic: player-heartbeats  Partition: 7  Leader: 1  Replicas: 1,2,3  Isr: 1,2,3"
    }
  });

  S.push({
    n: 4, from: "b1", to: "b3", type: "write", ms: 3, info: "Follower broker 3 fetches and appends · all 3 replicas now hold offset 88,412,907",
    caption: "Broker 3, the second follower, fetches the same batch a moment later. Now all three in-sync replicas hold our heartbeat, so the leader moves the partition's high watermark past it.",
    why: "The high watermark is the line between 'written' and 'committed'. Only events below it are guaranteed to survive a leader failure, so only those are shown to consumers.",
    deep: "Each broker sits in a different rack or availability zone (broker.rack), so one zone failure takes out at most one replica. The leader tracks every follower's fetch position; the high watermark is the minimum offset that all ISR members have reached. min.insync.replicas=2 means a write with acks=all is refused (NotEnoughReplicas) if fewer than 2 replicas are in sync, choosing safety over availability.",
    say: "With replication factor 3 across zones and min.insync.replicas 2, an acknowledged event is on at least two brokers before anyone can read it.",
    tip: "All three copies made; high watermark moves.",
    decode: {
      parts: [{ name: "State of partition 7", share: 100, fields: [
        f("Log end offset", "88,412,940", "Next offset to be written on the leader.", true),
        f("High watermark", "88,412,940", "Everything below is on all ISR members, so consumers may read it.", true),
        f("Placement", "b1 zone A · b2 zone B · b3 zone C", "Rack awareness: one zone outage keeps two copies.", true),
        f("min.insync.replicas", "2", "If only one replica were in sync, acks=all writes would be refused.")
      ] }],
      raw: "# topic config\nreplication.factor   = 3\nmin.insync.replicas  = 2\nretention.ms         = 604800000   # 7 days\ncleanup.policy       = delete\n\n# broker config\nbroker.rack = ap-south-1a   # E.G. zone per broker"
    }
  });

  S.push({
    n: 5, from: "b1", to: "gw", type: "resp", ms: 1, info: "Produce response: acks=all satisfied · partition 7 · base offset 88,412,640 · 9 ms after the send",
    caption: "Broker 1 replies to the producer: the whole batch is stored on every in-sync replica, starting at offset 88,412,640. The send took 9 ms. The collector has already answered the TV; this acknowledgement only completes the producer's future.",
    why: "This acknowledgement is the durability promise. With acks=all the event is now safe even if broker 1 dies one millisecond later.",
    deep: "acks=0 means the producer does not wait at all (fastest, can lose data silently). acks=1 waits for the leader only: if the leader dies before followers copy the batch, an acknowledged event is lost. acks=all waits for all ISR members, bounded below by min.insync.replicas. If the request fails or times out, the producer retries (delivery.timeout.ms, default 2 minutes, bounds the total); idempotence prevents duplicates from those retries. The collector should log or alert on sends that finally fail, rather than drop them silently.",
    say: "With acks=all the producer is told only after the in-sync replicas have the batch, so an acknowledged write survives a leader failure.",
    tip: "Acknowledged: safe on all in-sync replicas.",
    decode: {
      parts: [{ name: "Response", share: 60, fields: [
        f("Error", "NONE", "Common failures: NOT_LEADER_OR_FOLLOWER (stale metadata, retried), NOT_ENOUGH_REPLICAS."),
        f("Base offset", "88,412,640", "First offset of the batch; ours is 267 records later.", true),
        f("Latency", "9 ms", "Linger 5 ms + network + append + follower fetch.", true)
      ] }, { name: "acks options", share: 40, fields: [
        f("acks=0", "no wait", "Fire and forget."),
        f("acks=1", "leader only", "Lost if the leader dies before followers copy it."),
        f("acks=all", "all in-sync replicas", "The safe choice for events you count.")
      ] }],
      raw: "ProduceResponse { topic: player-heartbeats, partition: 7, error: NONE,\n  base_offset: 88412640, log_append_time: -1, log_start_offset: 61930020 }\n\n# producer callback\ndelivered key=s-7f3a partition=7 offset=88412907 latency_ms=9"
    }
  });

  S.push({
    n: 6, from: "proc", to: "b1", type: "req", ms: 1, info: "Fetch (group concurrency-live, pod 2 owns partitions 6 to 9) · partition 7 from offset 88,412,610",
    caption: "Pod 2 of the stream processor, a member of consumer group concurrency-live, owns partitions 6 to 9. It is already waiting in a fetch request to broker 1 for partition 7, starting at the next offset it has not processed.",
    why: "A consumer pulls; Kafka never pushes. Each consumer decides its own pace, which is why a slow consumer cannot slow down producers or other consumers.",
    deep: "Six pods share 24 partitions, four each; the assignment is made by the group coordinator (a broker) when members join or leave. A fetch is a long poll: the broker holds it until there is data (fetch.min.bytes) or a timeout (fetch.max.wait.ms). The consumer asks for each partition from a specific offset, normally the one after the last it processed; on start-up it uses the group's committed offset, or auto.offset.reset (earliest or latest) if there is none. Consumers can fetch from the nearest follower replica (rack-aware fetching) to save cross-zone traffic.",
    say: "Consumers pull from the partition leader at their own offset; partitions are divided among the members of a group, one member per partition.",
    tip: "The processor asks for what is new.",
    decode: {
      parts: [{ name: "Group", share: 50, fields: [
        f("group.id", "concurrency-live", "All six pods share this ID, so they share the work.", true),
        f("Assignment", "pod 2 → partitions 6, 7, 8, 9", "24 partitions / 6 pods. A 25th pod would be idle.", true),
        f("Protocol", "consumer (KIP-848)", "The newer rebalance protocol managed by the broker; older groups use 'classic'.")
      ] }, { name: "Fetch", share: 50, fields: [
        f("From offset", "88,412,610", "Where pod 2 got to; our event is 297 records ahead.", true),
        f("Up to", "the high watermark", "Uncommitted replicated data is never returned."),
        f("max.poll.records", "500", "Upper bound on records per poll.")
      ] }],
      raw: "# processor consumer settings\nbootstrap.servers  = b1:9092,b2:9092,b3:9092\ngroup.id           = concurrency-live\ngroup.protocol     = consumer\nenable.auto.commit = false        # we commit after processing (step 9)\nauto.offset.reset  = latest       # a brand-new group starts at 'now'\nmax.poll.records   = 500"
    }
  });

  S.push({
    n: 7, from: "b1", to: "proc", type: "hit", ms: 2, info: "Records returned: 500 from partition 7 including offset 88,412,907 · event-to-processor about 12 ms",
    caption: "Broker 1 returns a batch of 500 records from partition 7, our heartbeat among them, in the order they were written. About 12 ms after the TV's event reached the collector, the processor has it.",
    why: "Order is guaranteed here because it is one partition: s-7f3a's previous heartbeat is earlier in this batch or an earlier one. Across partitions, there is no order at all.",
    deep: "Brokers send record batches as they are stored on disk, often straight from the page cache (zero-copy), which is a big reason Kafka is fast. The consumer decompresses, deserialises key and value, and hands records to the application. If the consumer process takes longer than max.poll.interval.ms between polls, the group assumes it is dead and reassigns its partitions: slow processing can cause rebalances.",
    say: "The consumer receives records in partition order; ordering exists per partition, not per topic.",
    tip: "Delivered in order, 12 ms after it arrived.",
    decode: {
      parts: [{ name: "Records", share: 100, fields: [
        f("Partition", "7", "Pod 2 also receives batches from 6, 8 and 9, interleaved in no particular order."),
        f("Offsets", "88,412,610 to 88,413,109", "500 consecutive positions.", true),
        f("Our record", "offset 88,412,907 · key s-7f3a", "In order relative to every other s-7f3a event.", true),
        f("Latency", "about 12 ms", "Collector to processor at the 50th percentile.", true)
      ] }],
      raw: "# consumer loop (Python, confluent-kafka)\nwhile True:\n    msgs = consumer.consume(num_messages=500, timeout=1.0)\n    for m in msgs:\n        evt = json.loads(m.value())\n        window.add(evt['title_id'], m.key(), evt['event_time'])\n    ...\n\n# one record\npartition=7 offset=88412907 key=b's-7f3a' ts=1795280647000"
    }
  });

  S.push({
    n: 8, from: "proc", to: "serve", type: "write", at: 10150, ms: 40, info: "Window 21:14:00 to 21:14:10 closes · distinct active sessions for LIVE-T20-FINAL = 18,412,340 · SET in Redis",
    caption: "The processor counts distinct sessions per title in 10-second windows, combining the counts from all six pods. When the 21:14:00 to 21:14:10 window closes, the total for the final is 18,412,340, and it is written to Redis.",
    why: "Kafka moves and stores events; the counting is done by the consumer. A 'real-time number' is always a windowed result, a few seconds old by design.",
    deep: "Concurrency needs state: which sessions sent a heartbeat in the last 30 seconds. Each pod keeps that for its own partitions; because every session is keyed to one partition, no session is double-counted across pods. A stream processing framework (Kafka Streams, Flink) manages such state, windows, event time and late events for you; Module 6 covers it. This example uses a simple pod-level count summed in Redis.",
    say: "The consumer keeps per-partition state and emits a windowed count; keying by session makes partition-local counting correct.",
    tip: "A 10-second window becomes one number.",
    decode: {
      parts: [{ name: "Window", share: 60, fields: [
        f("Type", "tumbling 10 s", "Fixed, non-overlapping windows: 21:14:00-10, 21:14:10-20 …"),
        f("Measure", "distinct sessions with a heartbeat in the last 30 s", "Our s-7f3a is counted once.", true),
        f("Result", "18,412,340", "1.84 crore concurrent viewers.", true)
      ] }, { name: "Output", share: 40, fields: [
        f("Store", "Redis key concurrency:LIVE-T20-FINAL", "A fast key-value store the wall can poll.", true),
        f("Delay", "window end + about 150 ms", "The wall is about 10 s behind real time by design.", true)
      ] }],
      raw: "redis> HSET concurrency:LIVE-T20-FINAL pod2 3067112\nredis> GET concurrency:LIVE-T20-FINAL:total\n\"18412340\"\nwindow_start=21:14:00 window_end=21:14:10 events=6,138,902 sessions=18,412,340"
    }
  });
})();
