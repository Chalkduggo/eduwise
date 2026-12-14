/* ===== DATA STRATEGY COURSE: config, roadmap, tracker (part A) ===== */
(function () {
  var DAY = 86400000;
  window.COURSE = {
    title: "Data Strategy",
    current: "m1",
    storeKey: "dsx-",
    types: { req: "Question / ask", resp: "Answer / decision", write: "Rule or data change", hit: "Value delivered", fail: "Failure" },
    /* durations in this course are calendar time, stored as ms */
    fmtDur: function (v) {
      v = v || 0;
      if (v < 3600000) return Math.max(1, Math.round(v / 60000)) + " min";
      if (v < DAY) return Math.round(v / 3600000) + " h";
      if (v < 60 * DAY) return Math.round(v / DAY) + " d";
      return (Math.round(v / (30 * DAY) * 10) / 10) + " mo";
    },
    fmtAt: function (v) {
      var d = Math.floor((v || 0) / DAY), w = Math.floor(d / 7);
      return "Wk " + (w + 1) + " · d" + (d % 7 + 1);
    },
    layers: [["all", "All"], ["biz", "Business"], ["strat", "Strategy"], ["data", "Data + platform"], ["value", "Value"]],
    groups: [["all", "All"], ["core", "Core"], ["build", "Build"], ["run", "Run"], ["final", "Interview"]],
    factLabels: [["problem", "Problem it solves"], ["useWhen", "Use when"], ["avoidWhen", "Avoid when"], ["numbers", "Typical numbers"], ["tools", "Common tools"], ["failsHow", "Fails how"]],
    upcomingNote: "Modules open one at a time. Finish this one, take the 5-question quiz, send me your score and your teach-back in chat, then say \"next module\". The new module is added to this same Explorer, and earlier modules stay playable as revision notes.",
    searchHint: "No match. Try use case, KPI, governance, owner, churn, platform, value, roadmap or holdout.",
    roadmap: [
      { id: "m1", n: "1", title: "What a data strategy is", group: "core", gist: "From business goal to measured value: the value chain, offence vs defence, the one-page strategy", status: "active" },
      { id: "m2", n: "2", title: "Business alignment and use cases", group: "core", gist: "Goals to questions to KPI trees; finding, sizing and scoring use cases; value vs feasibility" },
      { id: "m3", n: "3", title: "Current state and maturity", group: "core", gist: "Data inventory, maturity models, stakeholder interviews, gap analysis, honest baselines" },
      { id: "m4", n: "4", title: "Architecture and platform choices", group: "build", gist: "Warehouse, lake, lakehouse, mesh; build vs buy; total cost; choosing for the use cases, not the hype" },
      { id: "m5", n: "5", title: "Governance, ownership and quality", group: "build", gist: "Owners and stewards, one definition per metric, data contracts, quality SLAs, catalog and lineage. Recap only: the practice is taught in Data Governance; this module covers what the strategy must commit to" },
      { id: "m6", n: "6", title: "Privacy, security and compliance", group: "build", gist: "One-line recap and link: privacy law is taught in Data Privacy 2. Here only the strategy questions: what consent and residency rules allow, and what that does to use cases" },
      { id: "m7", n: "7", title: "Operating model and people", group: "run", gist: "Central, hub-and-spoke, domain teams; roles; data literacy; funding and the CDO" },
      { id: "m8", n: "8", title: "Measuring value and data products", group: "run", gist: "Holdouts and ROI, adoption metrics, data as a product, cost to serve" },
      { id: "m9", n: "9", title: "AI and the data strategy", group: "run", gist: "AI readiness: the data foundations an AI use case needs, risks, and where to start" },
      { id: "m10", n: "10", title: "Roadmap, pitch and interview drills", group: "final", gist: "Three-horizon roadmap, presenting to leadership, case interviews, capstone strategy. The capstone strategy is for an OTT streaming company" }
    ],
    tracker: {
      rows: [
        ["Course", "Data strategy · 10 modules · started 19 Nov 2026"],
        ["Now", "Module 1 · What a data strategy is"],
        ["Modules done", "0 of 10"],
        ["Hands-on", "0 of 1 · Lab 1: one customer list, three churn numbers, one one-page strategy"],
        ["Quizzes", "None taken · Quiz 1 (5 questions) is in the Teach panel"]
      ],
      weak: ["Not measured yet. Your pre-check, quiz score and exercise answers set the baseline."],
      note: "Updated after every module from your actual answers. Under 4 of 5 on a quiz means I re-teach the weak part before the next module."
    },
    modules: {}
  };
})();
