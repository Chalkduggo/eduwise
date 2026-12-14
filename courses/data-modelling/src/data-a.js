/* ===== DATA MODELLING COURSE: config, roadmap, tracker (part A) ===== */
(function () {
  var DAY = 86400000, BASE = 10 * 3600 * 1000; /* scene clock starts Day 1, 10:00:00.000, a Monday kickoff meeting */
  function pad(n, w) { n = String(n); while (n.length < (w || 2)) n = "0" + n; return n; }
  window.COURSE = {
    title: "Data Modelling",
    current: "m1",
    storeKey: "dmx-",
    types: { req: "Question / request", resp: "Answer / sign-off", write: "Model change / write", hit: "Query or rule passes", fail: "Failure" },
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
      return "Day " + (d + 1) + " " + pad(Math.floor(r / 3600000)) + ":" + pad(Math.floor(r / 60000) % 60) + ":" + pad(Math.floor(r / 1000) % 60) + "." + pad(Math.floor(r) % 1000, 3);
    },
    layers: [["all", "All"], ["biz", "Business"], ["model", "Model"], ["db", "Database"], ["bi", "Analytics"]],
    groups: [["all", "All"], ["core", "Core"], ["dw", "Analytics"], ["nosql", "NoSQL"], ["final", "Interview"]],
    factLabels: [["problem", "Problem it solves"], ["useWhen", "Use when"], ["avoidWhen", "Avoid when"], ["numbers", "Typical numbers"], ["tools", "Common tools"], ["failsHow", "Fails how"]],
    upcomingNote: "Modules open one at a time. Finish this one, take the 5-question quiz, send me your score and your teach-back in chat, then say \"next module\". The new module is added to this same Explorer, and earlier modules stay playable as revision notes.",
    searchHint: "No match. Try entity, attribute, cardinality, many-to-many, primary key, foreign key, surrogate, ER diagram or grain.",
    roadmap: [
      { id: "m1", n: "1", title: "Foundations: from question to schema", group: "core", gist: "Conceptual, logical, physical; entities, attributes, relationships; 1:1, 1:N, N:M; primary, foreign, natural and surrogate keys; ER diagrams", status: "active" },
      { id: "m2", n: "2", title: "Normalization and anomalies", group: "core", gist: "Update, insert and delete anomalies; 1NF, 2NF, 3NF, BCNF step by step; functional dependencies; denormalizing on purpose" },
      { id: "m3", n: "3", title: "Physical design", group: "core", gist: "Data types, NULL rules, constraints, naming, indexes that match queries, partitioning, a data dictionary" },
      { id: "m4", n: "4", title: "Dimensional modelling: star schemas", group: "dw", gist: "Kimball's four steps, grain first, fact and dimension tables, additive measures, star vs snowflake, conformed dimensions, the bus matrix" },
      { id: "m5", n: "5", title: "History: slowly changing dimensions", group: "dw", gist: "SCD types 0, 1, 2, 3; valid-from and valid-to; surrogate keys in the warehouse; snapshots; late-arriving data" },
      { id: "m6", n: "6", title: "Advanced facts and tricky relationships", group: "dw", gist: "Transaction, periodic snapshot, accumulating snapshot and factless facts; bridge tables; role-playing, junk and degenerate dimensions" },
      { id: "m7", n: "7", title: "Warehouse layers and modern patterns", group: "dw", gist: "Staging, core, marts; Inmon vs Kimball; Data Vault 2.0 hubs, links, satellites; medallion layers; dbt models; one big table" },
      { id: "m8", n: "8", title: "NoSQL modelling: access patterns first", group: "nosql", gist: "Document embed vs reference, key design, DynamoDB single-table, wide-column partition keys, when to duplicate data" },
      { id: "m9", n: "9", title: "Semantic layer and BI models", group: "dw", gist: "Power BI and Looker style models, relationship direction, measures vs columns, metric definitions, row-level security" },
      { id: "m10", n: "10", title: "Case studies and the interview round", group: "final", gist: "Model ride-hailing, streaming and payments end to end; how to run a 45-minute data modelling interview out loud. The streaming case runs on an OTT service (play events, subscriptions, content catalogue) so you can reuse it in interviews" }
    ],
    tracker: {
      rows: [
        ["Course", "Data modelling · 10 modules · started 19 Nov 2026"],
        ["Now", "Module 1 of 10 · Foundations: from question to schema"],
        ["Modules done", "0 of 10"],
        ["Hands-on labs", "0 of 1 · Lab 1: build the bookshop schema in PostgreSQL and try to break it"],
        ["Quizzes", "None taken · Quiz 1 (5 questions) is in the Teach panel"]
      ],
      weak: ["Not measured yet. Your pre-check, quiz score and exercise answers set the baseline."],
      note: "Updated after every module from your actual answers. Under 4 of 5 on a quiz means I re-teach the weak part before the next module."
    },
    modules: {}
  };
})();
