/* ===== Module 1: glossary, flashcards, wrap-up, next (part F) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function g(term, plain, formal, example) { return { term: term, plain: plain, formal: formal, example: example }; }

  M.glossary = [
    g("Forward Deployed Engineer (FDE)", "A software engineer who works with a customer to make the product deliver value for them.", "A customer-embedded engineering role that builds production integrations, data pipelines and applications on a vendor's platform and owns deployment outcomes. Popularised by Palantir; now common at data and AI companies.", "You, building the dispatch board at Northwind Freight."),
    g("Deployment", "Getting the product working, used and useful at one customer.", "The end-to-end process from kickoff to an adopted, measured, maintained workflow in the customer's environment.", "The 6-week pilot plus the rollout to 10 more depots."),
    g("Sponsor", "The senior person who owns the budget and the goal.", "The executive accountable for the engagement's business outcome; signs scope and success criteria.", "VP Operations."),
    g("End user", "The person whose daily work must change.", "The role that uses the delivered workflow; adoption is measured on them.", "Dispatch planners."),
    g("Champion", "An end user who believes in it early and brings colleagues along.", "An influential user who tests early, gives feedback and drives peer adoption.", "The Bristol planner who showed others the board unprompted."),
    g("Gatekeeper", "Someone who can block you but will not use the tool.", "A stakeholder with approval power over access, security, data or process.", "IT security, the TMS database owner."),
    g("Discovery", "Finding out what the real problem is before building.", "Structured research (shadowing, interviews, data exploration) to identify the decision, workflow, constraints and value.", "Three 6 AM mornings beside planners."),
    g("Shadowing", "Watching someone do the work, at the real time and place.", "Contextual observation of a workflow, noting steps, timings, tools, workarounds and decisions.", "Timestamped notes from 06:05 to 08:20."),
    g("Problem statement", "One sentence that says who is stuck, on what, and what it costs.", "[User] needs to [decision] by [time] but cannot because [blocker], which causes [cost].", "Planners need to assign carriers by 08:30 but cannot see today's lateness…"),
    g("Success criteria", "The numbers that say whether it worked, agreed in advance.", "Pre-agreed metrics with baseline and target (primary outcome, secondary, adoption).", "Late % from 11.2 to under 9.0 at pilot depots."),
    g("Pilot", "A small, time-boxed first deployment that proves value.", "A limited-scope engagement with defined users, sites, duration, metrics and a control.", "2 depots, 10 planners, 6 weeks."),
    g("Control group", "Similar people or sites that do not get the change, for comparison.", "A comparison population used to separate the intervention's effect from background trends.", "The other 10 depots, which stayed near 11% late."),
    g("Out-of-scope list", "What you will not do in this phase, written down.", "An explicit exclusion list in the scope document that protects timeline and focus.", "Route optimisation, driver app, other depots."),
    g("System of record", "The system that holds the official version of the data.", "The authoritative source for a data entity, against which other copies are reconciled.", "The TMS database for loads."),
    g("Least privilege", "Ask for only the access you need.", "Granting the minimum permissions required for a task, which also speeds up security approval.", "SELECT on four tables of a read replica."),
    g("Entity resolution", "Working out that different records are the same real thing.", "Matching and merging records that refer to the same entity across sources, via normalisation, rules or models plus human review.", "'Blue-Line Logistics Ltd.' = 'BLUELINE' = carrier C07."),
    g("Ontology / semantic layer", "Data organised as the business objects people talk about.", "A model of objects, properties, links and actions over underlying tables (names vary by platform).", "Load, Carrier, Depot, Assignment."),
    g("Write-back", "The app changes data in the source system, not just shows it.", "An action that persists a user decision to a system of record through an approved interface, with audit.", "Assign carrier updates the TMS."),
    g("Adoption", "Whether people actually use it in their real work.", "Usage measured from behaviour: active users, share of actions done in the tool, retention.", "9 of 10 planners daily, 91% of loads assigned in the app."),
    g("Readout", "The meeting where you show results against what was promised.", "A structured presentation of outcomes vs pre-agreed success criteria, with next steps.", "Week 6: 8.4% late vs 10.9% control."),
    g("Handover", "Making sure the customer can run it without you.", "Transfer of operational ownership: runbook, alerts, access, training and a named owner.", "The Northwind data engineer practising a rerun."),
    g("Field feedback", "Telling your own product team what customers keep needing.", "Evidence-based product requests and insights from deployments, feeding the roadmap.", "PR-218: built-in entity resolution.")
  ];

  M.flashcards = [
    { q: "FDE in one line?", a: "A software engineer embedded with a customer, accountable for that customer getting value from the platform, who also feeds back what the product is missing." },
    { q: "The deployment loop?", a: "Kickoff → discovery → scope → access → data → model → prototype with users → harden → go-live → measure → readout → product feedback." },
    { q: "What is the customer's ask?", a: "A proposed solution. It points at the pain; discovery finds the decision behind it." },
    { q: "Problem statement template?", a: "[User] needs to [decision] by [time] but cannot because [blocker], which causes [cost]." },
    { q: "What should you start on day 0, and why?", a: "The access and security request: it is usually the slowest step and can run in parallel with discovery." },
    { q: "Three kinds of success metric?", a: "Primary outcome (sponsor's number), secondary (user's number, such as time), adoption (usage)." },
    { q: "Why a control group?", a: "To show the change came from your work and not from season, weather or a quiet week." },
    { q: "Why test with the same users as discovery?", a: "They recognise their own problem in the tool, give sharper feedback and become champions." },
    { q: "First risk score: rule or ML model?", a: "A transparent rule users can check, until there is labelled history to train and evaluate a model." },
    { q: "Four classic failure modes?", a: "Built as asked · demo on sample data / late access · scope creep · hero mode (runs only by hand)." },
    { q: "Deployed means?", a: "Used, measured and able to run without you: tests, alerts, runbook, named customer owner." },
    { q: "When does a workaround become a product ticket?", a: "Around the third time you build it, filed with evidence: job, frequency, cost, proposal." }
  ];

  M.summary = [
    "An FDE is a software engineer whose job is a customer's outcome: they make a powerful but generic platform solve one customer's real problem, then feed what they learn back into the product.",
    "The loop: kickoff, discovery, scope, access, data, model, prototype with users, harden, go-live, measure, readout, product feedback. People, access and data take more time than app code.",
    "The customer's ask is a solution. Watch the users and find the decision, then write a problem statement: user, decision, deadline, blocker, cost.",
    "Agree a one-page scope with the sponsor: small pilot, primary, secondary and adoption metrics with baselines, a control group and an out-of-scope list.",
    "File a narrow access request on day 0. Land the real system of record early, incrementally and with checks, and reconcile with the customer's existing numbers.",
    "Resolve messy entities into one key, model the users' nouns, and start with a transparent rule.",
    "Test a rough version with the same users within two weeks, watch rather than ask, cut what they ignore.",
    "Harden and hand over before go-live, measure adoption then outcome, read out against the signed numbers, and file what you keep rebuilding as product requests."
  ];

  M.cheatsheet = [
    "DAY 0     outcome questions · name the cast · file access (read-only, replica, named tables)",
    "CAST      sponsor (goal, budget) · end users · champion · gatekeepers (IT, security, data owner)",
    "DISCOVER  shadow at the real time · timestamped workflow map · find the decision",
    "PROBLEM   [user] needs to [decision] by [time] but cannot because [blocker] → [cost]",
    "SCOPE     1 page · pilot size · primary / secondary / adoption metric · control · NOT list",
    "DATA      system of record · incremental + upsert · freshness, volume, key checks · reconcile",
    "MODEL     users' nouns (objects, links, actions) · transparent rule first · definitions written",
    "TEST      same users · real morning · watch, don't ask · ship changes daily",
    "HARDEN    SSO permissions · rule tests · alerts to their on-call · runbook · named owner",
    "MEASURE   adoption → outcome vs control → readout vs signed numbers → costed next step",
    "FEEDBACK  3rd time you build it → product request with evidence (no customer data)"
  ];

  M.checklist = [
    { kind: "Explain", text: "what an FDE does, and how it differs from a software engineer, a solutions engineer and a consultant" },
    { kind: "Explain", text: "the deployment loop, with the person, artifact and main risk at each step" },
    { kind: "Explain", text: "why the access request starts on day 0 and why real data beats sample data" },
    { kind: "Do", text: "turn a requested solution into a problem statement and three discovery questions" },
    { kind: "Do", text: "write a one-page pilot scope with signed metrics and an out-of-scope list (Mini-project 1)" },
    { kind: "Debug", text: "spot built-as-asked, late access, scope creep and hero mode in a deployment plan" }
  ];

  M.teachBack = "In chat, explain in your own words: in the 'Build exactly what was asked' replay, you delivered on time and on scope, yet the account was at risk. Why? And in the healthy flow, which two things done in the first five days made the rest of the pilot work?";

  M.whatChanged = "What changed: a vague ask ('a dashboard') became a decision you could improve, because you watched the work before building. You saw why access starts on day 0, why real data and reconciled numbers decide trust, how a small signed scope protects the date, and what turns a working prototype into a deployment: hardening, an owner, measurement and a readout. Finally, the step most people skip: feeding what you learned back to your product.";

  M.progressNote = "PROGRESS NOTE · Forward Deployed Engineering course\nDone: Module 1 (the FDE role, the deployment loop, problem statements, pilot scope and metrics, access on day 0, entity resolution, hardening and handover, readouts, field feedback)\nLab 1: [done / not done]   Quiz 1: [score] of 5\nMini-project 1: [scope one-pager pasted / not done]\nWeak spots: [fill in from quiz misses, or leave for me to fill]";

  M.next = { id: "m2", label: "Module 2", title: "Discovery and problem framing",
    text: "We go deep on the step that decides everything: running a kickoff, shadowing and interviewing without leading the witness, mapping a workflow with timings, finding the decision and its inputs, sizing the cost of the problem from data, and writing a problem statement a sponsor signs. The scenario is a new customer where the sponsor, the users and the data all tell different stories.",
    how: "Take the 5-question quiz, send me your score, your teach-back, your Lab 1 output and your scope one-pager, then say \"next module\"." };
})();
