/* ===== DATABRICKS COURSE DATA: config, roadmap, tracker (part A) ===== */
(function () {
  var DAY = 86400000, BASE = 16 * 3600 * 1000 + 40 * 60000; /* scene clock starts 18 Nov 16:40:00.000 IST */
  function pad(n, w) { n = String(n); while (n.length < (w || 2)) n = "0" + n; return n; }
  window.COURSE = {
    title: "Databricks",
    current: "m1",
    storeKey: "dbxx-",
    types: { req: "Request / instruction", resp: "Response / status", write: "Write / commit", hit: "Data read", fail: "Failure" },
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
      return (18 + d) + " Nov " + pad(Math.floor(r / 3600000)) + ":" + pad(Math.floor(r / 60000) % 60) + ":" + pad(Math.floor(r / 1000) % 60) + "." + pad(Math.floor(r) % 1000, 3);
    },
    layers: [["all", "All"], ["ctrl", "Control plane"], ["compute", "Compute plane"], ["gov", "Unity Catalog"], ["store", "Storage + BI"]],
    groups: [["all", "All"], ["core", "Platform"], ["data", "Data + Delta"], ["eng", "Engineering"], ["prod", "Production"]],
    factLabels: [["problem", "Problem it solves"], ["useWhen", "Use when"], ["avoidWhen", "Avoid when"], ["numbers", "Typical numbers"], ["tools", "Common tools"], ["failsHow", "Fails how"]],
    upcomingNote: "Modules open one at a time. Finish this one, take the 5-question quiz, send me your score and your teach-back in chat, then say \"next module\". The new module is added to this same Explorer, and earlier modules stay playable as revision notes.",
    searchHint: "No match. Try control plane, compute plane, cluster, serverless, Unity Catalog, grant, credential, Delta, transaction log, commit, SQL warehouse or DBU.",
    roadmap: [
      { id: "m1", n: "1", title: "Foundations: how Databricks runs your work", group: "core", gist: "Workspace, control plane vs compute plane, clusters and serverless, Unity Catalog checks and credentials, Delta tables and commits, SQL warehouses serving Power BI", status: "active" },
      { id: "m2", n: "2", title: "Compute and cost", group: "core", gist: "All-purpose vs job clusters vs serverless vs SQL warehouses, Databricks Runtime, autoscaling, Photon, cluster policies, DBUs and how a bill is built" },
      { id: "m3", n: "3", title: "Delta Lake on Databricks", group: "data", gist: "The transaction log, ACID commits, MERGE upserts, time travel, schema enforcement and evolution, OPTIMIZE, liquid clustering, VACUUM" },
      { id: "m4", n: "4", title: "Unity Catalog and governance", group: "data", gist: "Metastore, catalog.schema.table, managed vs external tables, grants to groups, external locations, lineage, row filters and column masks, audit. Governance concepts are owned by Data Governance: this module is Unity Catalog how-to only" },
      { id: "m5", n: "5", title: "Ingestion and the medallion layout", group: "eng", gist: "Bronze, silver, gold; Auto Loader and COPY INTO for files; connectors for databases and SaaS; schema drift; idempotent loads. Medallion and ingestion patterns are owned by Data Engineering 2 and 4: this module is the Databricks how-to only" },
      { id: "m6", n: "6", title: "Declarative pipelines", group: "eng", gist: "Lakeflow Declarative Pipelines (formerly DLT): streaming tables, materialized views, expectations for data quality, incremental refresh" },
      { id: "m7", n: "7", title: "Jobs, orchestration and CI/CD", group: "eng", gist: "Lakeflow Jobs (formerly Workflows): tasks, dependencies, parameters, retries, alerts; Git folders; bundles to deploy from dev to prod" },
      { id: "m8", n: "8", title: "Databricks SQL and BI", group: "prod", gist: "SQL warehouses, the query profile, result caching, dashboards, Power BI connection modes, AI/BI Genie, serving many users" },
      { id: "m9", n: "9", title: "Performance and cost tuning", group: "prod", gist: "File sizes, data skipping, Photon, AQE, the Spark UI on Databricks, right-sizing compute, system tables for billing and usage" },
      { id: "m10", n: "10", title: "Lakehouse design and the interview round", group: "prod", gist: "Design a lakehouse end to end, security and networking basics, where MLflow and AI fit, and a 45-minute Databricks interview. The design case is an OTT streaming lakehouse" }
    ],
    tracker: {
      rows: [
        ["Course", "Databricks · 10 modules · started 19 Nov 2026"],
        ["Now", "Module 1 · Foundations: how Databricks runs your work"],
        ["Modules done", "0 of 10"],
        ["Hands-on labs", "0 of 1 · Lab 1: your first Delta table, history and job on Free Edition"],
        ["Quizzes", "None taken · Quiz 1 (5 questions) is in the Teach panel"]
      ],
      weak: ["Not measured yet. Your pre-check, quiz score and exercise answers set the baseline."],
      note: "Updated after every module from your actual answers. Under 4 of 5 on a quiz means I re-teach the weak part before the next module."
    },
    modules: {}
  };
})();
