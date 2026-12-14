/* ===== Module 1 steps 1-8 (part C). t is computed from ms. ===== */
(function () {
  var S = window.COURSE.modules.m1.steps;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 1, from: "user", to: "web", type: "req", at: 0, ms: 5, info: "Click 'Export PDF' · October revenue by region · tenant acme",
    caption: "An analyst at a client company clicks 'Export PDF' on the October revenue dashboard. Before any box is drawn, the architect wrote down what this click must achieve and how well.",
    why: "Architecture starts from quality requirements, not from technology. 'How fast, how reliable, under what load' decides the shape; the feature alone does not.",
    deep: "The feature ('export a PDF') is a functional requirement. The architecturally significant part is the quality-attribute scenario: source (an analyst), stimulus (requests an export of up to 2 billion rows), environment (month-end peak, about 20 exports a minute), artifact (the reports system), response (confirms the request, delivers the file), response measure (confirmation within 1 s p95, file within 2 minutes p95, zero effect on dashboard latency). Three numbers in that scenario conflict with a naive design: the render takes about 40 s, the gateway allows 30 s, and dashboards must not slow down.",
    say: "I start from the quality drivers: confirm within a second, file within two minutes, and month-end exports must not slow the dashboards everyone else is using.",
    tip: "Write the quality scenario before drawing boxes.",
    decode: {
      parts: [{ name: "Feature", share: 25, fields: [
        f("User story", "As an analyst, I export a dashboard as PDF to share with my CFO", "The functional requirement: what, not how well.")
      ] }, { name: "Quality scenario", share: 75, fields: [
        f("Source", "Analyst at a client company", "Who triggers it."),
        f("Stimulus", "Requests an export of up to 2 B rows", "What they do. Size matters: this is the worst case, not the demo case.", true),
        f("Environment", "Month-end peak, ≈ 20 exports/min", "Under which conditions it must hold.", true),
        f("Response", "Confirm the request; deliver the file", "What the system does."),
        f("Measure", "Confirm ≤ 1 s p95 · file ≤ 2 min p95 · dashboards unaffected", "The numbers you design and test against. Without them 'fast' means nothing.", true)
      ] }],
      raw: "QUALITY SCENARIO QS-04 · Export under peak load\nSource       analyst (client company)\nStimulus     export dashboard 'October revenue' as PDF (≤ 2 B rows)\nEnvironment  month-end peak, ~20 exports/min, 3,000 dashboard users online\nArtifact     InsightHub reports subsystem\nResponse     acknowledge request; deliver file; notify user\nMeasure      ack ≤ 1 s p95 · file ≤ 2 min p95 · dashboard p95 unchanged\nKnown limits gateway timeout 30 s · render ≈ 40 s (E.G.)"
    }
  });

  S.push({
    n: 2, from: "web", to: "gw", type: "req", ms: 40, info: "POST /api/v1/exports · HTTPS · Bearer token · Idempotency-Key",
    caption: "The web app sends one HTTPS request to the platform's single front door, the API gateway. This arrow is a connector: synchronous request and response.",
    why: "Every arrow in an architecture is a connector with a type. A synchronous connector means the caller waits, so the caller is coupled to the callee's speed and uptime.",
    deep: "Components are the boxes (things with a responsibility); connectors are the arrows (how they interact), and both deserve a label. Common connector types: synchronous request/response (HTTP/REST, gRPC), asynchronous messaging (queue: one consumer; topic: many subscribers), shared data store, file drop, and in-process calls. The web app sends an Idempotency-Key header so that if the network drops and it retries, the server can recognise the same export and not start two. This is the first of several places where the design assumes the network is unreliable.",
    say: "Every arrow gets a connector type. This one is synchronous HTTPS, so the browser waits, which is fine only because what it waits for is short.",
    tip: "Label each arrow: sync, async, or shared data.",
    decode: {
      parts: [{ name: "Request line", share: 30, fields: [
        f("Method + path", "POST /api/v1/exports", "Create a new export. POST, because it starts something."),
        f("Version", "/v1/", "The contract is versioned so clients do not break when it evolves.")
      ] }, { name: "Headers", share: 40, fields: [
        f("Authorization", "Bearer eyJhbGciOi…", "A signed token saying who the user is. Checked in step 4.", true),
        f("Idempotency-Key", "7f3c-…-a91e", "Same key on a retry means 'same request', so no duplicate export.", true)
      ] }, { name: "Body", share: 30, fields: [
        f("dashboard_id", "rev-by-region", "Which dashboard to export.", true),
        f("filters", "month = 2026-10", "What slice of data.", true),
        f("format", "pdf", "Output type.")
      ] }],
      raw: "POST /api/v1/exports HTTP/1.1\nHost: api.insighthub.example\nAuthorization: Bearer eyJhbGciOiJSUzI1NiJ9... (E.G.)\nIdempotency-Key: 7f3c2e10-5b8d-4d2a-9c61-0e4f3b77a91e\nContent-Type: application/json\n\n{ \"dashboard_id\": \"rev-by-region\",\n  \"filters\": { \"month\": \"2026-10\" },\n  \"format\": \"pdf\" }"
    }
  });

  S.push({
    n: 3, from: "gw", to: "api", type: "req", ms: 3, info: "TLS ends · rate limit OK · route /api/v1/exports → api pod 2 of 3",
    caption: "The gateway ends the encrypted connection, checks the rate limit, and routes the request to one of three API pods. It also starts a 30-second timer it will not extend.",
    why: "Cross-cutting concerns (TLS, rate limits, routing, timeouts) live in one edge component so every service does not reinvent them. The 30-second limit is a constraint the rest of the design must respect.",
    deep: "A constraint is a requirement you cannot negotiate away in this design: here the gateway's 30-second idle timeout is shared by every product team, and raising it would let one slow feature hold connections for everyone. Constraints narrow the option space just as much as quality attributes do. The gateway also stamps a trace id (traceparent header) so the request can be followed across every component later (step 9).",
    say: "The gateway's 30-second timeout is a constraint, not a knob: it protects everyone else, so the export has to fit inside it or leave the request path.",
    tip: "Constraints shape the design as much as goals.",
    decode: {
      parts: [{ name: "Edge checks", share: 50, fields: [
        f("TLS", "terminated at gateway", "Traffic inside the platform network uses its own mTLS (E.G.).", true),
        f("Rate limit", "tenant acme: 3 of 60 exports this hour", "Stops one tenant flooding the system.", true)
      ] }, { name: "Routing", share: 50, fields: [
        f("Route", "/api/v1/* → api service", "One front door, many backends."),
        f("Timeout", "30 s, fixed", "The constraint that forces the async decision in step 7."),
        f("traceparent", "00-4bf92f…-01", "Trace id carried through every hop.", true)
      ] }],
      raw: "# gateway route (E.G. Envoy-style config)\nroute:\n  match: { prefix: \"/api/v1/\" }\n  cluster: api\n  timeout: 30s          # platform-wide, owned by the platform team\nrate_limit:\n  key: tenant_id\n  exports_per_hour: 60\ntracing: { propagate: w3c-traceparent }"
    }
  });

  S.push({
    n: 4, from: "api", to: "auth", type: "req", ms: 4, info: "Verify token · tenant acme · role analyst · may export rev-by-region",
    caption: "The API layer asks the Auth module who this is, which client company they belong to, and whether they may export this dashboard. The answer is yes.",
    why: "Security is a quality attribute with its own component. Putting tenant and permission checks in one place means no feature can forget them.",
    deep: "InsightHub is multi-tenant: 400 client companies share one deployment, so the tenant id must come from the verified token, never from the request body or URL. The Auth module is a module inside the same deployable (an in-process call, about a millisecond), not a separate service. That is a deliberate choice: one deployable is simpler to run, and the module boundary still gives a single owner and a single interface (authorize(user, action, resource)).",
    say: "Tenant and permission come from the verified token through one Auth interface, so isolation between client companies is enforced in one place.",
    tip: "Tenant id comes from the token, never from the request.",
    decode: {
      parts: [{ name: "Token claims", share: 50, fields: [
        f("sub", "user 51207", "Who the user is.", true),
        f("tenant", "acme", "Which client company. Every query is filtered by this.", true),
        f("exp", "in 41 min", "Tokens expire, so a stolen one is useful only briefly.", true)
      ] }, { name: "Decision", share: 50, fields: [
        f("Call", "auth.authorize(user, 'export', 'rev-by-region')", "In-process call to the module's public interface."),
        f("Result", "ALLOW", "Role 'analyst' may export dashboards in its own tenant.")
      ] }],
      raw: "{ \"sub\": \"51207\", \"tenant\": \"acme\", \"roles\": [\"analyst\"],\n  \"iss\": \"https://auth.insighthub.example\", \"exp\": 1795093260 }   (E.G.)\n\nauth.authorize(user=51207, action=\"export\", resource=\"dashboard:rev-by-region\")\n→ ALLOW  (policy: analyst may export own-tenant dashboards)"
    }
  });

  S.push({
    n: 5, from: "api", to: "reports", type: "req", ms: 2, info: "Controller → ReportsService.request_export(tenant, dashboard, filters)",
    caption: "The controller in the API layer does not build SQL or PDFs. It hands the request to the Reports module, which owns every rule about exports.",
    why: "Layers and modules give each rule one home. The API layer translates HTTP; the Reports module decides; the data layer stores. Skipping a layer duplicates or loses rules.",
    deep: "Two ways of cutting the same code: horizontally into layers (presentation, application/domain, data access) and vertically into modules by business capability (Auth, Reports, Billing). A modular monolith uses both inside one deployable. The dependency rule: outer layers call inner ones, never the reverse, and modules call each other only through public interfaces. ReportsService.request_export checks the plan limit (acme's plan allows 2 B-row exports), validates filters, and decides sync or async. If the controller did any of that, the same rules would be copied into the mobile API next year.",
    say: "The controller only translates HTTP. Export rules live in the Reports module behind one interface, so every client gets the same behaviour.",
    tip: "One rule, one home: controllers translate, modules decide.",
    predict: { question: "The controller could query the warehouse and build the PDF itself in 20 lines. Why put the work behind ReportsService instead?",
      options: ["It runs faster that way", "So export rules (plan limits, filters, tenant checks) live in one module that every entry point reuses and one team owns", "Controllers are not allowed to use SQL"], answer: 1,
      explain: "It is not about speed. A module boundary gives a rule one owner and one implementation, so the web API, the mobile API and a scheduled export all behave the same, and changes happen in one place." },
    decode: {
      parts: [{ name: "Presentation layer", share: 35, fields: [
        f("ExportsController.create", "parse JSON, read tenant from token", "Speaks HTTP. Knows nothing about PDFs or SQL.")
      ] }, { name: "Reports module", share: 45, fields: [
        f("ReportsService.request_export", "public interface", "The only way into the module."),
        f("Rule", "plan limit: 2 B rows · ok", "Business rule, owned here.", true),
        f("Rule", "est. render 40 s > 1 s target → async", "The module decides how to run it.", true)
      ] }, { name: "Data layer", share: 20, fields: [
        f("ExportRepository", "private to Reports", "Other modules cannot reach these tables.")
      ] }],
      raw: "# api/exports_controller.py           (presentation layer)\ndef create(request):\n    body = ExportRequest.parse(request.json)\n    job = reports.request_export(request.user.tenant, body)\n    return Response(202, {\"export_id\": job.id,\n                          \"status_url\": f\"/api/v1/exports/{job.id}\"})\n\n# reports/service.py                   (Reports module, public)\ndef request_export(tenant, req):\n    plans.check_limit(tenant, req)       # business rule\n    job = repo.create(tenant, req, status=\"QUEUED\")\n    bus.publish(\"ExportRequested\", {\"export_id\": job.id})\n    return job"
    }
  });

  S.push({
    n: 6, from: "reports", to: "appdb", type: "write", ms: 6, info: "INSERT export 8841 · status QUEUED · idempotency key stored",
    caption: "The Reports module records the export in its own table in the App DB: who asked, for what, and that it is queued. This record is the single source of truth for its status.",
    why: "State must live somewhere durable before work is handed off. If anything crashes after this, the system still knows the export was requested.",
    deep: "Each module owns its tables: reports.exports belongs to Reports, and no other module reads or writes it directly (the What-breaks replay 'Billing reads Reports' tables' shows what happens when Billing does). The unique constraint on (tenant, idempotency_key) makes the browser's retry from step 2 safe: a second insert with the same key returns the existing export 8841 instead of creating a new one. In Module 6 you will see the outbox pattern, which makes 'insert the row and publish the message' atomic.",
    say: "The module writes the export record first, in a table it owns, with a unique idempotency key, so retries and crashes never create a duplicate or lose a request.",
    tip: "Durable state first, then hand off the work.",
    decode: {
      parts: [{ name: "Row", share: 60, fields: [
        f("id", "8841", "The export's identity from here on.", true),
        f("tenant_id", "acme", "Every row carries its tenant.", true),
        f("status", "QUEUED", "Will become RUNNING, then DONE or FAILED."),
        f("idempotency_key", "7f3c-…-a91e", "Unique per tenant: a retry finds the existing row.", true)
      ] }, { name: "Ownership", share: 40, fields: [
        f("Schema", "reports", "Owned by the Reports module and team."),
        f("Who may read it", "Reports only", "Others ask through ReportsService or listen for events.")
      ] }],
      raw: "INSERT INTO reports.exports\n  (id, tenant_id, dashboard_id, filters, format, status, idempotency_key, created_at)\nVALUES\n  (8841, 'acme', 'rev-by-region', '{\"month\":\"2026-10\"}', 'pdf', 'QUEUED',\n   '7f3c2e10-5b8d-4d2a-9c61-0e4f3b77a91e', now())\nON CONFLICT (tenant_id, idempotency_key) DO NOTHING\nRETURNING id;            -- 8841"
    }
  });

  S.push({
    n: 7, from: "reports", to: "queue", type: "hit", ms: 8, info: "Publish ExportRequested {export_id 8841} · ADR-007 async exports",
    caption: "Instead of rendering now, the Reports module drops a small message on the job queue: 'export 8841 needs doing'. This is the decision that makes the whole feature work.",
    why: "A 40-second job cannot fit a 30-second synchronous connector. Moving it behind a queue frees the request at once and lets rendering scale and fail on its own.",
    deep: "This is an architecture decision, so it is recorded as ADR-007 (see the raw view). Options considered: (1) render in the request and raise the timeout: rejected, it holds an API thread for 40 s, breaks the platform-wide constraint and fails the next larger report; (2) make rendering faster: helps, but a 2 B-row month-end report will always outgrow some limit; (3) request/acknowledge with a queue and a worker: chosen. The message carries only the export id, not the data, so it stays small and the worker always reads the latest state from the App DB. Queues usually deliver at least once, so the worker must be idempotent (step 10).",
    say: "Rendering takes longer than any request can live, so I acknowledge immediately and hand the job to a queue and a separately scaled worker. I recorded the options and the price in an ADR.",
    tip: "Long work leaves the request path.",
    predict: { question: "The render takes about 40 s and the gateway gives up at 30 s. What should the API return to the browser right now?",
      options: ["Nothing yet: keep the connection open until the PDF is ready", "202 Accepted with the export id and a status URL, then notify the user when the file is ready", "500 error, and ask the user to try a smaller report"], answer: 1,
      explain: "202 means 'accepted, not finished'. The browser gets an answer in milliseconds, can poll the status URL or wait for the email, and no API thread is held for 40 s. Keeping the connection open hits the 30 s timeout for every large export." },
    decode: {
      parts: [{ name: "Message", share: 40, fields: [
        f("type", "ExportRequested", "A command-like event: 'this needs doing'."),
        f("export_id", "8841", "Only the id: the worker reads details from the App DB.", true),
        f("trace", "4bf92f…", "The same trace id, so the async part joins the same trace.", true)
      ] }, { name: "Queue", share: 25, fields: [
        f("Delivery", "at least once", "A message may arrive twice: workers must handle that."),
        f("Visibility timeout", "15 min", "If a worker does not confirm in time, the message is redelivered.", true)
      ] }, { name: "Decision", share: 35, fields: [
        f("ADR-007", "Generate exports asynchronously", "The written record of why the queue exists."),
        f("Price", "more parts · eventual delivery · idempotency", "Every decision has consequences; write them down.")
      ] }],
      raw: "# message on queue 'exports' (E.G. SQS)\n{ \"type\": \"ExportRequested\", \"export_id\": 8841, \"tenant\": \"acme\",\n  \"traceparent\": \"00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01\" }\n\n# docs/adr/007-async-exports.md\nStatus:   Accepted · 2026-06-12\nContext:  exports take up to ~40 s (2 B rows); gateway timeout is 30 s,\n          platform-wide; month-end peaks ~20 exports/min must not slow dashboards.\nDecision: API records the export, publishes ExportRequested, returns 202 +\n          status URL. A separate render-worker deployment consumes the queue.\nRejected: raise timeout (holds threads, breaks constraint); faster render only.\nConsequences: + dashboards isolated, workers scale on queue depth\n          - two more components to run, status/notification UX,\n          - at-least-once delivery → idempotent worker keyed by export_id"
    }
  });

  S.push({
    n: 8, from: "gw", to: "web", type: "resp", ms: 30, info: "202 Accepted · export_id 8841 · status_url · total ≈ 98 ms",
    caption: "The browser hears back in under a tenth of a second: 'accepted, export 8841, here is where to check'. The app shows 'Preparing your PDF, we will email you'.",
    why: "Responsiveness is a quality the user feels. The user gets a truthful answer fast, and the slow part continues without holding anything open.",
    deep: "HTTP 202 Accepted means the request was valid and queued, not that it succeeded. A good asynchronous API returns a Location or status URL; GET /api/v1/exports/8841 returns QUEUED, RUNNING, DONE (with a download link) or FAILED (with a reason). The UI can poll every few seconds or rely on the email and an in-app notification. The total time on the request path is about 98 ms, far inside both the 1-second target and the 30-second constraint.",
    say: "We return 202 with a status URL in about 100 ms. The user sees progress, and nothing on the request path waits for the render.",
    tip: "202 = accepted, not done. Give a status URL.",
    decode: {
      parts: [{ name: "Status", share: 30, fields: [
        f("Code", "202 Accepted", "Valid and queued; the outcome comes later."),
        f("Time", "≈ 98 ms end to end", "Inside the 1 s p95 target from step 1.", true)
      ] }, { name: "Body", share: 45, fields: [
        f("export_id", "8841", "What the user and support can refer to.", true),
        f("status", "QUEUED", "Current state from the App DB."),
        f("status_url", "/api/v1/exports/8841", "Poll this for progress.")
      ] }, { name: "UX", share: 25, fields: [
        f("Message", "'Preparing your PDF, we will email you'", "The design includes what the user sees, not only servers.")
      ] }],
      raw: "HTTP/1.1 202 Accepted\nLocation: /api/v1/exports/8841\nContent-Type: application/json\n\n{ \"export_id\": 8841, \"status\": \"QUEUED\",\n  \"status_url\": \"/api/v1/exports/8841\" }\n\n# later: GET /api/v1/exports/8841\n{ \"status\": \"DONE\", \"download_url\": \"https://files…/8841.pdf?sig=…\" }"
    }
  });
})();
