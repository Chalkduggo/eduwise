/* ===== Session 0 core: overview, scene layout, load model (part B) ===== */
window.COURSE.modules.s0 = {
  id: "s0",
  label: "Session 0",
  duration: "about 35 minutes plus a 30-minute lab",
  title: "The big picture",
  subtitle: "One feature, from a tenant's request to running in production",
  scenario: "A streaming company that uses your product, DataFlow Studio, asks for a daily 6 AM IST report of watch-time by region. We follow that one request through every stage of the software lifecycle: planning, three developers writing code, an automated pipeline that builds, tests and scans it, a deploy to production, the ETL job running, monitoring watching it, and feedback flowing back. At every hop the decode shows who owns the step, the restaurant version, and the real artifact (ticket, commit, pipeline file, log line).",
  fits: "Session 0 of 13. It is the map for the whole course: every box in this scene gets its own session later. Git (Session 2) is the repo box, Docker (3) is how the code is packed, CI/CD (4) is the pipeline box, Cloud and Terraform (5, 6) are the production box, monitoring (8) and security (9) are their boxes, and Session 10 turns it into a multi-tenant SaaS.",
  whyDefault: "Following one change end to end shows why DevOps exists: the hard part of software is rarely writing the code, it is getting the code safely, quickly and repeatedly to users and keeping it running.",
  goal: [
    "Name the stages of the software lifecycle (plan, code, build, test, release, deploy, operate, monitor) and what happens in each",
    "Explain what frontend, backend, full-stack, data engineer, QA, security, SRE and DevOps people do, and who owns which stage",
    "Tell the story of Dev vs Ops: the 'wall of confusion', why it hurt, and how DevOps fixes it with culture, automation and measurement",
    "Say what DevOps is and is not (a way of working, not just a job title or a tool) and name the four DORA metrics"
  ],
  essential: [
    ["Essential", "The 8 lifecycle stages and the 'infinity loop' (it never ends; monitoring feeds planning)"],
    ["Essential", "Who does what: frontend, backend, data engineer, QA, security, DevOps or SRE"],
    ["Essential", "Why DevOps exists: silos, slow risky releases, 'works on my machine', blame"],
    ["Essential", "CI and CD in one sentence each (deep dive in Session 4)"],
    ["Good to know", "DORA metrics: deployment frequency, lead time, change failure rate, time to restore"],
    ["Good to know", "DevOps vs SRE vs platform engineering"],
    ["Optional now", "Exact history dates, CALMS framework, DevOps maturity models"]
  ],
  preCheck: [
    { q: "Your Python ETL script works on your laptop but fails on the company server with 'module not found'. What is the most likely cause?",
      options: ["The server is too slow", "The server's environment differs from your laptop (missing library or different version)", "Python does not run on servers"], answer: 1,
      explain: "This is the classic 'works on my machine' problem: same code, different environment. A big part of DevOps (Docker in Session 3) is making every environment identical." },
    { q: "Which best describes DevOps?",
      options: ["A tool you install, like Jenkins", "A team that only deploys other people's code", "A way of working where the people who build software also share responsibility for running it, backed by automation"], answer: 2,
      explain: "DevOps is a culture and set of practices. Tools (Jenkins, GitHub Actions, Docker) support it, and many companies do have 'DevOps engineers', but the core idea is shared ownership plus automation." },
    { q: "A team releases once every 3 months. Each release has 400 changes. Compared with releasing a few changes daily, each release is...",
      options: ["Safer, because it was tested longer", "Riskier, because when it breaks, finding which of 400 changes caused it is slow", "Exactly as risky"], answer: 1,
      explain: "Big batches hide the cause of failure and make rollback painful. Small, frequent changes are easier to test, review and undo. Research from the DORA programme keeps finding that speed and stability go together." }
  ],
  analogy: {
    text: "Picture a restaurant. The dining room is the frontend: what customers see and touch (menus, tables, the waiter's tablet). The kitchen is the backend: where orders are turned into food, following recipes (business logic). The pantry is the database: ingredients stored in labelled shelves. The data engineer runs the supply chain and the back office: turning raw deliveries into prepped ingredients and producing the nightly sales report. QA is the head chef tasting every dish before it leaves. Security is the locks, the fire code and the food-safety rules. DevOps is the building and logistics: the power, gas and plumbing, the kitchen layout, the delivery trucks, the fridge thermometers and alarms, and the system that lets the kitchen change the menu every day without closing the restaurant.",
    breaksWhen: "A restaurant's building changes rarely. In software the 'building' is itself code: you can rebuild the whole kitchen from a recipe file in minutes (Terraform, Docker), copy it 50 times for a busy night, and roll it back if a change goes wrong. Also, in good DevOps teams the cooks help run the building; it is not a separate staff that only gets called when the lights go out."
  },
  overview: {
    simple: "Building software has two halves. Dev (development) writes new features. Ops (operations) keeps the servers running so users can use them. For decades these were separate teams with opposite goals: Dev was rewarded for change, Ops for stability. Code was 'thrown over the wall', releases were rare and scary, and when things broke each side blamed the other. DevOps joins the two halves: the same team plans, builds, ships and runs the software, and machines do the repetitive work (building, testing, deploying, watching). The result is small changes shipped often, safely.",
    detailed: "The software lifecycle is usually drawn as an infinity loop of 8 stages: plan, code, build, test (the Dev side), then release, deploy, operate, monitor (the Ops side), with monitoring feeding the next plan. Continuous Integration (CI) means every change is merged into a shared branch often and automatically built and tested. Continuous Delivery means every change that passes is ready to release at the push of a button; Continuous Deployment goes one step further and releases it automatically. Supporting practices: version control for everything, infrastructure as code, containers, automated tests, security scans in the pipeline, monitoring and alerting, and blameless postmortems. DORA research measures delivery performance with four keys: how often you deploy, how long a change takes from commit to production, what share of deploys cause failures, and how fast you recover.",
    interview: "Say DevOps is a culture plus practices that shorten the path from idea to running software without losing stability. Name the root problem: Dev and Ops had conflicting incentives and handed off work through tickets and documents, so releases were slow, large and fragile. Then name the fixes: shared ownership ('you build it, you run it'), automation of build, test, deploy and infrastructure, small batches, fast feedback from monitoring, and measuring with the DORA metrics. Show judgement: a five-person startup does not need a DevOps team or Kubernetes; it needs a CI pipeline, one-command deploys, backups and alerts. And add the trap: hiring a 'DevOps engineer' who becomes the new Ops silo is DevOps in name only."
  },
  tradeoffs: [
    "Speed vs stability is mostly a false choice: small frequent changes are faster AND safer, but only once tests and monitoring exist",
    "Automation costs time up front (writing pipelines and tests) and pays back on every release after",
    "A dedicated DevOps or platform team helps at scale, but can recreate the old Ops silo if developers stop owning production",
    "Continuous deployment (auto-release) vs continuous delivery (one-click release): automatic is faster, manual approval suits regulated work",
    "Simple tools first: a managed platform and one pipeline often beat Kubernetes for a small team"
  ],
  facts: {
    problem: "Dev and Ops worked in silos with opposite goals. Releases were rare, huge and manual, failed often, took days to fix, and ended in blame.",
    useWhen: "Any team that ships software more than a few times a year, especially SaaS where users expect weekly or daily improvements, like DataFlow Studio.",
    avoidWhen: "Never avoid the ideas. Do avoid copying big-company tooling (Kubernetes, service mesh, many environments) before you have the problem it solves.",
    numbers: "E.G. DORA reports show top performers deploying on demand (many times a day) with lead time under a day and recovery under an hour; low performers deploy monthly or less. Exact bands change each year.",
    tools: "Jira or Linear (plan), Git and GitHub (code), GitHub Actions, Azure DevOps, GitLab CI, Jenkins (CI/CD), Docker, Terraform, Kubernetes, Azure and AWS, Prometheus, Grafana, Azure Monitor, Datadog.",
    failsHow: "Renaming Ops to 'DevOps' with no change in ownership; buying tools without changing how teams work; automating a broken process; no tests, so the pipeline just ships bugs faster."
  },
  layers: { people: ["users", "pm", "fe", "be", "de", "qa", "sec", "ops"], code: ["fe", "be", "de", "git"], auto: ["git", "ci", "qa", "sec"], run: ["prod", "db", "mon", "ops"] },
  seqOrder: ["users", "pm", "fe", "be", "de", "git", "ci", "qa", "sec", "prod", "db", "mon", "ops"],
  zones: [
    { id: "plan", x: 12, y: 18, w: 136, h: 470, label: "PLAN", cls: "az" },
    { id: "dev", x: 156, y: 18, w: 266, h: 470, label: "DEV · BUILD THE FOOD", cls: "region" },
    { id: "pipe", x: 430, y: 18, w: 140, h: 470, label: "AUTOMATION", cls: "az" },
    { id: "ops", x: 578, y: 18, w: 290, h: 470, label: "OPS · RUN THE BUILDING", cls: "region" }
  ],
  nodes: [
    { id: "users", kind: "group", label: "Tenant users", short: "Users", sub: "40 OTT tenants", x: 80, y: 110 },
    { id: "pm", kind: "person", label: "Product manager", short: "PM", sub: "roadmap · tickets", x: 80, y: 330 },
    { id: "fe", kind: "laptop", label: "Frontend dev", short: "FE dev", sub: "React · dining room", x: 225, y: 95 },
    { id: "be", kind: "laptop", label: "Backend dev", short: "BE dev", sub: "Python API · kitchen", x: 225, y: 250 },
    { id: "de", kind: "laptop", label: "Data engineer", short: "Data eng", sub: "SQL + Python ETL", x: 225, y: 405 },
    { id: "git", kind: "doc", label: "Git repo", short: "Git", sub: "GitHub · main", x: 360, y: 250 },
    { id: "qa", kind: "lens", label: "QA + staging", short: "QA", sub: "tests · test copy", x: 500, y: 95 },
    { id: "ci", kind: "rocket", label: "CI/CD pipeline", short: "CI/CD", sub: "GitHub Actions", x: 500, y: 250 },
    { id: "sec", kind: "scale", label: "Security scan", short: "Security", sub: "deps · secrets", x: 500, y: 405 },
    { id: "prod", kind: "fleet", label: "Production", short: "Prod", sub: "cloud · 3 containers", x: 650, y: 130 },
    { id: "db", kind: "cylinder", label: "Database", short: "DB", sub: "Postgres · pantry", x: 800, y: 130 },
    { id: "mon", kind: "chart", label: "Monitoring", short: "Monitor", sub: "logs · metrics · alerts", x: 650, y: 355 },
    { id: "ops", kind: "person", label: "DevOps / SRE", short: "DevOps", sub: "platform · on-call", x: 800, y: 355 }
  ],
  links: [
    { from: "users", to: "pm" }, { from: "pm", to: "be" }, { from: "fe", to: "git" }, { from: "be", to: "git" }, { from: "de", to: "git" },
    { from: "git", to: "ci" }, { from: "ci", to: "qa" }, { from: "ci", to: "sec" }, { from: "ci", to: "prod" },
    { from: "prod", to: "db" }, { from: "prod", to: "mon" }, { from: "mon", to: "ops" }, { from: "ops", to: "prod" }
  ],
  infoAt: [14, 508],
  load: { min: 1, max: 200, start: 60, unit: "changes/week" },
  loadModel: function (r, f) {
    var old = f.id === "oldway", use = {};
    if (old) { use.qa = r / 8; use.ops = r / 6; use.prod = r / 6; }
    else { use.ci = r / 400; use.qa = r / 150; use.sec = r / 400; use.prod = r / 500; use.ops = r / 300; }
    var over = Object.keys(use).some(function (k) { return use[k] >= 1; });
    var lead = old ? Math.max(21, Math.round(r / 6 * 7)) : (r > 150 ? 2 : 1);
    return { use: use, ok: !over,
      line1: r + " CHANGES/WEEK · " + (old ? "MANUAL HAND-OFFS" : "AUTOMATED PIPELINE"),
      line2: old ? (over ? "Manual QA (~8/wk) and hand deploys (~6/wk) queue up: changes pile into big, risky releases. E.G. lead time " + lead + "+ days" : "E.G. lead time about " + lead + " days, release every few weeks") :
        over ? "Even automation has limits: add test parallelism and review capacity" : "E.G. lead time about " + lead + " day from commit to production, deploys many times a week" };
  },
  steps: []
};
