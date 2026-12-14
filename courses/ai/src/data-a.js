/* ===== AI ENGINEERING COURSE DATA: config, roadmap, tracker (part A) ===== */
(function () {
  var DAY = 86400000, BASE = (10 * 3600 + 15 * 60) * 1000; /* scene clock starts 10:15:00.000 on a weekday morning */
  function pad(n, w) { n = String(n); while (n.length < (w || 2)) n = "0" + n; return n; }
  window.COURSE = {
    title: "AI Engineering",
    current: "m1",
    storeKey: "aix-",
    types: { req: "Request", resp: "Response", write: "Log / feedback", hit: "Retrieved data", fail: "Failure" },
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
      return (d ? "Day " + (d + 1) + " " : "") + pad(Math.floor(r / 3600000)) + ":" + pad(Math.floor(r / 60000) % 60) + ":" + pad(Math.floor(r / 1000) % 60) + "." + pad(Math.floor(r) % 1000, 3);
    },
    layers: [["all", "All"], ["app", "App"], ["retrieval", "Retrieval"], ["model", "Model"], ["ops", "Evals + ops"]],
    groups: [["all", "All"], ["core", "Core"], ["build", "Build"], ["quality", "Quality"], ["prod", "Production"], ["final", "Interview"]],
    factLabels: [["problem", "Problem it solves"], ["useWhen", "Use when"], ["avoidWhen", "Avoid when"], ["numbers", "Typical numbers"], ["tools", "Common tools"], ["failsHow", "Fails how"]],
    upcomingNote: "Modules open one at a time. Finish this one, take the 5-question quiz, send me your score and your teach-back in chat, then say \"next module\". The new module is added to this same Explorer, and earlier modules stay playable as revision notes.",
    searchHint: "No match. Try token, context window, embedding, RAG, prompt, guardrail, injection, eval, cost or latency.",
    roadmap: [
      { id: "m1", n: "1", title: "Anatomy of an LLM app", group: "core", gist: "Tokens, context window, the model API call, cost and latency, and the whole AI engineering stack on one map", status: "active" },
      { id: "m2", n: "2", title: "Prompt engineering and structured output", group: "build", gist: "System prompts, instructions, examples, JSON schemas, prompt versions, why wording changes results" },
      { id: "m3", n: "3", title: "Embeddings and vector search", group: "build", gist: "What an embedding is, similarity, vector indexes (HNSW), pgvector vs a vector DB, hybrid search" },
      { id: "m4", n: "4", title: "RAG end to end", group: "build", gist: "Chunking, metadata, retrieval, reranking, grounding, citations, keeping the index fresh" },
      { id: "m5", n: "5", title: "Tool use and agents", group: "build", gist: "Function calling, text-to-SQL for BI, the agent loop, when NOT to build an agent" },
      { id: "m6", n: "6", title: "Evaluation", group: "quality", gist: "Golden sets, LLM-as-judge, offline vs online evals, regression gates, measuring before changing" },
      { id: "m7", n: "7", title: "Guardrails and AI security", group: "quality", gist: "Prompt injection, PII, output validation, least privilege, red-teaming" },
      { id: "m8", n: "8", title: "Production: cost, latency, observability", group: "prod", gist: "Streaming, prompt caching, model routing, rate limits, tracing, budgets" },
      { id: "m9", n: "9", title: "Choosing the approach and the model", group: "prod", gist: "Prompting vs RAG vs fine-tuning, hosted vs open models, AI readiness of your data" },
      { id: "m10", n: "10", title: "Case studies and the AI design interview", group: "final", gist: "Support bot, text-to-SQL for BI, document Q&A; how to run a 45-minute AI system design round. One case is an OTT content-search assistant" }
    ],
    tracker: {
      rows: [
        ["Course", "AI engineering · 10 modules · started 19 Nov 2026"],
        ["Now", "Module 1 · Anatomy of an LLM app"],
        ["Modules done", "0 of 10"],
        ["Hands-on labs", "0 of 1 · Lab 1: count tokens, time a model, see grounding change an answer"],
        ["Quizzes", "None taken · Quiz 1 (5 questions) is in the Teach panel"]
      ],
      weak: ["Not measured yet. Your pre-check, quiz score and exercise answers set the baseline."],
      note: "Updated after every module from your actual answers. Under 4 of 5 on a quiz means I re-teach the weak part before the next module."
    },
    modules: {}
  };
})();
