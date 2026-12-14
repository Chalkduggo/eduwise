/* ===== REVERSE ENGINEERING COURSE: config, roadmap, tracker (part A) ===== */
(function () {
  function fmt(v) {
    v = v || 0;
    if (v === 0) return "0";
    if (v < 1000) return Math.round(v) + " ms";
    if (v < 60000) return (Math.round(v / 100) / 10) + " s";
    if (v < 3600000) return Math.round(v / 60000) + " min";
    return (Math.round(v / 360000) / 10) + " h";
  }
  window.COURSE = {
    title: "Reverse Engineering",
    current: "m1",
    storeKey: "revx-",
    types: { req: "Follow a call", resp: "Value comes back", write: "Side effect or override", hit: "Found it", fail: "Dead end or bug" },
    fmtDur: fmt,
    fmtAt: function (v) { return "t+" + fmt(v); },
    layers: [["all", "All"], ["you", "You"], ["docs", "Docs + packaging"], ["entry", "Entry + config"], ["core", "Core logic"], ["io", "Data in and out"]],
    groups: [["all", "All"], ["python", "Python code"], ["apps", "Apps + pipelines"], ["product", "Products"], ["final", "Capstone + interview"]],
    factLabels: [["problem", "Problem it solves"], ["useWhen", "Use when"], ["avoidWhen", "Avoid when"], ["numbers", "Typical numbers"], ["tools", "Common tools"], ["failsHow", "Fails how"]],
    upcomingNote: "Modules open one at a time. Finish this one, take the 5-question quiz, then send me in chat your score, your teach-back and your Lab 1 map of dailyflow. Say \"next module\" and the new module is added to this same Explorer; earlier modules stay playable as revision notes.",
    searchHint: "No match. Try entry point, pyproject, __main__, import, decorator, registry, generator, for else, breakpoint, pdb, environment variable, traceback or map.",
    roadmap: [
      { id: "m1", n: "1", title: "Map a Python project end to end", group: "python", gist: "Open an unknown project, find the entry point, follow the call chain, read the main loop, find where every value comes from, and write a one-page map. Sample project: dailyflow", status: "active" },
      { id: "m2", n: "2", title: "Tools that do the reading with you", group: "python", gist: "Go to definition and find references in VS Code, grep and ripgrep, breakpoint() and the debugger, logging, tracebacks read bottom up, call graphs and import-time tracing" },
      { id: "m3", n: "3", title: "Where things come from", group: "python", gist: "Imports and packages, __init__ re-exports, config layers (defaults, files, environment, flags), decorators, registries and plugins, dependency injection, monkeypatching" },
      { id: "m4", n: "4", title: "Follow the data, not the files", group: "python", gist: "Trace one record through every transform, mutation vs copies, generators and laziness, classes, inheritance and method lookup (MRO), hidden state and side effects" },
      { id: "m5", n: "5", title: "Learn intent from tests and history", group: "python", gist: "Tests as the specification, git log, blame and pickaxe search, pull requests and issues, finding why a line exists before changing it" },
      { id: "m6", n: "6", title: "Reverse engineer a web API app", group: "apps", gist: "A small FastAPI or Flask service: routes, middleware, dependency injection, ORM models and the SQL they generate, from HTTP request to database row" },
      { id: "m7", n: "7", title: "Reverse engineer a data pipeline repo", group: "apps", gist: "An Airflow DAG, dbt models and a PySpark job: schedules, lineage, where each column comes from, reading job logs" },
      { id: "m8", n: "8", title: "Reverse engineer a product from the outside", group: "product", gist: "No source code: infer a web product's architecture, APIs and data model from the browser's network tab, page behaviour, docs and job posts; write it up as a product teardown" },
      { id: "m9", n: "9", title: "Document it and make the first safe change", group: "product", gist: "Architecture and sequence diagrams, a C4 context view, a reading log, characterisation tests, then one small change with confidence" },
      { id: "m10", n: "10", title: "Capstone and interview round", group: "final", gist: "Map a real open-source Python repo in 90 minutes, present it in 10, and answer 'walk me through a codebase you inherited' and 'how do you get productive in a new repo'" }
    ],
    tracker: {
      rows: [
        ["Course", "Reverse Engineering · 10 modules · started 26 Nov 2026"],
        ["Angle", "Python first: read, trace and explain a project you did not write. Then web apps, data pipelines and whole products from the outside"],
        ["Now", "Module 1 · Map a Python project end to end"],
        ["Modules done", "0 of 10"],
        ["Hands-on", "0 of 1 · Lab 1: map the dailyflow sample project, step through its loop with the debugger, then break it three ways"],
        ["Quizzes", "None taken · Quiz 1 (5 questions) is in the Teach panel"]
      ],
      weak: ["Not measured yet. Your pre-check, quiz score and Lab 1 map set the baseline. This course leans on Python Explorer Module 1 (names, objects, running a file); if a step here feels too fast, say so and I will re-teach the Python part first."],
      note: "Updated after every module from your actual answers. Under 4 of 5 on a quiz means I re-teach the weak part before the next module."
    },
    modules: {}
  };
})();
