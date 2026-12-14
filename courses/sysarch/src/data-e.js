/* ===== Module 1: failures, practice, mistakes, interview (part E) ===== */
(function () {
  var M = window.COURSE.modules.m1;

  M.failures = [
    { id: "none", label: "Healthy (async export, clean boundaries)", note: "" },
    { id: "sync", label: "Render inside the request", killNodes: ["queue", "worker"],
      note: "Rewind. There is no queue and no worker. The team took the quick path: ReportsService queries the warehouse and renders the PDF inside the API request, and asked the platform team to raise the gateway timeout. They said no.",
      fix: "Fix: move long work off the request path. Record the export, publish a message, return 202 with a status URL, and let a separately scaled worker do it (ADR-007). Rule of thumb: anything that can take more than a few seconds, or depends on data size, is a job, not a request. Slide Load to see API threads fill up and drag every dashboard down with them.",
      patch: {
        7: [
          { from: "reports", to: "wh", type: "req", ms: 8000, info: "No queue: the API thread itself runs the warehouse query · 8 s",
            caption: "The Reports module queries the warehouse directly, inside the user's request. The API thread serving this analyst waits 8 seconds doing nothing else.",
            why: "Every second of work inside a request is a second an API thread and a gateway connection are held.", tip: "Long work inside the request holds a thread." },
          { from: "reports", to: "store", type: "write", ms: 22000, info: "Rendering in the API pod… at t+30 s the PDF is about 70% done",
            caption: "Rendering starts in the API pod. At the 30-second mark it is still running, with about 9 seconds to go.",
            why: "The work (≈ 40 s) is longer than the connector allows (30 s). No code optimisation fixes a shape mismatch for the next, bigger report." },
          { from: "gw", to: "web", type: "fail", ms: 0, info: "504 Gateway Timeout at t+30 s · the render keeps running anyway",
            caption: "The gateway gives up and returns 504 to the browser. The API pod does not know and keeps rendering a PDF nobody will receive.",
            why: "Timeouts on the caller do not stop work on the callee. The system pays full cost for a failed answer." },
          { from: "web", to: "gw", type: "req", ms: 0, info: "Analyst clicks Export again → a second 40 s job, a second held thread",
            caption: "The analyst sees an error and clicks again. Now two renders run for one person. At month-end, dozens of analysts do the same.",
            why: "Retries on a failing synchronous path multiply the load exactly when the system is weakest." }
        ],
        8: null,
        9: { from: "gw", to: "obs", type: "fail", info: "Trace: 30.0 s 504 · API threads 82% busy · dashboard p95 1.2 s → 6 s",
             caption: "Observability shows the damage: exports fail 100% of the time, and because they hold API threads, every client company's dashboards slow down too.",
             why: "A slow synchronous dependency spreads: one feature's latency becomes everyone's latency." },
        10: null, 11: null, 12: null, 13: null, 14: null, 15: null
      } },
    { id: "shared", label: "Billing reads Reports' tables",
      note: "Rewind. Months ago Billing needed to charge for large exports. Instead of subscribing to ExportCompleted, a developer added a nightly SQL query straight into reports.exports: WHERE status = 'DONE'. It worked. This week, Reports release 2.14 renamed its internal status DONE to COMPLETED.",
      fix: "Fix: modules share contracts, not tables. Billing subscribes to the ExportCompleted event (or calls ReportsService.list_completed), and reports.exports becomes private, enforced by database permissions or schema ownership and an architecture test in CI. Add a consumer contract test so Reports learns before release if a change breaks a subscriber. This is 'coupling': a change in one place breaking another place that nobody listed as a dependency.",
      patch: {
        13: { from: "worker", to: "appdb", type: "write", ms: 5, info: "UPDATE export 8841 · status 'COMPLETED' (renamed in Reports 2.14) · event unchanged",
            caption: "The worker marks the export COMPLETED, the new name. Reports' own API, status URL and ExportCompleted event all still work: Reports kept every promise it had made.",
            why: "Reports only changed its private schema. From its side this was a safe, internal refactor." },
        15: [
          { from: "mail", to: "user", type: "resp", ms: 2500, info: "The analyst still gets the PDF · users see nothing wrong",
            caption: "From the analyst's side everything works. That is why this failure survives for weeks.",
            why: "Boundary violations rarely break the feature that caused them; they break a neighbour, later." },
          { from: "billing", to: "appdb", type: "fail", ms: 0, at: 54000000, info: "Billing's nightly SQL: WHERE status = 'DONE' → 0 rows for every export since 2.14",
            caption: "That night Billing's job reads Reports' table directly, finds no 'DONE' rows and charges nothing. No error, no alert: just a smaller number.",
            why: "Hidden coupling fails silently. Billing depended on a private detail that nobody had listed as a dependency.", tip: "Reading another module's tables is hidden coupling." },
          { from: "billing", to: "reports", type: "fail", ms: 0, info: "1 Dec invoice run: 0 export charges for ≈ 1,900 large exports · found by Finance",
            caption: "At month-end, Finance notices export revenue dropped to zero. Two teams spend two days finding a rename that each considered harmless.",
            why: "The cost of a boundary violation is paid by a different team, at a different time, in a different metric." }
        ]
      } },
    { id: "crash", label: "Render workers crash", killNodes: ["worker"],
      note: "Same healthy design, but today a client exports a 2,000-page report. The worker pod runs out of memory (limit 2 GB), is killed, restarts, receives the redelivered message and is killed again.",
      fix: "Fix: size worker memory for the largest allowed export, or cap and split huge exports; send a message to a dead-letter queue after 3 failed attempts and alert on it; alert on queue age, not only on errors; autoscale workers on queue depth. Notice what did NOT break: because rendering is behind a queue in its own deployable, the API and dashboards stayed healthy. That containment is what ADR-007 bought.",
      patch: {
        10: [
          { from: "queue", to: "worker", type: "fail", ms: 0, info: "Worker OOM-killed at 1.9 GB on a 2,000-page export · message not acked · crash-loop",
            caption: "Each worker that picks up the giant export runs out of memory and dies before acknowledging. The queue redelivers it, and the next worker dies too.",
            why: "One poison message can take down a whole worker pool if nothing limits retries." },
          { from: "web", to: "gw", type: "req", ms: 5000, info: "Analyst checks status: GET /exports/8841 → QUEUED · dashboards normal",
            caption: "Meanwhile the analyst opens the status page and sees 'queued'. Every other user's dashboards load normally.",
            why: "Asynchronous design contains failure: the broken part is isolated behind the queue." },
          { from: "gw", to: "obs", type: "fail", ms: 0, at: 600000, info: "Alert t+10 min: exports_queue_oldest_age_s > 600 · poison message → DLQ after 3 tries",
            caption: "After 10 minutes the queue-age alert fires. After 3 failed attempts the giant export moves to the dead-letter queue, and the other exports drain.",
            why: "Async failures are quiet: you must alert on age and dead letters, because nothing returns a 500.", tip: "Alert on queue age and dead letters." }
        ],
        11: null, 12: null, 13: null, 14: null, 15: null
      } }
  ];

  M.practice = [
    { level: "Easy", task: "Label each connector as synchronous, asynchronous, or shared data, and say which ones couple the caller to the callee in time: (a) the web app calls GET /dashboards/42; (b) a nightly dbt job reads tables that an ingestion tool wrote; (c) the API publishes ExportRequested to a queue; (d) Billing runs SQL on Reports' table; (e) the worker calls the email provider's HTTPS API.",
      hint1: "Ask: does the caller wait for an answer before carrying on? Does it talk through a message, or through someone else's storage?",
      hint2: "Two of them are shared data, even though one of them is 'just SQL'.",
      solution: "(a) sync, coupled in time · (b) shared data (tables as the interface), coupled by schema, not time · (c) async, not coupled in time · (d) shared data, coupled by private schema: a smell · (e) sync from the worker's point of view, coupled in time, but harmless because it sits inside an async job.",
      why: "Naming connector types is how you see coupling. Most surprises in production come from connectors nobody labelled." },
    { level: "Easy", task: "Rewrite this requirement as a quality-attribute scenario with all six parts: 'The daily sales dashboard must be reliable.'",
      hint1: "Source, stimulus, environment, artifact, response, response measure. Reliable against what event?",
      hint2: "Pick a concrete stimulus, such as the nightly load failing or a source arriving late, and a number.",
      solution: "Source: the nightly ingestion job. Stimulus: the sales source arrives 2 hours late or a load fails. Environment: normal weekday, 06:00 refresh. Artifact: the sales mart and dashboard. Response: the dashboard keeps yesterday's complete data with a visible 'data as of' banner, the pipeline retries and alerts the on-call. Measure: no partial data ever shown; fresh data by 08:00 on 99% of days; alert within 10 minutes of failure.",
      why: "Vague words like 'reliable' cannot be designed against. A scenario turns them into decisions and tests." },
    { level: "Medium", task: "Sketch a C4 container view, in text, of a BI stack you know (or this one: Postgres app DB, Fivetran-style ingestion, Snowflake, dbt, Power BI, business users). For each arrow, give the connector type. Then name the one quality attribute that most shapes it and one decision it forces.",
      hint1: "Containers are things that run or store data separately. People and external systems sit around them.",
      hint2: "Think about freshness, cost and the load on the production database.",
      solution: "[Business user] → [Power BI service] (HTTPS, sync) → [Snowflake] (SQL, sync, via import or DirectQuery). [App DB: Postgres] → [Ingestion tool] (CDC from the write-ahead log, async, near real time) → [Snowflake raw schema] (bulk load). [dbt] → [Snowflake] (SQL, scheduled batch). Driver: no analytics load on the production database (availability of the app). Decision forced: replicate by CDC into a warehouse, never point dashboards at production. Second driver: freshness (for example data ≤ 1 h old), which decides batch versus streaming.",
      why: "Being able to draw the containers and name the arrows of your own stack is the most useful architecture skill at work, and the first thing an architecture interview asks for." },
    { level: "Interview", task: "Interviewer: 'Our BI SaaS lets users export dashboards to PDF. Large exports time out. Design the fix.' Then the follow-up: 'Why not just raise the timeout to 5 minutes?'",
      hint1: "Start with drivers and constraints, then the structure, then the price of your decision.",
      hint2: "For the follow-up: what does a long-held request cost the rest of the system, and what happens with the next bigger report?",
      solution: "Drivers: confirm in under a second, file in under 2 minutes at month-end peak, dashboards unaffected; constraint: shared 30 s gateway timeout. Design: the API validates and records the export, publishes a message, returns 202 with a status URL; a separately deployed worker pool consumes the queue, queries the warehouse, renders, stores to object storage under a deterministic key, marks DONE, emits ExportCompleted and emails a signed link. Price: two more components, eventual delivery, at-least-once delivery so the worker is idempotent by export id, dead-letter queue and queue-age alerts. Follow-up: a 5-minute timeout holds an API thread and a gateway connection per export, so month-end peaks exhaust threads and slow every dashboard; retries multiply it; it changes a platform-wide constraint for one feature; and a 6-minute report breaks again. The timeout treats the symptom; async changes the shape.",
      why: "This is the classic 'long-running request' question. Interviewers score the drivers, the trade-off and the failure handling more than the boxes." },
    { level: "Debug", task: "After a release, Finance reports that export charges dropped to zero, but users get their PDFs and no errors were logged. The release notes say 'Reports: internal status values renamed'. Find the cause and propose a fix that prevents the whole class of bug.",
      hint1: "Who else depends on Reports' status values? How do they read them?",
      hint2: "Replay What breaks → 'Billing reads Reports' tables'.",
      solution: "Billing reads reports.exports directly with WHERE status = 'DONE', and the release renamed DONE to COMPLETED. Billing silently matches zero rows. Immediate fix: update Billing's query and re-run the invoice for the affected period. Class fix: Billing consumes the ExportCompleted event (or Reports' public interface), reports tables become private (schema permissions), an architecture test in CI fails if one module references another's tables, and a consumer contract test checks the event's shape before each Reports release.",
      why: "Silent cross-module breakage is the most expensive structural bug: no error, a different team pays, and it is found late." }
  ];

  M.mistakes = [
    { m: "Starting with technologies ('we'll use Kafka and Kubernetes') before stating quality drivers.", fix: "Write 2 to 3 quality scenarios with numbers first. Technologies are answers; you need the questions." },
    { m: "Unlabelled arrows on diagrams.", fix: "Label every arrow with what flows and how: 'HTTPS/JSON, sync', 'ExportRequested, async'." },
    { m: "Doing long or size-dependent work inside a request, then raising timeouts.", fix: "If it can take more than a few seconds, make it a job: record, queue, 202, worker, notify." },
    { m: "One module reading or writing another module's tables 'just for this report'.", fix: "Use the module's public interface or its events. Make tables private and test the rule in CI." },
    { m: "Assuming a queue delivers exactly once.", fix: "Design for at-least-once: idempotent consumers keyed by a business id, deterministic output names." },
    { m: "Splitting into microservices to 'be scalable' before boundaries are known.", fix: "Start with a modular monolith with strict module boundaries; extract a service when a team or scaling need forces it (Modules 2 and 3)." },
    { m: "Decisions that live only in someone's head or a chat thread.", fix: "One ADR per significant decision: context, decision, rejected options, consequences." },
    { m: "Only alerting on errors in async parts.", fix: "Alert on queue age, backlog and dead letters; async failures do not return 500s." }
  ];

  M.daily = [
    { p: "A Power BI or Tableau dashboard times out on 'export all data'.", fix: "Same shape as this module: move large exports to a scheduled or background job that writes a file to storage and notifies, instead of running them live." },
    { p: "A data team's dbt models read tables owned by the app team's schema, and break when the app ships.", fix: "Agree a contract: the app publishes CDC or a documented view as its interface; dbt reads only that, with data contract tests in CI." },
    { p: "Nobody remembers why the pipeline runs at 05:30 and not hourly.", fix: "Write the ADR now: context (source freeze, cost), decision, consequences. It takes 20 minutes and ends the argument." }
  ];

  M.spoken60 = "When I design something like PDF export for a BI platform, I start with the drivers. Users want a confirmation in under a second and the file within about two minutes, month-end peaks must not slow everyone's dashboards, and there is a 30-second gateway timeout I can't change. The render takes about 40 seconds, so the work can't live in the request. The API records the export in the Reports module's table, publishes a message to a queue and returns 202 with a status URL. A separate worker deployment consumes the queue, queries the warehouse, renders, stores the file in object storage under a fixed key, marks it done, publishes ExportCompleted and emails a signed link. The price is two more components, eventual delivery and at-least-once messages, so the worker is idempotent by export id, with a dead-letter queue and alerts on queue age. I'd keep it a modular monolith plus a worker, not microservices, and I'd write the decision down as an ADR.";

  M.interview = [
    { q: "What is software architecture, in your own words?",
      a: "It's the set of significant decisions about a system's structure: what the parts are, what each is responsible for, how they communicate, where they run, and why. 'Significant' means expensive to change later, so a framework for date formatting isn't architecture, but choosing sync versus async for exports, or which module owns which data, is. Those decisions are driven mostly by quality attributes, such as availability, performance, security and how easily teams can change things, rather than by features, because almost any structure can deliver a feature but only some deliver it at the right quality.",
      followUp: "Who should make those decisions? (Whoever owns the consequences, usually the team with an architect or senior engineer facilitating. Record them as ADRs so they're reviewable and reversible on purpose.)" },
    { q: "What is a quality attribute scenario and why bother?",
      a: "It turns a vague 'should be fast' or 'should be reliable' into something you can design and test: a source, a stimulus, the environment, the artifact, the response and a measurable response measure. For exports: an analyst requests a 2-billion-row export at month-end peak; the system acknowledges within one second p95 and delivers within two minutes p95, with no effect on dashboard latency. Once it has numbers I can see that a 40-second render can't be synchronous behind a 30-second timeout, so the scenario actually chose the architecture.",
      followUp: "Which qualities usually conflict? (Performance vs security checks, availability vs consistency, modifiability vs raw performance, cost vs almost everything. Name the conflict and which side the business picked.)" },
    { q: "When would you make a call asynchronous instead of synchronous?",
      a: "When the work is slow or size-dependent, when the caller doesn't need the result to continue, when load is bursty and I want a buffer, or when the callee is flaky and I don't want its failures to spread. I'd keep it synchronous when the user needs the answer now and it's fast, like loading a dashboard. Async costs something: a status UX, eventual results, at-least-once delivery so consumers must be idempotent, and monitoring of queue age and dead letters.",
      followUp: "How does the user know it's done? (A 202 with a status URL to poll, plus a push: email, in-app notification or a webhook.)",
      trap: "Trap: saying 'async is always better because it scales'. It adds parts and makes failures quieter; choose it for a reason you can name." },
    { q: "Two modules need the same data. One option is to let the second module read the first one's tables. What do you do?",
      a: "I avoid it. Reading another module's tables couples you to its private schema, so a harmless internal rename breaks you silently, and often a different team finds out weeks later on a report. Instead, the owner exposes the data through a public interface or publishes events like ExportCompleted, and the consumer builds what it needs. I'd enforce it with schema permissions and an architecture test in CI. In a data platform the same idea is a data contract: a documented view or CDC stream instead of raw app tables.",
      followUp: "Isn't that slower to build? (Yes, a little. It buys independent change, which is the main thing architecture is for once more than one team works on a system.)" },
    { q: "What is an ADR and what goes in one?",
      a: "An architecture decision record: a short document, usually one page in the repo, for each significant decision. It has the context and forces, the decision, the options rejected and why, and the consequences, good and bad, plus a status such as proposed, accepted or superseded. It exists so the next engineer, or me in a year, knows why the queue is there before deleting it. I'd write one for async exports with the rejected 'raise the timeout' option and the idempotency consequence spelled out.",
      followUp: "Do you ever edit an old ADR? (Not the decision. You write a new ADR that supersedes it and link both, so the history stays honest.)" },
    { q: "Walk me through a C4 diagram of a system you know.",
      a: "Level one, context: the system as one box, the people who use it and the external systems around it, such as the identity provider and email service. Level two, containers: the separately running or storing things, for example web app, API, worker, queue, Postgres, warehouse and object storage, with each arrow labelled with protocol and sync or async. Level three, components inside one container, like the Auth, Reports and Billing modules. I rarely draw level four, the code, because the IDE shows it. For most conversations context and containers are enough.",
      followUp: "What's the most common mistake on these diagrams? (Unlabelled arrows and mixing levels, so a database table sits next to a whole external company.)",
      trap: "Trap: drawing boxes for technologies ('Kafka', 'Kubernetes') instead of responsibilities. Name what the box does, then what it runs on." }
  ];
})();
