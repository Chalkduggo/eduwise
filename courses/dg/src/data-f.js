/* ===== Module 1: glossary, flashcards, wrap-up, next (part F) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function g(term, plain, formal, example) { return { term: term, plain: plain, formal: formal, example: example }; }

  M.glossary = [
    g("Data governance", "Who decides what data means, how good it must be, and who may use it, and how that is enforced.", "The exercise of authority, control and shared decision-making over data assets (DAMA-DMBOK): roles, policies, standards and controls for meaning, quality, protection and use.", "Head of Subscriptions owns 'active subscriber' v1.0; marketing access is consent-filtered and masked."),
    g("Data management", "The daily work of looking after data.", "Building, running and maintaining pipelines, storage, quality checks, metadata and access, carrying out governance decisions.", "The nightly load of source.subscriptions into the lakehouse."),
    g("Data owner", "The senior business person accountable for a data domain or metric.", "Approves definitions, quality targets and access policies; settles disputes; answers for misuse.", "Head of Subscriptions for the Subscriber domain."),
    g("Data steward", "The person who keeps a domain's data well described and healthy, day to day.", "Maintains glossary entries, quality rules, documentation and classification; triages issues; handles standard requests for the owner.", "Subscriptions analytics lead."),
    g("Data custodian", "The technical team that runs the systems.", "Operates storage, pipelines and platform controls (access, masking, backups) as owners and policy require.", "Data platform team."),
    g("Governance council", "A small group of leaders that sets data rules and settles disputes.", "A cross-functional body with decision rights to approve policy, assign ownership and resolve escalations, meeting on a fixed rhythm.", "Monthly council: CFO, CDO, domain heads, Security, DPO."),
    g("RACI", "A table of who does what for each task.", "Responsible, Accountable (exactly one), Consulted, Informed, per activity or decision.", "Define 'active subscriber': A = owner, R = steward, C = Finance, Marketing, Product."),
    g("Data catalog", "A searchable list of the company's datasets.", "An inventory of data assets with technical metadata (schema, location, refresh) and business metadata (owner, description, terms, certification, classification).", "Searching 'active subscribers' shows gold.subscriber_month [CERTIFIED]."),
    g("Business glossary", "The company dictionary of agreed terms.", "Governed business terms with definition, rule, owner, steward, status, version and links to the data that implements them.", "Active subscriber v1.0: paid, not trial, not expired or ≤ 7 days past expiry."),
    g("Critical data element", "A field important enough to govern first.", "A data element that materially affects key decisions, reporting or compliance, and so gets an owner, definition and quality rules first.", "is_active, plan_type, email."),
    g("Data profiling", "Looking at data to see what it really contains.", "Computing per-column statistics (nulls, distincts, ranges, patterns) to assess quality and sensitivity.", "subscriber_id has 0.4% duplicates."),
    g("Classification", "Labelling data by how sensitive it is.", "Assigning sensitivity levels (Public, Internal, Confidential, Restricted) and labels such as PII, each with handling rules.", "email = Confidential-PII; payment_token = Restricted."),
    g("PII (personal data)", "Information about an identifiable person.", "Data that identifies a natural person directly (name, email, phone) or indirectly (ids, combinations). GDPR says 'personal data'; DPDP says 'digital personal data'.", "email, phone, subscriber_id, watch history."),
    g("Data quality rule", "An automatic check that data is good enough.", "A test on a quality dimension (completeness, uniqueness, validity, timeliness, volume, consistency) with a threshold and severity.", "BLOCK: rows within ±5% of yesterday."),
    g("BLOCK vs WARN", "Stop the line, or flag and continue.", "Rule severities: BLOCK holds the refresh and keeps the last good version; WARN publishes and opens an issue.", "Missing column = BLOCK; bad email format = WARN."),
    g("Data contract", "A written promise from the team that produces data.", "An agreed, versioned specification of schema, meaning, quality and change process between a data producer and its consumers, ideally checked automatically.", "14 days' notice before renaming any column."),
    g("Certified dataset", "A table the company officially trusts.", "A dataset meeting a published bar: owner, linked definitions, classification, passing quality rules, freshness promise and lineage.", "gold.subscriber_month v1.0."),
    g("Lineage", "The map of where data comes from and where it goes.", "A graph of dependencies between sources, tables, columns and reports, often harvested from SQL and pipeline logs.", "source → bronze → silver → gold → board KPI, CRM list."),
    g("Purpose limitation", "Use personal data only for the reason it was collected.", "A privacy principle (GDPR, DPDP Act 2023): processing must match the specified, lawful purpose, often tied to consent.", "Marketing use only for subscribers with mkt_consent = true."),
    g("RBAC and ABAC", "Access by role, or by role plus conditions.", "Role-based access control grants permissions to roles; attribute-based adds conditions on user, data and context attributes.", "Role mkt_analyst + rows where consent = true + email masked."),
    g("Masking", "Hiding part of a value.", "A column policy that returns a transformed value (partial, hashed, null) unless the user meets a condition.", "a***@example.com in BI."),
    g("Least privilege", "Give only the access needed, only for as long as needed.", "Grant the minimum rights for the purpose, time-bound and reviewed.", "90-day expiry, no phone column."),
    g("Erasure request", "A person asks you to delete their data.", "The right to erasure under GDPR Art. 17 and the DPDP Act 2023; fulfilled across all copies, except data a law requires keeping.", "ER-0918: 6 locations, 9 days.")
  ];

  M.flashcards = [
    { q: "Data governance in one sentence?", a: "Deciding who owns data, what it means, how good and protected it must be, and who may use it for what, and enforcing and checking those decisions." },
    { q: "Governance vs management?", a: "Governance decides and checks; management does the daily work that carries the decisions out." },
    { q: "Owner, steward, custodian?", a: "Owner = accountable business leader. Steward = maintains definitions, rules and docs. Custodian = technical team running the systems." },
    { q: "Three numbers for one KPI. Fix?", a: "Name an owner, sign one versioned glossary definition, certify one table, rename the variants." },
    { q: "What does the council do?", a: "Assigns ownership, approves policy, settles disputes. It decides who decides." },
    { q: "Why classify at column level?", a: "So one sensitive column is masked while the rest of the table stays widely usable, and policies follow the tag everywhere." },
    { q: "What decides rows and columns in an access grant?", a: "Purpose and consent decide rows; purpose decides columns and masking. Add expiry and logging." },
    { q: "BLOCK or WARN?", a: "BLOCK what would mislead a decision (missing column, volume crash, stale); WARN the rest." },
    { q: "What is a data contract?", a: "A versioned promise from the producer on schema, meaning, quality and change notice, checked automatically." },
    { q: "What does 'certified' promise?", a: "Owner, linked definition, classified columns, passing quality rules, freshness promise, lineage." },
    { q: "Why lineage for erasure?", a: "It finds every downstream copy, including CRM lists and extracts you would otherwise miss." },
    { q: "Governance metrics?", a: "Outcomes: owned critical elements, dashboards on certified data, incidents caught upstream, time to access, privacy deadlines met." }
  ];

  M.summary = [
    "Data governance decides who owns data, what it means, how good and how protected it must be, and who may use it for what, and makes those decisions enforceable and auditable.",
    "Start narrow and high-stakes: a board KPI and personal data, not every table in the company.",
    "A council assigns ownership; a business owner is accountable, a steward maintains, a custodian runs the systems.",
    "One versioned glossary definition per key term, signed by the owner; variants get honest names instead of being banned.",
    "Profile before you promise; classify at column level; drive masking and access from tags.",
    "Quality rules run before every refresh with BLOCK or WARN severities, backed by a data contract with the source team.",
    "Access is by purpose and consent: least privilege, expiry, logging, automated for standard requests, owner for exceptions.",
    "Lineage finds every copy for impact analysis and erasure; outcome metrics earn the next domain."
  ];

  M.cheatsheet = [
    "DEFINE    governance = who decides meaning · quality · protection · use  + how it is enforced and checked",
    "VS        governance decides · management does · security protects systems · strategy picks goals",
    "ROLES     council (assigns, settles) · owner (accountable, business) · steward (maintains) · custodian (runs)",
    "TERM      name · rule · includes/excludes · owner · steward · version · implemented by",
    "PROFILE   rows · null% · distinct · pattern · PII?  before setting any rule",
    "CLASSIFY  Public · Internal · Confidential · Restricted  + PII label · at column level",
    "QUALITY   completeness · uniqueness · validity · freshness · volume   BLOCK misleading, WARN the rest",
    "CONTRACT  schema · meaning · quality · notice period · version · checked in producer CI",
    "CERTIFY   owner + definition + classification + tests + freshness + lineage = badge",
    "ACCESS    purpose → rows (consent) + columns (mask) · least privilege · expiry · log · owner for exceptions",
    "LINEAGE   impact of a change · root cause · every copy for erasure",
    "PRIVACY   purpose limitation · consent · retention · erasure (GDPR, DPDP Act 2023 + Rules 2025)",
    "MEASURE   owned CDEs · dashboards on certified · incidents caught upstream · time to access · requests on time",
    "TRAPS     tool first · IT owns business data · 400-term wiki · governance = no · rules not in code · forgotten copies"
  ];

  M.checklist = [
    { kind: "Explain", text: "data governance in one sentence, and how it differs from data management, security and strategy" },
    { kind: "Explain", text: "owner, steward, custodian and council, using the ReelBox scene" },
    { kind: "Explain", text: "why access is decided by purpose and consent, with an example of rows and columns" },
    { kind: "Do", text: "classify a table's columns and write three quality rules with BLOCK or WARN (Lab 1)" },
    { kind: "Do", text: "write one glossary entry with a rule, edge cases, owner and version" },
    { kind: "Debug", text: "a failing governance programme: spot the no-owner, open-access and rules-on-paper problems" }
  ];

  M.teachBack = "In chat, explain in your own words: in the 'Rules on paper' replay, the table had an owner, a definition and a certified badge, so why did the board still see 0.31 million subscribers? And in the healthy flow, which two controls let the marketing analyst get data in about a day without breaking anyone's consent?";

  M.whatChanged = "What changed: a table nobody owned, with three competing numbers, became a governed asset. It now has an accountable owner and steward, one versioned definition, classified columns, 18 automated rules and a data contract, a certified badge, purpose- and consent-based access that takes about a day, lineage to every copy, and an audit trail. The same roles, scheme and policies now carry into the next domain.";

  M.progressNote = "PROGRESS NOTE · Data Governance course\nDone: Module 1 (what governance is; owner, steward, custodian, council; glossary definition; classification; quality rules and contracts; purpose-based access; lineage and erasure; outcome metrics)\nLab 1: [done / not done]   Quiz 1: [score] of 5\nWeak spots: [fill in from quiz misses, or leave for me to fill]\nMini-project 1 (governance card for one dataset): [sent / not sent]\nNext: Module 2 Roles and operating model (RACI, central vs federated, decision rights)";

  M.next = { id: "m2", label: "Module 2", title: "Roles and operating model",
    text: "We open the Roles column. You will design who decides what across a whole company: owners per domain, stewards with real time budgets, custodians, the council's charter and escalation path, and a full RACI. You will compare central, federated and hub-and-spoke models, see where data mesh fits, and work out how approvals get delegated so the owner only sees exceptions. Your mini-project card gets a RACI and a decision-rights table.",
    how: "Take the 5-question quiz, send me your score, your teach-back and the mini-project, then say \"next module\"." };
})();
