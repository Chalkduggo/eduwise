/* ===== Module 1 core: overview, scene layout, load model (part B) ===== */
window.COURSE.modules.m1 = {
  id: "m1",
  label: "Module 1",
  duration: "about 35 minutes plus a 25-minute lab",
  title: "Foundations: components, connectors, qualities, decisions",
  subtitle: "One 'Export PDF' click, followed through a BI platform's architecture",
  scenario: "InsightHub is a BI platform (E.G., a made-up company) used by 400 client companies. An analyst at one of them clicks 'Export October revenue as PDF'. The export reads 2 billion warehouse rows and takes about 40 seconds to render, but the gateway cuts any request off after 30 seconds. Follow that one click through the system: the quality requirement that shapes it, the components it touches, the kind of connector between each pair, the module boundaries it respects, and the one big decision that makes it work: answer '202 Accepted' at once and render in the background. The decode shows the real artifact at every hop: a quality scenario, HTTP requests, layered code, a queue message, an ADR, a trace, SQL and an email.",
  fits: "Module 1 gives you the vocabulary every later module uses: components, connectors, boundaries, quality attributes and decision records. Modules 2 to 4 are architecture styles built from these parts; 5 and 6 are how parts integrate and share data; 7 to 9 are how a design is deployed, measured and changed. Your System Design course asks 'how do I scale this box?'; this course asks 'what are the boxes, why are they cut this way, and how do I defend that?'",
  whyDefault: "An export is the smallest real feature where the architecture visibly decides the outcome. The same code either times out for every user or works for everyone, depending only on how the parts are arranged and connected. Once you have seen that, 'architecture' stops being diagrams and becomes the set of decisions that are expensive to change later.",
  goal: [
    "Describe a system as components, connectors and boundaries, and sketch it at C4 context and container level",
    "Turn a vague requirement ('exports should be fast') into a measurable quality-attribute scenario",
    "Explain one architecture decision (sync vs async export) with its trade-offs, and record it as an ADR",
    "Spot three structural smells: long work inside a request, a module reading another module's tables, and a failure that spreads"
  ],
  essential: [
    ["Essential", "Architecture = the significant decisions about structure: components, connectors, boundaries, and the reasons for them"],
    ["Essential", "Quality attributes (availability, performance, security, modifiability, cost) shape the structure more than features do"],
    ["Essential", "A quality-attribute scenario: source, stimulus, environment, artifact, response, response measure"],
    ["Essential", "Connectors: sync request/response couples caller to callee in time; async messaging decouples them"],
    ["Essential", "An ADR records context, decision, consequences: one page per significant decision"],
    ["Good to know", "C4 model: Context, Containers, Components, Code. Context and Containers cover most conversations"],
    ["Good to know", "Coupling and cohesion: modules talk through public interfaces, never through each other's tables"],
    ["Optional now", "Formal views (4+1, arc42 sections): one line each in the glossary is enough for now"]
  ],
  preCheck: [
    { q: "A PDF export takes about 40 seconds and the gateway times out at 30 seconds. Which change is architectural rather than a code tweak?",
      options: ["Make the PDF library 30% faster", "Accept the request, return 202 with a job id, and render in a background worker", "Raise the gateway timeout to 60 seconds"], answer: 1,
      explain: "Changing who does the work and how the parts talk (sync to async) changes the structure. The other two keep the same shape and only move the limit, so the next bigger report breaks again." },
    { q: "'The system should be fast' is a weak requirement. Which rewrite could an architect actually design and test against?",
      options: ["Exports should be very fast", "When an analyst requests an export under normal load, the app confirms within 1 s (p95), and the file is ready within 2 minutes (p95)", "Use the fastest database"], answer: 1,
      explain: "A quality-attribute scenario names who triggers what, in which conditions, what the system does, and a number to measure. 'Fast' has no number, and 'fastest database' is a solution, not a requirement." },
    { q: "The Billing module needs to know when an export finishes. Which is the healthiest way to find out?",
      options: ["Query the Reports module's exports table every night", "Receive an ExportCompleted event, or call the Reports module's public interface", "Copy the exports table into Billing"], answer: 1,
      explain: "Reading another module's tables couples Billing to Reports' private schema, so any rename silently breaks it. A published event or interface is a contract that Reports promises to keep." }
  ],
  analogy: {
    text: "Architecture is a restaurant's layout and rules, not its recipes. Components are the stations: front desk, waiter, kitchen, cold store, dish wash. Connectors are how orders move: a waiter speaking to the chef face to face (synchronous) or a ticket pinned on the rail (asynchronous). Quality attributes are what diners and owners care about: a table seated in 2 minutes, no food poisoning, 200 covers on a Friday. A 40-minute slow-cooked dish is never cooked while the waiter stands at the pass; the waiter says 'it will come out in 40 minutes', pins a ticket, and keeps serving. That is the export decision in this module, and writing down why the rail exists is an ADR.",
    breaksWhen: "A restaurant's layout is hard to change because walls are physical. Software walls are only conventions, so they erode silently: one shortcut where Billing reads Reports' tables works today and breaks months later. And restaurants rarely face a sudden 50 times more diners, which software does, so the load knob matters more here."
  },
  overview: {
    simple: "System architecture is the big-picture shape of a software system: which parts it has, what each part is responsible for, how the parts talk to each other, and why it is arranged that way. The 'why' comes from qualities people need, such as 'never lose an invoice', 'pages load in under a second' or 'one team can change reports without breaking billing'. In this module one click on 'Export PDF' travels through a BI platform. The work takes 40 seconds but the front door gives up after 30, so the system answers 'got it, we will email you' straight away and does the slow work in the background. Same code, different arrangement, and the feature goes from failing for everyone to working for everyone.",
    detailed: "An architecture is the set of significant design decisions, meaning the ones that are costly to change: the decomposition into components (deployable or logical units with one responsibility), the connectors between them (sync HTTP/gRPC, async queues and topics, shared files, shared databases), the boundaries (what is public, what is private), and the deployment onto runtime infrastructure. Decisions are driven by architecturally significant requirements, usually quality attributes, written as scenarios: source, stimulus, environment, artifact, response, response measure. Here: 'an analyst (source) requests a 2-billion-row export (stimulus) at month-end peak (environment) to the reports system (artifact); it confirms (response) within 1 s p95 and delivers within 2 min p95 (measure)'. The 40-second render cannot fit a 30-second synchronous connector, so the design uses request/acknowledge plus a queue: the API writes an export record, publishes ExportRequested, and returns 202 with a status URL; a separate worker deployment consumes the message, queries the warehouse, renders, stores the file in object storage, updates the record and emails a signed link. The consequences are written in ADR-007: better availability and independent scaling, paid for with more moving parts, at-least-once delivery that requires idempotent workers, and a status/notification UX.",
    interview: "Open every architecture answer with drivers, not boxes: 'the key qualities are availability of the main app during month-end peaks and a 2-minute delivery target; the constraint is a 30-second gateway timeout'. Then give the structure in one breath: modular monolith API with a Reports module, a queue, a separately scaled render worker, Postgres for state, the warehouse for reads, object storage for files. State the decision and its price: async means the user waits for an email, we need a status endpoint, duplicate delivery means idempotent workers keyed by export id, and we need queue-age alerts. Name what you rejected and why: raising the timeout ties up API threads and still fails the next bigger report. Strong candidates also say what they would not do yet, such as split Reports into its own microservice before a team or scaling need forces it, and they mention how the decision is recorded (an ADR) and checked (an SLO on time-to-file)."
  },
  tradeoffs: [
    "Sync vs async: a synchronous call is simpler and gives an immediate answer, but couples the caller to the callee's speed and uptime. Async decouples them and absorbs spikes, at the cost of eventual completion, a status UX and duplicate handling",
    "Fewer parts vs independent scaling: a queue and a worker add two things to deploy and monitor, but let rendering scale (and fail) separately from the API serving every dashboard",
    "Module boundaries vs convenience: calling a public interface or reacting to an event is slower to build than a quick SQL join into another module's tables, but it is the only thing that keeps teams from breaking each other",
    "Decide now vs defer: architecture decisions are expensive to reverse, so make the few that the quality drivers force today (async export) and defer the rest (microservices, a second region) until a real need appears",
    "Documentation vs speed: an ADR costs about 30 minutes; rediscovering why the queue exists in a year costs much more"
  ],
  facts: {
    problem: "Systems that work for one user in a demo and fall over, or become impossible to change, in production. Architecture is how you decide the shape up front from the qualities that matter, and how you explain that shape to the next engineer.",
    useWhen: "Starting a new system or feature that crosses components, any work that is slow, bursty or critical, when two teams touch the same data, before a migration, and in every senior engineering or architecture interview.",
    avoidWhen: "Do not draw a 12-service diagram for a two-person internal tool. Do not decide what you can safely defer, such as splitting into microservices before you know the boundaries.",
    numbers: "E.G. here: gateway timeout 30 s, render 40 s, confirmation within 1 s p95, file within 2 min p95, 8 worker pods ≈ 12 exports/min, warehouse query ≈ 8 s. An ADR is 1 page; a C4 container diagram is 5 to 12 boxes.",
    tools: "C4 model (Structurizr, diagrams as code), ADRs in the repo (adr-tools, MADR template), arc42 docs, queues (Amazon SQS, RabbitMQ, Azure Service Bus, Google Pub/Sub), OpenTelemetry traces.",
    failsHow: "Long work inside a request (timeouts, exhausted threads), modules reading each other's tables (silent breakage on schema change), one failing component taking everything down, and decisions nobody wrote down, so they get undone by accident."
  },
  layers: { client: ["user", "web"], edge: ["gw", "obs"], app: ["api", "auth", "reports", "billing"], async: ["queue", "worker", "mail"], data: ["appdb", "wh", "store"] },
  seqOrder: ["user", "web", "gw", "api", "auth", "reports", "billing", "appdb", "queue", "worker", "wh", "store", "mail", "obs"],
  zones: [
    { id: "clientz", x: 12, y: 18, w: 136, h: 470, label: "CLIENT", cls: "az" },
    { id: "edgez", x: 156, y: 18, w: 120, h: 470, label: "EDGE", cls: "region" },
    { id: "appz", x: 284, y: 18, w: 236, h: 470, label: "APP · MODULAR MONOLITH", cls: "region" },
    { id: "asyncz", x: 528, y: 18, w: 154, h: 470, label: "ASYNC", cls: "az" },
    { id: "dataz", x: 690, y: 18, w: 178, h: 470, label: "DATA", cls: "region" }
  ],
  nodes: [
    { id: "web", kind: "laptop", label: "Web app", short: "Web app", sub: "React SPA", x: 80, y: 250 },
    { id: "user", kind: "person", label: "Analyst", short: "Analyst", sub: "client company · Pune", x: 80, y: 420 },
    { id: "gw", kind: "gateway", label: "API gateway", short: "Gateway", sub: "TLS · 30 s timeout", x: 216, y: 150 },
    { id: "obs", kind: "lens", label: "Observability", short: "Observe", sub: "traces · logs · metrics", x: 216, y: 310 },
    { id: "api", kind: "fleet", label: "API layer", short: "API", sub: "3 pods", x: 350, y: 110 },
    { id: "auth", kind: "chip", label: "Auth module", short: "Auth", sub: "tenants · roles", x: 460, y: 110 },
    { id: "reports", kind: "doc", label: "Reports module", short: "Reports", sub: "export rules", x: 350, y: 280 },
    { id: "billing", kind: "scale", label: "Billing module", short: "Billing", sub: "charges per export", x: 460, y: 300 },
    { id: "queue", kind: "tray", label: "Job queue", short: "Queue", sub: "SQS · exports", x: 605, y: 110 },
    { id: "worker", kind: "rocket", label: "Render worker", short: "Worker", sub: "8 pods · ≈ 40 s / PDF", x: 605, y: 280 },
    { id: "mail", kind: "cloud", label: "Email service", short: "Email", sub: "third party · SES", x: 605, y: 420 },
    { id: "appdb", kind: "cylinder", label: "App DB", short: "App DB", sub: "Postgres · exports", x: 779, y: 110 },
    { id: "wh", kind: "lake", label: "Warehouse", short: "Warehouse", sub: "fact_sales · 2 B rows", x: 779, y: 280 },
    { id: "store", kind: "phone", label: "Object storage", short: "Files", sub: "S3 · signed links", x: 779, y: 420 }
  ],
  links: [
    { from: "user", to: "web" }, { from: "web", to: "gw" }, { from: "gw", to: "api" }, { from: "gw", to: "obs" },
    { from: "api", to: "auth" }, { from: "api", to: "reports" }, { from: "reports", to: "appdb" }, { from: "reports", to: "queue" },
    { from: "queue", to: "worker" }, { from: "worker", to: "wh" }, { from: "worker", to: "store" }, { from: "worker", to: "appdb" },
    { from: "worker", to: "mail" }, { from: "mail", to: "user" }, { from: "billing", to: "reports" }
  ],
  infoAt: [14, 508],
  load: { min: 1, max: 300, start: 36, unit: "exports / min" },
  loadModel: function (n, f) {
    var use = {}, id = f.id, fmt = window.COURSE.fmtDur;
    var base = 0.35;                                   /* E.G. normal dashboard traffic on the API pods */
    var wcap = 8 * 60 / 40;                            /* 8 workers × (60 s / 40 s) = 12 exports/min */
    use.wh = n * 8 / 60 / 16;                          /* 8 s per query, 16 concurrent slots */
    use.appdb = 0.08 + n * 0.0004;
    use.gw = 0.2 + n * 0.0006;
    if (id === "sync") {
      use.api = base + n * 40 / 60 / 150;              /* 150 threads, each held ≈ 40 s */
      return { use: use, ok: false,
        line1: "RENDER INSIDE THE REQUEST · EVERY EXPORT > 30 s TIMEOUT",
        line2: use.api >= 0.85 ? "E.G. API threads " + Math.round(use.api * 100) + "% held: dashboards slow down for all 400 client companies" :
          "Every export fails at 30 s even at low load, and each one holds an API thread for ≈ 40 s" };
    }
    use.api = base + n * 0.1 / 60 / 150;
    use.queue = Math.min(1.2, n / wcap * 0.5);
    if (id === "crash") {
      use.worker = null;
      return { use: use, ok: false,
        line1: "RENDER WORKERS DOWN · QUEUE GROWS " + n + " / MIN",
        line2: "API and dashboards unaffected (" + Math.round(use.api * 100) + "% busy). Exports wait in the queue and drain after the fix" };
    }
    use.worker = n / wcap;
    var over = use.worker >= 1 || use.wh >= 1;
    var wait = use.worker >= 1 ? (n - wcap) : 0;
    return { use: use, ok: !over && id !== "shared",
      line1: (id === "shared" ? "SHARED TABLES · BILLING READS REPORTS' SCHEMA" : "ASYNC EXPORT · 202 IN ≈ 100 ms") + " · E.G. FILE IN ≈ " + fmt(over ? 120000 + wait * 5000 : 42000),
      line2: id === "shared" ? "Load is fine. This failure is invisible here: it shows up on the invoice, not on a dashboard" :
        use.wh >= 1 ? "Warehouse is the bottleneck now: more workers only queue more queries. Cache month-end aggregates" :
        use.worker >= 1 ? "E.G. backlog grows ≈ " + Math.round(wait) + " exports/min past 8 workers' ≈ 12/min: autoscale on queue depth" :
        "E.G. healthy: API answers at once, workers render in the background at " + Math.round(use.worker * 100) + "% of capacity" };
  },
  steps: []
};
