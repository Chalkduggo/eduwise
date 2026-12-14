/* ===== Module 1: glossary, flashcards, wrap-up, next (part F) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function g(term, plain, formal, example) { return { term: term, plain: plain, formal: formal, example: example }; }

  M.glossary = [
    g("Software architecture", "The big-picture shape of a system and the reasons for it.", "The set of significant design decisions about structure, behaviour and deployment that are costly to change.", "Async exports behind a queue; modules that own their tables."),
    g("Component", "A part of the system with one clear job.", "A unit of responsibility with a defined interface; may be a module inside a deployable or a deployable itself.", "Reports module, render worker."),
    g("Connector", "How two components talk.", "The interaction mechanism between components: sync request/response, async messaging, shared data, file transfer.", "HTTPS from web app to gateway; ExportRequested on a queue."),
    g("Quality attribute", "How well the system does something, rather than what it does.", "A measurable non-functional property: availability, performance, security, modifiability, scalability, cost, observability.", "Confirm within 1 s p95."),
    g("Quality-attribute scenario", "A testable sentence describing a quality need.", "Source, stimulus, environment, artifact, response, response measure.", "QS-04 in step 1."),
    g("Constraint", "A limit you must design within.", "A decision already made or imposed (technology, budget, regulation, platform rule) that is not negotiable in this design.", "Gateway timeout fixed at 30 s."),
    g("Architecturally significant requirement", "A requirement that changes the shape of the system.", "A requirement with high business value and high impact on structure, usually a quality attribute or constraint.", "File within 2 min with a 40 s render."),
    g("Coupling", "How much one part breaks when another changes.", "The degree of interdependence between components: in time (sync), in schema (shared data), in deployment.", "Billing reading reports.exports."),
    g("Cohesion", "How well the things inside one part belong together.", "The degree to which a component's responsibilities relate to one purpose.", "All export rules inside the Reports module."),
    g("Layer", "A horizontal slice with one kind of job.", "A grouping where higher layers depend on lower ones: presentation, application/domain, data access.", "Controller → ReportsService → ExportRepository."),
    g("Modular monolith", "One deployable app, cut into modules with strict borders.", "A single deployment unit whose internal modules have explicit public interfaces and private data.", "InsightHub API with Auth, Reports and Billing."),
    g("Synchronous call", "The caller waits for the answer.", "Request/response where the caller blocks until a reply or timeout; couples caller to callee availability and latency.", "POST /api/v1/exports."),
    g("Asynchronous messaging", "Leave a message; someone handles it later.", "Communication through a queue or topic where producer and consumer run independently in time.", "ExportRequested on SQS."),
    g("202 Accepted", "'Got it, not done yet.'", "HTTP status meaning the request was accepted for processing that has not completed.", "Returned in 98 ms with a status URL."),
    g("At-least-once delivery", "A message may arrive more than once.", "Delivery guarantee where messages are redelivered until acknowledged, so duplicates are possible.", "Redelivery after a worker crash."),
    g("Idempotent", "Doing it twice has the same effect as doing it once.", "An operation whose repeated application does not change the result beyond the first application.", "Skip if export 8841 is DONE; overwrite acme/8841.pdf."),
    g("Dead-letter queue", "Where messages go after failing too often.", "A separate queue receiving messages that exceeded a maximum receive count, for inspection and replay.", "The 2,000-page export after 3 tries."),
    g("Domain event", "A fact that something happened, shared with whoever cares.", "An immutable, past-tense message published by the owner of the data.", "ExportCompleted."),
    g("ADR", "A one-page note of a decision and why.", "Architecture decision record: context, decision, options, consequences, status.", "ADR-007 async exports."),
    g("C4 model", "Four zoom levels for drawing a system.", "Context, Containers, Components, Code diagrams (Simon Brown).", "The container view in step 15."),
    g("Container (C4)", "Anything that runs or stores data on its own.", "A separately deployable or runnable unit: app, service, database, queue, file store. Not the same as a Docker container.", "Render worker, App DB."),
    g("Observability", "Being able to see what the system is doing from outside.", "The ability to infer internal state from logs, metrics and traces.", "Trace 4bf92f… across API and worker."),
    g("SLO", "A target for a quality you promise and measure.", "Service level objective: a target value for a service level indicator over a window.", "Time-to-file ≤ 2 min for 95% of exports, monthly.")
  ];

  M.flashcards = [
    { q: "Architecture in one sentence?", a: "The significant, costly-to-change decisions about a system's parts, how they talk, where they run, and why." },
    { q: "What drives architecture more: features or quality attributes?", a: "Quality attributes. Almost any shape delivers a feature; only some deliver it fast, safe and changeable." },
    { q: "Six parts of a quality-attribute scenario?", a: "Source, stimulus, environment, artifact, response, response measure." },
    { q: "Component vs connector?", a: "Component = a box with a job. Connector = the labelled arrow: sync, async, shared data." },
    { q: "What does a sync connector couple?", a: "The caller to the callee's speed and uptime, in time." },
    { q: "Work takes 40 s, timeout is 30 s: shape?", a: "Record, queue, return 202 + status URL, separate worker, notify." },
    { q: "What does 202 Accepted promise?", a: "The request is valid and queued, not that it succeeded." },
    { q: "Queue delivers at least once, so the consumer must be…", a: "Idempotent, keyed by a business id (export_id), with deterministic outputs." },
    { q: "Healthy way for Billing to learn an export finished?", a: "Subscribe to ExportCompleted or call Reports' public interface; never read its tables." },
    { q: "Four parts of an ADR?", a: "Context, decision, rejected options, consequences (plus status)." },
    { q: "C4 levels?", a: "Context, Containers, Components, Code. Most talks need only the first two." },
    { q: "What do you alert on in an async path?", a: "Queue age, backlog and dead letters, not only errors." }
  ];

  M.summary = [
    "Architecture is the set of significant decisions about structure: components, connectors, boundaries, deployment, and the reasons for each.",
    "Quality attributes drive the shape. Write them as scenarios with numbers before drawing any box.",
    "Constraints (a 30 s platform timeout) narrow the options as much as goals do.",
    "Every arrow is a connector with a type. Sync couples in time; async decouples in time; shared data couples by schema.",
    "Long or size-dependent work leaves the request path: record, queue, 202 with status URL, worker, notify.",
    "Queues deliver at least once, so consumers are idempotent and acknowledge only after the work is durable.",
    "Modules own their data and share contracts (interfaces, events), never tables.",
    "Record significant decisions as ADRs, draw the system at C4 context and container level, and judge the design against the scenario's measures."
  ];

  M.cheatsheet = [
    "FIRST     2–3 quality scenarios with numbers · list constraints",
    "SCENARIO  source · stimulus · environment · artifact · response · measure",
    "BOXES     component = one responsibility · name what it does, then what it runs on",
    "ARROWS    label every one: sync (HTTP/gRPC) · async (queue/topic) · shared data",
    "LONG WORK > a few seconds or size-dependent → record, queue, 202 + status URL, worker",
    "QUEUES    at-least-once · idempotent consumer · ack after durable · DLQ · alert on age",
    "BORDERS   modules own tables · share interfaces and events · test the rule in CI",
    "STORES    OLTP state → Postgres · scans → warehouse · files → object storage",
    "SEE IT    one trace id across sync and async · SLOs from the scenario's measures",
    "DECIDE    ADR: context · decision · rejected · consequences · status",
    "DRAW      C4 context + containers · arrows labelled · one level per diagram"
  ];

  M.checklist = [
    { kind: "Explain", text: "what architecture is and why quality attributes, not features, drive it, using the export example" },
    { kind: "Explain", text: "the difference between sync, async and shared-data connectors, and what each couples" },
    { kind: "Explain", text: "why the async export needs idempotency, a status URL and queue-age alerts" },
    { kind: "Do", text: "write a six-part quality-attribute scenario and a one-page ADR (Lab 1, part C)" },
    { kind: "Do", text: "sketch a C4 container view of a BI stack with every arrow labelled" },
    { kind: "Debug", text: "spot long work in a request, a module reading another's tables, and a silent async failure" }
  ];

  M.teachBack = "In chat, explain in your own words: in the 'Billing reads Reports' tables' replay, why did nothing break for users, and who paid for the mistake? And in the healthy flow, what did moving the render behind a queue cost us in exchange for keeping dashboards fast?";

  M.whatChanged = "What changed: the same export code went from failing for every user (and slowing everyone's dashboards) to working within a minute, without a faster machine. You started from a quality scenario with numbers, labelled every connector, kept rules and data inside their modules, moved long work behind a queue with idempotent workers, recorded the decision in an ADR, and checked the result against the scenario.";

  M.progressNote = "PROGRESS NOTE · System Architecture course\nDone: Module 1 (architecture, quality scenarios, components and connectors, sync vs async, module boundaries, ADRs, C4)\nLab 1: [done / not done]   Quiz 1: [score] of 5\nMy lab lines: SYNC [__ of 8 timed out, dashboard p50 __ s] · ASYNC [202 in __ ms, dashboard p50 __ s]\nMy ADR title: [__]\nWeak spots: [fill in from quiz misses, or leave for me to fill]";

  M.next = { id: "m2", label: "Module 2", title: "Layered, monolith and modular monolith",
    text: "We open the API box. You will see the layered style and its dependency rule, why a plain monolith turns into a 'big ball of mud', and how a modular monolith keeps one deployable but strict module borders with private data and public interfaces. The scene follows one change request (add 'scheduled exports') through a well-cut and a badly-cut codebase, and you will write an architecture test that fails the build when a module reaches into another.",
    how: "Take the 5-question quiz, send me your score, your teach-back, your two lab lines and your ADR title, then say \"next module\"." };
})();
