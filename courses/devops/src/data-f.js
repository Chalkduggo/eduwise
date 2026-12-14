/* ===== Session 0: glossary, flashcards, wrap-up, next (part F) ===== */
(function () {
  var M = window.COURSE.modules.s0;
  function g(term, plain, formal, example) { return { term: term, plain: plain, formal: formal, example: example }; }
  M.glossary = [
    g("Software lifecycle", "All the steps from an idea to software running for users, and back again.", "Often drawn as the DevOps infinity loop: plan, code, build, test, release, deploy, operate, monitor.", "DFS-142 went from request to running report in 3 days."),
    g("Frontend", "The part of an app users see and click.", "Code that runs in the browser or mobile app: HTML, CSS, JavaScript, frameworks like React.", "The schedule picker on the Jobs page."),
    g("Backend", "The behind-the-scenes logic and data handling.", "Server-side code that exposes APIs, applies business rules and talks to databases.", "POST /api/v1/schedules saving a schedule."),
    g("Full-stack developer", "Someone who works on both frontend and backend.", "Covers UI, API and often database work; common in small teams.", "You building DataFlow Studio with Claude Code."),
    g("Data engineer", "Builds the pipelines that move and shape data.", "Owns ingestion, ETL or ELT, data models, data quality and orchestration.", "The watch_time_by_region transform."),
    g("ETL", "Extract, Transform, Load: read data, reshape it, write it somewhere.", "A batch or streaming process; ELT loads first and transforms inside the warehouse.", "Raw play events to minutes per region."),
    g("QA", "Quality assurance: making sure the software works before users get it.", "Test strategy, automated and exploratory testing; SDETs write test automation.", "Trying the picker on mobile in staging."),
    g("DevOps", "A way of working where building and running software is one shared job, with lots of automation.", "Culture, practices and tools that increase an organisation's ability to deliver changes quickly and reliably.", "The same team ships and is on-call for DataFlow Studio."),
    g("Silo", "A team that works in isolation from others.", "Organisational separation with separate goals, tools and hand-offs.", "Dev and Ops in separate departments, talking only via tickets."),
    g("Wall of confusion", "The invisible wall between Dev and Ops where code was 'thrown over'.", "A name for the hand-off gap that causes misunderstanding and blame.", "A zip file and a 12-page install document."),
    g("Version control (Git)", "A system that records every change to files, who made it and why.", "Git is a distributed version control system; GitHub hosts repos and adds PRs and Actions.", "Commit a41f9c2 on branch feature/dfs-142-schedule."),
    g("Pull request (PR)", "A request to merge your changes, where teammates review them.", "A GitHub or GitLab (merge request) workflow that runs checks and records approval.", "PR for DFS-142 with 1 approval and green checks."),
    g("CI (Continuous Integration)", "Merge small changes often and let a machine build and test each one.", "Every change is integrated into a shared branch and verified by an automated build and tests.", "412 tests run on every pull request."),
    g("CD (Continuous Delivery / Deployment)", "Delivery: always ready to release with one click. Deployment: releases automatically.", "Delivery keeps the main branch deployable; deployment pushes every passing change to production.", "Merge triggers the rolling deploy."),
    g("Pipeline", "An automated sequence of steps that every change goes through.", "Defined as code (e.g. GitHub Actions YAML) with stages such as build, test, scan, deploy.", ".github/workflows/ci.yml"),
    g("Artifact / image", "The packaged, ready-to-run output of a build.", "A versioned build output; a container image bundles app and dependencies.", "dataflow:a41f9c2"),
    g("Environment", "A separate place the app runs, like a test copy or the live one.", "Typical set: development, staging (mirrors production), production.", "staging.dataflow.example vs the live site."),
    g("Production (prod)", "The live system real users use.", "The environment serving real traffic and real data.", "Where StreamCo's job runs at 06:00 IST."),
    g("Rollback", "Going back to the previous working version.", "Redeploying a known-good artifact after a bad release.", "Redeploy v2.30.4 in 2 minutes."),
    g("Monitoring / observability", "Watching the live system and understanding what it is doing.", "Collecting logs, metrics and traces, with dashboards and alerts.", "Alert if a report is not sent by 06:30."),
    g("SRE", "Site Reliability Engineering: keeping systems reliable using engineering.", "Google's discipline built on SLOs, error budgets, toil reduction and incident response.", "Owning the '99% of reports by 06:15' target."),
    g("Platform engineering", "Building internal tools so other teams can ship easily.", "An internal developer platform providing self-service pipelines, environments and observability.", "A template that gives every new service CI, logs and alerts."),
    g("DORA metrics", "Four numbers that show how well a team delivers software.", "Deployment frequency, lead time for changes, change failure rate, time to restore (from Google's DORA research programme).", "9 deploys a week, ~1 day lead time."),
    g("Tenant / multi-tenant", "A tenant is one customer organisation; multi-tenant means many share one system.", "One deployment serves many customers with isolated data and access.", "40 OTT companies on DataFlow Studio."),
    g("Blameless postmortem", "A meeting and write-up after an incident that fixes the system, not blames a person.", "A structured review of timeline, causes, impact and actions.", "After the timezone bug: add a test, block skipping checks.")
  ];

  M.flashcards = [
    { q: "The 8 stages of the DevOps loop?", a: "Plan, code, build, test, release, deploy, operate, monitor (then back to plan)." },
    { q: "Frontend in the restaurant?", a: "The dining room: what customers see and touch." },
    { q: "Backend in the restaurant?", a: "The kitchen: turns orders into food by following recipes (business rules)." },
    { q: "Database in the restaurant?", a: "The pantry: stored ingredients on labelled shelves." },
    { q: "DevOps in the restaurant?", a: "The building and logistics: power, layout, trucks, alarms, and changing the menu daily without closing." },
    { q: "What did Dev want vs what did Ops want?", a: "Dev: ship change fast. Ops: stability, so avoid change. Opposite incentives." },
    { q: "'Wall of confusion'?", a: "The hand-off gap where Dev threw code to Ops, causing slow releases and blame." },
    { q: "DevOps in one line?", a: "Shared ownership of building and running software, plus automation and measurement." },
    { q: "CI in one line?", a: "Merge small changes often; every change is built and tested automatically." },
    { q: "Continuous delivery vs deployment?", a: "Delivery: always releasable, one click. Deployment: released automatically." },
    { q: "Why are small batches safer?", a: "Easier to test, review, find the cause and roll back." },
    { q: "The 4 DORA metrics?", a: "Deployment frequency, lead time for changes, change failure rate, time to restore." },
    { q: "Which DORA metrics are speed, which stability?", a: "Speed: frequency, lead time. Stability: change failure rate, time to restore." },
    { q: "SRE vs DevOps?", a: "DevOps is the philosophy; SRE is a concrete engineering way to run reliable systems (SLOs, error budgets)." },
    { q: "Platform engineering?", a: "Building the internal 'paved road' so teams self-serve pipelines, environments and monitoring." },
    { q: "'Works on my machine' is caused by?", a: "Different environments: libraries, versions, settings. Fixed with pinned dependencies and containers." },
    { q: "Staging vs production?", a: "Staging is a safe copy for testing; production is the live system with real users." },
    { q: "Blameless postmortem?", a: "Review after an incident that changes the system instead of blaming a person." },
    { q: "Two years to remember?", a: "2008 to 2009: Agile Infrastructure talk (Shafer, Debois), Flickr '10+ deploys per day', first DevOpsDays in Ghent." }
  ];

  M.summary = [
    "Software moves through a loop: plan, code, build, test, release, deploy, operate, monitor, and monitoring feeds the next plan.",
    "Frontend is what users see, backend is the logic and APIs, data engineers build pipelines, QA checks quality, security sets the guardrails, DevOps, platform and SRE engineers build and run the delivery and runtime machinery.",
    "Before DevOps, Dev and Ops were silos with opposite goals; releases were rare, huge, manual and full of blame.",
    "DevOps = culture (shared ownership) + automation (CI/CD, infrastructure as code, containers) + measurement (monitoring, DORA).",
    "Small, frequent, automated changes are both faster and safer, as long as tests, monitoring and rollback exist.",
    "Pick the simplest tooling that solves today's problem; DevOps is not a shopping list of tools.",
    "For DataFlow Studio: Git, CI on every push, automated deploy with rollback, secrets out of code, an alert per failed tenant job, backups."
  ];

  M.cheatsheet = [
    "LOOP    plan > code > build > test > release > deploy > operate > monitor > plan",
    "ROLES   FE = dining room · BE = kitchen · DB = pantry · Data eng = supply chain",
    "        QA = taster · Security = locks + fire code · DevOps = building + logistics",
    "OLD     silos · hand-offs · big rare releases · manual deploys · blame",
    "DEVOPS  shared ownership · automation · small batches · fast feedback · measure",
    "CI      merge often, build + test every change automatically",
    "CD      delivery = 1-click releasable · deployment = automatic release",
    "DORA    deploy frequency · lead time · change failure rate · time to restore",
    "SRE     reliability via SLOs, error budgets, on-call, postmortems",
    "PLATFORM  self-service paved road for product teams",
    "RULE    never fix prod by hand · same artifact everywhere · secrets never in Git",
    "SMALL   startup: Git + CI + 1 managed host + backups + alerts (no K8s yet)"
  ];

  M.checklist = [
    { kind: "Explain", text: "the 8 lifecycle stages with one example each from DataFlow Studio" },
    { kind: "Explain", text: "what frontend, backend, data, QA, security, DevOps and SRE people do" },
    { kind: "Explain", text: "why DevOps exists, using the wall of confusion" },
    { kind: "Do", text: "run a small ETL script, make a first Git commit, and read a real CI run (Lab 0)" },
    { kind: "Debug", text: "a 'works on my machine' failure and name the DevOps fix" },
    { kind: "Explain", text: "the four DORA metrics and which are speed vs stability" }
  ];

  M.teachBack = "In chat, explain in your own words: in the 'Before DevOps' replay, why did the timezone bug reach the customer, and which three things in the healthy version would have stopped it?";

  M.progressNote = "PROGRESS NOTE · DevOps course\nDone: Session 0 Big picture (8-stage lifecycle, CI vs CD vs continuous deployment, DORA metrics, works-on-my-machine, shift left)\nLab 0: [done / not done]   Quiz 0: [score] of 5\nMini-project 0 (DataFlow Studio DevOps baseline): [sent / not sent]\nWeak spots: [fill in from quiz misses, or leave for me to fill]\nNext: Session 1 Linux and networking foundations";

  M.next = { id: "s1", label: "Session 1", title: "Linux and networking foundations",
    text: "Every box in the Ops half of this scene is a Linux machine talking over a network. Next you will use the terminal, files and permissions, see processes running, and follow a real request through IP addresses, DNS, ports, HTTP and HTTPS, a load balancer and a firewall, to the server where DataFlow Studio will live.",
    how: "Take the 5-question quiz, send me your score, your lab results and any exercise answers, then say \"next\"." };
})();
