/* ===== Module 1: failures, practice, mistakes, interview (part E) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }
  function dec(raw, fields) { return { parts: [{ name: "In this variant", share: 100, fields: fields }], raw: raw }; }

  M.failures = [
    { id: "none", label: "Healthy flow", note: "" },
    { id: "lag", label: "Spike: consumers fall behind (lag)",
      note: "In this variant the last over starts with a wicket and a reconnect storm: viewers jump to 2.6 crore and apps that buffered re-send heartbeats. Input rises to about 1.4 million events a second for several minutes. The six processor pods can handle about 720,000 a second between them.",
      fix: "Fix now: scale the group to more pods, up to 24, one per partition (a 25th would sit idle), and if possible make per-record work cheaper. Prevent it: pre-scale before big matches, autoscale on consumer lag (for example KEDA on Kubernetes), alert on lag in seconds rather than records, and choose the partition count for the peak you expect next year, because more pods than partitions cannot help. Kafka itself is fine here: it is storing everything; the consumers are the bottleneck.",
      patch: {
        6: { info: "Fetch partition 7 from offset 81,203,400 · the group is 7.2 M records behind on this partition alone",
             caption: "Pod 2 asks for partition 7 from where it got to, but that is now more than seven million records behind the end of the log. Every second, more arrives than the pods can process.",
             why: "Lag is the gap between what is written and what a group has processed. Here it grows every second.", tip: "Far behind and falling further." },
        7: { type: "fail", ms: 2, info: "Our heartbeat (88,412,907) will not be reached for about 4 minutes · group lag 41 M records",
             caption: "Our heartbeat is safely stored, but it is deep in the backlog. At the current rate pod 2 will reach it in about four minutes. Across the group, lag is 41 million records and growing.",
             why: "Nothing is lost, which is Kafka's job. But 'real-time' has quietly become 'four minutes ago'.", tip: "Stored, but not processed.",
             decode: dec("kafka-consumer-groups.sh --describe --group concurrency-live\nGROUP             PARTITION  CURRENT-OFFSET  LOG-END-OFFSET  LAG\nconcurrency-live  6          81011022        88290118        7279096\nconcurrency-live  7          81203400        88413402        7210002\n...   (24 partitions, total LAG ≈ 41,000,000)",
               [f("Lag p7", "7.2 M records", "About 4 minutes at pod 2's rate.", true), f("Input rate", "≈ 1.4 M events/s", "Double the group's capacity.", true), f("Cause", "consumer capacity, not Kafka", "Brokers are at 55% and healthy.", true)]) },
        8: { type: "fail", at: 250000, ms: 40, info: "Window 21:14:00-10 published at 21:18:12 · four minutes late",
             caption: "The count for 21:14:00 to 21:14:10 is finally written at 21:18:12. By then the over is finished.",
             why: "A late real-time number is often worse than none: people act on it as if it were current.", tip: "Correct, but four minutes late." },
        10: { at: 252000 },
        11: { type: "fail", info: "Wall shows 18.4 M as 'now' while the true figure is 26 M · CDN scaled late, buffering in two cities",
              caption: "The wall shows 1.84 crore as the current figure while 2.6 crore are actually watching. The CDN team does not add capacity in time and viewers in two cities see buffering.",
              why: "The fix is consumer capacity, and a wall that shows how old its number is.", tip: "Stale number, wrong decision." }
      } },
    { id: "broker", label: "Broker 1 dies after the ack", killNodes: ["b1"],
      note: "In this variant zone A loses power at 21:14:07.050, a few milliseconds after broker 1 acknowledged our batch. Broker 1, the leader for partition 7 and several others, disappears.",
      fix: "Nothing to fix for the data: with replication factor 3, acks=all and min.insync.replicas=2, every acknowledged event was already on brokers 2 and 3, and the controller elected a new leader from the in-sync replicas in about a second. Clients refreshed their metadata and carried on. Afterwards: bring broker 1 back (it catches up as a follower), let preferred leader election rebalance leadership, and check that the cluster has headroom to lose a broker at peak. With acks=1, or with unclean.leader.election.enable=true, the same failure could have lost acknowledged events.",
      patch: {
        6: [
          { from: "b2", to: "b3", type: "fail", ms: 1100, info: "21:14:07.050 broker 1 lost · KRaft controller makes broker 2 leader of p7 from ISR [1,2,3] → [2,3] · leader epoch 41 → 42",
            caption: "Broker 1 stops responding. The KRaft controller notices within about a second and makes broker 2, which is in the in-sync replica set, the new leader of partition 7. Broker 3 now follows broker 2.",
            why: "Only an in-sync replica can become leader, so the new leader has every acknowledged event, including our heartbeat at offset 88,412,907.", tip: "New leader from the in-sync copies.",
            decode: dec("Topic: player-heartbeats  Partition: 7  Leader: 2  Replicas: 1,2,3  Isr: 2,3\n\n[Controller] Partition player-heartbeats-7: leader 1 -> 2, leaderEpoch 41 -> 42, isr [1,2,3] -> [2,3]",
              [f("New leader", "broker 2", "Chosen from the ISR. It holds offset 88,412,907.", true), f("ISR", "[2, 3]", "Still 2 replicas, so min.insync.replicas=2 is met and writes continue."), f("Data lost", "none acknowledged", "Thanks to acks=all before the crash.")]) },
          { from: "proc", to: "b2", type: "req", ms: 300, info: "Processor's fetch to broker 1 fails · metadata refresh · fetch partition 7 from broker 2 at offset 88,412,610",
            caption: "Pod 2's fetch to broker 1 fails. Its client asks the cluster who leads partition 7 now, learns it is broker 2, and fetches from the same offset there.",
            why: "Clients handle leader changes themselves. The application code does not change.", tip: "Same offset, new leader." }
        ],
        7: { from: "b2", to: "proc", info: "Records returned by broker 2, including offset 88,412,907 · about 1.4 s later than normal" },
        9: { from: "proc", to: "b2" },
        12: { from: "sink", to: "b2" },
        13: { from: "b2", to: "sink" },
        15: { from: "sink", to: "b2" }
      } },
    { id: "commit", label: "Offsets committed before processing",
      note: "In this variant the processor uses enable.auto.commit=true with the default 5-second interval, so offsets are committed by a timer, regardless of whether the window has been written. At 21:14:09 the timer commits partition 7 up to 88,413,110. At 21:14:09.8 pod 2 runs out of memory and is killed.",
      fix: "Fix: set enable.auto.commit=false and commit explicitly after the output is written (at-least-once), and make the output tolerate repeats (distinct counts, upserts keyed by window). For exactly-once inside Kafka, use transactions (Module 7). Also give the pods enough memory, and alert on rebalances and on sudden dips that cannot be real.",
      patch: {
        8: [
          { from: "proc", to: "b1", type: "req", at: 9000, ms: 4, info: "21:14:09 auto-commit timer: partition 7 → 88,413,110 (window not yet written)",
            caption: "The consumer's auto-commit timer fires and commits partition 7 up to 88,413,110, although pod 2 has not written its part of the window yet.",
            why: "Auto-commit commits what was polled, not what was finished.", tip: "Bookmark moved too early." },
          { from: "proc", to: "serve", type: "fail", ms: 800, info: "21:14:09.8 pod 2 OOM-killed before writing its 3.07 M sessions · rebalance moves partitions 6-9 to pod 4",
            caption: "Pod 2 is killed for using too much memory before it writes its share of the window. The group rebalances and pod 4 takes over partitions 6 to 9, starting from the committed offsets.",
            why: "Pod 4 starts after 88,413,110. Everything pod 2 had read but not saved is skipped for ever.", tip: "Crash after an early commit.",
            decode: dec("pod/processor-2   OOMKilled   21:14:09\n[Consumer clientId=processor-4] Assigned partitions: player-heartbeats-6, -7, -8, -9\n[Consumer clientId=processor-4] Setting offset for partition player-heartbeats-7 to the committed offset 88413110",
              [f("Committed", "88,413,110", "Includes our heartbeat at 88,412,907.", true), f("Saved", "nothing from pod 2 for this window", "Its count never reached Redis.", true), f("Result", "at-most-once", "Our heartbeat is never counted.")]) }
        ],
        9: null,
        11: { type: "fail", info: "Wall shows 15.3 M for one window, a false drop of 3.07 M viewers",
              caption: "For one window the wall shows 1.53 crore, as if three million viewers left in ten seconds. The control room starts an incident for a drop that never happened.",
              why: "Lost events in a stream look like real-world changes. The fix is commit order, not the dashboard.", tip: "A drop that never happened." }
      } }
  ];

  M.practice = [
    { level: "Easy", task: "Match each term to its meaning: (1) topic (2) partition (3) offset (4) key (5) consumer group (6) committed offset. Meanings: (a) a team of consumers sharing the work (b) an ordered append-only log (c) a named stream of events (d) a record's position in a partition (e) the group's bookmark (f) decides which partition a record goes to.",
      hint1: "Start with the two that are numbers.",
      hint2: "A topic contains partitions; a group has offsets per partition.",
      solution: "1c, 2b, 3d, 4f, 5a, 6e.",
      why: "These six words carry every Kafka conversation." },
    { level: "Medium", task: "Size the topic for next season's final: you expect 3 crore concurrent viewers, one heartbeat every 30 s, 400 bytes each, and one consumer pod handles 120,000 events/s. (a) Events per second? (b) MB/s in, and with replication factor 3? (c) Minimum partitions so the consumer group can keep up, with 50% headroom?",
      hint1: "3 crore = 30 million.",
      hint2: "Pods needed = events/s ÷ 120,000; partitions must be at least the pod count.",
      solution: "(a) 30,000,000 / 30 = 1,000,000 events/s. (b) 1,000,000 × 400 B = 400 MB/s in; × 3 replicas = 1.2 GB/s written across the cluster. (c) 1,000,000 / 120,000 ≈ 8.3 pods, × 1.5 headroom ≈ 13 pods, so at least 13 partitions; in practice choose a round number with room to grow, such as 24 or 48, because adding partitions later remaps keys.",
      why: "Partition count is the one decision that is hard to change, and interviews love the arithmetic." },
    { level: "Interview", task: "'Why would you use Kafka here rather than a queue like RabbitMQ or SQS?' Answer in 60 seconds for the heartbeat use case.",
      hint1: "How many different consumers need the same events?",
      hint2: "What happens to a message in a queue after it is acknowledged?",
      solution: "Several independent consumers need the same heartbeats: the live concurrency processor, the lake sink, quality monitoring, fraud. With Kafka each is a consumer group with its own offsets, reading the same retained log at its own pace, and any of them can replay the last seven days after a bug. A queue deletes a message once a worker acknowledges it, so fan-out needs copies per consumer and replay is not possible. Kafka also gives per-key ordering, very high throughput through partitions and batching, and durable replication. A queue would be the better fit for distributing independent tasks, like encoding jobs, where each item should be handled once by any worker.",
      why: "Kafka vs queue is asked in almost every streaming interview." },
    { level: "Debug", task: "A teammate reports: 'Our consumer group has 30 pods but lag keeps growing, and the dashboard shows that 6 pods have no partitions.' The topic has 24 partitions. What is happening and what are the options?",
      hint1: "How many members can read one partition within a group?",
      hint2: "What limits a group's parallelism?",
      solution: "A partition is assigned to at most one member of a group, so with 24 partitions only 24 pods get work and 6 are idle. More pods cannot help. Options: make each pod faster (batching, cheaper processing, more threads that keep per-partition order), increase the partition count (plan it: keys will remap, so ordering across the change and any partition-local state need care), or split the work across topics. Check also for a hot partition: if one key dominates, one pod is the bottleneck however many partitions exist.",
      why: "'Add more consumers' is the most common wrong fix for lag." },
    { level: "Mini-project", task: "Mini-project 1 (every module builds on it): pick one real-time question from your work (for example live concurrency, buffering by city, or trending titles in the last 10 minutes). Write down the events needed, the topic name, the key and why, the partition count with your arithmetic, the consumer groups that would read it, and what each writes where.",
      hint1: "The key decides ordering and spread. What must be in order?",
      hint2: "Each destination with a different speed is a different group.",
      solution: "No single answer. Send it to me in chat and I will review the key, sizing and groups. Module 2 adds producer settings, Module 4 commit strategy, Module 6 the windowing.",
      why: "Designing your own stream is how this becomes an interview story." }
  ];

  M.mistakes = [
    { m: "Thinking Kafka deletes a message once it is read.", fix: "Kafka is a log: events stay for the retention period; each group keeps its own offsets." },
    { m: "Expecting order across a whole topic.", fix: "Order exists only within a partition; key by what must stay in order." },
    { m: "Using a low-cardinality key such as match_id.", fix: "One key goes to one partition: a hot partition. Key by something with many values, such as session." },
    { m: "Running more consumers than partitions to fix lag.", fix: "Extras sit idle. Make consumers faster or plan more partitions." },
    { m: "Using acks=1 for events you count or bill.", fix: "acks=all with min.insync.replicas=2 and replication factor 3." },
    { m: "Leaving auto-commit on for important processing.", fix: "Commit after the output is safely written; make outputs tolerate repeats." },
    { m: "Adding partitions to a live topic without thinking.", fix: "Key-to-partition mapping changes; plan for ordering and state across the change." },
    { m: "Letting a dashboard read Kafka directly.", fix: "Process into a serving store (Redis, Pinot, Eventhouse) and read that." }
  ];

  M.daily = [
    { p: "The live dashboard is 'stuck' during a big match.", fix: "Check consumer group lag (kafka-consumer-groups --describe or your monitoring). Growing lag means consumer capacity: scale pods up to the partition count. Flat lag and no new output means the processor or serving store is failing." },
    { p: "A new team wants the same events for a different use.", fix: "Give them their own consumer group (and read permissions) on the existing topic. No change to producers, no copy of the data." },
    { p: "A bug corrupted yesterday's lake table.", fix: "If the events are still within retention, create a new consumer group (or reset the sink's offsets to a timestamp) and replay into a fixed table." }
  ];

  M.spoken60 = "Kafka is a distributed, replicated log. Producers write events to topics, which are split into partitions; each partition is an ordered, append-only log where every event gets an offset. The key decides the partition, so all events for one key, say one viewing session, stay in order, while many keys spread the load. Each partition has a leader broker and follower replicas in other zones; with acks=all and min.insync.replicas of two, an acknowledged event is on at least two brokers, and if the leader dies a caught-up replica takes over without losing it. Consumers pull at their own pace. A consumer group shares a topic's partitions, one member per partition, and commits offsets as its bookmark; lag is how far behind it is. Reading does not delete anything, so many groups, like a live concurrency counter and a lake sink, read the same events independently and can replay within retention. The key design decisions are the key, the partition count for peak throughput, acks, and committing offsets after processing.";

  M.interview = [
    { q: "What is a partition and why does Kafka have them?",
      a: "A partition is one ordered, append-only log inside a topic, stored on a leader broker with follower replicas. Partitions are how Kafka scales: writes spread across brokers, and consumers in a group split partitions among themselves, so throughput grows with partitions. They are also the unit of ordering: Kafka guarantees order within a partition only, so you pick the key to put related events in the same partition.",
      followUp: "What decides the right number of partitions? (Peak throughput divided by what one consumer and one partition can handle, the maximum consumer parallelism you want, headroom for growth, and cluster limits; changing it later remaps keys.)" },
    { q: "How does Kafka make sure an acknowledged event is not lost?",
      a: "Replication. Each partition has a leader and followers on other brokers, ideally in other zones. Followers fetch and append the same bytes; those caught up form the in-sync replica set. With acks=all the leader acknowledges only after all in-sync replicas have the record, and min.insync.replicas, usually 2 with replication factor 3, refuses writes if too few replicas are in sync. If the leader fails, the controller elects a new leader from the ISR, which has every acknowledged record. Idempotent producers stop retries from creating duplicates.",
      followUp: "What does unclean leader election do? (Lets an out-of-sync replica become leader to restore availability, at the cost of losing acknowledged data; normally disabled.)" },
    { q: "Explain consumer groups, offsets and lag.",
      a: "A consumer group is a set of consumers with the same group ID that share a topic's partitions; each partition goes to one member at a time, and the coordinator reassigns partitions when members join or leave. Each group commits, per partition, the next offset it will read, stored in __consumer_offsets. Lag is the partition's log-end offset minus the group's committed offset: how far behind it is. Different groups are independent, which is how many applications use one topic.",
      followUp: "What triggers a rebalance and why does it hurt? (Members joining, leaving or missing max.poll.interval.ms; partitions pause while they move. The newer consumer protocol makes rebalances incremental and less disruptive.)" },
    { q: "At-most-once, at-least-once, exactly-once: how do you get each with Kafka?",
      a: "At-most-once: commit offsets before processing, so a crash skips records. At-least-once: process, write the output, then commit, so a crash repeats some records; make the output idempotent. Exactly-once within Kafka: idempotent producer plus transactions that write outputs and consumer offsets atomically, with consumers reading committed data only; Kafka Streams and Flink offer this as a setting. End to end into an external system you also need an idempotent or transactional sink, for example upserts by key or offsets stored in the sink's own transaction.",
      followUp: "Which would you choose for the concurrency counter and why? (At-least-once with distinct counting: a repeat does not change a distinct count, and it is simpler and faster than transactions.)" },
    { q: "Kafka or a message queue: how do you choose?",
      a: "Kafka for high-volume event streams that several consumers need independently, with ordering per key and replay within retention: clickstreams, heartbeats, CDC, logs. A queue such as RabbitMQ or SQS for distributing work items that should each be done once by any worker, with per-message acknowledgement, routing, delays and dead-letter queues. Kafka is now adding queue-like share groups, but the log model is still its core.",
      followUp: "When would you avoid Kafka entirely? (Low volume, single consumer, simple batch needs, or no one to run it and no managed option.)" },
    { q: "Trap: 'We need strict ordering of all events, so we will use one partition.' Good idea?",
      a: "Usually not. One partition gives global order but caps the topic at one consumer per group and one broker's throughput, so it will not survive a cricket final. Almost always the real requirement is order per entity, per session, per account, per order ID, which you get by keying on that entity across many partitions. If true global order is needed, question it, or sequence downstream with timestamps and accept the cost.",
      followUp: "How do you handle a hot key that is too big for one partition? (Add a sub-key or salt to spread it, then re-aggregate downstream, accepting loss of strict order for that key.)",
      trap: "The trap is confusing per-entity ordering, which scales, with global ordering, which does not." }
  ];
})();
