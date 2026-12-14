/* ===== Module 1 steps 9-15 (part D) ===== */
(function () {
  var S = window.COURSE.modules.m1.steps;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 9, from: "gw", to: "obs", type: "hit", ms: 2, info: "Trace span closed: POST /exports 202 in 98 ms · 5 spans · log + metric",
    caption: "The gateway closes its part of the trace and ships a log line and a latency metric to the observability stack. The same trace id will continue in the worker.",
    why: "You cannot run what you cannot see. Observability is a quality attribute you design in: one trace id across sync and async parts lets you answer 'where did export 8841 spend its time?'.",
    deep: "Three signals: logs (what happened, as structured events), metrics (numbers over time: p95 latency, error rate, queue depth, queue age) and traces (one request's path across components as nested spans). The trace here has spans for gateway, API, auth, reports and the DB insert. Because the trace id was copied into the queue message in step 7, the worker's spans join the same trace even though they run seconds later in a different process. The quality scenario's measures (ack ≤ 1 s, file ≤ 2 min) become SLOs that alert from these metrics.",
    say: "I propagate one trace id through the queue so a single trace shows the whole export, and I turn the quality targets into SLOs on ack latency, time-to-file and queue age.",
    tip: "Design observability in: one trace id across sync and async.",
    decode: {
      parts: [{ name: "Trace", share: 55, fields: [
        f("gateway", "98 ms", "The whole request path.", true),
        f("api · auth.authorize", "4 ms", "In-process module call.", true),
        f("reports · insert export", "6 ms", "Durable state written.", true),
        f("reports · publish", "8 ms", "Message handed to the queue.", true)
      ] }, { name: "Signals", share: 45, fields: [
        f("Metric", "export_ack_latency_ms p95", "Checks the 1 s target."),
        f("Metric", "exports_queue_oldest_age_s", "The early warning if workers stall (What breaks: worker crash)."),
        f("Log", "export.requested id=8841 tenant=acme", "Structured, searchable.", true)
      ] }],
      raw: "trace 4bf92f3577b34da6a3ce929d0e0e4736  (E.G.)\n├─ gateway POST /api/v1/exports            98 ms  202\n│  └─ api ExportsController.create           61 ms\n│     ├─ auth.authorize                       4 ms\n│     ├─ reports.request_export              18 ms\n│     │  ├─ db INSERT reports.exports         6 ms\n│     │  └─ queue publish ExportRequested     8 ms\n└─ (continues in render-worker, step 10)\n\n{\"level\":\"info\",\"event\":\"export.requested\",\"export_id\":8841,\"tenant\":\"acme\"}"
    }
  });

  S.push({
    n: 10, from: "queue", to: "worker", type: "hit", ms: 1200, info: "Worker pod 5 of 8 receives 8841 after 1.2 s in the queue · status → RUNNING",
    caption: "One of eight render-worker pods picks up the message 1.2 seconds later and marks the export RUNNING. The worker is a separate deployable that scales on its own.",
    why: "The deployment view is part of the architecture. Rendering runs in its own processes, so a spike in exports adds worker pods, not API pods, and a crash here does not touch dashboards.",
    deep: "Same codebase, different deployable: the render worker uses the Reports module's code but runs as its own container image and scaling group (scale on queue depth, for example one pod per 2 waiting messages, between 2 and 30 pods, E.G.). It first checks the export row: if status is already DONE, it acknowledges and skips, which makes duplicates harmless (idempotency). It acknowledges (deletes) the message only after the file is stored and the row updated, so a crash mid-render means the message reappears after the visibility timeout and another pod retries.",
    say: "The worker is its own deployable that scales on queue depth. It is idempotent by export id and only acknowledges after the work is durable, so crashes cause a retry, not a loss.",
    tip: "Ack after the work is durable; skip if already done.",
    predict: { question: "Pod 5 crashes halfway through rendering 8841, before it acknowledges the message. What happens?",
      options: ["The export is lost and the user never hears back", "After the visibility timeout the queue redelivers the message, another pod checks the row and renders it", "The API pod that took the request retries it"], answer: 1,
      explain: "Unacknowledged messages come back. That is at-least-once delivery. Because the worker checks the export's status first and writes the file under a fixed key, a second attempt is safe. The API is long finished; it no longer holds anything." },
    decode: {
      parts: [{ name: "Delivery", share: 40, fields: [
        f("Queue wait", "1.2 s", "Time between publish and pickup. A rising wait means too few workers.", true),
        f("Receive count", "1", "Goes to 2, 3 on retries; after 3 the message moves to a dead-letter queue.", true)
      ] }, { name: "Worker", share: 60, fields: [
        f("Deployment", "render-worker · 8 pods (2 to 30 autoscaled)", "Separate from the 3 API pods.", true),
        f("Idempotency check", "status QUEUED → RUNNING", "If it were already DONE, skip and ack."),
        f("Ack rule", "only after file stored and row updated", "Crash before that = safe retry.")
      ] }],
      raw: "# render-worker loop (simplified)\nfor msg in queue.receive(\"exports\", wait=20):\n    job = repo.get(msg.export_id)\n    if job.status == \"DONE\":        # duplicate delivery\n        msg.ack(); continue\n    repo.set_status(job.id, \"RUNNING\")\n    pdf = render(job)               # steps 11-12\n    store.put(f\"{job.tenant}/{job.id}.pdf\", pdf)\n    repo.set_done(job.id)\n    msg.ack()                       # only now is the message deleted"
    }
  });

  S.push({
    n: 11, from: "worker", to: "wh", type: "req", ms: 8000, info: "SELECT region, SUM(revenue) … month 2026-10 · tenant acme · 3.1 GB scanned · 8 s",
    caption: "The worker asks the warehouse for October revenue by region for this client company. The warehouse scans about 3 GB of a 2-billion-row fact table in 8 seconds.",
    why: "Different jobs, different stores. Heavy analytical reads go to the warehouse, built for scans; the App DB stays small and fast for transactional state.",
    deep: "Choosing the data store per need is an architectural decision: the App DB (Postgres) handles small, frequent, transactional reads and writes such as export status; the warehouse (columnar, for example BigQuery, Snowflake or Redshift) handles big scans and aggregates. Running this query on the App DB would compete with every user's dashboard metadata; running export status updates on the warehouse would be slow and costly. The worker also passes the tenant filter: isolation is enforced in the query, not only at the gateway.",
    say: "Analytical reads go to the warehouse and transactional state stays in Postgres, so a heavy export cannot slow the operational database.",
    tip: "Pick each store for its access pattern.",
    decode: {
      parts: [{ name: "Query", share: 55, fields: [
        f("Table", "fact_sales (2 B rows)", "Columnar, partitioned by month.", true),
        f("Filter", "tenant_id = 'acme' AND month = '2026-10'", "Tenant filter on every query; partition pruning keeps it to one month."),
        f("Output", "38 rows (one per region)", "Big input, small result.", true)
      ] }, { name: "Cost", share: 45, fields: [
        f("Scanned", "3.1 GB", "What the warehouse bills or spends slots on.", true),
        f("Time", "8 s", "Fine in a worker; far too long inside a request.", true)
      ] }],
      raw: "SELECT region,\n       SUM(net_revenue) AS revenue,\n       COUNT(DISTINCT order_id) AS orders\nFROM   analytics.fact_sales\nWHERE  tenant_id = 'acme'\n  AND  order_month = DATE '2026-10-01'\nGROUP  BY region\nORDER  BY revenue DESC;\n\n-- 38 rows · 3.1 GB processed · 8.0 s   (E.G.)"
    }
  });

  S.push({
    n: 12, from: "worker", to: "store", type: "write", ms: 31000, info: "Render 14-page PDF (31 s) · PUT acme/8841.pdf · 2.4 MB",
    caption: "The worker renders the 14-page PDF, which takes about 31 seconds, and uploads the 2.4 MB file to object storage under a fixed name.",
    why: "Large files belong in object storage, not in the database or the queue. A fixed key (tenant/export id) also makes a retry overwrite the same file instead of creating a second one.",
    deep: "Object storage (S3, Azure Blob, GCS) is cheap, durable and serves files directly through time-limited signed URLs, so file downloads never pass through your API. Putting a 2.4 MB blob in Postgres would bloat backups; putting it in the queue would exceed message limits (SQS allows up to 1 MiB per message as of 2025, E.G., check current limits). The deterministic key acme/8841.pdf is the second half of idempotency: re-running the job produces the same object, not a duplicate. A lifecycle rule deletes exports after 30 days, which is also a privacy decision.",
    say: "Files go to object storage under a deterministic key, so retries overwrite rather than duplicate, and users download directly by signed URL.",
    tip: "Blobs to object storage, under a deterministic key.",
    decode: {
      parts: [{ name: "Render", share: 40, fields: [
        f("Pages", "14", "Charts plus a table per region.", true),
        f("Time", "31 s", "The bulk of the 40 s. Too long for any request.", true)
      ] }, { name: "Object", share: 60, fields: [
        f("Key", "exports/acme/8841.pdf", "Tenant prefix plus export id: deterministic."),
        f("Size", "2.4 MB", "Too big for a queue message or a DB row.", true),
        f("Lifecycle", "delete after 30 days", "Storage cost and data retention in one rule.", true)
      ] }],
      raw: "PUT /exports/acme/8841.pdf HTTP/1.1\nHost: insighthub-exports.s3.example\nContent-Type: application/pdf\nContent-Length: 2516582\nx-amz-server-side-encryption: aws:kms\n\n# bucket lifecycle (E.G.)\n{ \"Rules\": [{ \"Filter\": {\"Prefix\": \"exports/\"},\n             \"Expiration\": {\"Days\": 30}, \"Status\": \"Enabled\" }] }"
    }
  });

  S.push({
    n: 13, from: "worker", to: "appdb", type: "write", ms: 5, info: "UPDATE export 8841 · status DONE · file key · finished_at · publish ExportCompleted",
    caption: "The worker marks export 8841 DONE with the file's location, and announces ExportCompleted. Only now does it acknowledge the queue message.",
    why: "Other parts of the system learn about the result through the module's status and its event, not by peeking at its tables. That keeps the module free to change its schema.",
    deep: "ExportCompleted is a domain event: a fact that happened, published for anyone interested. Billing subscribes to it to charge for large exports; the in-app notification bell could too. This is how modules stay loosely coupled: Billing depends on the event's documented shape (export_id, tenant, rows, finished_at), not on the reports.exports table. The What-breaks replay 'Billing reads Reports' tables' shows the alternative. The status URL from step 8 now returns DONE with a signed download link.",
    say: "Completion is published as an ExportCompleted event, so Billing and notifications react to a contract instead of reading Reports' private tables.",
    tip: "Share facts as events, not tables.",
    decode: {
      parts: [{ name: "Update", share: 45, fields: [
        f("status", "RUNNING → DONE", "The status URL now reports DONE."),
        f("file_key", "exports/acme/8841.pdf", "Where the file is."),
        f("finished_at", "t+40.3 s", "Feeds the time-to-file SLO.", true)
      ] }, { name: "Event", share: 55, fields: [
        f("type", "ExportCompleted", "A fact, in past tense."),
        f("Subscribers", "Billing, notifications", "Reports does not need to know who listens."),
        f("Contract", "export_id, tenant, rows_scanned, finished_at", "Documented and versioned like an API.")
      ] }],
      raw: "UPDATE reports.exports\nSET    status = 'DONE', file_key = 'exports/acme/8841.pdf', finished_at = now()\nWHERE  id = 8841 AND status = 'RUNNING';\n\n# topic 'reports.events'\n{ \"type\": \"ExportCompleted\", \"version\": 1, \"export_id\": 8841,\n  \"tenant\": \"acme\", \"rows_scanned\": 61234567, \"finished_at\": \"2026-11-19T10:21:40Z\" }"
    }
  });

  S.push({
    n: 14, from: "worker", to: "mail", type: "hit", ms: 300, info: "Send 'Your export is ready' · signed link valid 24 h · via email provider",
    caption: "The worker asks a third-party email service to send the analyst a message with a download link that works for 24 hours.",
    why: "External systems are part of the architecture too. Calling them from the worker, not the API, means a slow or failing email provider delays a notification, not a user's request.",
    deep: "The C4 context diagram shows InsightHub, its users, and the external systems it depends on: the email provider, the identity provider, the cloud's object storage. Each external dependency is a risk to a quality attribute: if the email provider is down, the worker retries with backoff and the in-app status still shows DONE, so the user is not stuck. The link is a signed URL: anyone holding it can download the file until it expires, so 24 hours is a deliberate security trade-off against convenience.",
    say: "Third-party calls sit in the async path with retries, and the signed link expires in 24 hours, which balances convenience against leaking a file.",
    tip: "Put flaky external calls where a delay is harmless.",
    decode: {
      parts: [{ name: "Email", share: 50, fields: [
        f("To", "analyst's work address", "From the user profile, never from the request.", true),
        f("Subject", "Your export 'Revenue by region · Oct 2026' is ready", "Plain and specific.", true)
      ] }, { name: "Link", share: 50, fields: [
        f("Signed URL", "…/8841.pdf?X-Amz-Expires=86400&X-Amz-Signature=…", "Works without logging in, until it expires.", true),
        f("Expiry", "24 h", "Security vs convenience, decided on purpose.", true)
      ] }],
      raw: "POST /v2/email/outbound-emails   (E.G. provider API)\n{ \"to\": \"[analyst@acme.example]\",\n  \"subject\": \"Your export 'Revenue by region · Oct 2026' is ready\",\n  \"body\": \"Download (valid 24 h): https://insighthub-exports.s3.example/exports/acme/8841.pdf?X-Amz-Expires=86400&X-Amz-Signature=…\" }\n\nretry policy: 5 attempts, exponential backoff 2 s → 32 s"
    }
  });

  S.push({
    n: 15, from: "mail", to: "user", type: "resp", ms: 2500, info: "Email arrives at t+43 s · PDF downloads from object storage · QS-04 met",
    caption: "About 43 seconds after the click, the analyst gets the email and opens the PDF. The confirmation took 98 ms and the file under a minute, so the quality scenario from step 1 is met.",
    why: "Close the loop: the design is judged against the measures you wrote first, not against how elegant the diagram looks.",
    deep: "Check each measure: ack 98 ms (target ≤ 1 s p95), file 43 s (target ≤ 2 min p95), dashboard latency unaffected because no API thread was held. The whole flow, drawn at C4 container level, has 9 containers (web app, gateway, API, worker, queue, App DB, warehouse, object storage, email service) and 3 modules inside the API. That container diagram plus ADR-007 is what a new engineer reads on day one. Use the Load slider to see when the 8 workers (≈ 12 exports/min) become the bottleneck, and the What-breaks menu to see the three ways this design commonly goes wrong.",
    say: "Measured against the scenario: ack in about 100 ms, file in under a minute, dashboards untouched. The container diagram and the ADR explain why it is shaped this way.",
    tip: "Judge the design against the scenario's numbers.",
    decode: {
      parts: [{ name: "Scenario check", share: 55, fields: [
        f("Ack", "98 ms vs ≤ 1 s", "Met.", true),
        f("File", "43 s vs ≤ 2 min", "Met, with room for month-end growth.", true),
        f("Dashboards", "p95 unchanged", "Met: the render never used an API thread.", true)
      ] }, { name: "C4 container view", share: 45, fields: [
        f("People", "Analyst", "Who uses it."),
        f("Containers", "9", "Separately running things: apps, stores, queues."),
        f("Components in API", "Auth · Reports · Billing", "Modules inside one deployable.")
      ] }],
      raw: "C4 · CONTAINER VIEW · InsightHub exports\n[Person] Analyst ──uses──▶ [Web app: React SPA]\n[Web app] ──HTTPS/JSON──▶ [API gateway] ──HTTP──▶ [API: modular monolith]\n[API] ──SQL──▶ [App DB: Postgres]          (reports.exports)\n[API] ──publishes ExportRequested──▶ [Queue: SQS]\n[Queue] ──delivers──▶ [Render worker]\n[Render worker] ──SQL──▶ [Warehouse]  ──PUT──▶ [Object storage]\n[Render worker] ──HTTPS──▶ [Email service: external] ──email──▶ Analyst\nDecisions: ADR-007 async exports · ADR-003 modular monolith"
    }
  });
})();
