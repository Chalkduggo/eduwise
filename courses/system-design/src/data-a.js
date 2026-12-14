/* ===== SYSTEM DESIGN COURSE: config, roadmap, tracker (part A) ===== */
(function () {
  function fmt(v) {
    v = v || 0;
    if (v === 0) return "0";
    if (v < 1) return Math.round(v * 1000) + " µs";
    if (v < 1000) return (v < 10 ? Math.round(v * 10) / 10 : Math.round(v)) + " ms";
    if (v < 60000) return (Math.round(v / 100) / 10) + " s";
    return Math.round(v / 60000) + " min";
  }
  window.COURSE = {
    title: "System Design",
    current: "m1",
    storeKey: "sdx-",
    types: { req: "Request", resp: "Response", write: "Write", hit: "Cache hit", fail: "Failure" },
    fmtDur: fmt,
    fmtAt: function (v) { return "t+" + fmt(v); },
    layers: [["all", "All"], ["client", "Client"], ["edge", "Edge"], ["app", "App"], ["data", "Data"], ["ai", "AI"]],
    groups: [["all", "All"], ["core", "Core"], ["data", "Data"], ["reliability", "Reliability"], ["ai", "AI"], ["cases", "Case studies"]],
    factLabels: [["problem", "Problem it solves"], ["useWhen", "Use when"], ["avoidWhen", "Avoid when"], ["numbers", "Typical numbers"], ["tools", "Common tools"], ["failsHow", "Fails how"]],
    upcomingNote: "Modules open one at a time. Finish this one, take the 5-question quiz, send me your score, your teach-back and your Lab 1 output in chat, then say \"next module\". The new module is added to this same Explorer, and earlier modules stay playable as revision notes.",
    searchHint: "No match. Try latency, p99, DNS, TLS, cache, TTL, bottleneck, Little's law, estimate, LLM or timeout.",
    roadmap: [
      { id: "m1", n: "1", title: "Foundations", group: "core", gist: "One dashboard request end to end: latency, throughput, p99, capacity maths, and the 5-step design method", status: "active" },
      { id: "m2", n: "2", title: "Scaling and load balancing", group: "core", gist: "Vertical vs horizontal, stateless servers, LB algorithms, health checks, autoscaling" },
      { id: "m3", n: "3", title: "Caching and CDNs", group: "data", gist: "Cache-aside, write-through, TTLs, invalidation, stampedes, edge caching for global users" },
      { id: "m4", n: "4", title: "Databases and schema", group: "data", gist: "SQL vs NoSQL, schema and access patterns, indexes, replicas, sharding, search indexes" },
      { id: "m5", n: "5", title: "Queues, events and async", group: "data", gist: "Queues, pub/sub, event-driven design, CDC, batch vs stream, back-pressure" },
      { id: "m6", n: "6", title: "APIs, idempotency and rate limits", group: "core", gist: "API design, pagination, idempotency keys, gateways, auth, quotas" },
      { id: "m7", n: "7", title: "Consistency, concurrency and CAP", group: "reliability", gist: "Race conditions, locking, double booking, transactions, CAP and PACELC" },
      { id: "m8", n: "8", title: "Reliability and observability", group: "reliability", gist: "Timeouts, retries, circuit breakers, failover, multi-region, feature flags, SLOs and tracing" },
      { id: "m9", n: "9", title: "AI system design", group: "ai", gist: "LLM features end to end: gateway, guardrails, semantic cache, fresh data, model router, fallback provider, human review" },
      { id: "m10", n: "10", title: "Case studies", group: "cases", gist: "Music streaming, hotel booking, chat with offline sync, a BI data platform" },
      { id: "m11", n: "11", title: "Interview round", group: "cases", gist: "Run a 45-minute design round with the 5-step method, and mock rounds" }
    ],
    tracker: {
      rows: [
        ["Course", "System design · 11 modules · started 19 Nov 2026 · upgraded 20 Nov 2026"],
        ["Now", "Module 1 · Foundations"],
        ["Modules done", "0 of 11"],
        ["Hands-on", "0 of 1 · Lab 1: time a real web request, then one tile three ways, then watch a queue explode"],
        ["Quizzes", "None taken · Quiz 1 (5 questions) is in the Teach panel"]
      ],
      weak: ["Not measured yet. Your pre-check, quiz score, lab numbers and teach-back set the baseline."],
      note: "Updated after every module from your actual answers. Under 4 of 5 on a quiz means I re-teach the weak part before the next module."
    },
    modules: {}
  };
})();
