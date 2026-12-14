/* ===== Module 1: failures, practice, mistakes, interview (part E) ===== */
(function () {
  var M = window.COURSE.modules.m1, D = 86400000;

  M.failures = [
    { id: "none", label: "Healthy (use-case-led strategy)", note: "" },
    { id: "techfirst", label: "Platform first, no use case", killNodes: ["backlog"],
      note: "Rewind. The CEO reads that competitors are 'data-driven' and approves an 18-month programme to buy a modern data platform and load every system into it. Use cases will come 'once the foundation is ready'.",
      fix: "Fix: start from one or two scored use cases tied to a goal, and build only the platform pieces they need. The platform still gets built, but in the order decisions need it, and every piece has a user on day one. Slide Load to see how running a big platform with no users eats the team's capacity.",
      patch: {
        1: { type: "req", info: "Goal: 'become data-driven'; buy a modern data platform",
             caption: "The CEO asks for a data platform, not a business result. There is no metric, no target and no date.",
             why: "Without a measurable goal, nobody can later say whether the money was well spent.", tip: "A tool purchase posing as a goal." },
        2: { from: "strat", to: "platform", type: "write", info: "18-month programme: platform selection, then ingest all 40 systems",
             caption: "Six weeks go into comparing vendors. The plan is to load all 40 source systems before building anything for the business.",
             why: "Platform choice is made before anyone knows which questions it must answer." },
        3: null,
        4: { from: "strat", to: "sources", type: "req", info: "Ingest everything: 40 systems, 3,000 tables",
             caption: "Engineers start copying every table from every system, because 'we might need it'.", why: "Most of it will never be queried, but all of it must be paid for, secured and kept running." },
        5: { from: "sources", to: "platform", type: "fail", ms: 270 * D, info: "Month 9: 60% of tables loaded, 0 business decisions changed",
             caption: "Nine months in, most data has landed, but nothing has changed for a single customer, and the churn definition problem has not even been discovered.",
             why: "The real blocker (three definitions of churn) is a people problem that only shows up when you try to use the data." },
        6: { type: "fail", info: "Governance as a separate project: 400-term glossary, no owner signs",
             caption: "A governance team writes a glossary of 400 terms. No business leader agrees to own any of them, so none is official.",
             why: "Governance disconnected from a use case has no one who needs the answer, so nobody decides." },
        7: null,
        8: { from: "platform", to: "team", type: "fail", info: "The data team spends 70% of its time keeping pipelines running",
             caption: "Thousands of unused tables still break, and someone has to fix them every morning.", why: "Every table you load is a cost forever, used or not." },
        9: { type: "fail", info: "47 dashboards built on request; 6 are opened weekly",
             caption: "Requests arrive one by one, so the team builds what is asked. Most dashboards are opened once.", why: "Dashboards without a decision attached do not change anything." },
        10: null, 11: null, 12: null,
        13: { from: "ceo", to: "strat", type: "fail", ms: 180 * D, info: "Month 15: 'What did the ₹6 crore buy?' No answer",
              caption: "The CFO asks what the programme delivered. There is no use case, no holdout and no churn change to point to.",
              why: "No goal at the start means no result at the end. Budget is frozen." },
        14: null
      } },
    { id: "nogov", label: "No owners, no shared definition", killNodes: ["gov"],
      note: "Same goal and same use case, but the team skips governance to 'move fast'. Nobody is made owner of the churn metric, each team keeps its own definition, and nobody checks which personal data the model may use.",
      fix: "Fix: before building, name an accountable owner for the metric (here the CFO), have a steward write one definition into the glossary, and run a short privacy check on purpose and minimisation. It took 10 days in the healthy flow and saved months of argument.",
      patch: {
        5: { type: "resp", info: "Three churn definitions found; parked as 'to sort out later'",
             caption: "The team notices that Marketing, Finance and Product define churn differently, and decides to deal with it later.", why: "Later never comes, because no one has the authority to choose." },
        6: null,
        7: { from: "strat", to: "platform", type: "write", info: "Each team builds its own churn table; support ticket text copied in 'just in case'",
             caption: "Three churn tables appear in the warehouse. The data scientist also copies raw support tickets, full of phone numbers and addresses, into the training data.",
             why: "Duplicate logic drifts apart, and unreviewed personal data is a legal and trust risk." },
        9: { type: "write", info: "Model trained on Marketing's 30-day rule",
             caption: "The model learns Marketing's definition, which counts slow but loyal customers as churned.", why: "The model faithfully learns the wrong target." },
        10: { type: "req", info: "Offers go to many customers who were never leaving",
              caption: "A large share of the 'high-risk' list are customers who order every five weeks. They get free delivery they did not need.", why: "Money is spent where it changes nothing." },
        12: { type: "fail", info: "Growth dashboard: churn 9% · Finance pack: 6%",
              caption: "Four weeks later, the Growth dashboard and the Finance monthly pack disagree by 3 points.", why: "Leaders now have two numbers and cannot tell if anything worked." },
        13: { type: "fail", info: "Value review spends the hour arguing; privacy complaint received",
              caption: "The review meeting debates whose number is right. A customer complains that a support conversation was used for marketing.",
              why: "Without owners and definitions, data creates arguments instead of decisions. Without a privacy check, it creates risk." },
        14: { type: "fail", info: "Use case 2 paused until 'the numbers are sorted'",
              caption: "Leadership pauses new work until Finance and Marketing agree, which they cannot do on their own.", why: "Governance debt blocks the flywheel." }
      } },
    { id: "noholdout", label: "No control group", killNodes: [],
      note: "Same goal, same data, same model. But to 'not waste' high-risk customers, the campaign goes to all 120,000 of them. Nobody is held back.",
      fix: "Fix: hold back a random 10% (or more for small groups) from every campaign, agree the value formula with Finance before launch, and compare treated against control. That gap is the number leaders will fund.",
      patch: {
        10: { info: "All 120,000 high-risk customers get the offer; no one held back",
              caption: "Every high-risk customer receives the offer. There is no comparison group.", why: "It feels generous, but it destroys the ability to measure." },
        11: { info: "Offer to 120,000 customers: free delivery on the next 3 orders", caption: "The offer goes out to the whole list.", why: "Same action, but now nothing to compare it with." },
        12: { type: "fail", info: "Targeted group churn: 19%. Is that good or bad?",
              caption: "19% of targeted customers left. Without a control group nobody knows whether that is better than doing nothing, or worse.",
              why: "High-risk customers churn a lot anyway. A raw rate says nothing about the campaign's effect." },
        13: { type: "fail", info: "Company churn 6.0% → 5.7%, but a competitor raised prices the same month",
              caption: "Overall churn dipped, but a rival also raised prices and the festival season started. The CFO asks how much was the campaign. Nobody can say.",
              why: "Without a holdout, other events explain the result just as well." },
        14: { type: "fail", info: "Offer budget cut by half; use case 2 delayed",
              caption: "Facing ₹72 lakh a month of offer cost and no proven effect, Finance cuts the budget.", why: "Unproven value looks like cost." }
      } }
  ];

  M.practice = [
    { level: "Easy", task: "Label each as a data strategy, a data architecture, data governance, or a tool purchase: (a) 'Reduce churn from 6% to 4% using risk scoring and targeted offers, then delivery alerts', (b) 'Sources land in bronze, silver and gold layers in a cloud warehouse', (c) 'The CFO owns the churn metric; a steward maintains its definition', (d) 'We are buying a lakehouse licence'.",
      hint1: "Which one says why and in what order? Which says how data flows? Which says who decides?",
      hint2: "A tool purchase can be part of a strategy, but it is not one.",
      solution: "a strategy (goal, use cases, sequence) · b architecture (how data is stored and moved) · c governance (ownership and definitions) · d tool purchase.",
      why: "Interviewers and leaders often use 'data strategy' loosely. Separating these four cleanly is a senior signal." },
    { level: "Easy", task: "Sort into offensive or defensive: (a) one certified revenue number for the board, (b) personalised product recommendations, (c) deleting customer data after the retention period, (d) a churn-risk campaign, (e) a single master list of suppliers.",
      hint1: "Offence grows revenue or customers. Defence controls risk and creates a single source of truth.",
      hint2: "Master data and compliance are classic defence.",
      solution: "a defence · b offence · c defence · d offence · e defence.",
      why: "A good strategy names its balance out loud. Most mature companies need both, in different amounts." },
    { level: "Medium", task: "A hospital chain's goal is to cut average emergency waiting time from 95 to 60 minutes within a year. Write the first four lines of its data strategy: goal, one first use case with its decision, the data it needs, and how you will measure value.",
      hint1: "What decision, made every day, most affects waiting time?",
      hint2: "Think about staffing shifts against predicted arrivals, and measure against comparable sites or weeks.",
      solution: "Goal: ED wait 95 → 60 min by next December, owner COO. Use case 1: forecast hourly patient arrivals per site 7 days ahead, so rota managers staff to demand (decision: how many nurses and doctors per shift). Data: past arrivals by hour, triage level, local events and weather, current rotas; owner of the 'wait time' definition named (arrival to first clinician). Value: pilot in 3 sites, compare wait time to 3 matched sites (or alternating weeks) for 8 weeks; convert minutes saved into patient outcomes and overtime cost.",
      why: "Same chain as FreshBasket, in a new domain: goal, decision, data, owner, proof. If you can do this for any industry, you understand the idea, not just the example." },
    { level: "Interview", task: "Interviewer: 'You join as head of data. The CEO says: we need a data strategy in 90 days. What do you do in the first 30?' Answer in 5 or 6 sentences.",
      hint1: "Listen before you build. Who do you talk to, and what do you look for?",
      hint2: "End the 30 days with a short list of goals, candidate use cases, the biggest gaps, and one quick win already started.",
      solution: "Weeks 1 to 2: interview the CEO, CFO and 6 to 10 business leaders on their goals, the decisions they struggle with and the numbers they distrust; meet the data team and review the platform, costs and the top 20 reports. Weeks 2 to 3: build a light current-state view: key sources, quality, ownership gaps, and a rough maturity score. Week 3: draft 8 to 10 candidate use cases tied to company goals and score them with the business on value and feasibility. Week 4: agree the top two, pick one quick win that can show value in about a quarter with a holdout, and name owners for the two or three metrics it depends on. Days 31 to 90 then turn this into the roadmap, operating model and budget.",
      why: "Strong answers sound like a plan with listening first and a quick win, not a technology wish list." },
    { level: "Debug", task: "A retailer's data strategy slide says: 'Vision: be data-driven. Pillars: modern cloud platform, data lake, AI, data culture. KPI: number of dashboards built. Year 1: migrate all data to the cloud.' List four problems and fix each in one line.",
      hint1: "Look for: a goal you cannot measure, a KPI that counts output not outcome, and a sequence that delays value.",
      hint2: "What is missing entirely: owners, use cases, a value measure?",
      solution: "1 Vision is unmeasurable → tie to 2 or 3 company goals with numbers and dates. 2 Pillars are technologies, not outcomes → replace with prioritised use cases plus the capabilities they need. 3 'Dashboards built' measures output → measure decisions changed and value (₹, customers, hours) against a control. 4 'Migrate all data in year 1' is platform-first → migrate what the first use cases need, ship one in a quarter. 5 (bonus) No governance or owners → name an owner for each key metric and a privacy check.",
      why: "This slide exists, in some form, in a lot of companies. Spotting the pattern fast is a practical, interview-ready skill." },
    { level: "Mini-project", task: "Mini-project 1 · One-page data strategy for a subscription business you know (a streaming service, a gym chain, a SaaS tool, or FreshBasket's competitor). Acceptance criteria: (1) one company goal with a baseline, target, date and owner; (2) three candidate use cases scored 1 to 5 on value and feasibility, with the first one chosen and one parked, each with a reason; (3) for the first use case: the decision it changes, the data it needs (with a red, amber, green fitness score per source) and the metric definition with an owner; (4) how value will be measured, including a control group; (5) one offensive and one defensive item; (6) the 'not now' list. Use the template from Lab step B2. Send it in chat for review; Module 2 will deepen it with a KPI tree.",
      hint1: "Pick a goal you can put a number on: churn, conversion, cost per order, time to resolve.",
      hint2: "Your first use case should be valuable and feasible with data that already exists.",
      solution: "A strong answer for a streaming service: Goal: monthly churn 5% → 3.5% in 12 months, owner Chief Growth Officer. Use cases: (1) at-risk subscribers get a personalised 'your next watch' push, 5 × 4 = 20, start; (2) failed-payment recovery with smart retries, 4 × 5 = 20, also strong; (3) AI-generated trailers, 2 × 2, parked (no link to churn). Data: viewing history (green), payments (green), app events (amber, 6% missing ids); churn = 'subscription ended and not restarted within 14 days', owner CFO. Value: 10% random holdout, 6 weeks, net value = saved subscribers × ₹ margin × months, agreed with Finance. Offence: personalised recommendations; defence: one certified subscriber count for the board. Not now: building a full content-analytics lake.",
      why: "This one page is the core artifact of the whole course. Each later module adds a layer to it." }
  ];

  M.mistakes = [
    { m: "Starting with the tool: 'our data strategy is to move to a lakehouse'.", fix: "A platform is a means. Start from goals and decisions, then choose the platform pieces that the first use cases need." },
    { m: "Writing a 60-page document that nobody reads.", fix: "One page that leaders sign, plus a roadmap refreshed every quarter. Detail lives in the backlog, not the strategy." },
    { m: "Measuring the data team by output (dashboards, tables, models built).", fix: "Measure outcomes: decisions changed, ₹ or hours saved, the goal's own KPI, all against a control." },
    { m: "Treating governance as a separate compliance project.", fix: "Attach governance to use cases: each use case names the owners, definitions and privacy checks it needs, and those become the standard." },
    { m: "Letting every team keep its own version of a key metric.", fix: "One accountable owner per key metric, one glossary entry, one certified table. Other variants get different names." },
    { m: "Launching a pilot without a holdout.", fix: "Hold back a random group from the start and agree the value formula with Finance before launch." },
    { m: "Spreading the team across 15 small requests.", fix: "Run 3 to 5 prioritised use cases at a time and keep a written 'not now' list that leadership has agreed." }
  ];

  M.daily = [
    { p: "Your manager asks for a dashboard 'to understand churn'.", fix: "Ask which decision it will support and who will act on it each week. If there is no decision, propose the smallest analysis that could create one." },
    { p: "Two reports in the monthly pack show different revenue numbers.", fix: "Find the two definitions, take them to the metric's owner (or ask leadership to name one), get one written rule, and rename the other variant." },
    { p: "Leadership wants 'an AI strategy' next quarter.", fix: "Treat AI as one more use-case type: same scoring, same data readiness check, same holdout. Most AI use cases fail on data, not models (Module 9)." }
  ];

  M.spoken60 = "A data strategy is the plan for which business decisions data will improve, what has to be true for that to work, and in what order. I always start from two or three company goals with numbers, owners and dates, for example cutting monthly churn from 6% to 4%. With the business, I turn each goal into candidate use cases, score them on value and feasibility, and pick one that can show value within a quarter, with a written 'not now' list. Then I check only the data that use case needs, fix ownership and definitions, so there is one agreed meaning of churn with an accountable owner, run a privacy check, and build the minimum platform in reusable layers. The use case has to end in a changed decision, like a targeted retention offer, and I measure it against a random holdout, so the value is causal and Finance can sign it. Proven value funds the next use case, which reuses the same foundations. That is the flywheel: offence and defence balanced, governance attached to real use, and a roadmap refreshed quarterly from results.";

  M.interview = [
    { q: "What is a data strategy, and how is it different from a data architecture?",
      a: "A data strategy says which business goals and decisions data will improve, which capabilities that requires, and in what order, with how value will be proven. The architecture is one of those capabilities: how data is collected, stored, moved and served, for example sources to a lakehouse in bronze, silver and gold layers. Strategy is the why and the sequence; architecture is part of the how. Governance and the operating model are other parts of the how.",
      followUp: "Name three other components of a strategy besides architecture. (Use-case portfolio and roadmap; governance with owners and definitions; operating model and skills; value measurement; privacy and security.)" },
    { q: "How do you decide which use case to start with?",
      a: "I list candidates tied to company goals and score them with the business on value and feasibility. Value means money, customers or risk tied to a goal; feasibility means the data exists and is good enough, the skills are there, and it can ship in about a quarter. I pick one that is high on both, prefer one where the business owner is keen and the action is clear, and check that it builds reusable foundations. I also write down what we are not doing yet, and why.",
      followUp: "What if the CEO's favourite idea scores low? (Show the scoring openly, explain the feasibility gap and what would make it feasible, and offer it as a later horizon with the prerequisite capabilities on the roadmap.)",
      trap: "Trap: picking the most technically interesting or most hyped use case. Interviewers want value and feasibility, and a business owner who will act." },
    { q: "Two teams report different numbers for the same KPI. What do you do?",
      a: "First I find out why: almost always it is two definitions, sometimes two sources or timing. Then I take it to an accountable owner, usually the leader whose result the KPI measures, and get one definition agreed and written in the glossary. A steward implements it in one certified table that all reports use, and the other version is kept, if useful, under a different name. I add a quality test and lineage so it stays fixed.",
      followUp: "Who should own the churn metric, and why not the data team? (A business leader accountable for the result, for example the CFO or Chief Growth Officer. The data team implements and stewards; the business must own the meaning.)" },
    { q: "How do you prove a data initiative created value?",
      a: "I design measurement in from the start: a random holdout or control group, an agreed outcome metric, and a value formula agreed with Finance before launch. After a set period I compare treated against control, check significance and group balance, convert the gap into money, subtract the full cost including offers and team time, and also show the effect on the goal's own KPI. Where a holdout is impossible, I use matched sites or before-and-after with a comparison group, and say clearly how strong the evidence is.",
      followUp: "Why not just compare churn before and after launch? (Seasonality, pricing changes and competitors move churn too. Before-and-after cannot separate them; a randomised control can.)",
      trap: "Trap: quoting model accuracy as the value. Accuracy is not money; lift at the decision point and a measured business effect are." },
    { q: "What is the difference between offensive and defensive data strategy?",
      a: "It is a framing from DalleMule and Davenport in Harvard Business Review, 2017. Defence is about control: compliance, security, data quality, and a single source of truth for key data like customers and revenue. Offence is about growth: insights, personalisation, new data products. Every company needs both; the balance depends on the industry and the moment. A bank leans defensive, a retailer offensive. In practice I let offensive use cases pull defensive foundations: the churn campaign is offence, the certified churn definition it needed is defence.",
      followUp: "Give one example of each from a company you know. (For instance, a streaming service: offence = recommendations; defence = one certified subscriber count and data deletion on request.)" },
    { q: "Your data platform programme is 9 months in and leadership is losing patience. What do you do?",
      a: "Stop broad ingestion and pick the one or two highest-value use cases that the data already loaded can support. Put a business owner on each, fix the definitions they need, and ship one with a holdout within 8 to 12 weeks. Show leadership the result in money and in the goal's KPI. Then re-plan the remaining platform work around the next use cases, and switch off pipelines nobody uses to cut running cost.",
      followUp: "How would you have avoided this? (Start use-case-led: build the platform in the order decisions need it.)" }
  ];
})();
