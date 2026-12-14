/* ===== Module 1: glossary, flashcards, wrap-up, next (part F) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function g(term, plain, formal, example) { return { term: term, plain: plain, formal: formal, example: example }; }

  M.glossary = [
    g("Data strategy", "The plan for how data will help the business reach its goals.", "Which goals and decisions data will improve, the capabilities needed (data, platform, governance, people), the order of work, and how value is proven.", "Cut churn 6% → 4%: churn-risk targeting first, delivery alerts next, measured with a holdout."),
    g("Business goal", "A result the company wants, with a number and a date.", "A measurable objective from the company plan, with an accountable owner.", "Monthly churn from 6.0% to 4.0% by November 2027, owner CEO."),
    g("Use case", "One specific decision or process that data will improve.", "A scoped application of data with a business owner, an action and a measurable outcome.", "Weekly churn-risk scores feeding targeted retention offers."),
    g("Value × feasibility", "A simple way to rank use cases.", "Score each candidate on business value and on how doable it is now (data, skills, time); start top-right.", "Churn targeting 5 × 4 = 20; GenAI chatbot 2 × 2 = 4."),
    g("Data inventory", "A list of the data you have and how good it is.", "Per source: system, owner, contents, freshness, quality, sensitivity, access, and fitness for a use case.", "Support tickets: daily, linked by email not id, personal free text → RED."),
    g("Data governance", "Who decides what data means and how it may be used.", "Roles, rules and processes for ownership, definitions, quality, access, privacy and lifecycle of data.", "CFO owns churn; steward maintains the glossary entry; privacy check before use."),
    g("Data owner", "The senior business person accountable for a data domain or metric.", "Approves definitions, quality targets and access; settles disputes.", "The CFO owns the churn metric."),
    g("Data steward", "The person who looks after a definition and its quality day to day.", "Writes and maintains glossary entries, quality rules and documentation on behalf of the owner.", "Finance analytics lead."),
    g("Business glossary", "The company dictionary of agreed terms.", "A governed list of business terms with definitions, owners, status and links to the data that implements them.", "churned_customer v1.0: cancelled, or no order for 60 days."),
    g("Certified table", "A table the company officially trusts.", "A business-ready (often 'gold') dataset with an owner, documented definitions, quality tests and freshness guarantees.", "gold.customer_month, refreshed by 06:00, 12 tests."),
    g("Data product", "A dataset treated like a product, with users and promises.", "A reusable data asset with an owner, documentation, quality and service levels, built for known consumers.", "customer_month, used by the model, Growth and Finance."),
    g("Holdout (control group)", "People deliberately not treated, so you can compare.", "A randomly selected group excluded from an intervention; the difference in outcome versus the treated group estimates the causal effect.", "12,000 of 120,000 high-risk customers get no offer."),
    g("Lift", "How much better than random the targeting is.", "Ratio of the outcome rate in the targeted group to the rate under random selection.", "Top 10% catch 38% of churners vs 10% random: lift about 3.8."),
    g("Offensive data strategy", "Using data to grow.", "Focus on revenue, customer insight, personalisation and new products (DalleMule and Davenport, HBR 2017).", "Churn-risk campaign; recommendations."),
    g("Defensive data strategy", "Using data safely and consistently.", "Focus on compliance, security, quality and a single source of truth for key data.", "One certified churn definition; deleting data after the retention period."),
    g("Roadmap horizons", "Now, next, later.", "A sequenced plan of use cases and the capabilities they need, refreshed on a fixed rhythm.", "Now: churn targeting · Next: delivery alerts · Later: personalised offers."),
    g("KPI tree", "A goal broken into the smaller numbers that drive it.", "A hierarchy that decomposes an outcome metric into input metrics that teams can act on, each with an owner.", "Churn → cancellations from failed payments + from late deliveries + from price; each branch has a team."),
    g("Baseline", "Where the number is today, before you change anything.", "The measured value of a metric over a stable period, used as the reference for any claimed improvement.", "Monthly churn 6.0%, average of the last 6 months, measured the agreed way."),
    g("North Star metric", "The one number that best shows customers are getting value.", "A single leading metric chosen to align teams, linked to long-term revenue; supported by input metrics.", "For FreshBasket: weekly active ordering households; for an OTT app: weekly watch hours per subscriber."),
    g("Data maturity", "How well a company can already use its data.", "A staged assessment (for example 1 ad hoc to 5 optimised) across data, platform, governance, skills and culture, used to find gaps.", "Level 2: reports exist, but three teams define churn three ways."),
    g("Cost to serve", "What it costs to keep a data product running each month.", "The total recurring cost of a data product: compute, storage, licences and people time, compared against its measured value.", "Churn scores: ₹1.8 lakh a month in compute and 20% of one analyst, against ₹40 lakh of retained revenue.")
  ];

  M.flashcards = [
    { q: "Data strategy in one sentence?", a: "The plan for which business decisions data will improve, the capabilities needed, in what order, and how value is proven." },
    { q: "Where does a data strategy start?", a: "With company goals that have a number, an owner and a date. Not with data, and not with tools." },
    { q: "What is a use case?", a: "One specific decision or process data will improve, with a business owner and a measurable outcome." },
    { q: "How do you prioritise use cases?", a: "Score value and feasibility with the business; start with one high on both that can ship in about a quarter." },
    { q: "Three teams, three churn numbers. Root cause and fix?", a: "Three definitions. One accountable owner, one glossary entry, one certified table." },
    { q: "Data owner vs data steward?", a: "Owner: senior business leader, accountable, decides. Steward: maintains the definition and quality day to day." },
    { q: "Why a holdout group?", a: "A random untreated group makes the treated-vs-control gap the real, causal effect, which Finance can accept." },
    { q: "Offensive vs defensive?", a: "Offence = growth (insight, personalisation). Defence = control (compliance, quality, single source of truth). Need both." },
    { q: "Platform-first: why does it fail?", a: "Spend without users; real blockers (definitions, ownership) only appear when someone tries to use the data." },
    { q: "How does a strategy compound?", a: "Each use case builds reusable foundations (certified tables, owners, methods), so the next is faster and cheaper." },
    { q: "Model judged by?", a: "Lift at the action threshold and measured business effect, not accuracy alone." },
    { q: "Strategy rhythm?", a: "Monthly value review, quarterly roadmap refresh, written 'not now' list." }
  ];

  M.summary = [
    "A data strategy is a plan for which business decisions data will improve, what must be true for that, in what order, and how value is proven.",
    "It starts from company goals with a number, owner and date, never from a tool or from 'all our data'.",
    "Goals become use cases, scored on value and feasibility with the business; start with one that is valuable and doable in a quarter, and keep a written 'not now' list.",
    "Inventory only the data the first use cases need: owner, freshness, quality, sensitivity.",
    "Governance is concrete: an accountable owner per key metric, one written definition, a steward, quality rules, and a privacy check on purpose.",
    "Build the minimum platform the use cases need, in reusable layers with tests; the certified table is the asset that compounds.",
    "Value appears only when a decision or process changes, and is proven with a random holdout and a value formula agreed with Finance.",
    "Proven value funds the next use case, which reuses the same foundations. Balance offence (growth) and defence (control)."
  ];

  M.cheatsheet = [
    "DEFINE    strategy = which decisions · what capabilities · what order · how proven",
    "CHAIN     goal → decision → use case → data → owner/definition → platform → model → action → measured value",
    "GOAL      metric · baseline → target · date · owner      e.g. churn 6.0% → 4.0% by Nov 2027 · CEO",
    "PICK      value × feasibility (1-5) · start top-right · ship in ~1 quarter · write a NOT NOW list",
    "DATA      inventory: system · owner · freshness · quality · personal? · fit (R/A/G)",
    "GOVERN    owner (accountable) · steward (maintains) · glossary entry · certified table · privacy check",
    "PLATFORM  minimum for the use cases · bronze → silver → gold · tests on every load",
    "MODEL     judge by lift at the action threshold, then by business effect",
    "PROVE     random holdout ~10% · effect = control − treated · value formula agreed with Finance first",
    "MONEY     net = saved × value each − action cost − run cost · also show the goal KPI",
    "BALANCE   offence: growth, insight · defence: compliance, quality, single source of truth",
    "RHYTHM    monthly value review · quarterly roadmap refresh",
    "TRAPS     platform first · 60-page doc · output KPIs · governance as paperwork · no holdout"
  ];

  M.checklist = [
    { kind: "Explain", text: "a data strategy in one sentence, and how it differs from architecture, governance and a tool purchase" },
    { kind: "Explain", text: "the value chain from goal to measured value, using the FreshBasket scene" },
    { kind: "Explain", text: "offensive vs defensive data strategy with one example of each" },
    { kind: "Do", text: "score three use cases on value × feasibility and pick one, with a 'not now' list" },
    { kind: "Do", text: "compute churn three ways from one customer list and write one certified definition (Lab 1)" },
    { kind: "Debug", text: "a weak strategy slide: spot an unmeasurable goal, output KPIs and platform-first sequencing" }
  ];

  M.teachBack = "In chat, explain in your own words: in the 'No control group' replay, churn dropped from 6.0% to 5.7%, so why did Finance still cut the budget? And in the healthy flow, which two things done before launch made the result believable?";

  M.whatChanged = "What changed: one business goal turned into a funded roadmap. A vague 'reduce churn' became a scored use case, one owned definition of churn, a certified table, a model that focuses the budget, a campaign that changed a real decision, and a measured gap against a control group worth about ₹39 lakh a month. The table, owners and method now carry straight into use case 2.";

  M.progressNote = "PROGRESS NOTE · Data Strategy course\nDone: Module 1 (what a data strategy is; value chain; use-case scoring; owners and definitions; holdout and value; offence vs defence)\nLab 1: [done / not done]   Quiz 1: [score] of 5\nWeak spots: [fill in from quiz misses, or leave for me to fill]\nMini-project 1 (one-page data strategy): [sent / not sent]\nNext: Module 2 Business alignment and use cases (KPI trees, sizing, scoring)";

  M.next = { id: "m2", label: "Module 2", title: "Business alignment and use cases",
    text: "We open the Strategy box. You will turn a company goal into a KPI tree (churn broken into the drivers you can actually move: late deliveries, stock-outs, price, app problems), run a use-case discovery workshop, size each use case in rupees with Finance-style assumptions, and score a portfolio of ten on value and feasibility. Your mini-project one-pager gets its KPI tree and a sized, ranked backlog.",
    how: "Take the 5-question quiz, send me your score, your teach-back and the mini-project, then say \"next module\"." };
})();
