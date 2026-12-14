/* ===== UI/UX COURSE: config, roadmap, tracker (part A) ===== */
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
    title: "UI/UX Design",
    current: "m1",
    storeKey: "uiuxx-",
    types: { req: "User action / intent", resp: "Screen feedback", write: "System request", hit: "Task success", fail: "Usability problem" },
    fmtDur: fmt,
    fmtAt: function (v) { return "t+" + fmt(v); },
    layers: [["all", "All"], ["user", "User's head"], ["ui", "Interface"], ["system", "System"], ["research", "Research"]],
    groups: [["all", "All"], ["core", "Core"], ["research", "Research"], ["design", "Design"], ["data", "Data UI"], ["final", "Measure + interview"]],
    factLabels: [["problem", "Problem it solves"], ["useWhen", "Use when"], ["avoidWhen", "Avoid when"], ["numbers", "Typical numbers"], ["tools", "Common tools"], ["failsHow", "Fails how"]],
    upcomingNote: "Modules open one at a time. Finish this one, take the 5-question quiz, send me your score, your teach-back and your Lab 1 results in chat, then say \"next module\". The new module is added to this same Explorer, and earlier modules stay playable as revision notes.",
    searchHint: "No match. Try signifier, affordance, feedback, Fitts, Hick, mental model, gulf, skeleton, contrast, heuristic or usability test.",
    roadmap: [
      { id: "m1", n: "1", title: "How people use an interface", group: "core", gist: "Norman's action cycle, mental models, affordances and signifiers, feedback and response-time limits, Fitts and Hick, traced through one dashboard task", status: "active" },
      { id: "m2", n: "2", title: "User research", group: "research", gist: "Interviews, jobs to be done, personas that are not fiction, contextual inquiry, writing research questions, synthesis into insights" },
      { id: "m3", n: "3", title: "Usability testing", group: "research", gist: "Writing tasks, think-aloud, moderating without leading, 5-user rounds, severity ratings, SEQ and SUS, turning findings into fixes" },
      { id: "m4", n: "4", title: "Information architecture and navigation", group: "design", gist: "Card sorting, tree testing, labels in the user's words, menus, breadcrumbs, search vs browse" },
      { id: "m5", n: "5", title: "Interaction design, flows and forms", group: "design", gist: "User flows, every screen state (empty, loading, partial, error, success), forms and validation, error messages, microcopy, undo" },
      { id: "m6", n: "6", title: "Visual design and layout", group: "design", gist: "Visual hierarchy, Gestalt, grids and spacing, type scale, colour with meaning, consistency" },
      { id: "m7", n: "7", title: "Accessibility", group: "design", gist: "WCAG 2.2 AA, contrast, keyboard and focus, screen readers, semantic HTML before ARIA, testing with real assistive tech" },
      { id: "m8", n: "8", title: "Data-heavy UI: dashboards and tables", group: "data", gist: "Chart choice, KPI tiles, filters and drill-down, dense tables, number formatting, designing for analysts vs executives" },
      { id: "m9", n: "9", title: "Design systems, prototyping and handoff", group: "data", gist: "Components and tokens, Figma prototypes at the right fidelity, specs developers can build, design QA" },
      { id: "m10", n: "10", title: "Measuring UX, critique and the interview", group: "final", gist: "Task success, time on task, funnels, A/B tests, HEART, running a design critique, the whiteboard challenge and portfolio case study" }
    ],
    tracker: {
      rows: [
        ["Course", "UI/UX design · 10 modules · started 20 Nov 2026"],
        ["Angle", "Practical UX for data products: dashboards, filters, reports and internal tools, plus the core theory interviewers ask about"],
        ["Now", "Module 1 · How people use an interface"],
        ["Modules done", "0 of 10"],
        ["Hands-on", "0 of 1 · Lab 1: time an icon-only filter against a labelled one with real people"],
        ["Quizzes", "None taken · Quiz 1 (5 questions) is in the Teach panel"]
      ],
      weak: ["Not measured yet. Your pre-check, quiz score and Lab 1 results set the baseline."],
      note: "Updated after every module from your actual answers. Under 4 of 5 on a quiz means I re-teach the weak part before the next module."
    },
    modules: {}
  };
})();
