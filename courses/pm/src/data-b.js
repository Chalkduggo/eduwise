/* ===== Lesson 1.1 steps (part B). ms = effort in working days; Day column is cumulative. ===== */
(function () {
  var S = window.COURSE.modules.l11.steps;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({ n: 1, from: "stake", to: "pm", type: "req", ms: 0.1, info: "Ask: \"Slack alert when an ETL job fails\"",
    caption: "Monday morning. The Head of Content Ops asks you for a Slack alert whenever an ETL job fails.",
    why: "Every product starts as a signal. This one arrives already shaped as a solution, which is the most common kind and the most dangerous.",
    deep: "Signals come from stakeholders, users, support tickets, data, competitors and strategy. Senior requests arrive as solutions (\"add a button\", \"send an alert\"), because people describe what they imagine, not what hurts. The PM's first job is to separate the ask from the need.",
    say: "I treat a request as evidence of a problem, not as a requirement. My first move is to understand the problem behind it.",
    tip: "A request that is really a solution in disguise.",
    decode: { parts: [{ name: "Message", share: 55, fields: [
        f("From", "Head of Content Ops", "Senior, owns the Monday exec review. High influence, so the ask feels urgent.", true),
        f("Ask", "Slack alert on ETL failure", "A solution. The problem is not stated yet."),
        f("Deadline", "\"asap\"", "No date and no reason. You will need to find the real urgency.", true)
      ] }, { name: "What is missing", share: 45, fields: [
        f("Problem", "unknown", "Why do they want this? What went wrong?"),
        f("Who is hurt", "unknown", "Them? Analysts? Execs?"),
        f("Success", "unknown", "How would anyone know the alert worked?")
      ] }],
      raw: "#content-ops · Mon 09:12\nHead of Content Ops: @you can we get a Slack alert when an ETL job fails? need this asap 🙏\n\n(The PM reads: a solution, a feeling of urgency, no problem, no metric.)" } });

  S.push({ n: 2, from: "pm", to: "stake", type: "req", ms: 0.5, info: "\"What happened? When did it last hurt?\"",
    caption: "Instead of saying yes, you ask what happened and when the problem last hurt.",
    why: "\"When did it last happen?\" gets a real story. \"Would you like an alert?\" only gets a yes.",
    deep: "Good discovery questions are about the past, not the future: what happened, how often, what did you do, what did it cost. People are poor at predicting what they will use and good at describing what went wrong last week.",
    say: "I ask about the last real occurrence, how often it happens and what it cost. Past behaviour is better evidence than opinions about the future.",
    tip: "Ask about the last real time it hurt.",
    decode: { parts: [{ name: "Your questions", share: 100, fields: [
        f("Q1", "What happened last time?", "Gets a concrete story instead of a wish."),
        f("Q2", "How often does it happen?", "Frequency tells you how big the problem is."),
        f("Q3", "What did it cost you?", "Time, trust, a wrong decision? This sizes the pain."),
        f("Q4", "What do you do about it today?", "The workaround shows how bad it is and what a fix must beat.")
      ] }],
      raw: "You: Happy to look at this. Before we pick a fix, can you tell me about the last time a failed job caused a problem? What happened, and who noticed first?" } });

  S.push({ n: 3, from: "stake", to: "pm", type: "resp", ms: 0.5, info: "\"Exec review showed Friday's numbers. Twice this month.\"",
    caption: "The real story: twice this month the Monday exec review used numbers that had silently stopped updating on Friday.",
    why: "Now you know the problem is not \"no alert\". It is \"leaders make decisions on stale data without knowing it\". That changes what a good fix looks like.",
    deep: "Notice the shift. An alert only helps if someone sees it and acts in time. The pain is about trust in the numbers at the moment of decision. That opens other fixes: show freshness on the dashboard, alert the job owner, block the report.",
    say: "Restating the problem in the user's words, then in measurable terms, is the most valuable thing I do early.",
    tip: "The problem behind the ask.",
    decode: { parts: [{ name: "Story", share: 60, fields: [
        f("Event", "Exec review used stale data", "The real pain. Leaders acted on wrong numbers.", true),
        f("Frequency", "2 times this month", "Their memory. You will check it against the logs.", true),
        f("Who noticed", "A board member", "Embarrassing. That is why it feels urgent.", true)
      ] }, { name: "Reframe", share: 40, fields: [
        f("Ask", "Slack alert", "Their idea of a fix."),
        f("Need", "Know data is fresh before deciding", "The job to be done. Many fixes could serve it.")
      ] }],
      raw: "Head of Content Ops: The weekly revenue dashboard showed Friday's numbers on Monday. Twice this month. Nobody knew until a board member asked why viewing was flat." } });

  S.push({ n: 4, from: "pm", to: "users", type: "req", ms: 2, info: "Pull 30 days of run logs + book 5 analyst calls",
    caption: "You check the data yourself and book short calls with five analysts who build and read these dashboards.",
    why: "One person's story is a lead, not proof. Logs tell you how often; users tell you why it matters to them.",
    deep: "Combine quantitative evidence (what happened, how often) with qualitative evidence (why, and what people do about it). As a data person you can pull the logs yourself in an hour, which most PMs cannot. Five interviews is usually enough to see whether a pattern is real.",
    say: "I triangulate: data for how big, interviews for why. Five to eight conversations usually reveal the pattern.",
    tip: "Data says how often. People say why.",
    decode: { parts: [{ name: "Query", share: 55, fields: [
        f("Source", "etl.job_runs", "The job-run table your ETL module already writes.", true),
        f("Window", "last 30 days", "Long enough to see a pattern, short enough to be relevant.", true),
        f("Join", "dashboard_views after failure", "Who looked at a dashboard while its data was stale?", true)
      ] }, { name: "Interviews", share: 45, fields: [
        f("Who", "5 analysts, 2 teams", "People who both build and read the dashboards.", true),
        f("Length", "20 minutes each", "Short, focused on the last time data was stale.", true)
      ] }],
      raw: "SELECT j.job_name, j.finished_at, j.status,\n       COUNT(DISTINCT v.user_id) AS viewers_while_stale\nFROM etl.job_runs j\nLEFT JOIN bi.dashboard_views v\n  ON v.dataset = j.target_table\n AND v.viewed_at BETWEEN j.finished_at AND j.next_success_at\nWHERE j.status = 'FAILED'\n  AND j.finished_at >= now() - interval '30 days'\nGROUP BY 1, 2, 3;" } });

  S.push({ n: 5, from: "users", to: "pm", type: "resp", ms: 3, info: "14 failures · 9 seen stale by viewers first",
    caption: "The evidence: 14 failed jobs in 30 days, and in 9 cases people viewed stale dashboards before anyone fixed it. Analysts say: \"I can't tell if what I'm looking at is fresh.\"",
    why: "Now the problem has a size and a quote. The strongest insight is the quote: the gap is visibility at the moment of reading, not notification at the moment of failure.",
    deep: "Two patterns emerge. Job owners are not reliably told when their job fails. Readers cannot see freshness on the dashboard. A Slack alert to a shared channel partly addresses the first and does nothing for the second.",
    say: "I look for the pattern behind several data points, and I quote users directly in the problem statement.",
    tip: "Problem sized: 9 stale views a month.",
    decode: { parts: [{ name: "Numbers", share: 50, fields: [
        f("Failed runs", "14 in 30 days", "How often the underlying fault happens.", true),
        f("Stale views first", "9 of 14", "How often someone sees bad data before it is fixed. This is the pain.", true),
        f("Median time to fix", "19 hours", "Long, because the owner often doesn't know.", true)
      ] }, { name: "Quotes", share: 50, fields: [
        f("Analyst 2", "\"I can't tell if what I'm looking at is fresh.\"", "The core insight.", true),
        f("Analyst 4", "\"We already ignore #data-alerts. It's 200 messages a week.\"", "A warning: a new channel alert may be ignored too.", true)
      ] }],
      raw: "job_name              failed_at          viewers_while_stale\nrevenue_daily         2026-10-31 02:10   14\ncontent_views_hourly  2026-11-03 05:40    6\n… 12 more rows\n\nSummary: 14 failed · 9 viewed stale before fix · median fix 19 h" } });

  S.push({ n: 6, from: "pm", to: "disc", type: "write", ms: 1, info: "Problem statement + opportunity size",
    caption: "You write the problem down in two sentences, with who, what, how often and why it matters.",
    why: "A written problem is something people can disagree with now, cheaply. An unwritten one is discovered to be wrong after it is built.",
    deep: "A good problem statement has a user, a situation, a pain, evidence and a cost. It does not name a solution. Writing it forces precision and gives stakeholders something concrete to correct.",
    say: "Before any solution, I write the problem with evidence and get the stakeholder to agree that it is the right problem.",
    tip: "The problem, written, with evidence.",
    predict: { question: "You now know: 14 failures, 9 seen stale by viewers first, and analysts can't tell if data is fresh. What should the PM do next?",
      options: ["Build the Slack alert the Head of Content Ops asked for, since it is cheap", "Write the problem down with the evidence, size it, and compare it with other work before committing", "Ask engineering to estimate full data lineage across every pipeline"], answer: 1,
      explain: "The evidence says the ask only partly fits the problem, so building it now is a guess. Jumping to the biggest solution (lineage) is also a guess. Write the problem, agree it, then compare it with the rest of the roadmap." },
    decode: { parts: [{ name: "Problem", share: 60, fields: [
        f("Who", "Leaders and analysts reading Cineverse dashboards", "The people who feel the pain."),
        f("Pain", "They cannot tell when data is stale, so they decide on wrong numbers", "No solution named."),
        f("Evidence", "9 stale views in 30 days; 2 exec reviews affected", "Makes it hard to argue with.", true)
      ] }, { name: "Size", share: 40, fields: [
        f("Cost", "Wrong decisions + about 6 analyst hours a week re-checking", "Turns pain into business terms.", true),
        f("Outcome we want", "Stale data seen by readers: 9 a month to at most 1", "The success metric, set before building.", true)
      ] }],
      raw: "PROBLEM\nPeople reading Cineverse dashboards cannot tell when the data behind them has stopped updating, so they make decisions on stale numbers. In the last 30 days this happened 9 times, including 2 exec reviews.\n\nOUTCOME\nCut stale-data views from 9 a month to ≤1 within 6 weeks of launch." } });

  S.push({ n: 7, from: "disc", to: "prio", type: "hit", ms: 1, info: "Rank against 4 other roadmap items",
    caption: "You compare this problem with the four other things the team could work on next quarter.",
    why: "The team has limited capacity. Saying yes to this means saying no or later to something else, so the choice must be explicit.",
    deep: "Prioritisation weighs value (how many people, how much it matters), confidence (how good your evidence is) and effort. Module 3 covers RICE, MoSCoW and Kano and where each one breaks. For now: an explicit, written comparison beats a gut call made in a meeting.",
    say: "Every yes is a no to something else. I make the comparison visible so stakeholders argue about the trade-off, not about my opinion.",
    tip: "Every yes is a no to something else.",
    decode: { parts: [{ name: "Candidates", share: 100, fields: [
        f("Stale-data visibility", "High value · high confidence · 2 to 3 wks", "Evidence from logs and interviews.", true),
        f("New genre dashboard", "Medium value · low confidence · 4 wks", "One team asked; no data yet.", true),
        f("Warehouse cost cut", "High value · medium confidence · 6 wks", "Saves money; no user-facing pain.", true),
        f("Excel export everywhere", "Low value · low confidence · 2 wks", "Loud request, unclear need.", true),
        f("Self-serve SQL", "High value · low confidence · 10 wks", "Big bet; needs discovery first.", true)
      ] }],
      raw: "ITEM                    VALUE   CONFIDENCE  EFFORT  DECISION\nStale-data visibility   High    High        2-3 wk  NOW\nWarehouse cost cut      High    Medium      6 wk    NEXT\nSelf-serve SQL          High    Low         10 wk   DISCOVER FIRST\nGenre dashboard         Medium  Low         4 wk    LATER\nExcel export            Low     Low         2 wk    NOT NOW (ask why)" } });

  S.push({ n: 8, from: "prio", to: "spec", type: "write", ms: 2, info: "One-pager: freshness badge + owner alert",
    caption: "You write a one-page spec: the problem, the success metric, what is in v1, and what is explicitly out.",
    why: "The spec lets engineers and designers make good decisions without asking you every hour. The non-goals are what stop scope creep later.",
    deep: "A one-pager (Module 3 goes deep on PRDs) holds: problem, users, evidence, success metric and target, scope, non-goals, open questions, risks. The solution here serves both patterns from the evidence: a freshness badge for readers, and a direct alert to the job owner instead of a busy shared channel.",
    say: "My specs lead with the problem and the metric, and always list non-goals. Non-goals are how I prevent scope creep before it starts.",
    tip: "Problem, metric, scope, non-goals.",
    decode: { parts: [{ name: "Why", share: 30, fields: [
        f("Problem", "Readers can't see stale data", "Copied from the problem statement."),
        f("Metric", "Stale views ≤1 a month", "The outcome the team is aiming for.", true)
      ] }, { name: "What", share: 40, fields: [
        f("In v1", "\"Updated 3 h ago\" badge, red when late; direct alert to job owner", "Smallest thing that serves both patterns."),
        f("Non-goals", "Full lineage, email digests, all 140 dashboards", "Written down so they can be refused politely later.", true)
      ] }, { name: "Risks", share: 30, fields: [
        f("Risk", "Badge ignored, like the alert channel", "Plan: watch badge views and stale-view count in the pilot."),
        f("Open question", "What is 'late' for each job?", "Needs each job's expected schedule.", true)
      ] }],
      raw: "ONE-PAGER · Data freshness, v1\nProblem: Readers can't tell when dashboard data is stale (9 cases / 30 days).\nGoal: Stale-data views ≤1 per month, 6 weeks after launch.\nIn scope: freshness badge on 12 exec dashboards; alert to job owner on failure.\nNon-goals: lineage graph; email digests; the other 128 dashboards.\nRisks: badge ignored; schedules unknown for some jobs.\nPilot: Content Ops, behind flag freshness_badge_v1." } });

  S.push({ n: 9, from: "spec", to: "eng", type: "req", ms: 0.5, info: "Kickoff: problem, metric, non-goals",
    caption: "In a 30-minute kickoff you walk the engineers and the designer through the problem and the metric before any solution detail.",
    why: "Engineers who understand the problem find cheaper and better solutions than the spec. Engineers who only get tickets cannot.",
    deep: "The PM owns why and what; engineering owns how. Sharing the evidence (the logs, the quotes) gets the team invested and invites them to challenge the plan. This is where technical fluency (Module 6) pays off: you can follow the conversation about the job-run table and schedules.",
    say: "I bring engineers in early on the problem, not late on the solution. They often find a simpler path.",
    tip: "Share the problem, not just tickets.",
    decode: { parts: [{ name: "Agenda", share: 100, fields: [
        f("5 min", "The story: two exec reviews on stale data", "Makes the problem real."),
        f("10 min", "Evidence: logs and quotes", "So the team trusts the problem."),
        f("10 min", "Metric, v1 scope, non-goals", "So the team can make trade-offs alone."),
        f("5 min", "Questions and risks from the team", "Where the useful surprises come from.")
      ] }],
      raw: "Kickoff · Data freshness v1 · 30 min\nAttendees: 3 engineers, 1 designer, PM\n1. Story (5)\n2. Evidence (10)\n3. Metric + scope + non-goals (10)\n4. Team questions (5)" } });

  S.push({ n: 10, from: "eng", to: "spec", type: "resp", ms: 1, info: "Lineage = 8 wks · badge from run table = 2 wks",
    caption: "Engineering reports back: full lineage would take about 8 weeks; a badge driven by the existing job-run table takes about 2.",
    why: "This is the moment real trade-offs appear. Engineers know the cost; the PM knows the value. The decision needs both.",
    deep: "Estimates are ranges, not promises. Large differences in cost (2 vs 8 weeks) for similar user value are exactly where PMs earn their pay. The question is always: which option moves the outcome metric soonest, at acceptable risk?",
    say: "I ask engineers for options and rough costs, not a single estimate, so we can pick together.",
    tip: "Two options, very different costs.",
    decode: { parts: [{ name: "Options", share: 100, fields: [
        f("A · Full lineage", "about 8 weeks", "Shows every upstream table. Great later, overkill for this metric.", true),
        f("B · Badge from job_runs", "about 2 weeks", "Uses data that already exists. Covers 12 exec dashboards.", true),
        f("Owner alert", "about 2 days", "Each job already has an owner field. Direct message instead of a channel post.", true)
      ] }],
      raw: "Eng lead: Two ways. (A) Proper lineage across 140 dashboards, ~8 wks, needs parsing every SQL model. (B) Badge from job_runs + a schedule table, ~2 wks for the 12 exec dashboards. Owner DM on failure is ~2 days on top." } });

  S.push({ n: 11, from: "spec", to: "eng", type: "hit", ms: 0.5, info: "Decision: badge + owner alert in v1; lineage is a v2 candidate",
    caption: "You decide with the team: ship the badge and owner alert now; keep lineage as a v2 candidate if the metric says it is needed. You tell the Head of Content Ops why.",
    why: "The smaller option moves the metric in 2 weeks instead of 8. If it works, lineage may never be needed. If it doesn't, you will know why.",
    deep: "Choosing the smallest change that tests the outcome is the heart of good delivery. It is also a stakeholder moment: the Head of Content Ops asked for something, and you are shipping something different. You explain it in their terms: stale numbers stop reaching the exec review within two weeks.",
    say: "I choose the smallest version that can move the outcome metric, and I explain the trade-off to stakeholders in terms of their problem.",
    tip: "Smallest change that moves the metric.",
    predict: { question: "Engineering says full lineage takes 8 weeks; a freshness badge from the run table takes 2. The Head of Content Ops wants it \"done properly\". What does a strong PM do?",
      options: ["Ask engineering to deliver lineage in 4 weeks by working harder", "Ship the 2-week badge and owner alert that address the measured problem, and keep lineage as a v2 candidate with a reason", "Wait until lineage is ready so the solution is complete"], answer: 1,
      explain: "Squeezing estimates burns trust and quality. Waiting 8 weeks leaves the problem live. The badge tests the outcome fastest; lineage stays on the list with a clear condition for doing it." },
    decode: { parts: [{ name: "Decision", share: 60, fields: [
        f("Chosen", "Badge (12 dashboards) + owner alert", "Moves the metric in about 2 weeks.", true),
        f("Deferred", "Full lineage", "Revisit if stale views stay above 1 a month.", true)
      ] }, { name: "Stakeholder note", share: 40, fields: [
        f("To", "Head of Content Ops", "Close the loop with the person who asked."),
        f("Message", "\"Your exec review stops seeing stale data in 2 weeks\"", "Framed in their problem, not in features.")
      ] }],
      raw: "To Head of Content Ops:\nWe looked into the failed-job issue. The real gap is that nobody reading the dashboard can see the data is stale. In 2 weeks the 12 exec dashboards will show 'Updated X h ago' and turn red when late, and job owners get a direct alert. A Slack channel alert alone wouldn't have caught 6 of the 9 cases. Full lineage is parked as v2 if this doesn't fix it." } });

  S.push({ n: 12, from: "eng", to: "launch", type: "write", ms: 10, info: "Build, test, ship behind flag to Content Ops",
    caption: "The team builds it in two weeks. You do acceptance testing and release it behind a feature flag to the Content Ops team first.",
    why: "A pilot with a small group limits the damage if something is wrong and gives you early, honest feedback.",
    deep: "During build the PM answers questions fast, protects scope (non-goals!), and checks the result against acceptance criteria. A feature flag lets you turn the feature on for some users and off instantly. You already do acceptance testing; in a PM role you also own the go or no-go call.",
    say: "I ship to a pilot group behind a flag, check acceptance criteria myself, and own the go or no-go decision.",
    tip: "Build, accept, release to a pilot.",
    decode: { parts: [{ name: "Release", share: 60, fields: [
        f("Flag", "freshness_badge_v1", "On for Content Ops only. Can be switched off in seconds.", true),
        f("Pilot", "Content Ops · 12 dashboards", "The team that felt the pain sees it first.", true)
      ] }, { name: "Acceptance", share: 40, fields: [
        f("AC1", "Badge shows last successful load time", "Testable."),
        f("AC2", "Badge turns red when 2 h past schedule", "Testable, with a number.", true),
        f("AC3", "Owner gets a direct alert within 5 min of failure", "Testable, with a number.", true)
      ] }],
      raw: "release: freshness_badge_v1\n  enabled_for: [team:content-ops]\n  dashboards: 12\nacceptance:\n  - badge shows last successful load (PASS)\n  - red when > schedule + 2h (PASS)\n  - owner alert < 5 min after FAILED (PASS)" } });

  S.push({ n: 13, from: "launch", to: "metrics", type: "write", ms: 1, info: "Track: stale views, badge views, alert response",
    caption: "You make sure the outcome metric and two supporting signals are tracked from day one.",
    why: "If you only start measuring after people ask \"did it work?\", you have no before-and-after and the answer becomes opinion.",
    deep: "Track the outcome (stale-data views per month), leading signals (badge seen, alert acknowledged, time to fix) and a guardrail (are people now ignoring the badge, or did dashboard load time get worse?). Module 5 covers metric trees and guardrails properly.",
    say: "I define the outcome metric, leading indicators and one guardrail before launch, so the result is a number, not a debate.",
    tip: "Outcome, leading signals, guardrail.",
    decode: { parts: [{ name: "Outcome", share: 40, fields: [
        f("Stale views / month", "baseline 9 · target ≤1", "The number the whole project exists to move.", true)
      ] }, { name: "Leading", share: 40, fields: [
        f("Median time to fix", "baseline 19 h", "Should fall if owners are told directly.", true),
        f("Alert acknowledged", "% within 30 min", "Shows the alert reaches someone who acts.", true)
      ] }, { name: "Guardrail", share: 20, fields: [
        f("Dashboard load time", "must stay < 3 s", "The badge must not slow down the dashboards.", true)
      ] }],
      raw: "-- outcome, weekly\nSELECT date_trunc('week', viewed_at) wk, COUNT(*) stale_views\nFROM bi.dashboard_views\nWHERE data_age_hours > expected_age_hours + 2\nGROUP BY 1 ORDER BY 1;" } });

  S.push({ n: 14, from: "metrics", to: "pm", type: "resp", ms: 20, info: "4 weeks: stale views 9 → 1 · fix time 19 h → 3 h",
    caption: "Four weeks later: stale-data views fell from 9 a month to 1, and the median time to fix fell from 19 hours to 3.",
    why: "This is the outcome. It is what goes in your CV and your interview answer, not \"I built a badge\".",
    deep: "Check the result honestly: was the month unusual? Did failures simply drop? Here the failure count stayed similar (12) but fewer reached readers, so the badge and alert are the likely cause. Module 5 covers how to be more rigorous (comparison groups, A/B tests).",
    say: "I report the outcome against the target and check for other explanations before claiming credit.",
    tip: "Outcome met: 9 → 1.",
    decode: { parts: [{ name: "Result", share: 60, fields: [
        f("Stale views", "9 → 1 a month", "Target was ≤1. Met.", true),
        f("Time to fix", "19 h → 3 h median", "Owners now hear about failures directly.", true),
        f("Failed runs", "14 → 12", "Roughly the same, so the drop is not just luck.", true)
      ] }, { name: "Guardrail", share: 40, fields: [
        f("Load time", "2.1 s → 2.2 s", "Still under 3 s. Fine.", true)
      ] }],
      raw: "wk          stale_views\n2026-11-24  0\n2026-12-01  1\n2026-12-08  0\n2026-12-15  0\n\nfailed_runs (4 wk): 12 · median_fix_hours: 3.1" } });

  S.push({ n: 15, from: "pm", to: "stake", type: "resp", ms: 0.5, info: "Share result · roll out · decide what's next",
    caption: "You share the result with the Head of Content Ops, agree to roll out to all teams, and close the lineage question: not needed now.",
    why: "Closing the loop builds trust, so your next \"not yet\" is believed. And the cycle starts again with the next signal.",
    deep: "The lifecycle is a loop. The result feeds the next decision: roll out, iterate or stop. A short written update with the metric, what you learned and what is next is one of the highest-leverage things a PM writes.",
    say: "I close every loop with a short update: the metric against target, what we learned, and the next decision.",
    tip: "Close the loop; the cycle restarts.",
    decode: { parts: [{ name: "Update", share: 100, fields: [
        f("Result", "Stale views 9 → 1", "Leads with the outcome."),
        f("Learned", "Owners not knowing was half the problem", "Insight for future work.", true),
        f("Next", "Roll out to all teams; lineage not needed now", "A decision, not just news.")
      ] }],
      raw: "Data freshness v1 · 4-week update\nResult: stale-data views 9 → 1 a month (target ≤1). Fix time 19 h → 3 h.\nLearned: job owners often didn't know their job had failed.\nNext: roll out badge to all teams in January. Lineage parked: not needed for this metric." } });
})();
