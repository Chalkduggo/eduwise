/* ===== SAP HANA COURSE DATA: config, roadmap, tracker (part A) ===== */
(function () {
  var DAY = 86400000, BASE = 9 * 3600 * 1000 + 14 * 60000; /* scene clock starts 2 Dec 09:14:00.000 IST */
  function pad(n, w) { n = String(n); while (n.length < (w || 2)) n = "0" + n; return n; }
  window.COURSE = {
    title: "SAP HANA",
    current: "m1",
    storeKey: "hanax-",
    types: { req: "Query / request", resp: "Result / response", write: "Write / persist", hit: "Column scan", fail: "Failure" },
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
      return (2 + d) + " Dec " + pad(Math.floor(r / 3600000)) + ":" + pad(Math.floor(r / 60000) % 60) + ":" + pad(Math.floor(r / 1000) % 60) + "." + pad(Math.floor(r) % 1000, 3);
    },
    layers: [["all", "All"], ["users", "Users + apps"], ["engine", "SQL + modelling"], ["store", "Column store"], ["disk", "Persistence"]],
    groups: [["all", "All"], ["core", "Core"], ["model", "SAP data + modelling"], ["out", "Integration"], ["ops", "Operations"]],
    factLabels: [["problem", "Problem it solves"], ["useWhen", "Use when"], ["avoidWhen", "Avoid when"], ["numbers", "Typical numbers"], ["tools", "Common tools"], ["failsHow", "Fails how"]],
    upcomingNote: "Modules open one at a time. Finish this one, take the 5-question quiz, send me your score and your teach-back in chat, then say \"next module\". The new module is added to this same Explorer, and earlier modules stay playable as revision notes.",
    searchHint: "No match. Try column store, row store, dictionary, delta, main, delta merge, savepoint, redo log, calculation view, CDS, ACDOCA, partition, pruning or OOM.",
    roadmap: [
      { id: "m1", n: "1", title: "Foundations: one query through SAP HANA", group: "core", gist: "In-memory column store, dictionary compression, main and delta storage, a calculation view, partition pruning, persistence with redo log and savepoints, delta merge", status: "active" },
      { id: "m2", n: "2", title: "SAP data for analysts", group: "model", gist: "S/4HANA's core tables (ACDOCA, BKPF, VBAK/VBAP, MARA, KNA1), company codes, fiscal periods, currencies, and CDS views as the readable layer" },
      { id: "m3", n: "3", title: "HANA SQL and SQLScript", group: "core", gist: "SQL on HANA, window functions, table functions and procedures in SQLScript, EXPLAIN PLAN and the plan visualizer" },
      { id: "m4", n: "4", title: "Calculation views and modelling", group: "model", gist: "Dimension and cube views, star joins, hierarchies, currency conversion, input parameters, HDI containers, when to use CDS instead" },
      { id: "m5", n: "5", title: "Performance and memory", group: "ops", gist: "Partitioning and pruning, join engines, delta merge tuning, memory sizing, workload classes, statement memory limits, reading expensive statements" },
      { id: "m6", n: "6", title: "Getting SAP data out", group: "out", gist: "ODP and CDS extraction, SLT replication, SAP Datasphere and Business Data Cloud, landing SAP data in Fabric, Databricks or Snowflake, licensing rules to know" },
      { id: "m7", n: "7", title: "Security and governance", group: "out", gist: "Users and roles, analytic privileges (row-level security), data masking and anonymisation, auditing, GDPR and DPDP considerations" },
      { id: "m8", n: "8", title: "BW/4HANA, SAP Analytics Cloud and Power BI", group: "out", gist: "Where SAP's own analytics fits, live vs import connections, semantic consistency between SAP and non-SAP reporting" },
      { id: "m9", n: "9", title: "Running HANA", group: "ops", gist: "HANA Cloud vs on-premise, backups and recovery, system replication for high availability, monitoring views, upgrades" },
      { id: "m10", n: "10", title: "Case study and the interview round", group: "ops", gist: "Design the analytics path for an OTT company's SAP finance data into a modern lakehouse; common SAP data interview questions" }
    ],
    tracker: {
      rows: [
        ["Course", "SAP HANA · 10 modules · started 21 Nov 2026"],
        ["Now", "Module 1 · Foundations: one query through SAP HANA"],
        ["Modules done", "0 of 10"],
        ["Hands-on labs", "0 of 1 · Lab 1: column tables, memory and plans on SAP HANA Cloud (free tier)"],
        ["Quizzes", "None taken · Quiz 1 (5 questions) is in the Teach panel"]
      ],
      weak: ["Not measured yet. Your pre-check, quiz score and exercise answers set the baseline."],
      note: "Updated after every module from your actual answers. Under 4 of 5 on a quiz means I re-teach the weak part before the next module."
    },
    modules: {}
  };
})();
