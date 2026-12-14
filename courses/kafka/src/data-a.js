/* ===== KAFKA COURSE DATA: config, roadmap, tracker (part A) ===== */
(function () {
  var DAY = 86400000, BASE = 21 * 3600 * 1000 + 14 * 60000; /* scene clock starts 21 Nov 21:14:00.000 IST */
  function pad(n, w) { n = String(n); while (n.length < (w || 2)) n = "0" + n; return n; }
  window.COURSE = {
    title: "Kafka and real-time streaming",
    current: "m1",
    storeKey: "kafx-",
    types: { req: "Request / fetch", resp: "Ack / response", write: "Append / write", hit: "Records delivered", fail: "Failure" },
    fmtDur: function (v) {
      v = v || 0;
      if (v < 1) return (Math.round(v * 10) / 10) + " ms";
      if (v < 1000) return Math.round(v) + " ms";
      if (v < 60000) return (Math.round(v / 100) / 10) + " s";
      if (v < 3600000) return (Math.round(v / 6000) / 10) + " min";
      return (Math.round(v / 360000) / 10) + " h";
    },
    fmtAt: function (v) {
      var t = BASE + (v || 0), d = Math.floor(t / DAY), r = t % DAY;
      return (21 + d) + " Nov " + pad(Math.floor(r / 3600000)) + ":" + pad(Math.floor(r / 60000) % 60) + ":" + pad(Math.floor(r / 1000) % 60) + "." + pad(Math.floor(r) % 1000, 3);
    },
    layers: [["all", "All"], ["prod", "Producers"], ["cluster", "Kafka cluster"], ["cons", "Consumers"], ["dest", "Destinations"]],
    groups: [["all", "All"], ["core", "Core"], ["clients", "Clients"], ["proc", "Processing"], ["ops", "Operations"]],
    factLabels: [["problem", "Problem it solves"], ["useWhen", "Use when"], ["avoidWhen", "Avoid when"], ["numbers", "Typical numbers"], ["tools", "Common tools"], ["failsHow", "Fails how"]],
    upcomingNote: "Modules open one at a time. Finish this one, take the 5-question quiz, send me your score and your teach-back in chat, then say \"next module\". The new module is added to this same Explorer, and earlier modules stay playable as revision notes. This course owns streaming concepts for all your Explorers: Data Engineering Module 7, Data Architecture Module 6, PySpark Module 9, Fabric Module 7 and System Architecture Module 4 point here.",
    searchHint: "No match. Try topic, partition, offset, key, broker, leader, replica, ISR, acks, consumer group, lag, commit, rebalance, retention or exactly-once.",
    roadmap: [
      { id: "m1", n: "1", title: "Foundations: the life of one event", group: "core", gist: "Topics, partitions, offsets and keys; brokers, leaders and replicas; acks; consumer groups, lag and offset commits; two consumers reading the same event independently", status: "active" },
      { id: "m2", n: "2", title: "Producers", group: "clients", gist: "Keys and partitioning, batching and linger, compression, acks, retries, idempotent producers, ordering guarantees, sizing a topic" },
      { id: "m3", n: "3", title: "Brokers, replication and storage", group: "core", gist: "Log segments, ISR and high watermark, leader election, min.insync.replicas, retention vs compaction, KRaft controllers, tiered storage" },
      { id: "m4", n: "4", title: "Consumers and consumer groups", group: "clients", gist: "Poll loop, partition assignment and rebalancing (including the new consumer protocol), commits, lag, at-most-once vs at-least-once, share groups" },
      { id: "m5", n: "5", title: "Schemas and data contracts", group: "clients", gist: "JSON vs Avro vs Protobuf, Schema Registry, compatibility modes, evolving an event without breaking consumers" },
      { id: "m6", n: "6", title: "Stream processing", group: "proc", gist: "Kafka Streams and Flink, stateless vs stateful, windows, event time vs processing time, watermarks, late events, joins" },
      { id: "m7", n: "7", title: "Exactly-once and transactions", group: "proc", gist: "Idempotence, transactions, read-process-write, what exactly-once does and does not promise, idempotent sinks" },
      { id: "m8", n: "8", title: "Kafka Connect and CDC into the lakehouse", group: "proc", gist: "Source and sink connectors, Debezium change data capture, landing streams in Delta or Iceberg, Fabric Eventstream and Databricks streaming" },
      { id: "m9", n: "9", title: "Operating Kafka", group: "ops", gist: "Sizing partitions and brokers, monitoring lag and under-replicated partitions, managed services (Confluent Cloud, Amazon MSK, Azure Event Hubs), security and cost" },
      { id: "m10", n: "10", title: "Streaming architecture and the interview round", group: "ops", gist: "Design live concurrency, recommendations and fraud pipelines end to end; Kafka vs queues vs batch; a 45-minute streaming design interview" }
    ],
    tracker: {
      rows: [
        ["Course", "Kafka and real-time streaming · 10 modules · started 21 Nov 2026"],
        ["Now", "Module 1 · Foundations: the life of one event"],
        ["Modules done", "0 of 10"],
        ["Hands-on labs", "0 of 1 · Lab 1: a real Kafka broker on your laptop with Docker"],
        ["Quizzes", "None taken · Quiz 1 (5 questions) is in the Teach panel"],
        ["Owns", "Streaming concepts for Data Engineering M7, Data Architecture M6, PySpark M9, Fabric M7, System Architecture M4"]
      ],
      weak: ["Not measured yet. Your pre-check, quiz score and exercise answers set the baseline."],
      note: "Updated after every module from your actual answers. Under 4 of 5 on a quiz means I re-teach the weak part before the next module."
    },
    modules: {}
  };
})();
