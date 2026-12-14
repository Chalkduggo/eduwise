/* ===== DBT COURSE DATA: config, roadmap, tracker (part A) ===== */
(function () {
  var DAY = 86400000, BASE = 17 * 3600 * 1000 + 20 * 60000; /* scene clock starts 19 Nov 17:20:00.000 IST */
  function pad(n, w) { n = String(n); while (n.length < (w || 2)) n = "0" + n; return n; }
  window.COURSE = {
    title: "dbt and analytics engineering",
    current: "m1",
    storeKey: "dbtx-",
    types: { req: "Command / query", resp: "Result / status", write: "Build / write", hit: "Data read", fail: "Failure" },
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
      return (19 + d) + " Nov " + pad(Math.floor(r / 3600000)) + ":" + pad(Math.floor(r / 60000) % 60) + ":" + pad(Math.floor(r / 1000) % 60) + "." + pad(Math.floor(r) % 1000, 3);
    },
    layers: [["all", "All"], ["code", "Code + Git"], ["dbt", "dbt engine"], ["wh", "Warehouse"], ["bi", "Consumers"]],
    groups: [["all", "All"], ["core", "Core"], ["build", "Building"], ["quality", "Quality"], ["prod", "Production"]],
    factLabels: [["problem", "Problem it solves"], ["useWhen", "Use when"], ["avoidWhen", "Avoid when"], ["numbers", "Typical numbers"], ["tools", "Common tools"], ["failsHow", "Fails how"]],
    upcomingNote: "Modules open one at a time. Finish this one, take the 5-question quiz, send me your score and your teach-back in chat, then say \"next module\". The new module is added to this same Explorer, and earlier modules stay playable as revision notes.",
    searchHint: "No match. Try ref, source, model, view, table, incremental, test, DAG, manifest, compile, materialization, freshness, lineage or slim CI.",
    roadmap: [
      { id: "m1", n: "1", title: "Foundations: what one dbt build does", group: "core", gist: "Analytics engineering, the project, ref() and the DAG, compile to SQL, models built in the warehouse, tests, artifacts and lineage, the dashboard that reads the result", status: "active" },
      { id: "m2", n: "2", title: "Sources, staging and project layout", group: "core", gist: "sources.yml and freshness, one staging model per source table, naming, folders, the staging, intermediate and marts layers" },
      { id: "m3", n: "3", title: "Materializations", group: "build", gist: "View, table, incremental, ephemeral and materialized view: what each runs in the warehouse, cost and freshness trade-offs" },
      { id: "m4", n: "4", title: "Tests and data contracts", group: "quality", gist: "Generic and singular tests, severity and thresholds, unit tests, model contracts, store failures, what to test where" },
      { id: "m5", n: "5", title: "Jinja, macros and packages", group: "build", gist: "Templating SQL, variables, macros you write, dbt_utils and other packages, keeping it readable" },
      { id: "m6", n: "6", title: "Incremental models and snapshots", group: "build", gist: "is_incremental(), unique_key, merge vs delete+insert, late-arriving data and lookback windows, snapshots for SCD Type 2" },
      { id: "m7", n: "7", title: "Semantic layer and metrics", group: "prod", gist: "Defining metrics once (MetricFlow), entities and dimensions, serving consistent numbers to BI and AI tools" },
      { id: "m8", n: "8", title: "Deployment and CI/CD", group: "prod", gist: "Environments and targets, jobs, slim CI with state:modified+, deferral, code review, orchestration with Airflow or dbt platform jobs" },
      { id: "m9", n: "9", title: "Performance, cost and observability", group: "quality", gist: "Model timing, warehouse cost, clustering and partitioning, run_results analysis, alerts, documentation and exposures" },
      { id: "m10", n: "10", title: "Analytics engineering design and the interview round", group: "prod", gist: "Design a dbt project for an OTT platform end to end, mesh across teams, take-home tasks and a 45-minute analytics engineering interview" }
    ],
    tracker: {
      rows: [
        ["Course", "dbt and analytics engineering · 10 modules · started 20 Nov 2026"],
        ["Now", "Module 1 · Foundations: what one dbt build does"],
        ["Modules done", "0 of 10"],
        ["Hands-on labs", "0 of 1 · Lab 1: a real dbt project on DuckDB on your laptop"],
        ["Quizzes", "None taken · Quiz 1 (5 questions) is in the Teach panel"]
      ],
      weak: ["Not measured yet. Your pre-check, quiz score and exercise answers set the baseline."],
      note: "Updated after every module from your actual answers. Under 4 of 5 on a quiz means I re-teach the weak part before the next module."
    },
    modules: {}
  };
})();
