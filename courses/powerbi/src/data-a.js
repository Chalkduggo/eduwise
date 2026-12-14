/* ===== POWER BI + DAX COURSE: config, roadmap, tracker (part A) ===== */
(function () {
  function fmt(v) {
    v = v || 0;
    if (v === 0) return "0";
    if (v < 1000) return Math.round(v) + " ms";
    if (v < 60000) return (Math.round(v / 100) / 10) + " s";
    if (v < 3600000) return (Math.round(v / 6000) / 10) + " min";
    return (Math.round(v / 360000) / 10) + " h";
  }
  window.COURSE = {
    title: "Power BI and DAX",
    current: "m1",
    storeKey: "pbix-",
    types: { req: "Click / filter", resp: "Result back", write: "Engine work", hit: "Right number on screen", fail: "Wrong or slow" },
    fmtDur: fmt,
    fmtAt: function (v) { return "t+" + fmt(v); },
    layers: [["all", "All"], ["report", "Report"], ["dax", "DAX"], ["engine", "Engines"], ["model", "Model"]],
    groups: [["all", "All"], ["core", "Core"], ["dax", "DAX"], ["design", "Design"], ["ops", "Performance + ops"], ["final", "Interview"]],
    factLabels: [["problem", "Problem it solves"], ["useWhen", "Use when"], ["avoidWhen", "Avoid when"], ["numbers", "Typical numbers"], ["tools", "Common tools"], ["failsHow", "Fails how"]],
    upcomingNote: "Modules open one at a time. Finish this one, take the 5-question quiz, send me your score, your teach-back and your Lab 1 results in chat, then say \"next module\". The new module is added to this same Explorer, and earlier modules stay playable as revision notes.",
    searchHint: "No match. Try filter context, relationship, measure, calculated column, CALCULATE, SUMMARIZECOLUMNS, VertiPaq, formula engine, star schema or Performance Analyzer.",
    roadmap: [
      { id: "m1", n: "1", title: "How a report answers a click", group: "core", gist: "Slicers and cross-filters become filter context, the visual's DAX query, the formula engine and the VertiPaq storage engine, relationships carrying filters from dimensions to facts, Performance Analyzer", status: "active" },
      { id: "m2", n: "2", title: "Power Query and shaping data", group: "core", gist: "M steps, query folding, data types, merges and appends, parameters, incremental refresh, keeping transformation upstream where it belongs" },
      { id: "m3", n: "3", title: "Modelling: star schema, relationships, date table", group: "core", gist: "Facts and dimensions, grain, one-to-many and filter direction, role-playing dates, bidirectional and many-to-many pitfalls, marking a date table" },
      { id: "m4", n: "4", title: "DAX basics: measures, columns, row and filter context", group: "dax", gist: "Measures vs calculated columns, row context vs filter context, SUM vs SUMX, DIVIDE, variables, a measure naming and folder standard" },
      { id: "m5", n: "5", title: "CALCULATE and context transition", group: "dax", gist: "How CALCULATE rewrites filter context, REMOVEFILTERS, ALL, ALLEXCEPT, KEEPFILTERS, context transition inside iterators, % of total and ratio patterns" },
      { id: "m6", n: "6", title: "Time intelligence", group: "dax", gist: "YTD, MTD, same period last year, rolling 7-day and 28-day watch hours, week-based calendars, why a proper date table is non-negotiable" },
      { id: "m7", n: "7", title: "Advanced DAX patterns", group: "dax", gist: "Ranking with RANKX and TOPN, dynamic segmentation, cohort and retention measures for subscribers, calculation groups, field parameters" },
      { id: "m8", n: "8", title: "Report design and data storytelling", group: "design", gist: "Layout for executives vs analysts, choosing visuals, drill-through and tooltips, bookmarks, accessibility, a content-performance report rebuilt end to end" },
      { id: "m9", n: "9", title: "Performance: VertiPaq, DAX Studio and storage modes", group: "ops", gist: "Cardinality and model size, Performance Analyzer and DAX Studio server timings, formula vs storage engine, Import vs DirectQuery vs Direct Lake, aggregations" },
      { id: "m10", n: "10", title: "Service, security, deployment and the interview", group: "final", gist: "Workspaces and apps, row-level security, deployment pipelines and Git integration, refresh and gateways, PL-300 map, the Power BI interview round" }
    ],
    tracker: {
      rows: [
        ["Course", "Power BI and DAX · 10 modules · started 21 Nov 2026"],
        ["Angle", "How the engine really works, so your DAX is right and fast, plus the modelling and design judgement interviewers test. Fabric and Direct Lake depth lives in the Fabric course (Module 6 there)"],
        ["Now", "Module 1 · How a report answers a click"],
        ["Modules done", "0 of 10"],
        ["Hands-on", "0 of 1 · Lab 1: build the Module 1 model in Power BI Desktop, then break it the three What-breaks ways"],
        ["Quizzes", "None taken · Quiz 1 (5 questions) is in the Teach panel"]
      ],
      weak: ["Not measured yet. You already use Fabric, so I expect the report side to be familiar; filter context and the engines are where this module should add the most."],
      note: "Updated after every module from your actual answers. Under 4 of 5 on a quiz means I re-teach the weak part before the next module."
    },
    modules: {}
  };
})();
