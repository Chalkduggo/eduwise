/* ===== Module 1 core: overview, scene layout, load model (part B) ===== */
window.COURSE.modules.m1 = {
  id: "m1",
  label: "Module 1",
  duration: "about 40 minutes plus a 25-minute lab",
  title: "The FDE job and the deployment loop",
  subtitle: "One customer ask, traced from kickoff to a shipped workflow, a value readout and a product ticket",
  scenario: "Northwind Freight (an example company) runs 12 depots and 60 dispatch planners. Its VP of Operations has bought your company's data platform and asks for 'a late-shipments dashboard by end of month'. You are the Forward Deployed Engineer (FDE) sent to make the platform work for them. Follow that one ask through a 6-week pilot: how it turns into a different, better problem after you sit with the planners, how you get data out of their systems, what you build and how you prove it worked. The last step is the part most people forget: what you send back to your own product team.",
  fits: "Module 1 is the loop every later module zooms into: kickoff, discovery, scope, access, data, build, test with users, harden, measure, read out, feed back to product. Each later module takes one or two of these steps and goes deep. If you remember one picture from this course, make it this loop and the people at each step.",
  whyDefault: "An FDE is judged on outcomes at a real customer, not on code alone. Tracing one ask end to end shows where FDE time really goes (people, access and data, more than app code), and why the same skills that make you a good data engineer only count once they change how someone works.",
  goal: [
    "Explain what an FDE does, how it differs from a software engineer, a solutions engineer and a consultant, and why companies hire them",
    "Walk the deployment loop step by step and name the person, the artifact and the risk at each step",
    "Turn a customer's requested solution ('a dashboard') into a problem statement with a decision, a user and a measurable success metric",
    "Spot the four classic ways a deployment fails (built as asked, demo on sample data, scope creep, hero mode) and the habit that prevents each"
  ],
  essential: [
    ["Essential", "An FDE is a software engineer embedded with a customer, accountable for that customer getting value from the product"],
    ["Essential", "The customer's ask is a proposed solution. Your first job is to find the decision and the workflow behind it"],
    ["Essential", "Success is a number the sponsor agrees to before you build: time saved, error rate, money, adoption"],
    ["Essential", "Start the access and security request on day 1; it is usually the longest step and it runs in parallel"],
    ["Essential", "Build on the customer's real data early. Sample data hides the problems that decide whether users trust you"],
    ["Good to know", "Pilot, sponsor, champion, end user, and the difference between them"],
    ["Good to know", "Field-to-product feedback: the third time you build the same thing, it becomes a product ticket with evidence"],
    ["Optional now", "How specific companies split the role (for example deployment strategist vs engineer). Module 10 covers interview formats"]
  ],
  preCheck: [
    { q: "A VP asks you for 'a dashboard of late shipments by end of month'. What should you do first?",
      options: ["Ask for the database credentials and start building the dashboard", "Ask what decision the dashboard should change, and who makes it, then go watch them do it", "Send a 40-page requirements template for them to fill in"], answer: 1,
      explain: "The ask is a solution the VP has imagined. FDEs ask what decision it supports, who makes that decision and how it is made today, and then watch it happen. That often changes what you build." },
    { q: "Which of these is closest to how an FDE is measured?",
      options: ["Lines of code merged per week", "Whether the customer's users adopt the workflow and the agreed metric moves", "Number of meetings held with the customer"], answer: 1,
      explain: "Code is the means. FDEs are judged on deployed value: people using what was built and a business number that changed, ideally one the sponsor signed up to in advance." },
    { q: "You are 4 weeks into a pilot. The customer's security team has not yet granted read access to the shipments database. What went wrong?",
      options: ["Nothing, security reviews always come last", "The access request should have started on day 1, in parallel with discovery", "The customer is being difficult; escalate to their CEO"], answer: 1,
      explain: "Access, network paths and security review often take 2 to 4 weeks at large companies. FDEs start them on day 1 so the build is never waiting on them." }
  ],
  analogy: {
    text: "An FDE is like a doctor on a house call rather than a pharmacist. The pharmacist hands over what is on the prescription. The house-call doctor listens to the symptoms, examines the patient in their own home, discovers the real cause (the patient asked for sleeping pills, but the problem is a noisy boiler at 3 AM), treats it with what is in the bag, checks back a week later to see if the patient actually sleeps better, and tells the drug company which medicine they keep wishing existed. The bag is your company's platform; the home is the customer's systems, people and politics.",
    breaksWhen: "A doctor's patient wants to get better. A customer is many people with different goals: the sponsor wants a number to show their boss, planners want less work and no blame, IT wants nothing risky. And unlike a doctor, an FDE writes real software and leaves it running, so it must survive after you go home: tests, monitoring and a named owner on the customer side."
  },
  overview: {
    simple: "A Forward Deployed Engineer is a software engineer who works at, or very close to, a customer, to make a complex product actually solve that customer's problem. The product is usually a platform (data, analytics or AI) that is powerful but does nothing useful until someone connects it to the customer's data and shapes it around how their people work. The FDE does that: listens, finds the real problem, writes the code, pipelines and apps, gets people using it, proves it helped, and tells their own company what the product is missing. In this module one vague ask ('a dashboard') becomes a working tool that 10 planners use every morning, and the number of late shipments goes down.",
    detailed: "The loop: (1) kickoff with the sponsor, who owns budget and the goal; (2) discovery: shadow the end users, map the workflow, find the decision and its inputs; (3) a one-page scope with success metrics, timeline, users and an out-of-scope list, agreed in writing; (4) access: service accounts, network path, SSO and the security review, started on day 1; (5) data integration: pull from systems of record (here a TMS database, spreadsheets and carrier APIs), incremental loads, entity resolution, data quality checks; (6) a data model of business objects (Load, Carrier, Depot, Assignment) rather than raw tables; (7) a prototype in days, tested with the same users, iterated; (8) production hardening: permissions, tests, freshness alerts, a runbook and a named customer owner; (9) measurement against the baseline; (10) a value readout that leads to expansion; (11) field feedback to your product team. Typical E.G. pilot: 6 to 8 weeks, 1 to 2 FDEs, 2 sites, 10 users. The time is dominated by people, access and data, not app code.",
    interview: "Interviewers test three things: can you decompose a vague business problem, can you build, and can you be trusted alone in front of a customer. Say the loop in one breath, then show judgement: 'I would treat the dashboard as a hypothesis, shadow two planners at 6 AM, and come back with a problem statement and one metric the VP signs.' Name trade-offs out loud: speed vs maintainability (prototype fast, but nothing reaches production without tests and an owner), bespoke vs reusable (build for this customer, but notice when the third customer needs the same thing), saying yes vs protecting the pilot date. Have one story ready where you changed what the customer asked for, with the number that proved it."
  },
  tradeoffs: [
    "Build what was asked vs what was needed: building the requested dashboard is fast and politically safe, but if it does not change a decision nobody opens it after week two. Discovery costs 2 to 3 days and usually changes the build",
    "Speed vs maintainability: a hacky prototype on day 5 earns trust and real feedback; the same hack left running in production becomes a 2 AM page and blocks your next customer",
    "Bespoke vs reusable: custom code wins this deployment; a reusable component or product feature wins the next ten. FDEs do the first and report the second",
    "Saying yes vs protecting the pilot: every extra depot or feature makes the sponsor happy today and the deadline likely to slip. A clear out-of-scope list and a 'phase 2' bucket keep both",
    "Embedded vs remote: on site you see the real workflow and build relationships; remote is cheaper and lets you serve more customers. Many teams do discovery and launch on site, the rest remotely"
  ],
  facts: {
    problem: "Powerful platforms (data, analytics, AI) fail at customers because nobody connects them to messy real data and real workflows. The FDE closes that gap at one customer, then turns what they learned into product so the next deployment is faster.",
    useWhen: "The product is a platform rather than a finished app; each customer's data and process are different; deals are large enough to justify an engineer per account; the vendor needs field truth to steer its roadmap. Common in data platforms, defence and government software, and enterprise AI.",
    avoidWhen: "The product is self-serve and every customer uses it the same way; deal sizes cannot pay for engineers in the field; or the work is pure custom development with nothing flowing back to product (that is consulting, priced differently).",
    numbers: "E.G. pilot 6 to 8 weeks; discovery 2 to 5 days; security review and access 1 to 4 weeks at large companies; first prototype in under 2 weeks; 1 to 3 accounts per FDE. In this scenario: planning time 2.5 h to 50 min per planner per day, late deliveries 11.2% to 8.4% at two pilot depots.",
    tools: "Python and SQL every day; REST APIs and JSON; Git; a data platform (for example Palantir Foundry, Databricks, Snowflake) or an AI stack (LLM APIs, vector search, eval tooling); cloud consoles (AWS, Azure, GCP); SSO (Okta, Microsoft Entra ID); a notebook, a diagramming tool and a one-page doc.",
    failsHow: "Building exactly what was asked and nobody uses it; demoing on sample data, then losing trust when real numbers disagree; access starting late and eating the timeline; saying yes to every request; one FDE running things by hand with no tests, owner or handover; nothing learned reaching the product team."
  },
  layers: { biz: ["sponsor", "planner"], you: ["fde"], sys: ["it", "tms", "files"], plat: ["pipe", "app", "metric"], hq: ["product"] },
  seqOrder: ["sponsor", "planner", "fde", "it", "tms", "files", "pipe", "app", "metric", "product"],
  zones: [
    { id: "bizz", x: 12, y: 18, w: 176, h: 470, label: "CUSTOMER BUSINESS", cls: "az" },
    { id: "youz", x: 196, y: 18, w: 136, h: 470, label: "YOU · EMBEDDED", cls: "region" },
    { id: "sysz", x: 340, y: 18, w: 196, h: 470, label: "CUSTOMER SYSTEMS", cls: "az" },
    { id: "platz", x: 544, y: 18, w: 200, h: 470, label: "PLATFORM · IN CUSTOMER CLOUD", cls: "region" },
    { id: "hqz", x: 752, y: 18, w: 116, h: 470, label: "VENDOR HQ", cls: "az" }
  ],
  nodes: [
    { id: "sponsor", kind: "person", label: "VP Operations", short: "Sponsor", sub: "budget · goal", x: 100, y: 130 },
    { id: "planner", kind: "group", label: "Dispatch planners", short: "Planners", sub: "60 users · 12 depots", x: 100, y: 370 },
    { id: "fde", kind: "person", label: "You, the FDE", short: "FDE", sub: "on site 3 days/wk", x: 264, y: 250 },
    { id: "it", kind: "gateway", label: "IT + security", short: "IT / security", sub: "SSO · VPC · review", x: 438, y: 110 },
    { id: "tms", kind: "cylinder", label: "TMS database", short: "TMS", sub: "Postgres · 4M loads", x: 400, y: 300 },
    { id: "files", kind: "doc", label: "Sheets + carrier APIs", short: "Sheets/APIs", sub: "4 sheets · 2 APIs", x: 480, y: 425 },
    { id: "pipe", kind: "lake", label: "Pipelines + model", short: "Pipelines", sub: "hourly · 5 objects", x: 604, y: 300 },
    { id: "app", kind: "laptop", label: "Dispatch board", short: "App", sub: "late-risk + assign", x: 690, y: 130 },
    { id: "metric", kind: "chart", label: "Value tracker", short: "Value", sub: "late % · hours", x: 690, y: 425 },
    { id: "product", kind: "rocket", label: "Product team", short: "Product", sub: "roadmap · core", x: 810, y: 250 }
  ],
  links: [
    { from: "sponsor", to: "fde" }, { from: "fde", to: "planner" }, { from: "fde", to: "it" }, { from: "it", to: "tms" },
    { from: "tms", to: "pipe" }, { from: "files", to: "pipe" }, { from: "pipe", to: "app" }, { from: "fde", to: "app" },
    { from: "app", to: "planner" }, { from: "planner", to: "metric" }, { from: "metric", to: "sponsor" }, { from: "fde", to: "product" }
  ],
  infoAt: [14, 508],
  load: { min: 1, max: 100, start: 30, unit: "depots on this deployment" },
  loadModel: function (n, f) {
    var CAP = 40, id = f.id, use = {}, hrs;
    function u(h) { use.fde = Math.min(1, h / CAP); use.it = Math.min(1, n / 40); use.pipe = Math.min(1, n / 70); use.app = Math.min(1, n / 90); use.planner = Math.min(1, n / 60); }
    if (id === "hero") {
      hrs = 3 + 4.5 * n; u(hrs);
      return { use: use, ok: hrs <= CAP, line1: "HAND-RUN REFRESH · E.G. " + Math.round(hrs) + " FDE HOURS/WEEK FOR " + n + " DEPOT" + (n > 1 ? "S" : ""),
        line2: hrs > CAP ? "You are the bottleneck: past 8 depots there are not enough hours, and every day off means stale data." : "Works while you are here and awake. It scales with you, not with the platform." };
    }
    if (id === "creep") {
      hrs = 14 + 3 * n; u(hrs);
      return { use: use, ok: false, line1: "EVERYTHING IN PHASE 1 · E.G. " + Math.round(hrs) + " FDE HOURS/WEEK",
        line2: "Each extra depot brings its own sheets and edge cases. The pilot date slips before anyone has measured value." };
    }
    if (id === "asked") {
      hrs = 4 + 0.6 * n; u(hrs); use.planner = 0.1;
      return { use: use, ok: false, line1: "DASHBOARD AS ASKED · CHEAP TO RUN · " + n + " DEPOT" + (n > 1 ? "S" : ""),
        line2: "Scaling does not matter: E.G. 2 of 10 planners open it after week 2. Low cost, near-zero value." };
    }
    if (id === "sample") {
      hrs = 8 + 1.5 * n; u(hrs); use.it = 1;
      return { use: use, ok: false, line1: "BUILT ON A CSV EXPORT · REAL ACCESS NOT YET GRANTED",
        line2: "Security review starts in week 5. Nothing can go live at any number of depots until it finishes." };
    }
    hrs = 6 + 0.8 * n; u(hrs);
    return { use: use, ok: hrs <= CAP, line1: "AUTOMATED + HANDED OVER · E.G. " + Math.round(hrs) + " FDE HOURS/WEEK FOR " + n + " DEPOT" + (n > 1 ? "S" : ""),
      line2: hrs > CAP ? "Even automated, " + n + " sites need the customer's own team and the product's onboarding tools, not more of you." :
        "Pipelines run on a schedule, the customer team owns the runbook. New depots are mostly configuration." };
  },
  steps: []
};
