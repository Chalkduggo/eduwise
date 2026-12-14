/* ===== Module 1: failures, practice, mistakes, interview (part E) ===== */
(function () {
  var M = window.COURSE.modules.m1, H = 3600000, D = 86400000;

  M.failures = [
    { id: "none", label: "Healthy (discover, scope, start access early, hand over)", note: "" },
    { id: "asked", label: "Build exactly what was asked", killNodes: [],
      note: "Same customer, same platform. This time you skip shadowing and build the late-shipments dashboard the VP described, for all 12 depots. Watch what happens to usage and to the number that matters.",
      fix: "Fix: treat the ask as a hypothesis. Spend 2 to 3 days watching the users make the decision, write a problem statement (user, decision, blocker, cost) and get the sponsor to sign a metric before building. The dashboard was a fine by-product; it was never the product.",
      patch: {
        3: null, 4: null,
        5: { type: "write", info: "Scope: 'late-shipments dashboard, 12 depots, end of month'. Success = dashboard delivered",
             caption: "The scope repeats the ask. Success is defined as delivering the dashboard, not as anything changing.",
             why: "If the success criterion is 'we shipped it', you can succeed while the customer gets nothing.", tip: "Output, not outcome." },
        9: { type: "write", info: "Model = the late-report tables: yesterday's late loads by depot and carrier",
             caption: "You model what the dashboard needs: history of late loads. Nothing about today's carrier capacity, because nobody told you it mattered.",
             why: "Without discovery you model the data you were given, not the decision people make." },
        10: { type: "fail", from: "app", to: "sponsor", info: "Demo to the VP on day 17: 'Looks great.' No planner has seen it",
              caption: "The VP likes the demo. The people who would have to change how they work have not seen it.",
              why: "A sponsor's approval is necessary, not sufficient. Users decide whether value happens." },
        12: { type: "fail", info: "Week 2 after launch: 2 of 10 planners open it; late deliveries 11.1% (no change)",
              caption: "Planners glance at it once and go back to their spreadsheets: it tells them about yesterday, and their decision is about today.",
              why: "A report of what went wrong cannot change a decision that is made before it happens." },
        13: { type: "fail", info: "Readout: 'dashboard delivered on time'. VP's boss asks what changed. Renewal at risk",
              caption: "You delivered on time and on scope, and the business number did not move. The sponsor has nothing to show their boss.",
              why: "Customers renew for outcomes. On-time delivery of the wrong thing still loses the account." },
        14: { type: "fail", info: "Product feedback: 'customers want more chart types' (the wrong lesson)",
              caption: "With no discovery, the feedback you send home is about charts, not about the real need. The product learns the wrong thing too.",
              why: "Bad field insight compounds: it steers the roadmap for every customer." }
      } },
    { id: "sample", label: "Demo on sample data, access asked late", killNodes: ["it"],
      note: "Discovery went well, but the access request was not filed at kickoff. To show progress you build on a spreadsheet export a planner emailed you, and file for access after the demo.",
      fix: "Fix: file a narrow, least-privilege access request on day 0, in parallel with discovery, and build on the real system of record as early as possible. If you must start on an extract, label it as sample on every screen and reconcile its totals with the customer's own report before any demo.",
      patch: {
        2: null,
        6: { from: "files", to: "pipe", type: "write", at: 6 * D, ms: 1 * D, info: "Day 6: build on a CSV export a planner emailed; no access request yet",
             caption: "You load a one-off export a planner kindly emailed you. It is fast, and it is not the real feed.",
             why: "Sample data is fine for learning the shape. It hides freshness, volume, and every messy name someone tidied by hand." },
        7: { type: "fail", from: "fde", to: "it", at: 14 * D, ms: 21 * D, info: "Day 14: after the demo, access request filed. Security review takes 3 weeks",
             caption: "Only after the demo do you ask for real access. Security reviews it properly, which takes three weeks, and the build waits.",
             why: "The slowest step was started last. Nothing about the review was unusual; only the order was wrong." },
        8: { type: "fail", info: "Day 35: real feeds arrive: 0 of 4 carrier names match; the emailed export had been cleaned by hand",
             caption: "The real carrier feeds use different names, and the export you demoed had been tidied by the planner who sent it. Half your joins break.",
             why: "Hand-cleaned samples make demos look better than reality. The gap shows up at the worst time." },
        10: { type: "fail", info: "Board shows 312 late loads last month; the VP's TMS report says 287. Trust drops",
              caption: "The first live numbers disagree with the report the VP has read for years. Nobody cares which is right; they stop believing the board.",
              why: "Reconcile with the customer's existing numbers before anyone sees yours. A mismatch is a trust problem first, a data problem second." },
        12: { type: "fail", at: 51 * D, info: "Go-live day 51, three weeks late. Only 1 week of use before the readout",
              caption: "You go live three weeks late, leaving almost no time to measure anything.",
              why: "Late access does not just delay the build; it eats the measurement window that proves value." },
        13: { type: "fail", info: "Readout: not enough data to claim a result; pilot extended unpaid",
              caption: "With one week of data you cannot claim a result. The pilot is extended at your company's cost.",
              why: "Time-to-value is usually decided by access and data, not by how fast you write code." }
      } },
    { id: "creep", label: "Say yes to everything", killNodes: [],
      note: "Discovery and access go well. Then the VP asks for all 12 depots, route optimisation and a driver app in the pilot, and you agree, to keep them happy.",
      fix: "Fix: a one-page scope with a primary metric, a small pilot (2 depots, 10 users), an explicit out-of-scope list and a phase 2 bucket. 'Not in this pilot, and here is when' keeps the sponsor happy and the date safe. Slide Load to see how FDE hours grow with every depot added.",
      patch: {
        5: { type: "fail", info: "Scope: 12 depots, 60 planners, route optimisation, driver app. No out-of-scope list",
             caption: "You agree to everything. The scope now covers 12 depots, routing and a mobile app, all in 6 weeks.",
             why: "Each yes looks small. Together they turn a test you could pass into one you cannot." },
        8: { type: "fail", ms: 10 * D, info: "12 depots bring 31 sheet formats and 9 carriers: entity resolution takes 10 days, not 2",
             caption: "Every depot has its own sheets and its own carriers. The data work multiplies.",
             why: "Effort grows with sources and edge cases, not with the size of the dashboard." },
        10: { type: "fail", at: 33 * D, info: "Day 33: prototype covers 4 depots; routing half-built; no user test yet",
              caption: "By the date you should be testing with users, you are still building for depots nobody has visited.",
              why: "Breadth before depth means nobody gets something good enough to use." },
        12: { type: "fail", at: 56 * D, info: "Go-live slips past the end of quarter. 60 planners, little training, mixed adoption",
              caption: "You launch late to 60 planners at once, without the champion network a small pilot builds.",
              why: "Big-bang launches spread your attention thin exactly when users need help most." },
        13: { type: "fail", info: "Readout: 'in progress'. Budget review asks what was delivered",
              caption: "At budget review the sponsor has a status update, not a result. Your champion now has a problem.",
              why: "Protecting the sponsor sometimes means protecting them from their own requests." }
      } },
    { id: "hero", label: "Hero mode: you run it by hand", killNodes: [],
      note: "Everything goes well, but to save time you run the morning refresh yourself: a Python script on your laptop at 05:30 that pulls the export and pushes it to the board. No tests, no alerts, no owner.",
      fix: "Fix: scheduled pipelines on the platform, tests on the rules, freshness alerts to the customer's on-call, a runbook and a named owner who has practised a rerun. Then file the reusable parts with your product team. Slide Load: by hand, past about 8 depots there are not enough hours in your week.",
      patch: {
        7: { type: "write", info: "You run refresh.py from your laptop at 05:30 each morning: export → transform → upload",
             caption: "Instead of a scheduled pipeline, you run a script by hand every morning before the planners arrive.",
             why: "It is faster to build and it works, which is exactly why it is dangerous." },
        11: null,
        13: [
          { type: "fail", from: "fde", to: "planner", info: "Final pilot week: you are off sick for 3 days. No refresh. Board shows Friday's data; planners go back to Excel",
            caption: "You are ill for three days. Nobody else knows the script exists. The board quietly shows old data and planners stop trusting it.",
            why: "A deployment that depends on one person is a single point of failure, and stale data that looks live is worse than none." },
          { type: "fail", info: "Readout: good numbers, but the customer asks who runs this when you leave",
            caption: "The results are good, but the VP's IT manager asks the obvious question: who runs this when you leave? There is no answer.",
            why: "Customers buy a capability, not a person. Expansion stalls until it can run without you." }
        ],
        14: { type: "fail", info: "Nothing filed to product; the next customer starts from zero",
              caption: "Busy running the deployment by hand, you never write up what was reusable. The next FDE rebuilds the same thing.",
              why: "Hero mode does not scale for you, the customer or the company." }
      } }
  ];

  M.practice = [
    { level: "Easy", task: "Rewrite this ask as a problem statement (user + decision + blocker + cost), and list the 3 questions you would ask to fill the gaps:\n\n\"We need a Power BI dashboard showing stock-outs across our 80 stores.\" (Head of Retail Ops, a grocery chain)",
      hint1: "Who could prevent a stock-out, and when do they decide? Think about the store manager or the replenishment planner placing orders.",
      hint2: "Shape: [user] needs to [decision] by [time] but cannot because [missing info], which causes [cost]. Leave blanks where you do not know yet.",
      solution: "Draft: 'Replenishment planners need to set tomorrow's order quantity for each store and product by 14:00, but cannot see which items will run out before the next delivery, which causes [x]% stock-outs on top sellers and about [£ lost sales].' Questions: (1) Who decides order quantities, and at what time? (2) What do they look at today, and what do they wish they knew? (3) What number would the Head of Retail Ops report if this worked (stock-out %, lost sales, waste)?",
      why: "The dashboard tells you where the pain is. The problem statement tells you what to build and how to measure it." },
    { level: "Easy", task: "Classify each person in a hospital bed-management pilot as sponsor, end user, champion or gatekeeper, and say what each one needs from you:\n(a) Chief Operating Officer who signed the deal\n(b) Bed managers on each ward\n(c) A senior bed manager who volunteers to test early\n(d) The hospital's information governance lead\n(e) The EHR system's database administrator",
      hint1: "Sponsor = owns budget and the goal. Gatekeeper = can block you but will not use the tool.",
      hint2: "A champion is an end user with influence who adopts early.",
      solution: "(a) Sponsor: a measurable outcome and a story for the board (for example hours patients wait for a bed). (b) End users: less effort and no extra risk of blame. (c) Champion: early access, being listened to, credit. (d) Gatekeeper: a clear, least-privilege data-protection case (what data, why, where stored, who sees it). (e) Gatekeeper: a read-only, low-impact access path and a named contact.",
      why: "Missing a gatekeeper costs weeks; missing a champion costs adoption. Naming the cast on day 0 prevents both." },
    { level: "Medium", task: "For the grocery stock-out pilot, write the success criteria the sponsor should sign: a primary metric with baseline and target, a secondary metric, an adoption metric, a pilot size and a control.",
      hint1: "Primary is the business number (stock-out rate on top 500 items). Secondary is the user's number (time to set orders).",
      hint2: "Pilot small enough to finish: say 6 stores, 2 categories, 4 weeks in use. Control: similar stores not in the pilot.",
      solution: "E.G. Primary: stock-out rate on the top 500 SKUs at pilot stores from 6.5% to under 5.0% over 4 weeks of use. Secondary: order-setting time from 90 to under 40 minutes per planner. Adoption: 80% of pilot orders created or confirmed in the tool. Pilot: 6 stores, fresh and chilled, 8 planners, 6 weeks (2 build, 4 use). Control: 6 matched stores (similar size and region). Out of scope: pricing, promotions, supplier portal.",
      why: "Signed numbers turn the readout into a fact check instead of a debate, and the control group stops a good week from being mistaken for your effect." },
    { level: "Interview", task: "Interviewer (decomposition round): 'A regional airline has our data platform. Their COO says flight delays are costing them too much and wants to use it to fix that. You are the FDE. Walk me through your first two weeks.'",
      hint1: "Do not jump to a model. Ask which delays, which decisions could prevent them, and who makes them.",
      hint2: "Cover: cast, discovery (ops control centre, gate, crew scheduling), narrowing to one decision, data sources and access on day 0, a scope with a metric, and a first prototype.",
      solution: "Day 0: meet the COO, get the cost of delays and the one number they report; identify the cast (ops control, crew scheduling, maintenance, IT/security); file access for the flight ops, crew and maintenance systems. Days 1 to 4: shadow the ops control centre during a morning bank of departures; map where delays start (late inbound aircraft, crew legal-hours limits, turnaround). Pick one decision with daily repetition and data: for example 'which aircraft or crew swaps to make when an inbound flight is late'. Day 5: scope a pilot at one hub, primary metric (knock-on delay minutes per day), adoption metric, out-of-scope list (full schedule optimisation). Week 2: land the flight and crew feeds, reconcile with their on-time report, prototype a swap-suggestion board with a transparent rule, test with 2 controllers. Say the risks out loud: data latency, union and safety rules on crew, and controllers' trust.",
      why: "Decomposition rounds test whether you can turn a vague goal into one decision, one metric and a realistic plan, while naming people and risks, not whether you know airlines." },
    { level: "Debug", task: "Find the four problems in this deployment plan and fix each:\n\nWeek 1  Build dashboard of churned customers for the CMO (as requested)\nWeek 2  Demo to CMO on a CSV the analyst exported\nWeek 3  Request database access; start pipelines\nWeek 4  Launch to all 400 sales reps\nWeek 5  FDE refreshes data manually each morning until the integration is ready\nSuccess = dashboard live by week 4",
      hint1: "Look for: no discovery, access requested late, big-bang launch, hero mode, and an output-style success criterion. (There are five things, four is enough.)",
      hint2: "For each, say what step of the loop is missing or out of order.",
      solution: "(1) No discovery and an output success metric: shadow the reps or the retention team, find the decision (which at-risk accounts to call this week), and sign a metric such as churn rate in the pilot segment vs control. (2) Access requested in week 3: file it on day 0, in parallel. (3) Demo on a hand-made CSV: build on the real source early and reconcile with the CMO's existing churn number first. (4) Launch to 400 reps at once: pilot with one team of 10 to 15 reps and a champion. (5) Manual refresh by the FDE: scheduled pipeline, alerts, runbook, customer owner before launch.",
      why: "Most failed deployments have the right pieces in the wrong order. Reordering the same work is often the whole fix." },
    { level: "Mini-project", task: "Mini-project 1 · Write a real one-page pilot scope. Pick a data or BI problem you know from your own work (or use the grocery stock-out case). In the format of step 5's decode, write: problem statement, users and sites, timeline, primary/secondary/adoption metrics with baselines and targets, control, out-of-scope list, owners and cadence. Paste it in chat.",
      hint1: "Keep it to one page. If it does not fit, the pilot is too big.",
      hint2: "Use E.G. numbers where you do not know the real ones, and mark them.",
      solution: "I will review it as a sponsor and as an FDE lead would: is the decision clear, is the metric measurable from data you can actually get, is the pilot finishable in 6 weeks, and does the out-of-scope list protect the date?",
      why: "The scope one-pager is the single most reused FDE artifact. Writing one for a problem you know makes the loop concrete." }
  ];

  M.mistakes = [
    { m: "Starting to build on day 1 because the ask seems clear.", fix: "Spend 2 to 3 days on discovery. Write a problem statement with a decision and get the sponsor's agreement before coding." },
    { m: "Interviewing users in a meeting room instead of watching them work.", fix: "Shadow the real task at the real time. People skip the steps that feel obvious, and that is where the problem lives." },
    { m: "Defining success as 'delivered'.", fix: "Define it as a number that changes (late %, hours, money) with a baseline, a target and, where possible, a control group." },
    { m: "Requesting data access after the demo.", fix: "File a narrow, read-only, least-privilege request on day 0, with the vendor's security pack attached." },
    { m: "Showing numbers that do not match the customer's existing report.", fix: "Reconcile totals with their report first and explain any difference (definitions, time zones, deletes) before anyone sees a chart." },
    { m: "Saying yes to every request to keep the sponsor happy.", fix: "Keep a written out-of-scope list and a phase 2 bucket. 'Not in this pilot, here is when' is a yes to the sponsor's real goal." },
    { m: "Running things by hand because it is faster this week.", fix: "Schedule, test, alert, document and hand over before go-live. If it needs you to run, it is not deployed." },
    { m: "Treating the deployment as the whole job.", fix: "Send specific, evidenced feedback to your product team. The third time you build something, it should become product." }
  ];

  M.daily = [
    { p: "Your manager forwards a customer email: 'Can you build us an AI chatbot for our sales data?'", fix: "Reply asking for 30 minutes with a sales manager and one rep. Ask what question they could not answer last week and what they did instead. The answer is often a filtered table or a weekly alert, sometimes a chatbot. Decide after you have seen it." },
    { p: "Your pipeline's numbers differ from the finance team's monthly report by 3%.", fix: "Do not argue about which is right. List the definitions side by side (what counts as revenue, which date, time zone, refunds, deletes), find the difference row by row on one day, document it, and agree a single definition with the owner." },
    { p: "A champion user leaves the company in week 3 of a pilot.", fix: "Tell the sponsor the same day, ask who else the planners respect, sit with that person for a morning, and spread ownership: from now on aim for two champions per site." }
  ];

  M.spoken60 = "A forward deployed engineer is a software engineer who works with a customer to make a complex product actually deliver value for them. The loop I follow is: at kickoff, treat the request as a hypothesis and file the data access request the same day, because it is usually the slowest step. Then I shadow the people who make the decision, and write a problem statement: who decides what, by when, what stops them, and what it costs. I agree a one-page scope with the sponsor: a small pilot, a primary metric with a baseline and target, and an out-of-scope list. I land real data incrementally, resolve the messy entities, model it in the users' own terms, and put a rough version in front of the same users within two weeks. Before go-live I harden it: permissions, tests, alerts, a runbook and a named owner on their side. Then I measure adoption and the outcome against a control, read out against the signed numbers, and send what I keep rebuilding back to my product team.";

  M.interview = [
    { q: "What does a forward deployed engineer do, and how is it different from a software engineer, a solutions engineer and a consultant?",
      a: "An FDE writes production software, but at or with a customer, and is accountable for that customer getting value, not just for shipping code. Compared with a product software engineer, the FDE builds on top of the platform for one customer's data and workflow, and feeds back what the core product is missing. Compared with a solutions or sales engineer, the FDE works after the sale and goes much deeper: real pipelines, apps and integrations running in production, not demos and proofs of concept. Compared with a consultant, the FDE uses and improves a product, so the work should get faster from customer to customer instead of being bespoke every time. The common thread is ownership of outcomes in an ambiguous environment.",
      followUp: "Why would a company pay for engineers in the field instead of building a better product? (Because for complex platforms, every customer's data and process differ, and field engineers both win deployments and discover what the product should become. The cost is justified by large contracts and by the roadmap insight.)",
      trap: "Trap: describing it as 'customer support that codes' or 'a consultant'. Stress production software, outcomes and the product feedback loop." },
    { q: "Tell me about a time a customer or stakeholder asked for one thing and you built something different.",
      a: "Use STAR and make the number the hero. Situation: our operations VP asked for a weekly late-shipments report. Task: I owned the data side. Action: before building, I sat with two planners during the morning dispatch and saw that the decision that caused lateness, which carrier gets which load, was made at 8 AM with no view of today's carrier delays. I wrote a one-line problem statement, showed it to the VP with the planners' quote, and proposed a morning risk list instead, with the weekly report as a by-product. Result: planners used it daily, morning planning dropped from about two and a half hours to under one, and late deliveries fell about three points at the pilot sites against a control. What I learned: the ask tells you where the pain is, not what to build.",
      followUp: "What if the VP had insisted on the original report? (Build the report too, since it is cheap, but keep measuring: show usage and outcome data for both and let the evidence decide. Never surprise the sponsor.)",
      trap: "Trap: a story where you overrode the customer. The point is that you found evidence and brought the stakeholder with you." },
    { q: "Decomposition: a hospital wants to use our platform to reduce emergency department wait times. How do you start?",
      a: "I would narrow before I build. First, what does 'wait time' mean to the sponsor: arrival to triage, to doctor, or to a bed? The biggest driver in many hospitals is waiting for an inpatient bed, which depends on discharges upstairs. So I would shadow the bed managers' morning huddle and the ED coordinator, and look for one repeated decision, such as which patients to prioritise for discharge before noon. On day 0 I would file information governance and data access requests, because patient data reviews are slow and strict. Then a pilot on two wards with a primary metric like hours from admission decision to bed, an adoption metric, and an out-of-scope list. The first build would be a simple, transparent list built from the patient administration and bed systems, tested with two bed managers within two weeks.",
      followUp: "What data risks would you raise? (Patient privacy and minimisation: only the fields the decision needs; access through the hospital's own identity system; data stays in their environment; clinical safety: the tool suggests, people decide.)",
      trap: "Trap: proposing a machine-learning model for predicting arrivals in the first answer. Show you would find the decision and the bottleneck first." },
    { q: "Your pipeline's numbers don't match the report the customer's executives have used for years. What do you do?",
      a: "I assume it is a definitions problem until proven otherwise, and I fix it before anyone sees my number. I take one day, put both counts side by side, and walk row by row: what counts as late, which timestamp, which time zone, are cancellations and deletes excluded, is there a grace period. Usually it is one or two definitions. Then I agree one definition with the report's owner, write it down in the data model, and if my number is the more correct one, I show the reconciliation to the sponsor so the change is understood rather than a surprise.",
      followUp: "What if the executives' report turns out to be wrong? (Say so carefully and privately first, with the evidence, to the owner and the sponsor. Let them decide how to communicate it. Your goal is trust in the numbers, not winning.)" },
    { q: "A customer asks for a feature our product doesn't have. How do you handle it?",
      a: "First I find the job behind the request: what are they trying to do, how often, and what does it cost them now. Often the platform can already do it in another way, or a small piece of custom code on top solves it for this customer. If it is genuinely missing, I build the smallest workaround that unblocks them without creating something unmaintainable, and I file it with my product team as a specific request with evidence: the job to be done, how many customers I have seen it at, what my workaround cost and what a product version would need. I am honest with the customer about whether and when it might become product, without promising roadmap dates I do not own.",
      followUp: "When would you refuse to build a workaround? (When it creates a security or data risk, when it would need ongoing manual effort from you, or when it conflicts with a product direction already planned. Say why, and offer an alternative.)" },
    { q: "How do you know a deployment was successful?",
      a: "Three layers, in order. Adoption: the intended users use it as part of their real work, measured from usage data, for example 9 of 10 planners daily and most actions done in the tool. Outcome: the metric the sponsor signed moved against a baseline, ideally against a control group so it is not seasonal, for example late deliveries down about three points at pilot sites while control sites were flat. Durability: it runs without me, with an owner on their side, alerts, a runbook, and the customer wanting to expand it. If any one of those is missing, it is not a success yet, even if the code shipped on time.",
      followUp: "What if usage is high but the outcome metric didn't move? (Check the logic: maybe the tool saves time but does not change the decision, or the metric is driven by something else. Go back to the users, look at overrides, and revisit the hypothesis with the sponsor honestly.)" }
  ];
})();
