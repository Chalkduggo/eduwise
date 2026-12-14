/* ===== SNOWFLAKE COURSE DATA: config, roadmap, tracker (part A) ===== */
(function () {
  var DAY = 86400000, BASE = 5.5 * 3600 * 1000; /* scene clock starts 05:30:00.000 IST on 19 Nov */
  function pad(n, w) { n = String(n); while (n.length < (w || 2)) n = "0" + n; return n; }
  window.COURSE = {
    title: "Snowflake",
    current: "m1",
    storeKey: "snfx-",
    types: { req: "Request / instruction", resp: "Result / status", write: "Write / cache fill", hit: "Cache hit or bulk read", fail: "Failure" },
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
      return (d ? "Day " + (d + 1) + " " : "") + pad(Math.floor(r / 3600000)) + ":" + pad(Math.floor(r / 60000) % 60) + ":" + pad(Math.floor(r / 1000) % 60) + "." + pad(Math.floor(r) % 1000, 3);
    },
    layers: [["all", "All"], ["client", "Client"], ["services", "Cloud services"], ["compute", "Compute"], ["storage", "Storage"]],
    groups: [["all", "All"], ["core", "Foundations"], ["build", "Load + model"], ["run", "Run it"], ["final", "Interview"]],
    factLabels: [["problem", "Problem it solves"], ["useWhen", "Use when"], ["avoidWhen", "Avoid when"], ["numbers", "Typical numbers"], ["tools", "Common tools"], ["failsHow", "Fails how"]],
    upcomingNote: "Modules open one at a time. Finish this one, take the 5-question quiz, send me your score and your teach-back in chat, then say \"next module\". The new module is added to this same Explorer, and earlier modules stay playable as revision notes.",
    searchHint: "No match. Try warehouse, credit, micro-partition, pruning, result cache, cloud services, suspend, spill, queue, cluster key or query profile.",
    roadmap: [
      { id: "m1", n: "1", title: "Foundations: how a Snowflake query runs", group: "core", gist: "Three layers (cloud services, virtual warehouses, storage); micro-partitions and pruning; the three caches; credits, auto-suspend and auto-resume", status: "active" },
      { id: "m2", n: "2", title: "Loading data", group: "build", gist: "Stages, file formats, COPY INTO and its load history, Snowpipe and Snowpipe Streaming, connectors, handling bad rows" },
      { id: "m3", n: "3", title: "Tables, types and semi-structured data", group: "build", gist: "Permanent, transient and temporary tables, VARIANT and JSON, FLATTEN, views and secure views, external and Iceberg tables" },
      { id: "m4", n: "4", title: "Warehouses and cost control", group: "run", gist: "Sizes and credits, scale up vs scale out, multi-cluster warehouses, resource monitors, budgets, reading the bill" },
      { id: "m5", n: "5", title: "Query performance", group: "run", gist: "The Query Profile, pruning and clustering keys, spilling, join explosions, search optimisation, materialized views, query acceleration" },
      { id: "m6", n: "6", title: "Transformation pipelines inside Snowflake", group: "build", gist: "MERGE and idempotent loads, streams and tasks, dynamic tables, stored procedures, dbt on Snowflake" },
      { id: "m7", n: "7", title: "Time Travel, Fail-safe and zero-copy cloning", group: "run", gist: "UNDROP, AT and BEFORE, retention and its storage cost, cloning prod into dev in seconds, recovering from a bad load" },
      { id: "m8", n: "8", title: "Security and governance", group: "run", gist: "Roles and the role hierarchy, grants, future grants, masking and row access policies, tags, network policies, key-pair auth. Governance concepts are owned by Data Governance: this module is Snowflake controls only" },
      { id: "m9", n: "9", title: "Sharing, Snowpark and the wider platform", group: "build", gist: "Secure data sharing and the Marketplace, Snowpark for Python, Cortex AI functions, Power BI and Fabric integration" },
      { id: "m10", n: "10", title: "Case studies and the interview round", group: "final", gist: "Design an analytics platform on Snowflake, cut a bill in half, fix a slow dashboard; how to run a 45-minute Snowflake interview. The platform case is an OTT viewing-analytics warehouse" }
    ],
    tracker: {
      rows: [
        ["Course", "Snowflake · 10 modules · started 19 Nov 2026"],
        ["Now", "Module 1 · Foundations: how a Snowflake query runs"],
        ["Modules done", "0 of 10"],
        ["Hands-on labs", "0 of 1 · Lab 1: watch pruning and caching on a free trial account"],
        ["Quizzes", "None taken · Quiz 1 (5 questions) is in the Teach panel"]
      ],
      weak: ["Not measured yet. Your pre-check, quiz score and exercise answers set the baseline."],
      note: "Updated after every module from your actual answers. Under 4 of 5 on a quiz means I re-teach the weak part before the next module."
    },
    modules: {}
  };
})();
