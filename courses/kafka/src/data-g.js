/* ===== Module 1: compare tab, lab, quiz (part G) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  M.compare = {
    bars: [
      { title: "How old is the number on each destination?", sub: "Time from the heartbeat reaching the collector to it being visible, log scale. E.G. illustrative numbers from the scene.",
        lo: 0, hi: 6, ticks: ["1 ms", "10 ms", "100 ms", "1 s", "10 s", "100 s", "17 min"], series: [["Delay", "var(--c-req)"]],
        groups: [
          { label: "Acknowledged on 3 brokers (step 5)", values: [9], notes: ["acks=all"] },
          { label: "In the processor's hands (step 7)", values: [12], notes: ["consumer pull"] },
          { label: "On the concurrency wall (step 11)", values: [12000], notes: ["10 s window + poll"] },
          { label: "In a lake file (step 14)", values: [300000], notes: ["5-minute files, by design"] },
          { label: "In a nightly batch table", values: [32000000], notes: ["the batch world"] }
        ],
        note: "Kafka itself adds milliseconds. The seconds and minutes come from choices downstream: window length, poll interval and file size. Each destination picks the delay it needs." },
      { title: "Consumer capacity vs input during the final", sub: "Events per second, thousands, linear scale. E.G.",
        linear: { max: 1600, ticks: ["0", "400K", "800K", "1.2M", "1.6M"], fmt: function (v) { return v >= 1000 ? (Math.round(v / 100) / 10) + "M/s" : v + "K/s"; } },
        series: [["Events per second", "var(--c-write)"]],
        groups: [
          { label: "Normal match moment (input)", values: [613], notes: ["18.4 M viewers"] },
          { label: "Last over + reconnect storm (input)", values: [1400], notes: ["the lag replay"] },
          { label: "6 pods × 120K (capacity)", values: [720], notes: ["what we run"] },
          { label: "24 pods × 120K (max for 24 partitions)", values: [2880], notes: ["the ceiling"] }
        ],
        note: "Capacity has to beat the peak, not the average. Past 24 pods only more partitions or cheaper processing help." }
    ],
    grid: { title: "Which tool for which messaging job", sub: "Best = usual first choice; Can = workable; · = poor fit. Typical, not absolute.",
      lab: { Y: "Best", S: "Can", P: "·" },
      layers: ["Kafka", "Queue (RabbitMQ, SQS)", "Azure Event Hubs / Kinesis", "Batch files + scheduler"],
      cols: ["Millions of events/s", "Many independent readers", "Replay last 7 days", "One task done by one worker", "Order per key", "Low ops effort"],
      cells: [
        ["Y", "Y", "Y", "S", "Y", "P"],
        ["P", "S", "P", "Y", "S", "Y"],
        ["Y", "Y", "Y", "P", "Y", "Y"],
        ["S", "S", "Y", "P", "P", "Y"]
      ],
      note: "Event Hubs and Kinesis are managed, Kafka-like logs (Event Hubs even speaks the Kafka protocol). Managed Kafka (Confluent Cloud, MSK) moves Kafka's 'low ops' cell towards Can." },
    tables: [
      { title: "Kafka log vs a message queue", head: ["", "Kafka", "Queue"],
        rows: [
          ["After a read", "Event stays until retention", "Message deleted when acknowledged"],
          ["Many consumers", "Each group reads everything independently", "Workers compete for messages"],
          ["Ordering", "Per partition (per key)", "Per queue, often weaker with many workers"],
          ["Replay", "Reset offsets within retention", "Not possible once acknowledged"],
          ["Scale unit", "Partitions", "Queues and workers"]
        ] },
      { title: "acks settings", head: ["", "acks=0", "acks=1", "acks=all"],
        rows: [
          ["Waits for", "Nothing", "Leader", "All in-sync replicas"],
          ["Leader dies just after", "Lost (never knew)", "Acknowledged event can be lost", "Safe on the new leader"],
          ["Latency", "Lowest", "Low", "A few ms more"],
          ["Use for", "Metrics you can lose", "Rarely a good idea", "Anything you count, bill or audit"]
        ] },
      { title: "Where the commit goes", head: ["", "Commit before processing", "Commit after processing"],
        rows: [
          ["Crash between", "Records skipped", "Records processed again"],
          ["Guarantee", "At-most-once", "At-least-once"],
          ["Make it safe by", "Accepting loss", "Idempotent output (upsert, distinct)"]
        ] }
    ]
  };

  M.lab = {
    title: "Lab 1 · A real Kafka broker on your laptop",
    time: "about 40 minutes · free · Docker Desktop on Windows or Mac (or Docker on Linux). The outputs below are from a real run of Apache Kafka 4.3.2 in KRaft mode (November 2026); your topic IDs and times will differ",
    intro: "You will start a one-broker Kafka, create a 3-partition topic, produce keyed heartbeats, see that each key always lands in the same partition, consume as a group, watch lag appear and disappear, and reset a group to replay. It is the scene in miniature, minus replication (one broker cannot copy to others).",
    steps: [
      { t: "1 · Start Kafka",
        body: "Start the official Apache Kafka image. It runs a single node in KRaft mode (no ZooKeeper). Then open a shell inside it, where the command-line tools live.",
        code: "docker run -d --name kafka -p 9092:9092 apache/kafka:4.3.2\ndocker exec -it kafka bash\ncd /opt/kafka/bin\nexport B=\"--bootstrap-server localhost:9092\"",
        out: "(a container ID, then a shell prompt inside the container)\n/opt/kafka/bin $",
        fix: "If the tag is not found, use apache/kafka:latest; any 4.x version behaves the same here.\nPort 9092 busy: stop the other Kafka, or map -p 19092:9092 (inside the container it is still 9092)." },
      { t: "2 · Create a topic with 3 partitions",
        body: "Create the topic and describe it. With one broker, replication factor can only be 1; in the scene it is 3.",
        code: "./kafka-topics.sh $B --create --topic plays --partitions 3 --replication-factor 1\n./kafka-topics.sh $B --describe --topic plays",
        out: "Created topic plays.\nTopic: plays  PartitionCount: 3  ReplicationFactor: 1  Configs: min.insync.replicas=1,segment.bytes=1073741824\n  Topic: plays  Partition: 0  Leader: 1  Replicas: 1  Isr: 1\n  Topic: plays  Partition: 1  Leader: 1  Replicas: 1  Isr: 1\n  Topic: plays  Partition: 2  Leader: 1  Replicas: 1  Isr: 1",
        fix: "'Topic already exists': fine, carry on, or delete it with --delete --topic plays." },
      { t: "3 · Produce keyed events",
        body: "Send six events. Everything before the colon is the key (the user), everything after is the value. User u01 sends three events.",
        code: "printf 'u01:{\"user\":\"u01\",\"title\":\"t10\",\"event\":\"start\"}\\nu02:{\"user\":\"u02\",\"title\":\"t10\",\"event\":\"start\"}\\nu03:{\"user\":\"u03\",\"title\":\"t12\",\"event\":\"start\"}\\nu01:{\"user\":\"u01\",\"title\":\"t10\",\"event\":\"heartbeat\"}\\nu02:{\"user\":\"u02\",\"title\":\"t10\",\"event\":\"stop\"}\\nu01:{\"user\":\"u01\",\"title\":\"t10\",\"event\":\"stop\"}\\n' \\\n | ./kafka-console-producer.sh $B --topic plays --reader-property parse.key=true --reader-property key.separator=:",
        out: "(no output: the producer exits when the input ends)",
        fix: "Older Kafka (before 4.x) uses --property instead of --reader-property; 4.x still accepts --property with a deprecation warning." },
      { t: "4 · Consume as a group and see the partitions",
        body: "Read everything as the group live-counter, printing the partition and offset of each record. The consumer stops after 6 seconds without new data.",
        code: "./kafka-console-consumer.sh $B --topic plays --group live-counter --from-beginning \\\n  --formatter-property print.key=true --formatter-property print.partition=true \\\n  --formatter-property print.offset=true --timeout-ms 6000",
        out: "Partition:2  Offset:0  u02  {\"user\":\"u02\",\"title\":\"t10\",\"event\":\"start\"}\nPartition:2  Offset:1  u03  {\"user\":\"u03\",\"title\":\"t12\",\"event\":\"start\"}\nPartition:2  Offset:2  u02  {\"user\":\"u02\",\"title\":\"t10\",\"event\":\"stop\"}\nPartition:0  Offset:0  u01  {\"user\":\"u01\",\"title\":\"t10\",\"event\":\"start\"}\nPartition:0  Offset:1  u01  {\"user\":\"u01\",\"title\":\"t10\",\"event\":\"heartbeat\"}\nPartition:0  Offset:2  u01  {\"user\":\"u01\",\"title\":\"t10\",\"event\":\"stop\"}\nERROR Error processing message, terminating consumer process: ... TimeoutException\nProcessed a total of 6 messages",
        fix: "The TimeoutException line is just --timeout-ms ending the consumer; it is not a real error.\nNotice: all u01 events are in partition 0, in order; u02 and u03 share partition 2. Partition 1 got nothing, and partitions are printed in no particular order." },
      { t: "5 · Create lag, then catch up",
        body: "Produce three more events while no consumer is running, look at the group's lag, then consume again with the same group: it resumes from its bookmark, not from the beginning.",
        code: "printf 'u04:{\"user\":\"u04\",\"title\":\"t11\",\"event\":\"start\"}\\nu05:{\"user\":\"u05\",\"title\":\"t12\",\"event\":\"start\"}\\nu01:{\"user\":\"u01\",\"title\":\"t11\",\"event\":\"start\"}\\n' \\\n | ./kafka-console-producer.sh $B --topic plays --reader-property parse.key=true --reader-property key.separator=:\n./kafka-consumer-groups.sh $B --describe --group live-counter\n./kafka-console-consumer.sh $B --topic plays --group live-counter --formatter-property print.key=true \\\n  --formatter-property print.partition=true --formatter-property print.offset=true --timeout-ms 5000",
        out: "GROUP         TOPIC  PARTITION  CURRENT-OFFSET  LOG-END-OFFSET  LAG\nlive-counter  plays  0          3               5               2\nlive-counter  plays  1          0               1               1\nlive-counter  plays  2          3               3               0\n\nPartition:1  Offset:0  u04  {\"user\":\"u04\",\"title\":\"t11\",\"event\":\"start\"}\nPartition:0  Offset:3  u05  {\"user\":\"u05\",\"title\":\"t12\",\"event\":\"start\"}\nPartition:0  Offset:4  u01  {\"user\":\"u01\",\"title\":\"t11\",\"event\":\"start\"}\nProcessed a total of 3 messages",
        fix: "The second consumer did not use --from-beginning and still read only the 3 new events: the group's committed offsets decide where it starts. --from-beginning only matters for a group with no commits." },
      { t: "6 · Replay: reset the group, and clean up",
        body: "Preview resetting the group to the start, run it for real, then confirm a different group sees everything from offset 0 without affecting live-counter. Finally remove the container.",
        code: "./kafka-consumer-groups.sh $B --reset-offsets --group live-counter --topic plays --to-earliest --dry-run\n./kafka-consumer-groups.sh $B --reset-offsets --group live-counter --topic plays --to-earliest --execute\n./kafka-consumer-groups.sh $B --describe --group live-counter\nexit\ndocker rm -f kafka",
        out: "GROUP         TOPIC  PARTITION  NEW-OFFSET\nlive-counter  plays  2          0\nlive-counter  plays  1          0\nlive-counter  plays  0          0\n\n(after --execute, describe shows CURRENT-OFFSET 0 and LAG 5, 1, 3)",
        fix: "A reset only works when the group has no running members: stop any consumer of that group first.\ndocker rm -f deletes the container and its data. That is the clean-up." }
    ],
    done: "Send me in chat: your step 4 output with one sentence on why every u01 event landed in the same partition, the lag table from step 5, and what --to-earliest changed. Then try the quiz."
  };

  M.quiz = {
    pass: 4,
    items: [
      { q: "A consumer group reads an event and commits. What happens to the event in Kafka?",
        options: ["It is deleted", "It stays until retention ends; other groups can still read it", "It is moved to a dead-letter topic"], answer: 1,
        explain: "Kafka is a log. Reading moves only that group's bookmark; retention deletes data." },
      { q: "How do you keep all events of one viewing session in order?",
        options: ["Use one partition for the topic", "Use the session ID as the key", "Set acks=all"], answer: 1,
        explain: "Same key, same partition, and order is guaranteed within a partition. acks is about durability, not ordering." },
      { q: "The topic has 24 partitions. How many members of one consumer group can do useful work at once?",
        options: ["24", "Unlimited", "1"], answer: 0,
        explain: "Each partition goes to one member of a group at a time, so the partition count caps parallelism." },
      { q: "With replication factor 3, acks=all and min.insync.replicas=2, the leader dies right after acknowledging a write. What happens to that write?",
        options: ["It is lost", "It is safe: a new leader is elected from the in-sync replicas, which have it", "It is duplicated"], answer: 1,
        explain: "acks=all means every in-sync replica had it before the acknowledgement; the new leader comes from that set." },
      { q: "A consumer commits offsets before writing its output, then crashes. What is the delivery guarantee?",
        options: ["At-least-once", "At-most-once", "Exactly-once"], answer: 1,
        explain: "The next owner resumes after the committed offset, so the unsaved records are skipped. Commit after the output for at-least-once." }
    ]
  };
})();
