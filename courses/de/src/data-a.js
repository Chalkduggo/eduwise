/* ===== DATA ENGINEERING COURSE DATA: config, roadmap, tracker (part A) ===== */
(function () {
  var DAY = 86400000, BASE = (20 * 3600 + 15 * 60) * 1000; /* scene clock starts 20:15:00.000 IST on 18 Nov */
  function pad(n, w) { n = String(n); while (n.length < (w || 2)) n = "0" + n; return n; }
  window.COURSE = {
    title: "Data Engineering",
    current: "m1",
    storeKey: "dex-",
    types: { req: "Request / read", resp: "Response", write: "Write", hit: "Bulk move (batch)", fail: "Failure" },
    fmtDur: function (v) {
      v = v || 0;
      if (v < 1) return (Math.round(v * 10) / 10) + " ms";
      if (v < 1000) return Math.round(v) + " ms";
      if (v < 60000) return (Math.round(v / 100) / 10) + " s";
      if (v < 3600000) return Math.round(v / 60000) + " min";
      return (Math.round(v / 360000) / 10) + " h";
    },
    fmtAt: function (v) {
      var t = BASE + (v || 0), d = Math.floor(t / DAY), r = t % DAY;
      return (d ? "Day " + (d + 1) + " " : "") + pad(Math.floor(r / 3600000)) + ":" + pad(Math.floor(r / 60000) % 60) + ":" + pad(Math.floor(r / 1000) % 60) + "." + pad(Math.floor(r) % 1000, 3);
    },
    layers: [["all", "All"], ["src", "Sources"], ["ingest", "Ingest"], ["lake", "Store + transform"], ["serve", "Serve"]],
    groups: [["all", "All"], ["core", "Foundations"], ["pipe", "Pipelines"], ["ops", "Run it"], ["final", "Interview"]],
    factLabels: [["problem", "Problem it solves"], ["useWhen", "Use when"], ["avoidWhen", "Avoid when"], ["numbers", "Typical numbers"], ["tools", "Common tools"], ["failsHow", "Fails how"]],
    upcomingNote: "Modules open one at a time. Finish this one, take the 5-question quiz, send me your score and your teach-back in chat, then say \"next module\". The new module is added to this same Explorer, and earlier modules stay playable as revision notes.",
    searchHint: "No match. Try ETL, ELT, batch, stream, Kafka, lake, Parquet, bronze, idempotent, DAG, watermark or warehouse.",
    roadmap: [
      { id: "m1", n: "1", title: "Foundations: the life of one event", group: "core", gist: "What data engineering is; sources, ingest, store, transform, serve; batch vs streaming; ETL vs ELT; lake, warehouse, lakehouse; idempotency", status: "active" },
      { id: "m2", n: "2", title: "Ingestion", group: "pipe", gist: "Full vs incremental loads, watermarks, change data capture (CDC), API and file ingestion, at-least-once delivery, dedupe keys" },
      { id: "m3", n: "3", title: "Storage, file and table formats", group: "pipe", gist: "Object storage, CSV vs JSON vs Parquet, partitioning and small files, Delta Lake and Apache Iceberg, the lakehouse" },
      { id: "m4", n: "4", title: "Modelling for analytics", group: "pipe", gist: "Facts and dimensions, star schema, grain, slowly changing dimensions (SCD 2), medallion layers, semantic models. Star schemas and SCD theory are owned by Data Modelling 4 and 5: two-line recap here, then the pipeline side (building SCD 2 with MERGE, grain checks in tests)" },
      { id: "m5", n: "5", title: "Transformation at scale", group: "pipe", gist: "SQL-first transforms, dbt models and tests, Spark basics (partitions, shuffles, skew), incremental models" },
      { id: "m6", n: "6", title: "Orchestration", group: "ops", gist: "DAGs, schedules vs events, retries, sensors, backfills, SLAs; Airflow, Dagster, Fabric and ADF pipelines" },
      { id: "m7", n: "7", title: "Streaming", group: "ops", gist: "Kafka topics and partitions, consumers and offsets, event time vs processing time, windows, late data, exactly-once. Kafka internals are owned by the Kafka and Real-time Streaming course: this module keeps the pipeline view (late data into bronze, streaming vs micro-batch for a dashboard)" },
      { id: "m8", n: "8", title: "Data quality and observability", group: "ops", gist: "Tests, data contracts, freshness and volume monitors, lineage, incident response, the 'is this number right?' playbook" },
      { id: "m9", n: "9", title: "Governance, security and cost", group: "ops", gist: "PII handling, access control, masking, retention, catalogues, and keeping compute and storage bills sane. Governance and privacy law are owned by Data Governance and Data Privacy: this module covers only what a pipeline must enforce (masking, retention jobs, access on tables, cost)" },
      { id: "m10", n: "10", title: "Case studies and the interview round", group: "final", gist: "Design an OTT analytics platform, a CDC pipeline and a real-time dashboard; how to run a 45-minute data design interview. Every case study uses an OTT streaming company" }
    ],
    tracker: {
      rows: [
        ["Course", "Data engineering · 10 modules · started 19 Nov 2026"],
        ["Now", "Module 1 · Foundations: the life of one event"],
        ["Modules done", "0 of 10"],
        ["Hands-on labs", "0 of 1 · Lab 1: a mini lakehouse on your laptop (Python + DuckDB)"],
        ["Quizzes", "None taken · Quiz 1 (5 questions) is in the Teach panel"]
      ],
      weak: ["Not measured yet. Your pre-check, quiz score and exercise answers set the baseline."],
      note: "Updated after every module from your actual answers. Under 4 of 5 on a quiz means I re-teach the weak part before the next module."
    },
    modules: {}
  };
})();
