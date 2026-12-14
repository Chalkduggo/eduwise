/* ===== DATA ARCHITECTURE COURSE: config, roadmap, tracker (part A) ===== */
(function () {
  var DAY = 86400000, BASE = (19 * 3600 + 42 * 60) * 1000; /* scene clock starts 19:42:00.000, Wednesday 18 Nov */
  function pad(n, w) { n = String(n); while (n.length < (w || 2)) n = "0" + n; return n; }
  window.COURSE = {
    title: "Data Architecture",
    current: "a1",
    storeKey: "dax-",
    types: { req: "Request / read", resp: "Response", write: "Write / land", hit: "Async / batch", fail: "Failure" },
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
    layers: [["all", "All"], ["src", "Sources"], ["ingest", "Ingest + land"], ["model", "Transform + store"], ["serve", "Serve"], ["gov", "Govern"]],
    groups: [["all", "All"], ["core", "Core"], ["model", "Modelling"], ["ops", "Real-time + ops"], ["final", "Case studies"]],
    factLabels: [["problem", "Problem it solves"], ["useWhen", "Use when"], ["avoidWhen", "Avoid when"], ["numbers", "Typical numbers"], ["tools", "Common tools"], ["failsHow", "Fails how"]],
    upcomingNote: "Modules open one at a time. Finish this one, take the 5-question quiz, send me your score and your teach-back in chat, then say \"next module\". The new module is added to this same Explorer, and earlier modules stay playable as revision notes.",
    searchHint: "No match. Try source, CDC, lake, warehouse, lakehouse, medallion, grain, semantic, lineage or contract.",
    roadmap: [
      { id: "a1", n: "1", title: "Foundations: the shape of a data platform", group: "core", gist: "What data architecture is; the six layers from source to dashboard; system of record vs derived data; OLTP vs OLAP; batch vs streaming at a glance", status: "active" },
      { id: "a2", n: "2", title: "Ingestion patterns", group: "core", gist: "Design decisions only: choosing batch, CDC, API or stream per source, replayability and contracts as architecture choices. The mechanics (watermarks, MERGE, dedupe) are taught in Data Engineering 2, recapped here in two lines" },
      { id: "a3", n: "3", title: "Storage: warehouse, lake, lakehouse", group: "core", gist: "Columnar storage, Parquet, open table formats (Iceberg, Delta), partitioning, separating storage from compute. Taught as a platform choice (which store for which workload, total cost), not file-format mechanics, which Data Engineering 3 owns" },
      { id: "a4", n: "4", title: "Layered design: raw, clean, gold", group: "model", gist: "Layer design as an architecture contract: what each layer promises, who may read it, environments and rebuild-from-raw. Medallion mechanics are owned by Data Engineering, recapped in two lines" },
      { id: "a5", n: "5", title: "Dimensional modelling", group: "model", gist: "Recap only: star schemas and SCDs are taught in Data Modelling 4 to 6. Here: where models live on the platform, Data Vault vs one big table vs star as platform decisions, and who owns each layer" },
      { id: "a6", n: "6", title: "Streaming and real-time architecture", group: "ops", gist: "Choosing batch, micro-batch or streaming per use case, Lambda vs Kappa, cost of real time. Kafka itself is taught in the Kafka and Real-time Streaming course" },
      { id: "a7", n: "7", title: "Serving: semantic layer, BI, reverse ETL", group: "ops", gist: "Metrics layer, one definition per KPI, caching and extracts, data APIs, sending data back to apps" },
      { id: "a8", n: "8", title: "Governance, quality, lineage, security", group: "ops", gist: "Architecture view only: where catalog, contracts, lineage and access control sit in the platform. The practice is taught in Data Governance; privacy law in Data Privacy" },
      { id: "a9", n: "9", title: "Organisation patterns and cost", group: "final", gist: "Centralised platform vs data mesh, data products, data fabric, FinOps for warehouses" },
      { id: "a10", n: "10", title: "Case studies and the interview round", group: "final", gist: "Design an analytics platform in 45 minutes; real-time ops dashboard; migrating a legacy warehouse. One case is an OTT streaming analytics platform" }
    ],
    tracker: {
      rows: [
        ["Course", "Data architecture · 10 modules · started 19 Nov 2026"],
        ["Now", "Module 1 of 10 · Foundations"],
        ["Modules done", "0 of 10"],
        ["Hands-on labs", "0 of 1 · Lab 1: a three-layer data platform on your laptop (DuckDB)"],
        ["Quizzes", "None taken · Quiz 1 (5 questions) is in the Teach panel"]
      ],
      weak: ["Not measured yet. Your pre-check, quiz score and exercise answers set the baseline."],
      note: "Updated after every module from your actual answers. Under 4 of 5 on a quiz means I re-teach the weak part before the next module."
    },
    modules: {}
  };
})();
