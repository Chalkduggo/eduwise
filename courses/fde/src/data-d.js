/* ===== Module 1 steps 8-14 (part D) ===== */
(function () {
  var S = window.COURSE.modules.m1.steps, H = 3600000, D = 86400000;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 8, from: "files", to: "pipe", type: "write", ms: 2 * D, info: "Carrier sheets + 2 ETA APIs joined to TMS carriers: 0 of 4 names match as typed; a mapping table fixes it",
    caption: "Next you bring in the carriers' capacity sheets and their ETA feeds. The same carrier is spelled differently in every source, so a plain join matches nothing until you build a mapping.",
    why: "Messy, real-world data is where demos die. The FDE who finds and fixes this before users see it is the one whose numbers people believe.",
    deep: "Entity resolution: decide what 'the same carrier' means and make it a key. Start simple: normalise case and punctuation, strip words like Ltd and Logistics, then keep an explicit mapping table (sheet name → carrier_id) that a planner can correct. Prefer stable identifiers when they exist (a carrier's company registration number or the TMS carrier_id inside the API payload). Log every unmatched row and show the count in the app; never drop them silently. Lab 1 part B does exactly this on toy data: 0 of 4 names match as typed, 4 of 4 after normalising.",
    say: "Real sources never agree on names, so I resolve entities into one key with a normaliser plus a mapping table users can fix, and I surface unmatched rows rather than dropping them.",
    tip: "Same thing, many names: resolve to one key.",
    predict: { question: "The TMS says 'BlueLine Logistics'; the capacity sheet says 'Blue-Line Logistics Ltd.'; the API says 'BLUELINE'. You join on carrier name. How many rows match?",
      options: ["All of them: they are obviously the same carrier", "None: a join compares exact strings, so different spellings do not match", "About half, depending on the database"], answer: 1,
      explain: "A join is exact. 'Obviously the same' is a human judgement the computer has not been told. Without a resolved key the dashboard would show BlueLine with zero spare trucks and nobody would trust it again." },
    decode: {
      parts: [{ name: "Sources", share: 45, fields: [
        f("TMS", "BlueLine Logistics (carrier_id C07)", "System of record: the key you resolve to.", true),
        f("Capacity sheet", "Blue-Line Logistics Ltd.", "Emailed weekly, typed by a person.", true),
        f("ETA API", "BLUELINE", "Machine-generated, still different.", true)
      ] }, { name: "Resolution", share: 55, fields: [
        f("Normaliser", "lowercase · drop punctuation · drop Ltd/Co/Logistics", "All three become 'blueline'.", true),
        f("Mapping table", "carrier_alias(alias, carrier_id, source, confirmed_by)", "Explicit and editable. Planners fix the long tail."),
        f("Unmatched", "2 rows this week → shown in the app", "Visible gaps build trust; hidden gaps destroy it.", true)
      ] }],
      raw: "-- carrier_alias (E.G.)\nalias                       source          carrier_id  confirmed_by\nBlue-Line Logistics Ltd.    capacity_sheet  C07         planner P2\nBLUELINE                    eta_api         C07         auto (normaliser)\nRAPID HAUL                  capacity_sheet  C02         auto (normaliser)\nCoastal Freight             capacity_sheet  C11         auto (normaliser)\n\nnaive join on name:   0 / 4 matched\nafter normaliser:     4 / 4 matched   (unmatched rows this week: 2, flagged)"
    }
  });

  S.push({
    n: 9, from: "pipe", to: "app", type: "write", ms: 2 * D, info: "Data model: Load, Carrier, Depot, Lane, Assignment + late-risk rule (ETA later than promised − 2 h)",
    caption: "You shape the tables into the things planners talk about: loads, carriers, depots, lanes and assignments. On top you add one rule the planners helped write: a carrier is at risk today if its trucks are running more than 2 hours behind.",
    why: "Users think in business objects, not tables. A model in their language makes the app easy to build, easy to explain and reusable for the next use case.",
    deep: "Many platforms call this an ontology or semantic layer: objects (Load, Carrier), properties (promised_at, spare_trucks), links (Load assigned to Carrier) and actions (Assign carrier, which writes back). Start with the smallest model that supports the decision. Make the first risk score a transparent rule, not a machine-learning model: planners can check it against their own judgement ('yes, BlueLine is stuck on the M62'), and you can replace it with a model later once there is labelled history. Write down every definition: what counts as 'late' (delivered after promised_at + 15 min grace) must match what the sponsor's penalty report uses.",
    say: "I model the business objects the users already talk about, and I start the late-risk score as a transparent rule the planners helped write, so they trust it before anything more clever replaces it.",
    tip: "Model the user's nouns; start with a rule.",
    decode: {
      parts: [{ name: "Objects", share: 55, fields: [
        f("Load", "id, depot, lane, promised_at, status", "One delivery. The thing planners assign."),
        f("Carrier", "id, name, spare_trucks_today, avg_delay_today", "Joined from TMS + sheet + API through the resolved key.", true),
        f("Assignment", "load → carrier, by, at", "An action that writes back to the TMS through an approved API.", true)
      ] }, { name: "Rules", share: 45, fields: [
        f("Late (definition)", "delivered_at > promised_at + 15 min", "Must match the penalty report, or the readout is argued about.", true),
        f("At risk today", "avg_delay_today > 2 h OR spare_trucks = 0", "Written with the planners. Simple enough to check by eye.", true)
      ] }],
      raw: "# model/dispatch.yaml (E.G.)\nobjects:\n  Load:       {key: load_id, props: [depot_id, lane_id, promised_at, status]}\n  Carrier:    {key: carrier_id, props: [name, spare_trucks_today, avg_delay_today_min]}\n  Assignment: {key: [load_id, carrier_id], props: [assigned_by, assigned_at]}\nlinks:\n  Load -> Carrier via Assignment\nrules:\n  is_late:       delivered_at > promised_at + interval '15 min'\n  at_risk_today: avg_delay_today_min > 120 OR spare_trucks_today = 0\nactions:\n  assign_carrier: writes TMS via POST /api/assignments (approved in IT-4471b)"
    }
  });

  S.push({
    n: 10, from: "app", to: "planner", type: "resp", ms: 5 * D, info: "Prototype on day 17, tested with the same 3 planners: they skip the charts and use 'Assign' 40 times a morning",
    caption: "A first version of the dispatch board is ready in two days. You sit with the same three planners while they use it on a real morning. They ignore the charts you were proud of and use one thing constantly: the list of today's loads with a suggested carrier and an Assign button.",
    why: "Real users with real data are the only valid test. Watching them use it, rather than asking if they like it, tells you what to cut and what to polish.",
    deep: "Test protocol: same users as discovery (they recognise their own words, which builds ownership), real morning, real data, you silent with a notebook. Measure time to final assignments (today 08:05 instead of 08:20, already better), count actions, write down every hesitation. Changes after day 1: remove two charts, make the risk reason visible on every row ('BlueLine: 3 h avg delay on M62'), add 'override with reason' so planners stay in control and you learn when the rule is wrong. Ship changes daily; the champion (the Head of Planning's best planner) starts showing colleagues without being asked.",
    say: "I put a rough version in front of the same users on a real morning within two weeks, watch rather than ask, and cut whatever they ignore; here the charts went and the assign list became the product.",
    tip: "Watch them use it; cut what they skip.",
    predict: { question: "Planners use the suggested-carrier list but ignore the late-shipments charts the VP asked for. What do you do?",
      options: ["Keep both: the VP asked for charts and signed the contract", "Make the list the main screen, move the charts to a weekly view for the VP, and tell the VP why with the usage numbers", "Remove the charts and do not mention it"], answer: 1,
      explain: "Both audiences matter, but for different jobs: planners act at 07:30, the VP reviews on Friday. Show the VP the evidence (usage counts, time saved) and give them a view that fits their job. Surprises erode trust; data makes the change easy to accept." },
    decode: {
      parts: [{ name: "What you saw", share: 55, fields: [
        f("Assign clicks", "≈ 40 per planner per morning", "The core action. This is the product.", true),
        f("Chart views", "1 in 3 mornings", "Nice to have. Move it out of the way.", true),
        f("Finished by", "08:05 (was 08:20 to 08:30)", "Early sign of the secondary metric moving.", true)
      ] }, { name: "What you changed", share: 45, fields: [
        f("Risk reason on each row", "\"BlueLine · 3 h avg delay · M62\"", "People trust what they can check."),
        f("Override with reason", "planner can pick another carrier", "Keeps humans in charge; overrides teach you where the rule is wrong."),
        f("Weekly VP view", "late % by depot vs control", "The original ask, delivered where it is useful.")
      ] }],
      raw: "USER TEST · day 17 · Leeds · planners P1, P2, P3 (E.G.)\n06:02  P2 opens board; reads top 5 'at risk' rows aloud\n06:15  assigns 31 loads without opening a sheet\n06:40  overrides 2 suggestions: \"Rapid Haul driver off sick, they told me by text\"\n07:50  done; 46 loads assigned. Charts tab: never opened\nChanges shipped day 18: charts -> weekly view; reason shown per row; override reason field"
    }
  });

  S.push({
    n: 11, from: "fde", to: "app", type: "write", ms: 6 * D, info: "Harden for production: depot-level permissions, tests, freshness alerts, runbook, customer owner named",
    caption: "Before go-live you turn the prototype into something that can run without you: each planner sees only their depot, the pipelines have tests and alerts, there is a written runbook, and a named person on Northwind's data team owns it.",
    why: "A deployment that only works while the FDE is in the building is a demo. Hardening and handover are what make the value last after you move on.",
    deep: "Checklist: permissions through the customer's SSO groups (planners per depot, VP read-only across depots), no personal data beyond what the decision needs; tests on the late and at-risk rules with known cases; alerts on freshness (no successful run for 2 hours at 06:00 pages the customer's on-call, not just you); write-back actions logged with who and when; a one-page runbook (what runs when, how to rerun, who to call, how to add a depot); and a handover session with Northwind's data engineer, who reruns a failed pipeline while you watch. Leave the code in their repository or the platform's version control, not on your laptop.",
    say: "Before go-live I add permissions through their SSO, tests on the business rules, freshness alerts to their on-call, a runbook, and a named owner on their team who has practised a rerun with me watching.",
    tip: "If it needs you to run, it isn't deployed.",
    decode: {
      parts: [{ name: "Safe", share: 45, fields: [
        f("Permissions", "SSO groups: dispatch-leeds, dispatch-bristol, ops-exec", "Least privilege for people, managed by the customer.", true),
        f("Audit", "every Assign logged: who, when, from what to what", "Write-back must be traceable.")
      ] }, { name: "Runs without you", share: 55, fields: [
        f("Tests", "12 rule tests, run on every change", "Known inputs, known outputs: the late definition cannot drift.", true),
        f("Alerts", "freshness > 2 h at 06:00 → customer on-call", "The customer hears first, not your inbox.", true),
        f("Owner", "Northwind data engineer (named)", "A person, not a team alias. Practised a rerun.", true),
        f("Runbook", "1 page: schedule, rerun, add a depot, contacts", "Written for someone who was not in the room.")
      ] }],
      raw: "RUNBOOK · Dispatch board (E.G.)\nOwner      Northwind data engineering (primary: <named engineer>), vendor FDE (secondary until wk8)\nSchedule   tms_loads hourly 05:00-20:00 · carrier_sheets 05:30 · eta_api every 15 min\nAlert      no successful tms_loads run since 04:00 at 06:00 -> PagerDuty 'northwind-data'\nRerun      Platform > Pipelines > tms_loads > Run from watermark\nAdd depot  add SSO group + depot_id to config/depots.yaml, then run backfill job (≈ 20 min)\nKnown gap  Northstar sends capacity by email body: parsed by rule, 1-2 rows/wk need manual fix"
    }
  });

  S.push({
    n: 12, from: "planner", to: "metric", type: "hit", at: 28 * D, ms: 14 * D, info: "Go-live day 28 at 2 depots: 9 of 10 planners use it daily; planning time 2.5 h → 50 min",
    caption: "On day 28 the board goes live at Leeds and Bristol. Over the next two weeks 9 of 10 planners use it every morning, and morning planning drops from about two and a half hours to under an hour.",
    why: "Adoption comes before value. If people do not use it, no number can move; if they do, you can measure exactly what changed.",
    deep: "Instrument usage from day one: daily active planners, assignments made through the app vs outside it, overrides and their reasons, time from first login to last assignment. Watch for quiet non-adoption: one planner who still uses the master spreadsheet usually has a reason (a carrier only they deal with); go and ask. Compare pilot depots against the 10 control depots so that a quiet week is not mistaken for your effect. Share a short weekly note with the sponsor and champion: usage, one win in a planner's words, one problem and what you did about it.",
    say: "I measure adoption first, daily active users and actions done in the tool, then the outcome metric against a control group, and I chase the one user who is not adopting because they usually know something I don't.",
    tip: "No usage, no value. Measure both.",
    decode: {
      parts: [{ name: "Adoption", share: 45, fields: [
        f("Daily active planners", "9 of 10 (target 8)", "Passed. The tenth uses it 2 days a week; you asked why.", true),
        f("Assignments in app", "91% of loads", "The rest are phone-ins handled outside: a known gap.", true),
        f("Overrides", "6% with reasons", "Reasons feed the next rule change.", true)
      ] }, { name: "Early outcome", share: 55, fields: [
        f("Planning time", "2.5 h → 50 min per planner", "Secondary metric met. ≈ 17 planner-hours a day back.", true),
        f("Late % (2 weeks)", "11.2% → 8.9% pilot · 11.0% control", "Promising, but wait for 4 weeks before claiming it.", true)
      ] }],
      raw: "WEEKLY NOTE · pilot wk2 of 4 in use (E.G.)\nUsage     9/10 planners daily · 91% of loads assigned in app · 6% overrides\nTime      avg morning planning 50 min (baseline 2.5 h)\nOutcome   late deliveries: pilot 8.9% · control 11.0% (2 weeks, not yet significant)\nWin       \"I finished before the 8:30 call for the first time this year.\" (planner, Bristol)\nIssue     Northstar email parsing missed 3 rows Tue · fixed rule, added alert"
    }
  });

  S.push({
    n: 13, from: "metric", to: "sponsor", type: "resp", ms: 2 * H, info: "Week-6 readout: late 11.2% → 8.4% at pilot depots (control 10.9%), ≈ $70k/yr penalties avoided at 2 depots (≈ $450k if it holds at 12)",
    caption: "In week 6 you present the results to the VP against the numbers they signed: late deliveries down from 11.2% to 8.4% at the pilot depots while the control depots stayed near 11%, planning time down by more than half, 9 of 10 planners using it. The VP asks for the other 10 depots.",
    why: "A readout against pre-agreed metrics turns a pilot into an expansion. The sponsor needs a story they can repeat to their own boss, with honest numbers.",
    deep: "Structure: the problem in one line, what you built in one screenshot, the agreed metrics with baseline, target, result and the control group, a planner quote, what did not work, and a costed next step. Be honest about uncertainty: 4 weeks at 2 depots is a small sample; say so, and propose measuring the rollout in waves so the effect keeps being tested. Translate to money carefully, with the method shown (E.G. late loads fell by a quarter, the pilot depots carry about 15% of the $1.8M penalty bill, so about $70k a year, or about $450k if the effect holds at all 12). Then offer the phase 2 list from step 5, now funded by evidence.",
    say: "I read out against the metrics the sponsor signed, with the control group and the uncertainty stated, and I end with a costed next step, which here was rolling out to the other 10 depots in two waves.",
    tip: "Readout = signed metrics vs results + next step.",
    decode: {
      parts: [{ name: "Results vs scope", share: 60, fields: [
        f("Late deliveries", "11.2% → 8.4% (target < 9.0) · control 10.9%", "Primary metric met, and the control shows it is not seasonal.", true),
        f("Planning time", "2.5 h → 50 min (target < 1 h)", "Secondary met.", true),
        f("Adoption", "9/10 daily (target 8/10)", "Met.", true),
        f("Money", "≈ $70k/yr at 2 depots · ≈ $450k/yr at 12", "Method: a 25% cut in late loads × that share of the $1.8M penalty bill. An estimate, not a promise.", true)
      ] }, { name: "Next", share: 40, fields: [
        f("Decision", "Roll out to 10 more depots in 2 waves", "Waves keep a control group and limit risk.", true),
        f("Phase 2 list", "Route optimisation (scoping only)", "From step 5, now backed by evidence.")
      ] }],
      raw: "PILOT READOUT · week 6 (E.G.)\n1 Problem    planners assigned carriers blind to today's lateness\n2 Built      dispatch board: late-risk per carrier + one-click assign\n3 Results    metric        baseline  target  result  control\n             late %        11.2      < 9.0   8.4     10.9\n             planning h    2.5       < 1.0   0.83    -\n             adoption      -         8/10    9/10    -\n4 Value      ≈ $70k/yr penalties avoided at 2 depots; ≈ $450k/yr if it holds at all 12 (small sample)\n5 Not yet    phone-in loads (9%) outside the app; Northstar email parsing\n6 Ask        roll out to 10 depots in 2 waves, wk 8-14; scope routing separately"
    }
  });

  S.push({
    n: 14, from: "fde", to: "product", type: "req", ms: 2 * H, info: "Field feedback: 3rd customer needing carrier-name resolution → product ticket with evidence and a reusable component",
    caption: "Finally you write to your own product team. This is the third customer where you have hand-built carrier name matching and spreadsheet ingestion. You file it as a product request with the evidence, and offer your code as a starting point.",
    why: "FDEs are the product's eyes in the field. Feeding back what keeps being rebuilt is how the next deployment takes 3 weeks instead of 6, and how the company scales beyond the number of FDEs it has.",
    deep: "Good field feedback is specific and evidenced: the job the customer needed done, how often you have seen it (3 customers, about 4 FDE-days each), what you built as a workaround (normaliser + alias table + review screen), what a product version would need (per-tenant alias tables, a confidence score, a human review queue), and what it would save. Separate it from the customer's private data: share patterns, not their records. Also record what the product did well, and the bugs you hit. Many FDE teams hold a regular field-to-product review; the best FDEs make their own work gradually unnecessary.",
    say: "When I build the same workaround for the third customer, I file it as a product request with the evidence and my code, because the FDE's second job is to make the next deployment faster.",
    tip: "Third time you build it, productise it.",
    decode: {
      parts: [{ name: "The request", share: 60, fields: [
        f("Job to be done", "Match entity names across messy sources", "Described as a customer need, not as your code.", true),
        f("Evidence", "3 customers · ≈ 4 FDE-days each", "Frequency × cost makes it easy to prioritise.", true),
        f("Proposal", "alias table + normaliser + review queue", "What a product version needs, with your workaround attached.")
      ] }, { name: "Boundaries", share: 40, fields: [
        f("Customer data", "not included: patterns only", "Their data stays theirs. Share the shape, not the rows."),
        f("Also reported", "2 bugs, 1 docs gap, 1 thing that worked well", "Product teams need the good news too.")
      ] }],
      raw: "PRODUCT REQUEST PR-218 · from the field (E.G.)\nTitle     Built-in entity resolution for messy source names\nSeen at   Northwind Freight (carriers), 2 earlier customers (suppliers, sites)\nCost now  ~4 FDE-days per deployment to hand-build normaliser + alias table + review UI\nProposal  per-tenant alias table · configurable normaliser · confidence score · review queue\nAttached  reference implementation (no customer data), 2 screenshots with data redacted\nImpact    est. 1 week faster time-to-value on ~60% of logistics/supply-chain deployments"
    }
  });
})();
