/* ===== Module 1 core: overview, scene layout, load model (part B) ===== */
window.COURSE.modules.m1 = {
  id: "m1",
  label: "Module 1",
  duration: "about 35 minutes plus a 25-minute lab",
  title: "What data governance is",
  subtitle: "One subscriber table, from 'three numbers and no owner' to trusted and safe",
  scenario: "ReelBox, an Indian streaming service (fictional) with about 8.2 million subscriber accounts, has a problem: the board pack says 8.1 million active subscribers, Marketing's dashboard says 9.4 million, and Product says 8.6 million. Nobody owns the number. At the same time a marketing analyst wants subscriber emails for a win-back campaign. Follow one dataset, the subscriber table, through a working governance process: an owner and steward are named, 'active subscriber' gets one written definition, the columns are classified, quality rules and a data contract guard it, the table is certified, the analyst gets access by purpose and consent, a schema change is caught before it reaches the board, and a subscriber's erasure request is traced through lineage to every copy. At every hop the decode shows the real artifact: the catalog search, the RACI, the glossary entry, the profile, the classification tags, the rules, the access policy, the audit log.",
  fits: "Module 1 is the map for the course. Each box in this scene gets its own module later: roles and the council (Module 2), the catalog and glossary (3), quality rules and contracts (4), lineage (5), classification and access (6), privacy law and erasure (7), master data (8), AI (9), and frameworks and rollout (10).",
  whyDefault: "Following one dataset end to end shows the core idea of data governance: it is a small set of decisions (who owns this, what it means, how sensitive it is, who may use it and for what) made once, written down, enforced by tools, and checked. It is not a binder of policies.",
  goal: [
    "Define data governance in one sentence, and tell it apart from data management, data security and data strategy",
    "Name the core roles (owner, steward, custodian, council) and say who decides what in a real dataset",
    "Trace the governance lifecycle of one dataset: own, define, classify, check quality, certify, grant access by purpose, monitor, erase",
    "Write a one-page governance card for a dataset you use at work, with an owner, a definition, sensitivity tags, three quality rules and an access rule"
  ],
  essential: [
    ["Essential", "Data governance = who decides what data means, how good it must be, and who may use it for what, plus how those decisions are enforced and checked"],
    ["Essential", "Every important dataset or metric has one accountable business owner and a steward who maintains it"],
    ["Essential", "One written definition per key metric, in a business glossary, with a version"],
    ["Essential", "Classify columns by sensitivity; grant access by role and purpose; mask what the purpose does not need"],
    ["Essential", "Quality rules and a data contract stop bad data before it reaches decisions"],
    ["Good to know", "Lineage lets you answer 'where does this come from' and 'where are all the copies' in minutes"],
    ["Good to know", "Governance should be attached to real use (a board KPI, a campaign), not run as a separate paper project"],
    ["Optional now", "Named frameworks (DAMA-DMBOK, DCAM) and maturity models: Module 10 covers them"]
  ],
  preCheck: [
    { q: "Three dashboards show three different 'active subscriber' numbers. Who should settle which one is right?",
      options: ["The data engineer who built the pipeline", "An accountable business owner, such as the Head of Subscriptions", "Whoever's dashboard the CEO looks at most"], answer: 1,
      explain: "The meaning of a business number is a business decision. Engineers implement it, a steward maintains it, but a business owner must be accountable for it, or nobody feels bound by the answer." },
    { q: "A marketing analyst asks for the full subscriber table, including emails and phone numbers. What is the best response?",
      options: ["Give it: they are an employee", "Refuse: personal data is never used", "Ask the purpose, then give only the rows and columns that purpose allows, masked where possible"], answer: 2,
      explain: "Governance is not 'no'. It is 'yes, for this purpose, this much'. Purpose decides the rows (for example only subscribers who consented to marketing) and the columns (phone not needed, email masked in BI)." },
    { q: "Which of these is data governance rather than data management?",
      options: ["Running the nightly pipeline", "Deciding that 'active subscriber' excludes free trials, and who signs that rule", "Tuning a slow query"], answer: 1,
      explain: "Governance makes and checks the decisions (meaning, quality targets, access, retention). Management is the day-to-day work that carries them out." }
  ],
  analogy: {
    text: "Data governance is like the rules of a public library, not the building or the books. The library decides who looks after each collection (owner and steward), what each shelf label means so everyone files and finds books the same way (glossary), which items are reference-only or locked in the rare-books room (classification), who may borrow what and for how long (access by purpose, with an expiry), checks returned books for damage before they go back on the shelf (quality rules), keeps a loan record (audit log), and can find every copy of a book if it must be withdrawn (lineage and erasure). A library with great shelves but no rules soon has books nobody can find, missing rare volumes, and three catalogues that disagree.",
    breaksWhen: "Library books are physical, so there is only one copy unless someone makes another. Data is copied silently and constantly, into extracts, spreadsheets and caches, so governance must follow copies through lineage. Also, a library lends the whole book; data access can be cut finely, by row and by column, so 'borrow it or not' is too coarse a way to think about it."
  },
  overview: {
    simple: "Data governance is the set of decisions a company makes about its data, and the way it makes them stick. For each important dataset it answers: who is accountable for it, what do its key numbers mean, how sensitive is each part, how good must it be, who may use it and for what, and how long we keep it. Those answers are written down (in a catalog and glossary), enforced by tools (quality checks, access policies, masking), and checked (audit logs, reviews). Done well, it feels like trusted data you can get quickly. Done badly, it is either chaos (three numbers, leaked emails) or a wall of forms nobody can get past.",
    detailed: "The standard reference, DAMA-DMBOK, describes governance as the exercise of authority, control and shared decision-making over the management of data assets. In practice it has five working parts. (1) Roles and decision rights: a data owner (a senior business leader accountable for a domain or metric), data stewards (who maintain definitions, quality rules and documentation day to day), data custodians (engineering or IT teams who run the systems and apply the controls), and a governance council that sets policy and settles disputes. (2) Metadata: a catalog of datasets with owners, descriptions and certification status, and a business glossary of agreed terms. (3) Data quality: rules with thresholds and severities, data contracts with source teams, and an incident process. (4) Protection: classification of data by sensitivity (for example Public, Internal, Confidential, Restricted), access by role and purpose, masking and row-level filters, and privacy rules for consent, retention and erasure under laws such as GDPR and India's DPDP Act 2023. (5) Lineage and audit: where data comes from, where every copy goes, and who accessed what. Tools (Microsoft Purview, Unity Catalog, Collibra, Atlan, dbt tests, Great Expectations) automate the enforcement, but the decisions are human.",
    interview: "Define it by decisions and enforcement: data governance decides who owns data, what it means, how good and how protected it must be, and who may use it for what, and makes sure those decisions are applied and auditable. Say you start from one or two high-stakes datasets, such as the board's subscriber KPI and the customer table with personal data, not from a company-wide policy binder. Name the roles with decision rights: business owner accountable, steward maintains, custodian implements. Give the controls: glossary definition with a version, classification, purpose-based access with masking and expiry, quality rules with BLOCK and WARN severities in a data contract, lineage, audit logs. Close on outcomes you can measure: one number in the board pack, time to grant access, quality incidents caught before consumers, erasure requests completed on time. Failure modes worth naming: no owner, governance as paperwork, open access, and controls that slow everyone so people make shadow copies."
  },
  tradeoffs: [
    "Control vs speed: tight approvals protect data but push people to shadow copies and spreadsheets. Automate standard requests by policy and keep human review for exceptions",
    "Central vs federated: a central team gives consistency; owners and stewards in each domain give speed and real knowledge. Most companies end up federated with central standards (Module 2)",
    "Coverage vs depth: governing all 3,000 tables lightly does little; governing the 20 tables behind key decisions and personal data deeply does a lot. Start deep and narrow",
    "BLOCK vs WARN quality rules: blocking protects the board number but can leave it stale; warning keeps data flowing but lets errors through. Block only what would mislead a decision",
    "Masking vs utility: masking emails protects people but stops some analysis. Give the purpose what it needs, often a pseudonymous id instead of the raw value"
  ],
  facts: {
    problem: "Teams cannot agree on key numbers, nobody knows who may approve access, personal data is copied everywhere, and bad data reaches dashboards and regulators before anyone notices.",
    useWhen: "Key metrics disagree, personal or financial data is used for analytics or AI, a regulator, auditor or privacy law applies, or more than one team builds on the same data.",
    avoidWhen: "Do not start with a 200-page policy, a company-wide glossary of 500 terms, or buying a catalog tool before anyone owns anything. A five-person startup needs owners and a few rules, not a council.",
    numbers: "E.G. 20 to 50 critical data elements governed first; access granted in under 1 day for standard purposes; access reviews every 90 days; quality checks before every refresh; erasure across all copies within the legal deadline.",
    tools: "Artifacts first: RACI, glossary entries, classification scheme, access policy, data contract, quality rules. Tools: catalogs (Microsoft Purview, Databricks Unity Catalog, Collibra, Atlan, Alation, DataHub), quality (dbt tests, Great Expectations, Soda), access (warehouse roles, masking and row filters, Apache Ranger).",
    failsHow: "No owner so disputes never end; governance as a separate paper exercise; open access with no purpose or consent check; rules written but not enforced in pipelines; approvals so slow that people make shadow copies; no lineage so erasure misses copies."
  },
  layers: { roles: ["council", "owner", "steward"], data: ["source", "platform", "quality"], use: ["catalog", "analyst", "policy", "dash"], control: ["audit", "subs", "policy", "quality"] },
  seqOrder: ["analyst", "catalog", "council", "owner", "steward", "source", "platform", "quality", "policy", "dash", "subs", "audit"],
  zones: [
    { id: "rolesz", x: 12, y: 18, w: 160, h: 470, label: "ROLES · DECISIONS", cls: "az" },
    { id: "dataz", x: 180, y: 18, w: 300, h: 470, label: "DATA · QUALITY · CONTROLS", cls: "region" },
    { id: "usez", x: 488, y: 18, w: 380, h: 470, label: "ACCESS · USE · PEOPLE", cls: "az" }
  ],
  nodes: [
    { id: "council", kind: "scale", label: "Governance council", short: "Council", sub: "monthly · 7 members", x: 92, y: 105 },
    { id: "owner", kind: "person", label: "Data owner", short: "Owner", sub: "Head of Subscriptions", x: 92, y: 255 },
    { id: "steward", kind: "doc", label: "Data steward", short: "Steward", sub: "glossary · rules", x: 92, y: 400 },
    { id: "source", kind: "cylinder", label: "Subscriptions DB", short: "Source", sub: "8.2 M accounts", x: 262, y: 105 },
    { id: "platform", kind: "lake", label: "Lakehouse", short: "Lakehouse", sub: "gold.subscriber_month", x: 405, y: 215 },
    { id: "quality", kind: "chip", label: "Quality checks", short: "Quality", sub: "18 rules · contract", x: 262, y: 335 },
    { id: "audit", kind: "tray", label: "Audit log", short: "Audit", sub: "every grant + query", x: 412, y: 405 },
    { id: "catalog", kind: "lens", label: "Data catalog", short: "Catalog", sub: "search · badges", x: 575, y: 100 },
    { id: "analyst", kind: "laptop", label: "Marketing analyst", short: "Analyst", sub: "win-back campaign", x: 785, y: 100 },
    { id: "policy", kind: "gateway", label: "Access policy", short: "Policy", sub: "purpose · consent · mask", x: 600, y: 290 },
    { id: "dash", kind: "chart", label: "Board KPI dashboard", short: "Board KPI", sub: "active subscribers", x: 790, y: 255 },
    { id: "subs", kind: "group", label: "Subscribers", short: "Subscribers", sub: "rights: access · erase", x: 795, y: 400 }
  ],
  links: [
    { from: "analyst", to: "catalog" }, { from: "catalog", to: "council" }, { from: "council", to: "owner" }, { from: "owner", to: "steward" },
    { from: "steward", to: "source" }, { from: "source", to: "platform" }, { from: "platform", to: "quality" }, { from: "quality", to: "steward" },
    { from: "platform", to: "dash" }, { from: "analyst", to: "policy" }, { from: "policy", to: "owner" }, { from: "policy", to: "platform" },
    { from: "subs", to: "audit" }, { from: "audit", to: "council" }
  ],
  infoAt: [14, 508],
  load: { min: 5, max: 600, start: 50, unit: "access requests a week" },
  loadModel: function (r, f) {
    var use = {}, noown = f.id === "noowner", open = f.id === "openaccess";
    if (noown) {
      use.council = r / 12; use.steward = r / 40; use.platform = r / 60;
    } else if (open) {
      use.policy = null; use.audit = r / 2000;
    } else {
      use.owner = (r * 0.1) / 15;           /* owner reviews only the ~10% non-standard requests */
      use.steward = r / 400;
      use.policy = r / 5000;
    }
    var over = Object.keys(use).some(function (k) { return use[k] >= 1; });
    return { use: use, ok: open ? false : !over,
      line1: r + " ACCESS REQUESTS A WEEK · " + (noown ? "NO OWNER: EVERYTHING ESCALATES" : open ? "OPEN ACCESS: NO PURPOSE CHECK" : "POLICY-BASED ACCESS, OWNER FOR EXCEPTIONS"),
      line2: noown ? (over ? "E.G. every request lands in the monthly council. Past about 12 a week the queue only grows, and people copy data instead" : "Works while requests are rare, because someone senior answers each one by hand") :
        open ? "No queue at all. Every request is granted instantly, with full emails and phones. Fast, and a breach waiting to happen" :
        over ? "E.G. even the 10% of exceptions swamp one owner past about 150 a week: delegate standard approvals to the steward (Module 2)" : "E.G. healthy: about 90% of requests match a written policy and are granted automatically; the owner only sees exceptions" };
  },
  steps: []
};
