/* ===== SYSTEM ARCHITECTURE COURSE: config, roadmap, tracker (part A) ===== */
(function () {
  function fmt(v) {
    v = v || 0;
    if (v === 0) return "0";
    if (v < 0.001) return Math.max(1, Math.round(v * 1e6)) + " ns";
    if (v < 1) return Math.round(v * 1000) + " µs";
    if (v < 1000) return (v < 10 ? Math.round(v * 10) / 10 : Math.round(v)) + " ms";
    if (v < 60000) return (Math.round(v / 100) / 10) + " s";
    if (v < 3600000) return Math.round(v / 60000) + " min";
    return (Math.round(v / 360000) / 10) + " h";
  }
  window.COURSE = {
    title: "System Architecture",
    current: "m1",
    storeKey: "sarx-",
    types: { req: "Sync request", resp: "Response", write: "Write / state change", hit: "Async / event", fail: "Failure" },
    /* durations in this course are wall-clock latency, stored as ms */
    fmtDur: fmt,
    fmtAt: function (v) { return "t+" + fmt(v); },
    layers: [["all", "All"], ["client", "Client"], ["edge", "Edge"], ["app", "App"], ["async", "Async"], ["data", "Data"]],
    groups: [["all", "All"], ["core", "Foundations"], ["styles", "Styles"], ["integ", "Integration + data"], ["ops", "Run + evolve"], ["final", "Interview"]],
    factLabels: [["problem", "Problem it solves"], ["useWhen", "Use when"], ["avoidWhen", "Avoid when"], ["numbers", "Typical numbers"], ["tools", "Common tools"], ["failsHow", "Fails how"]],
    upcomingNote: "Modules open one at a time. Finish this one, take the 5-question quiz, send me your score and your teach-back in chat, then say \"next module\". The new module is added to this same Explorer, and earlier modules stay playable as revision notes.",
    searchHint: "No match. Try component, connector, quality attribute, ADR, C4, layer, async, coupling, 202, queue or idempotent.",
    roadmap: [
      { id: "m1", n: "1", title: "Foundations: components, connectors, qualities, decisions", group: "core", gist: "What architecture is: the parts, how they talk, the qualities that drive the shape, and how decisions are recorded (C4, ADRs)", status: "active" },
      { id: "m2", n: "2", title: "Layered, monolith and modular monolith", group: "styles", gist: "Layers and the dependency rule, why most systems should start as a well-cut modular monolith" },
      { id: "m3", n: "3", title: "Microservices and service boundaries", group: "styles", gist: "Bounded contexts, cohesion and coupling, team ownership, and when splitting costs more than it saves" },
      { id: "m4", n: "4", title: "Event-driven architecture", group: "styles", gist: "Events vs commands, pub/sub, choreography vs orchestration, event sourcing and CQRS. Kafka mechanics are taught in the Kafka and Real-time Streaming course: this module is the architecture style" },
      { id: "m5", n: "5", title: "Integration: gateways, BFFs and sagas", group: "integ", gist: "Sync vs async contracts, API gateway and backend-for-frontend, versioning, long-running workflows" },
      { id: "m6", n: "6", title: "Data across services", group: "integ", gist: "Database per service, the outbox pattern, change data capture, and eventual consistency you can explain" },
      { id: "m7", n: "7", title: "Deployment architecture", group: "ops", gist: "Containers, Kubernetes, serverless, regions and zones: the deployment view and what it costs" },
      { id: "m8", n: "8", title: "Quality attributes in practice", group: "ops", gist: "Availability, performance, security and observability as designs, with SLOs and fitness functions" },
      { id: "m9", n: "9", title: "Evolving an architecture", group: "ops", gist: "Strangler fig migrations, technical debt, architecture reviews and keeping decisions alive" },
      { id: "m10", n: "10", title: "Case studies and the architecture interview", group: "final", gist: "Review a real system end to end, run a 45-minute architecture round, defend trade-offs out loud" }
    ],
    tracker: {
      rows: [
        ["Course", "System architecture · 10 modules · started 19 Nov 2026"],
        ["Now", "Module 1 · Foundations: components, connectors, qualities, decisions"],
        ["Modules done", "0 of 10"],
        ["Hands-on", "0 of 1 · Lab 1: run sync vs async exports, then write your first ADR"],
        ["Quizzes", "None taken · Quiz 1 (5 questions) is in the Teach panel"]
      ],
      weak: ["Not measured yet. Your pre-check, quiz score and exercise answers set the baseline."],
      note: "Updated after every module from your actual answers. Under 4 of 5 on a quiz means I re-teach the weak part before the next module."
    },
    modules: {}
  };
})();
