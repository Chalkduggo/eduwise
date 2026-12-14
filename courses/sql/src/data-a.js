/* ===== SQL COURSE: config, roadmap, tracker, videos (part A) ===== */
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
    title: "SQL",
    current: "m1",
    storeKey: "sqlx-",
    types: { req: "Query / rows read", resp: "Result rows", write: "Rows reshaped", hit: "Correct answer", fail: "Error or wrong result" },
    fmtDur: fmt,
    fmtAt: function (v) { return "t+" + fmt(v); },
    layers: [["all", "All"], ["client", "You"], ["plan", "Plan"], ["rows", "Rows"], ["groups", "Groups"], ["storage", "Storage"]],
    groups: [["all", "All"], ["core", "Core"], ["analytics", "Analytics"], ["eng", "Performance + writes"], ["final", "Interview"]],
    factLabels: [["problem", "Problem it solves"], ["useWhen", "Use when"], ["avoidWhen", "Avoid when"], ["numbers", "Typical numbers"], ["tools", "Common tools"], ["failsHow", "Fails how"]],
    upcomingNote: "Modules open one at a time. Finish this one, take the 5-question quiz, send me your score, your teach-back and your Lab 1 output in chat, then say \"next module\". The new module is added to this same Explorer, and earlier modules stay playable as revision notes.",
    searchHint: "No match. Try FROM, JOIN, WHERE, GROUP BY, HAVING, window, RANK, ORDER BY, LIMIT, alias, fan-out, NULL, sargable or partition.",
    videos: [
      { id: "SSKVgrwhzus", title: "Your SQL reference video (from your Learn 2026 playlist)", when: "Module 1 and onwards",
        why: "Use it as a second explanation next to this Explorer, not instead of it. Watch it after you have played the scene once, so you can check the video's examples against the logical order you saw here.",
        watchFor: "Whenever the video writes a query, say the clauses in run order (FROM, JOIN, WHERE, GROUP BY, HAVING, SELECT, window, ORDER BY, LIMIT) before it shows the result. Note any topic it covers that is on the roadmap below, and tell me in chat so I can link it to that module." }
    ],
    videosNote: "I could not open YouTube from my side, so this card is based on the video's place in your playlist, not on its contents. Tell me the parts that helped and I will tie them to the right modules.",
    roadmap: [
      { id: "m1", n: "1", title: "How a query really runs", group: "core", gist: "The logical order of SQL (FROM, JOIN, WHERE, GROUP BY, HAVING, SELECT, window, ORDER BY, LIMIT), the intermediate table after every clause, logical vs physical plans", status: "active" },
      { id: "m2", n: "2", title: "Joins without surprises", group: "core", gist: "Inner, left, full, semi and anti joins, the grain of a table, fan-out and double counting, join keys with NULLs and duplicates" },
      { id: "m3", n: "3", title: "Aggregation, GROUP BY and NULLs", group: "core", gist: "COUNT(*) vs COUNT(col) vs COUNT(DISTINCT), conditional aggregation with CASE, three-valued logic, COALESCE, averages of averages" },
      { id: "m4", n: "4", title: "Subqueries and CTEs", group: "core", gist: "Scalar, correlated and EXISTS subqueries, CTEs as readable steps, recursive CTEs, when a CTE is materialised" },
      { id: "m5", n: "5", title: "Window functions", group: "analytics", gist: "PARTITION BY and ORDER BY, ROW_NUMBER vs RANK vs DENSE_RANK, running totals, frames, LAG and LEAD, top-N per group, QUALIFY" },
      { id: "m6", n: "6", title: "Dates, cohorts and retention", group: "analytics", gist: "Date truncation and time zones (IST vs UTC), DAU/WAU/MAU, signup cohorts, week-N retention, sessionising watch events" },
      { id: "m7", n: "7", title: "Indexes, query plans and performance", group: "eng", gist: "Reading EXPLAIN, B-tree and columnstore, sargable filters, partition pruning, join algorithms, why a query is slow" },
      { id: "m8", n: "8", title: "Writing data safely", group: "eng", gist: "INSERT, UPDATE, DELETE, MERGE and upserts, transactions and isolation, idempotent loads, slowly changing dimensions in SQL" },
      { id: "m9", n: "9", title: "Advanced patterns", group: "analytics", gist: "Gaps and islands (binge streaks), de-duplication, pivot and unpivot, funnels, medians and percentiles, JSON columns" },
      { id: "m10", n: "10", title: "The SQL interview round", group: "final", gist: "How to talk through a live problem, the 15 classic questions (second-highest, top-N per group, retention, running total, self-join), timed drills" }
    ],
    tracker: {
      rows: [
        ["Course", "SQL · 10 modules · started 20 Nov 2026"],
        ["Angle", "Analytics SQL for an OTT content team, plus the engine knowledge and patterns asked in GCC, Big 4 and product-company interviews"],
        ["Now", "Module 1 · How a query really runs"],
        ["Modules done", "0 of 10"],
        ["Hands-on", "0 of 1 · Lab 1: run the Module 1 query clause by clause in SQLite, then break it four ways"],
        ["Quizzes", "None taken · Quiz 1 (5 questions) is in the Teach panel"]
      ],
      weak: ["Not measured yet. Your pre-check, quiz score and Lab 1 output set the baseline. You already write SQL daily, so I expect Module 1 to be quick and the traps to be the useful part."],
      note: "Updated after every module from your actual answers. Under 4 of 5 on a quiz means I re-teach the weak part before the next module."
    },
    modules: {}
  };
})();
