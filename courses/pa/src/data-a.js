/* ===== PRODUCT ANALYTICS COURSE DATA: config, roadmap, tracker (part A) ===== */
(function () {
  var DAY = 86400000, BASE = 11 * 3600 * 1000; /* scene clock starts 3 Nov 11:00:00.000 IST */
  function pad(n, w) { n = String(n); while (n.length < (w || 2)) n = "0" + n; return n; }
  window.COURSE = {
    title: "Product analytics and experiments",
    current: "m1",
    storeKey: "pax-",
    types: { req: "Request / question", resp: "Answer / readout", write: "Log / write", hit: "Data read", fail: "Failure" },
    fmtDur: function (v) {
      v = v || 0;
      if (v < 1) return (Math.round(v * 10) / 10) + " ms";
      if (v < 1000) return Math.round(v) + " ms";
      if (v < 60000) return (Math.round(v / 100) / 10) + " s";
      if (v < 3600000) return (Math.round(v / 6000) / 10) + " min";
      if (v < 86400000) return (Math.round(v / 360000) / 10) + " h";
      return (Math.round(v / 8640000) / 10) + " days";
    },
    fmtAt: function (v) {
      var t = BASE + (v || 0), d = Math.floor(t / DAY), r = t % DAY;
      return (3 + d) + " Nov " + pad(Math.floor(r / 3600000)) + ":" + pad(Math.floor(r / 60000) % 60) + ":" + pad(Math.floor(r / 1000) % 60) + "." + pad(Math.floor(r) % 1000, 3);
    },
    layers: [["all", "All"], ["people", "People"], ["product", "Product + flags"], ["data", "Data"], ["analysis", "Analysis"]],
    groups: [["all", "All"], ["core", "Core"], ["metrics", "Metrics"], ["exp", "Experiments"], ["career", "Practice"]],
    factLabels: [["problem", "Problem it solves"], ["useWhen", "Use when"], ["avoidWhen", "Avoid when"], ["numbers", "Typical numbers"], ["tools", "Common tools"], ["failsHow", "Fails how"]],
    upcomingNote: "Modules open one at a time. Finish this one, take the 5-question quiz, send me your score and your teach-back in chat, then say \"next module\". The new module is added to this same Explorer, and earlier modules stay playable as revision notes. This course owns A/B testing on a streaming app across your Explorers; the statistics underneath (distributions, hypothesis tests, regression) stay in Data Science and ML Module 5, which points here for experiments.",
    searchHint: "No match. Try hypothesis, unit, assignment, bucket, exposure, metric, guardrail, power, MDE, sample size, SRM, p-value, confidence interval, CUPED or peeking.",
    roadmap: [
      { id: "m1", n: "1", title: "Foundations: the life of one A/B test", group: "core", gist: "Hypothesis, randomisation unit, deterministic assignment, exposure logging, metric and guardrails, sample ratio check, lift with a confidence interval, decision and holdback", status: "active" },
      { id: "m2", n: "2", title: "Event tracking and instrumentation", group: "core", gist: "Tracking plans, event names and properties, identity across devices, client vs server events, data quality checks on events" },
      { id: "m3", n: "3", title: "Metrics for a streaming product", group: "metrics", gist: "North star and metric trees, engagement (plays, watch time, completion), retention, conversion and churn, guardrails, good and bad metrics" },
      { id: "m4", n: "4", title: "Funnels, cohorts and retention", group: "metrics", gist: "Signup and play funnels, cohort tables, retention curves, segmentation, diagnosing a drop in a metric step by step" },
      { id: "m5", n: "5", title: "Designing experiments", group: "exp", gist: "Hypotheses, unit of randomisation, power, MDE and sample size, duration and weekly cycles, triggering, pre-registration" },
      { id: "m6", n: "6", title: "Analysing experiments", group: "exp", gist: "Significance and confidence intervals in practice, ratio metrics and the delta method, CUPED, SRM, novelty effects, peeking and sequential testing, multiple metrics" },
      { id: "m7", n: "7", title: "When a clean A/B test is not possible", group: "exp", gist: "Content launches, pricing, network effects; switchback, geo and holdout tests; difference-in-differences and synthetic control" },
      { id: "m8", n: "8", title: "Recommendations and personalisation experiments", group: "exp", gist: "Row and ranking tests, interleaving, offline vs online metrics, long-term effects, holdbacks" },
      { id: "m9", n: "9", title: "Experimentation platforms and culture", group: "career", gist: "Statsig, Optimizely, Eppo, GrowthBook, in-house platforms; feature flags; metric catalogues; decision logs; reviewing experiments" },
      { id: "m10", n: "10", title: "Case studies and the product analytics interview", group: "career", gist: "Define a metric, diagnose a drop, design and read out an experiment for an OTT app; 45-minute product sense and analytics rounds" }
    ],
    tracker: {
      rows: [
        ["Course", "Product analytics and experiments · 10 modules · started 21 Nov 2026"],
        ["Now", "Module 1 · Foundations: the life of one A/B test"],
        ["Modules done", "0 of 10"],
        ["Hands-on labs", "0 of 1 · Lab 1: analyse an A/B test in Python (SRM, lift, CI, CUPED)"],
        ["Quizzes", "None taken · Quiz 1 (5 questions) is in the Teach panel"],
        ["Owns", "A/B testing on a streaming app. Statistics underneath: Data Science and ML Module 5"]
      ],
      weak: ["Not measured yet. Your pre-check, quiz score and exercise answers set the baseline."],
      note: "Updated after every module from your actual answers. Under 4 of 5 on a quiz means I re-teach the weak part before the next module."
    },
    modules: {}
  };
})();
