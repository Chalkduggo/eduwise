/* ===== Session 0 steps 8-14 (part D) ===== */
(function () {
  var S = window.COURSE.modules.s0.steps, H = 3600000, D = 86400000;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 8, from: "ci", to: "sec", type: "hit", ms: 3 * 60000, info: "Dependency + secret scan: 0 critical",
    caption: "The same pipeline scans the code and its libraries for known vulnerabilities and for passwords or keys accidentally written into the code. Nothing critical is found.",
    why: "Security is the locks and fire code. Checking on every change ('shift left') is far cheaper than finding a leak after release.",
    deep: "Dependency scanning compares your libraries against public vulnerability databases (CVEs, Common Vulnerabilities and Exposures). Secret scanning looks for things like API keys and passwords. Security engineers set the rules and review risky changes; the pipeline enforces them automatically. This is DevSecOps (Session 9).",
    say: "Security checks run in the pipeline and can block a merge, so nobody has to remember them.",
    tip: "Secure: automated scans on every change.",
    decode: {
      parts: [{ name: "Role", share: 35, fields: [
        f("Security engineer", "sets rules, reviews risk", "Access control, secrets, vulnerability management, compliance."),
        f("Restaurant", "locks, fire code, food safety", "Rules that must hold on every shift, not checked once a year.")
      ] }, { name: "Results", share: 65, fields: [
        f("Dependencies", "212 scanned · 0 critical · 1 low", "A low finding can be fixed later; a critical one blocks the merge.", true),
        f("Secrets", "0 found", "No passwords or keys in the code. Good: they belong in a secret store."),
        f("Tools", "Dependabot, CodeQL, Trivy, gitleaks", "Common free scanners. Session 9 uses them.")
      ] }],
      raw: "Dependency review: 212 packages\n  critical 0  high 0  medium 0  low 1 (urllib3 dev-only)\nSecret scanning: no secrets detected\nStatus: PASSED"
    }
  });

  S.push({
    n: 9, from: "ci", to: "prod", type: "hit", ms: 8 * 60000, info: "Merged → rolling deploy to production",
    caption: "A teammate approves the pull request and it is merged. The pipeline releases the exact image it tested and deploys it to production one container at a time, so the app never goes down.",
    why: "Releasing the same tested package, automatically, removes the manual steps where most deploy failures used to come from.",
    deep: "RELEASE means a version is approved and available; DEPLOY means it is installed where users can reach it. Continuous Delivery: every merge is ready to deploy with one click. Continuous Deployment: it deploys automatically. A rolling deploy replaces old copies with new ones gradually; blue-green and canary are alternatives (Session 4). Production is the live environment real users hit.",
    say: "I deploy the artifact that passed CI, never a rebuild, and I can roll back to the previous image in minutes.",
    tip: "Release + Deploy: the tested image goes live with no downtime.",
    predict: { question: "Production runs 3 copies (containers) of the app. What is the safest way to switch them to the new version?",
      options: ["Stop all 3, then start 3 new ones", "Replace them one at a time, checking each new one is healthy before the next", "Edit the code directly on the production servers"], answer: 1,
      explain: "A rolling deploy keeps some copies serving users at all times and stops if a new copy is unhealthy. Stopping everything causes downtime; editing live servers is untested, untracked and impossible to repeat or undo." },
    decode: {
      parts: [{ name: "Release", share: 40, fields: [
        f("Version", "v2.31.0 · image dataflow:a41f9c2", "Same image as staging. Tag ties it to the exact commit.", true),
        f("Approval", "1 reviewer + all checks green", "The rule that protects main.")
      ] }, { name: "Deploy", share: 60, fields: [
        f("Strategy", "rolling, 1 of 3 at a time", "Always at least 2 copies serving.", true),
        f("Health check", "GET /healthz → 200", "The new copy must answer 'I am OK' before traffic moves.", true),
        f("Rollback", "redeploy v2.30.4 (~2 min)", "Undo button. Fast rollback makes frequent deploys safe.", true)
      ] }],
      raw: "deploy dataflow v2.31.0 (a41f9c2) -> prod\n[1/3] new container healthy, old stopped\n[2/3] new container healthy, old stopped\n[3/3] new container healthy, old stopped\nrollout complete in 7m52s · downtime 0s"
    }
  });

  S.push({
    n: 10, from: "prod", to: "db", type: "write", at: 3 * D - 4 * H, ms: 252000, info: "06:00 IST: ETL job runs, writes report rows",
    caption: "Thursday 06:00 IST: the scheduler starts StreamCo's job. It reads yesterday's 1.8 million play events, computes minutes per region and writes 36 result rows to the database.",
    why: "Operate is where software earns its keep. The kitchen is cooking from the pantry; the building (servers, network, scheduler) has to just work.",
    deep: "OPERATE covers running the system: servers or containers, scaling, backups, patching, capacity, cost. Here the job runs inside production, reading and writing the database (Postgres, an open-source relational database). Ops work used to be manual; DevOps makes it automated and shared with developers.",
    say: "Operations work is automated and owned by the team that built the service, with a platform team providing the paved road.",
    tip: "Operate: the job runs on schedule in production.",
    decode: {
      parts: [{ name: "Job run", share: 60, fields: [
        f("Job", "watch_time_by_region · tenant 17", "One run per tenant keeps data separate.", true),
        f("Read", "1.8M rows from raw.play_events", "Yesterday's events only.", true),
        f("Write", "36 rows to mart.watch_time_by_region", "One per region.", true),
        f("Duration", "4 min 12 s", "Monitoring will record this to spot slow-downs.", true)
      ] }, { name: "Restaurant", share: 40, fields: [
        f("Analogy", "breakfast service starts at 6", "Cooks take ingredients from the pantry. Power, gas and fridges are DevOps's job to keep running.")
      ] }],
      raw: "2026-11-20T06:00:00+05:30 job=watch_time_by_region tenant=17 status=started\n2026-11-20T06:04:12+05:30 job=watch_time_by_region tenant=17 rows_in=1803344 rows_out=36 status=success"
    }
  });

  S.push({
    n: 11, from: "prod", to: "users", type: "resp", ms: 60000, info: "Report emailed 06:05 IST",
    caption: "The report reaches StreamCo's inbox at 06:05, ten minutes before the promised deadline. The customer's need from Monday is met on Thursday.",
    why: "This is the only step the customer cares about. Lead time (request to running feature) was about 3 days, not 3 months.",
    deep: "Lead time for changes (a DORA metric) is usually measured from commit to production; here commit to deploy was about 1 day. Customers feel the whole time from request, which is why planning and small tickets matter too.",
    say: "I connect delivery speed to the customer: we shipped a requested report in three days with zero downtime.",
    tip: "Value delivered to the user.",
    decode: {
      parts: [{ name: "Delivery", share: 60, fields: [
        f("Sent", "06:05:03 IST", "Deadline was 06:15.", true),
        f("To", "analytics@streamco.example", "Only StreamCo's own address and data.", true)
      ] }, { name: "Restaurant", share: 40, fields: [
        f("Analogy", "the dish reaches the table hot", "Everything before this was so this moment works.")
      ] }],
      raw: "To: analytics@streamco.example\nSubject: Daily watch-time by region · 19 Nov 2026\n\nWest Bengal   412,880 min\nMaharashtra   389,104 min\n... (36 regions)"
    }
  });

  S.push({
    n: 12, from: "prod", to: "mon", type: "write", ms: 5000, info: "Logs + metrics: job 4m12s, success",
    caption: "Every step wrote log lines and numbers (metrics) that flow into the monitoring system: job duration, rows processed, errors, CPU and memory.",
    why: "Monitoring is the fridge thermometer and the CCTV. Without it you only learn about problems when a customer complains.",
    deep: "A log is a time-stamped text record of an event. A metric is a number measured over time (duration, error count). A trace follows one request across services. Together they give observability: the ability to understand what the system is doing from the outside. Session 8 goes deep.",
    say: "Every service emits structured logs, key metrics and traces from day one, because you cannot fix what you cannot see.",
    tip: "Monitor: the system reports on itself.",
    decode: {
      parts: [{ name: "Signals", share: 65, fields: [
        f("Log", "status=success rows_out=36", "What happened, in words.", true),
        f("Metric", "job_duration_seconds = 252", "A number you can graph and alert on.", true),
        f("Metric", "job_failures_total = 0", "Counts failures over time.", true)
      ] }, { name: "Tools", share: 35, fields: [
        f("Common", "Azure Monitor, Grafana, Prometheus, Datadog", "Collect, store and graph signals. Free options exist for labs.")
      ] }],
      raw: "job_duration_seconds{job=\"watch_time_by_region\",tenant=\"17\"} 252\njob_rows_out{job=\"watch_time_by_region\",tenant=\"17\"} 36\njob_failures_total{job=\"watch_time_by_region\"} 0"
    }
  });

  S.push({
    n: 13, from: "mon", to: "ops", type: "hit", ms: 30000, info: "Dashboard green; alert rule armed",
    caption: "The DevOps or SRE engineer's dashboard shows all 40 tenant jobs green. An alert rule is armed: if any report is not sent by 06:30 IST, page the on-call person.",
    why: "Good teams do not stare at dashboards all night; they define what 'bad' looks like and let the system wake a human only when needed.",
    deep: "A DevOps or platform engineer builds the shared tooling: pipelines, environments, monitoring, the 'paved road'. An SRE (Site Reliability Engineer, a role Google made famous) focuses on reliability using software engineering: SLOs (targets like '99% of reports by 06:15'), alerts, incident response. On-call means taking turns to answer alerts out of hours.",
    say: "Alerts fire on customer-visible symptoms, like a late report, not on every CPU spike.",
    tip: "Monitor: alerts watch so humans do not have to.",
    decode: {
      parts: [{ name: "Role", share: 40, fields: [
        f("DevOps / platform engineer", "builds the paved road", "Pipelines, environments, monitoring, templates teams reuse."),
        f("SRE", "keeps it reliable", "SLOs, alerts, incident response, capacity.")
      ] }, { name: "Alert", share: 60, fields: [
        f("Rule", "report_sent == 0 at 06:30 IST", "Fires if a customer would notice.", true),
        f("Route", "page on-call, then team channel", "Who gets woken up.", true),
        f("Restaurant", "smoke alarm and fridge alarm", "They shout only when something is wrong.")
      ] }],
      raw: "alert: TenantReportLate\nexpr: report_sent{job=\"watch_time_by_region\"} == 0\nfor: 15m   # after 06:15\nlabels: { severity: page }\nannotations: { summary: \"Report late for tenant {{ $labels.tenant }}\" }"
    }
  });

  S.push({
    n: 14, from: "ops", to: "pm", type: "resp", at: 7 * D, ms: 1 * H, info: "Feedback: 31 of 40 tenants use it, 0 incidents",
    caption: "A week later, usage data and reliability numbers flow back to the product manager: 31 of 40 tenants scheduled the report, p95 runtime 6 minutes, no incidents. Two tenants ask for weekly too. The loop starts again.",
    why: "This closes the infinity loop: what you learn in production decides what you plan next. DevOps is a loop, not a line.",
    deep: "Feedback includes product metrics (adoption), reliability metrics (SLOs, incidents) and delivery metrics (DORA). After any incident the team holds a blameless postmortem: what happened, why, what to change in the system, without blaming a person.",
    say: "I close the loop: production data feeds planning, and every incident produces a system fix, not a blamed person.",
    tip: "Feedback returns to Plan: the loop restarts.",
    decode: {
      parts: [{ name: "Product", share: 35, fields: [
        f("Adoption", "31 of 40 tenants", "Did people want this?", true),
        f("Next ask", "weekly schedule (2 tenants)", "New tickets for the next loop.", true)
      ] }, { name: "Delivery (DORA)", share: 65, fields: [
        f("Deploy frequency", "9 deploys this week", "How often you ship.", true),
        f("Lead time", "~1 day commit to prod", "How fast a change reaches users.", true),
        f("Change failure rate", "0 of 9 caused an incident", "Share of deploys that break something.", true),
        f("Time to restore", "n/a this week", "How fast you recover when one does.", true)
      ] }],
      raw: "Weekly review · DFS-142\nadoption 31/40 tenants · p95 runtime 6m02s · incidents 0\nDORA: deploys 9 · lead time 22h · CFR 0% · MTTR n/a\nNext: DFS-150 weekly schedule"
    }
  });
})();
