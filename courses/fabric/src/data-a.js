/* ===== MICROSOFT FABRIC COURSE: config, roadmap, tracker (part A) ===== */
(function () {
  var DAY = 86400000, BASE = (18 * 3600 + 5 * 60) * 1000; /* scene clock starts 18:05:00.000 IST, Wednesday 18 Nov */
  function pad(n, w) { n = String(n); while (n.length < (w || 2)) n = "0" + n; return n; }
  window.COURSE = {
    title: "Microsoft Fabric",
    current: "f1",
    storeKey: "fbx-",
    types: { req: "Request / read", resp: "Response", write: "Write / land", hit: "Background / metadata", fail: "Failure" },
    fmtDur: function (v) {
      v = v || 0;
      if (v < 1) return (Math.round(v * 10) / 10) + " ms";
      if (v < 1000) return Math.round(v) + " ms";
      if (v < 60000) return (Math.round(v / 100) / 10) + " s";
      if (v < 3600000) return Math.round(v / 60000) + " min";
      if (v >= 172800000) return (Math.round(v / 8640000) / 10) + " d";
      return (Math.round(v / 360000) / 10) + " h";
    },
    fmtAt: function (v) {
      var t = BASE + (v || 0), d = Math.floor(t / DAY), r = t % DAY;
      return (d ? "Day " + (d + 1) + " " : "") + pad(Math.floor(r / 3600000)) + ":" + pad(Math.floor(r / 60000) % 60) + ":" + pad(Math.floor(r / 1000) % 60) + "." + pad(Math.floor(r) % 1000, 3);
    },
    layers: [["all", "All"], ["src", "Source"], ["ingest", "Ingest"], ["eng", "Spark+Lake"], ["serve", "SQL+BI"], ["cap", "Capacity"]],
    groups: [["all", "All"], ["core", "Core"], ["build", "Build"], ["run", "Run + govern"], ["final", "Interview"]],
    factLabels: [["problem", "Problem it solves"], ["useWhen", "Use when"], ["avoidWhen", "Avoid when"], ["numbers", "Typical numbers"], ["tools", "Fabric items"], ["failsHow", "Fails how"]],
    upcomingNote: "Modules open one at a time. Finish this one, take the 5-question quiz, send me your score and your teach-back in chat, then say \"next module\". The new module is added to this same Explorer, and earlier modules stay playable as revision notes.",
    searchHint: "No match. Try OneLake, capacity, CU, workspace, lakehouse, Delta, pipeline, notebook, SQL endpoint, Direct Lake, framing or throttling.",
    roadmap: [
      { id: "f1", n: "1", title: "Foundations: one platform, one lake", group: "core", gist: "What Fabric is; tenant, capacity, workspace, item; OneLake and Delta; lakehouse vs warehouse; SQL analytics endpoint; Direct Lake; capacity units", status: "active" },
      { id: "f2", n: "2", title: "OneLake in depth: shortcuts and mirroring", group: "core", gist: "OneLake paths, shortcuts to ADLS and S3, mirroring Azure SQL and Snowflake, OneLake file explorer, avoiding copies" },
      { id: "f3", n: "3", title: "Data Factory: pipelines, Copy job, Dataflow Gen2", group: "build", gist: "Copy activity, incremental loads with watermarks, Dataflow Gen2 (Power Query), gateways, parameters, scheduling and retries. Ingestion patterns are owned by Data Engineering 2: this module is the Fabric how-to only" },
      { id: "f4", n: "4", title: "Lakehouse engineering with Spark", group: "build", gist: "Notebooks, Spark pools, Delta tables, MERGE, medallion in a lakehouse, V-Order, OPTIMIZE and VACUUM, table maintenance" },
      { id: "f5", n: "5", title: "Fabric Data Warehouse and T-SQL", group: "build", gist: "Warehouse vs lakehouse SQL endpoint, T-SQL DML and transactions, cross-database queries, COPY INTO, views and stored procedures" },
      { id: "f6", n: "6", title: "Power BI on Fabric: Direct Lake", group: "build", gist: "Semantic models, Import vs DirectQuery vs Direct Lake, framing, fallback, guardrails, star schemas for Direct Lake" },
      { id: "f7", n: "7", title: "Real-Time Intelligence", group: "run", gist: "Eventstream, Eventhouse and KQL, real-time dashboards, Activator alerts, when real time is worth it. Streaming concepts are owned by the Kafka and Real-time Streaming course: this module is Fabric RTI how-to only" },
      { id: "f8", n: "8", title: "Security and governance", group: "run", gist: "Workspace roles, item permissions, OneLake security, RLS and OLS, sensitivity labels, Purview, domains, endorsement, lineage. Governance concepts are owned by Data Governance: this module is Fabric controls only" },
      { id: "f9", n: "9", title: "Capacity, cost and CI/CD", group: "run", gist: "F SKUs, CU seconds, smoothing and throttling, the Capacity Metrics app, Git integration, deployment pipelines, dev/test/prod" },
      { id: "f10", n: "10", title: "Case studies, certification and the interview", group: "final", gist: "Design a retail analytics platform on Fabric; migrate from Synapse or Power BI Premium; DP-600 and DP-700 style questions; 45-minute design round. One case is an OTT content-analytics platform on Fabric" }
    ],
    tracker: {
      rows: [
        ["Course", "Microsoft Fabric · 10 modules · started 19 Nov 2026"],
        ["Now", "Module 1 of 10 · Foundations"],
        ["Modules done", "0 of 10"],
        ["Hands-on labs", "0 of 1 · Lab 1: your first lakehouse end to end (Fabric trial, browser only)"],
        ["Quizzes", "None taken · Quiz 1 (5 questions) is in the Teach panel"]
      ],
      weak: ["Not measured yet. Your pre-check, quiz score and exercise answers set the baseline."],
      note: "Updated after every module from your actual answers. Under 4 of 5 on a quiz means I re-teach the weak part before the next module."
    },
    modules: {}
  };
})();
