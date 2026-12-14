/* ===== Module 1 core: overview, scene layout, load model (part B) ===== */
window.COURSE.modules.m1 = {
  id: "m1",
  label: "Module 1",
  duration: "about 35 minutes plus a 25-minute lab",
  title: "What a data strategy is",
  subtitle: "One business goal, from the boardroom to measured value",
  scenario: "FreshBasket, an online grocery delivery company with 1.2 million active customers, is losing 6% of them every month. The CEO sets a goal: bring monthly churn down to 4% within a year. Follow that one goal through a working data strategy: it becomes scored use cases, a data inventory, ownership and one agreed definition of churn, pipelines into the platform, a churn-risk model, a retention campaign, and finally a measured result that decides what gets funded next. At every hop the decode shows the real artifact: the goal statement, the scoring table, the metric definition, the SQL, the campaign rule, the value calculation.",
  fits: "Module 1 is the map for the course. Every box in this scene gets its own module later: use cases and KPI trees (Module 2), current state and maturity (3), the platform (4), governance and quality (5), privacy (6), the data team and operating model (7), measuring value (8), AI (9), and the roadmap and pitch (10).",
  whyDefault: "Following one goal end to end shows the single most important idea in data strategy: it starts from a business decision and ends with measured value. Technology sits in the middle, not at the start.",
  goal: [
    "Define a data strategy in one sentence, and tell it apart from a data architecture, a governance programme and a tool purchase",
    "Trace the value chain: business goal, decisions, use cases, data, platform, people and governance, action, measured value",
    "Explain offensive (growth) and defensive (control) data strategy, and why every company needs a deliberate balance",
    "Write a one-page data strategy for a single goal, with one measurable use case and an owner for each key metric"
  ],
  essential: [
    ["Essential", "A data strategy is a plan for how data will help the business reach specific goals, and what must be true for that to work"],
    ["Essential", "Start from goals and decisions, not from data or tools"],
    ["Essential", "The value chain: goal → decision → use case → data → platform → action → measured value"],
    ["Essential", "Governance means owners and agreed definitions; it is an enabler, not paperwork"],
    ["Essential", "Prove value with a control group (holdout), then fund the next use case"],
    ["Good to know", "Offence (revenue, customers) vs defence (compliance, single source of truth)"],
    ["Good to know", "The same capabilities (clean customer table, pipelines) get reused by later use cases: that is how a strategy compounds"],
    ["Optional now", "Named maturity frameworks (DAMA-DMBOK, DCAM, Gartner): Module 3 covers them"]
  ],
  preCheck: [
    { q: "A CEO says 'we need a data strategy'. What is the best first question to ask?",
      options: ["Which cloud warehouse should we buy?", "Which business goals and decisions should data improve in the next 12 months?", "How much data do we have?"], answer: 1,
      explain: "A data strategy exists to serve business goals. Tools and data volume come later, and only in the amount the goals need." },
    { q: "Marketing reports churn at 9%, Finance at 6%. Both queried the same warehouse. What is the most likely cause?",
      options: ["One of the dashboards has a bug", "They use different definitions of 'churned customer'", "The warehouse is out of date"], answer: 1,
      explain: "This is the most common data problem in companies, and it is not technical. It is fixed by governance: one owner, one written definition, one certified table." },
    { q: "A churn model went live and churn fell from 6.0% to 5.4%. Can you say the model caused the drop?",
      options: ["Yes, the timing proves it", "Not without a comparison group that did not get the treatment", "Yes, if the model accuracy is high"], answer: 1,
      explain: "A price change, a season or a competitor could explain the drop. A holdout group (similar customers who were not targeted) is what separates your effect from everything else." }
  ],
  analogy: {
    text: "A data strategy is like a city's water plan, not like buying pipes. First the city decides what water is for: drinking for 1.2 million homes, firefighting, farms (business goals). Then it picks the first district to serve, because it cannot do everything at once (use-case priority). It surveys rivers and wells (data sources), names who is responsible for each reservoir and sets one standard for 'safe to drink' (governance and definitions), builds treatment plants and mains only as big as needed (the platform), trains the crews (people), and finally checks meters at the taps (measured value). A city that buys 500 km of pipe before deciding where the water goes has a very expensive pile of pipe.",
    breaksWhen: "Water is used up; data is not. The same clean customer table can serve ten use cases at once, so a good data strategy deliberately builds reusable pieces and gets cheaper per use case over time. Also, a water plan changes slowly; a data strategy should be revisited every quarter as goals and results change."
  },
  overview: {
    simple: "A data strategy is a plan that answers three questions: what business goals should data help with, what has to be true for that to work, and in what order will we do it. It starts with leaders' goals (keep more customers), turns them into specific decisions data can improve (who should get a retention offer), finds and fixes the data needed, builds only the platform those uses need, gives every important number an owner and one agreed meaning, and measures the money or time saved. If it does not change a decision and cannot show a result, it is not yet a strategy, it is a wish list.",
    detailed: "Most strategy frameworks cover the same parts. (1) Business alignment: goals, the decisions behind them, and a KPI tree linking a top metric (monthly churn) to the levers below it (delivery delays, stock-outs, price). (2) A prioritised use-case portfolio scored on value and feasibility. (3) Current state: a data inventory, its quality and a maturity baseline. (4) Target capabilities: architecture and platform (warehouse, lakehouse), integration (ETL or ELT pipelines: extract, transform, load), and analytics and data science. (5) Governance: data owners (accountable business leaders), stewards (day-to-day keepers of definitions and quality), a business glossary, quality rules, and privacy and security controls. (6) Operating model and people: who does the work, skills and data literacy, funding. (7) A roadmap in horizons, and (8) value measurement through experiments and agreed KPIs. A useful lens from DalleMule and Davenport (Harvard Business Review, 2017): defensive strategy (control, compliance, one source of truth) versus offensive strategy (growth, customer insight, new products). Regulated firms lean defensive, retailers lean offensive, but both need some of each.",
    interview: "Define it by outcomes: a data strategy is the plan for which business decisions data will improve, the capabilities needed to do that, and how value will be proven, in a deliberate order. Say early that you start from goals, not tools, and that you would pick one or two high-value, feasible use cases to prove value within a quarter, building reusable foundations (a certified customer table, core pipelines, ownership) as a side effect. Name the balance: defence such as one definition per KPI and privacy controls, offence such as churn reduction or personalisation. Close on measurement: a holdout group and a value review that decides funding. Failure modes worth naming: platform-first spending with no use case, no ownership so numbers never agree, and pilots that cannot show causal impact."
  },
  tradeoffs: [
    "Quick wins vs foundations: one visible use case buys trust and budget, but only if its pipelines and definitions are built to be reused, otherwise each new case starts from zero",
    "Offence vs defence: growth use cases make money visibly; governance and compliance prevent losses nobody sees until they happen. Over-index on either and the other bites",
    "Central team vs teams in each business unit: central gives consistency and shared standards, distributed gives speed and domain knowledge (Module 7)",
    "Build vs buy for the platform: buying is faster and usually cheaper to start; building can fit unusual needs but costs engineers forever (Module 4)",
    "A 3-year master plan vs a quarterly rolling roadmap: the long view sets direction, the short loop adapts to what pilots actually prove"
  ],
  facts: {
    problem: "Companies collect lots of data but leaders cannot trust the numbers, teams build dashboards nobody uses, and money goes to tools without a measurable business result.",
    useWhen: "Data spend is growing, numbers disagree between teams, leadership wants AI or analytics to move a specific goal, or a regulator or audit demands control over data.",
    avoidWhen: "Do not write a 60-page strategy before any use case is proven, and do not start with a platform selection. A tiny company with one database and one analyst needs a one-page plan, not a programme.",
    numbers: "E.G. first use case live in 8 to 12 weeks; a strategy refreshed quarterly; 3 to 5 use cases in flight for a team of about 6; value reviewed monthly against a holdout of about 10%.",
    tools: "Artifacts, not software: a one-page strategy, KPI tree, use-case scoring matrix, business glossary, RACI for data ownership, roadmap. Supporting tools: data catalog (for example Microsoft Purview, Atlan, Collibra, Unity Catalog), a cloud warehouse or lakehouse, BI (Power BI, Tableau, Looker), experiment tracking.",
    failsHow: "Technology first with no use case, no owners so every team has its own 'churn', pilots with no control group so value cannot be shown, governance as a separate paper exercise, and a strategy document that nobody revisits."
  },
  layers: { biz: ["ceo", "value", "cust"], strat: ["strat", "backlog", "gov"], data: ["sources", "platform", "team", "dash"], value: ["action", "cust", "value"] },
  seqOrder: ["ceo", "strat", "backlog", "sources", "gov", "platform", "team", "dash", "action", "cust", "value"],
  zones: [
    { id: "biz", x: 12, y: 18, w: 136, h: 470, label: "BUSINESS", cls: "az" },
    { id: "stratz", x: 156, y: 18, w: 144, h: 470, label: "STRATEGY", cls: "region" },
    { id: "dataz", x: 308, y: 18, w: 332, h: 470, label: "DATA · PLATFORM · PEOPLE", cls: "region" },
    { id: "valuez", x: 648, y: 18, w: 220, h: 470, label: "ACTION · CUSTOMERS", cls: "az" }
  ],
  nodes: [
    { id: "ceo", kind: "person", label: "Leadership", short: "Leaders", sub: "CEO · CFO", x: 80, y: 115 },
    { id: "value", kind: "doc", label: "Value review", short: "Value", sub: "monthly · vs holdout", x: 80, y: 385 },
    { id: "strat", kind: "scale", label: "Data strategy", short: "Strategy", sub: "use cases · roadmap", x: 228, y: 130 },
    { id: "backlog", kind: "tray", label: "Use-case backlog", short: "Backlog", sub: "4 ideas · scored", x: 228, y: 300 },
    { id: "sources", kind: "cylinder", label: "Source systems", short: "Sources", sub: "4 systems", x: 400, y: 95 },
    { id: "gov", kind: "gateway", label: "Governance", short: "Governance", sub: "owners · rules", x: 400, y: 290 },
    { id: "platform", kind: "lake", label: "Data platform", short: "Platform", sub: "cloud warehouse · 2 TB", x: 560, y: 165 },
    { id: "team", kind: "fleet", label: "Data team", short: "Team", sub: "6 people", x: 560, y: 345 },
    { id: "dash", kind: "chart", label: "Churn model + dashboard", short: "Model", sub: "weekly risk scores", x: 730, y: 110 },
    { id: "action", kind: "rocket", label: "Retention campaign", short: "Campaign", sub: "CRM · offers", x: 805, y: 270 },
    { id: "cust", kind: "group", label: "Customers", short: "Customers", sub: "1.2 M · 6% churn/mo", x: 730, y: 385 }
  ],
  links: [
    { from: "ceo", to: "strat" }, { from: "strat", to: "backlog" }, { from: "strat", to: "sources" }, { from: "strat", to: "gov" },
    { from: "sources", to: "platform" }, { from: "gov", to: "platform" }, { from: "platform", to: "team" }, { from: "team", to: "dash" },
    { from: "dash", to: "action" }, { from: "action", to: "cust" }, { from: "cust", to: "value" }, { from: "value", to: "ceo" }
  ],
  infoAt: [14, 508],
  load: { min: 1, max: 24, start: 22, unit: "use cases at once" },
  loadModel: function (r, f) {
    var use = {}, tech = f.id === "techfirst", nogov = f.id === "nogov";
    use.team = r / (tech ? 2 : 4);
    use.gov = nogov ? 0 : r / 6;
    use.strat = r / 8;
    use.platform = r / (tech ? 30 : 14);
    if (nogov) use.team = r / 2.5;
    var over = Object.keys(use).some(function (k) { return use[k] >= 1; });
    return { use: use, ok: !over,
      line1: r + (r === 1 ? " USE CASE" : " USE CASES") + " IN FLIGHT · " + (tech ? "PLATFORM-FIRST PROGRAMME" : nogov ? "NO OWNERS, NO SHARED DEFINITIONS" : "USE-CASE-LED STRATEGY"),
      line2: tech ? (over ? "E.G. the team spends its time running a platform nobody asked for: about 2 use cases is the ceiling" : "The platform is ready, but nothing is using it yet") :
        nogov ? (over ? "Every use case rebuilds its own churn table and argues about the number: the team chokes at about 2 or 3" : "Works for one use case, because one team decides alone") :
        over ? "E.G. a team of 6 runs about 4 use cases well. Past that, the team is the bottleneck: prioritise harder or fund more people (Module 7)" : "E.G. healthy: each use case has an owner and reuses the same certified tables" };
  },
  steps: []
};
