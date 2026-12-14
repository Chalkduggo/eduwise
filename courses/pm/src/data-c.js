/* ===== Lesson 1.1: failures + Teach panel content (part C) ===== */
(function () {
  var M = window.COURSE.modules.l11;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }
  function fd(raw, k, v, note) { return { parts: [{ name: "What went wrong", share: 100, fields: [f(k, v, note, true)] }], raw: raw }; }

  M.failures = [
    { id: "none", label: "Healthy", killNode: null, note: "" },
    { id: "skip", label: "Skip discovery", killNode: "disc",
      note: "You say yes and build exactly what was asked: a Slack alert to #data-alerts.",
      fix: "Fix: ask about the last real occurrence, check the logs, and write the problem before choosing a fix. Here 30 minutes of questions and an hour of SQL would have shown that readers, not channels, were the gap.",
      patch: {
        2: null, 3: null, 4: null, 5: null, 6: null, 7: null,
        8: { from: "pm", to: "spec", type: "fail", ms: 0.2, info: "Ticket: \"Post to #data-alerts on any failure\"", caption: "You turn the ask straight into a ticket. No problem statement, no metric.",
             why: "The ticket describes a solution nobody has tested against the problem.",
             decode: fd("JIRA DATA-482\nTitle: Slack alert on ETL failure\nDescription: Post to #data-alerts when any job fails.\nAcceptance: message appears in channel.\nSuccess metric: (none)", "Missing", "Problem, evidence, metric", "Engineers can build this, but nobody can say whether it worked.") },
        9: { info: "Hand over ticket DATA-482", caption: "You hand the ticket to engineering.", why: "Engineers get a task, not a problem, so they cannot suggest anything better." },
        10: { info: "\"Easy, about 3 days\"", caption: "Engineering says it is easy: about 3 days.", why: "Cheap to build is not the same as worth building." },
        11: null,
        12: { ms: 3, info: "Alert ships to #data-alerts", caption: "The alert ships on time.", why: "On-time delivery of the wrong thing still counts as a miss." },
        13: { type: "fail", info: "Tracked: alerts sent (212 in a month)", caption: "The only thing tracked is how many alerts were sent.", why: "Alerts sent is output. It says nothing about whether stale data still reaches readers." },
        14: { type: "fail", info: "Channel muted · stale views still 8 a month", caption: "A month later the channel is muted by most people and readers still saw stale data 8 times.",
              why: "Analysts warned you: they already ignore that channel. Nobody asked them.",
              decode: fd("#data-alerts: 212 messages this month · 31 of 38 members muted\nstale_views (30 d): 8", "Outcome", "8 stale views (was 9)", "The feature worked as specified and the problem stayed.") },
        15: { type: "fail", info: "\"The numbers are still wrong on Mondays\"", caption: "The Head of Content Ops comes back: the exec review is still using stale numbers.", why: "Trust in you drops, and the next ask arrives with a hard deadline and less room to ask questions." }
      } },
    { id: "creep", label: "Scope creep", killNode: null,
      note: "Discovery went well, but during build you say yes to every extra idea.",
      fix: "Fix: write non-goals in the spec, route every new idea through the same prioritisation, and offer \"v2 candidate\" as a real answer. When the date is fixed, scope must flex.",
      patch: {
        11: { type: "fail", info: "Yes to badge + lineage + email digest + Teams bot", caption: "In the kickoff follow-up, three people add ideas. You say yes to all of them to keep everyone happy.",
              why: "Each idea sounds small. Together they turn 2 weeks into 8, and the original problem waits.",
              decode: fd("Scope v1 (revised 3 times):\n+ full lineage graph   (+6 wk)\n+ weekly email digest  (+1 wk)\n+ Teams bot            (+1 wk)", "Scope", "2 weeks → about 8 weeks", "No non-goals were written, so there was no polite way to say not now.") },
        12: { type: "fail", ms: 40, info: "Build slips from 2 to 8 weeks", caption: "The build takes 8 weeks. Two more exec reviews use stale data in the meantime.", why: "Delay has a cost: the problem keeps happening while you build the extras." },
        14: { info: "Launched 6 weeks late · stale views 9 → 1", caption: "When it finally ships the metric moves, but 6 weeks late, and most of the extras are barely used.", why: "The outcome came from the badge and alert. The extra 6 weeks bought very little." },
        15: { type: "fail", info: "Next ask arrives with a hard deadline", caption: "Stakeholders remember the delay, not the result. The next request comes with \"by Friday, no discussion\".", why: "Scope creep costs trust as well as time." }
      } },
    { id: "nometric", label: "No success metric", killNode: null,
      note: "Discovery and build go fine, but the spec never says what success looks like.",
      fix: "Fix: put one outcome metric with a baseline and a target in the spec before build, and track it from day one. Without it, every review is an argument about opinions.",
      patch: {
        6: { info: "Problem statement, no outcome target", decode: fd("PROBLEM\nReaders cannot tell when dashboard data is stale.\n\nOUTCOME\n(not written)", "Missing", "Baseline and target", "Without a target, nobody can say later whether it worked.") },
        8: { info: "One-pager with no success metric", caption: "The spec describes the badge in detail but never says what number should change.", why: "The team will ship, but nobody will know if it worked." },
        13: { type: "fail", info: "Only page views tracked", caption: "Nobody set up the stale-views query, so only dashboard page views are tracked.", why: "Page views say people opened dashboards, not whether they saw fresh data." },
        14: { type: "fail", info: "\"Is it working?\" Nobody can say", caption: "Four weeks later the Head of Content Ops asks if it worked. You have no before-and-after number.",
              why: "Without a baseline and a target, a real success looks the same as a failure.",
              decode: fd("Q: Did the badge fix the stale data problem?\nA: Dashboard views are up 4%… people seem to like it?", "Evidence", "Opinion only", "The likely good result cannot be shown, so it cannot be used to win the next decision.") },
        15: { type: "fail", info: "v2 decided by the loudest voice", caption: "The decision on lineage is made in a meeting by whoever argues hardest.", why: "No metric means no shared definition of success, so seniority wins." }
      } }
  ];

  M.companies = [
    { co: "Amazon", when: "Working Backwards (PR/FAQ)", what: "Before building, a team writes a short press release and FAQ for the finished product, from the customer's point of view. If the release is not compelling, the idea is reworked or dropped before any code.",
      why: "A document is cheap to change; software is expensive. Writing for the customer first forces clarity on the problem and the benefit. Former Amazon leaders Colin Bryar and Bill Carr describe the method in their 2021 book Working Backwards.",
      lesson: "The PM's first artifact is a clear statement of the customer problem and outcome, written before any ticket. That is step 6 in the scene." },
    { co: "Netflix", when: "Personalised artwork (described 2017)", what: "Netflix shows different thumbnail images for the same title to different members, chosen by algorithms based on what each member tends to watch, and tests the approach with experiments.",
      why: "Netflix found that artwork strongly influences what members choose to watch, and members decide quickly. The problem was \"help each member find something to watch fast\", not \"make nicer thumbnails\".",
      lesson: "Frame the problem as the user's job and decision, then measure behaviour (what members actually play), not output (how many images were made)." },
    { co: "Flipkart", when: "Flipkart Lite (2015)", what: "After moving to app-only, Flipkart built a lightweight mobile web app (a progressive web app) that loaded fast on slow networks and could keep working on patchy connections.",
      why: "Many Indian shoppers were on 2G or 3G networks and low-storage phones, and were unwilling to download a large app. Google published a case study reporting strong gains in engagement and conversion.",
      lesson: "User constraints (network, device, data cost, language) are part of the problem. What works on office Wi-Fi in Bengaluru can fail in a Tier-2 town. Discovery must include the real context of use." },
    { co: "Slack", when: "From failed game to product (2013 to 2014)", what: "The team at Tiny Speck built an internal chat tool while making the online game Glitch. When Glitch shut down in 2012, they turned the tool into Slack.",
      why: "They had evidence no survey could give: their own team used it every day and could not work without it.",
      lesson: "Strong signals come from what people already do, not what they say they would do. Watch behaviour, like the run logs in step 4." },
    { co: "Quibi", when: "Launched and shut in 2020", what: "Quibi raised about 1.75 billion US dollars and launched premium short shows built only for phones in April 2020. It announced it was shutting down about six months later.",
      why: "Widely reported reasons: the core assumption (people want premium 10-minute shows on the go) was not tested cheaply first; the pandemic kept people at home; at launch you could not easily watch on a TV or share clips.",
      lesson: "Money and talent do not replace discovery. Test the riskiest assumption first and cheaply. Very relevant to streaming: format and context of viewing are assumptions, not facts." }
  ];

  M.yours = [
    { tag: "Worked example", title: "Today's scene is your world", text: "The ETL alert ask is built from your own setting: an internal ETL module, a job-run table, dashboards read by content leaders. Every step uses evidence you could pull yourself. In a PM interview, that is your edge: you can size problems and measure outcomes with your own SQL, which shortens discovery from weeks to days." },
    { tag: "You already do this", title: "Map your current work to the lifecycle", text: "Writing specs is Define (step 8). Build-vs-buy is Decide (step 7) and an engineering trade-off (step 10). Designing UIs is working with design in Build. Acceptance testing is Launch (step 12). What PM roles add, and where most analytics managers have gaps: structured discovery with users (steps 2 to 5), owning an outcome metric with a target (steps 6, 13, 14), and saying no to senior people (steps 7, 11)." },
    { tag: "Your products", title: "DataFlow Studio, Twinwise, Councilwise", text: "I do not yet know who uses these, what job they do, or how you measure them, so I have not made up details. Practice exercise 1 asks you to write that down for one product. Your answer becomes the base for your PRDs and teardowns in Module 10." },
    { tag: "Interview honesty", title: "How to describe this without a PM title", text: "Say what you actually owned. \"I wrote the spec, ran the build-vs-buy and accepted the release\" is honest and strong. Do not claim you \"owned the roadmap\" unless you did. Interviewers at FAANG, GCCs and Big 4 probe one level deeper, and a claimed ownership that falls apart costs more than a modest one that holds." }
  ];

  M.practice = [
    { level: "Easy · write", task: "Pick three things you shipped at Cineverse in the past year. For each, write one line of output (\"we built…\") and one line of outcome (\"so that… changed from A to B\"). If you do not know the outcome, write \"unknown\" and how you would measure it.",
      hint1: "Output is what the team made. Outcome is what changed for a user or the business because of it.",
      hint2: "Outcome lines usually have a who, a behaviour and a number: \"Content leads stopped rebuilding the weekly report by hand: 6 hours a week to 0.\"",
      solution: "Example. Output: \"Built a pipeline that loads partner viewing data daily.\" Outcome: \"Partner reports went from 5 days late to next-morning, so content licensing decisions moved from monthly to weekly.\" Example of honest unknown: \"Outcome unknown. I would measure how many licensing decisions cite the report, before and after.\"",
      why: "Your CV and interview answers will be judged on outcomes. Writing \"unknown\" is honest and shows the gap you will fix in your next role." },
    { level: "Medium · reply to a stakeholder", task: "Monday 10:05. The VP of Content messages you: \"Need an export-to-Excel button on every dashboard by Friday. Leadership wants it.\" Write your reply (under 120 words) and list the three questions you most need answered. You may not simply say yes or no.",
      hint1: "Find the job behind \"export\": what do they do in Excel afterwards? Who in leadership, and for what meeting?",
      hint2: "A strong reply acknowledges the need, asks one or two sharp questions, offers a quick unblock for this week, and promises a decision by a date.",
      solution: "\"Thanks, I want leadership to have what they need on Friday. Quick check so we build the right thing: which meeting is this for, and what do they do with the data in Excel once they have it? If it's for Friday's review, I can send the exact cuts as a file by Thursday so nobody is blocked. I'll look at whether a button or something else solves it best and come back by Wednesday with a plan.\" Questions: (1) Which decision or meeting needs this? (2) What happens in Excel next: pivot, combine, share? (3) Which dashboards, and how often?",
      why: "This is saying \"not yet\" without saying \"no\": you protect the team from a rushed build on 140 dashboards and still serve the stakeholder this week." },
    { level: "Interview · 90 seconds", task: "Answer out loud in 90 seconds, then write it down: \"What does a product manager do, and why would you be good at it?\" Tailor it to a data or analytics PM role.",
      hint1: "Lead with accountability (outcomes), not a list of activities.",
      hint2: "Structure: what a PM is accountable for, how they work (problem, decide, define, deliver, measure), one short proof from your work with a number, and why data skills help.",
      solution: "\"A PM is accountable for whether a product changes something measurable for users and the business. Day to day that means finding the real problem behind requests, deciding what is worth building against everything else, defining success before we build, making trade-offs with engineering and design, and measuring the result. I've done most of that without the title: at Cineverse I [one real example with a number]. As a data PM my edge is that I can size a problem and measure an outcome myself with SQL, so discovery and learning take days instead of weeks.\"",
      why: "The first 15 seconds of this answer decide whether the interviewer hears a PM or an analyst. Accountability first, proof second." },
    { level: "Debug · critique a plan", task: "A new PM sent this plan. Find at least four problems, then rewrite its first two lines. \"Q1 plan: Build an AI chatbot inside the ETL module so users can ask questions about pipelines. Engineering says 10 weeks. Success = launch by 31 March. Stakeholders: everyone. Requirements: it should be smart and fast.\"",
      hint1: "Look for: is there a user and a problem? Is success an outcome? Are requirements testable?",
      hint2: "Also look for: evidence, non-goals, risk (AI answers can be wrong), and whether a smaller test could come first.",
      solution: "Problems: (1) Solution first; no user or problem. (2) No evidence anyone needs it. (3) Success is output (a date), not an outcome. (4) \"Everyone\" is not a stakeholder list. (5) \"Smart and fast\" is untestable. (6) No non-goals or risks, such as wrong answers about pipeline status. (7) A 10-week bet with no smaller test. Rewrite: \"Problem: analysts spend about 4 hours a week asking data engineers why a pipeline is late (E.G., to be confirmed with logs). Goal: cut those questions by half in Q1 by testing the cheapest fix first.\"",
      why: "Critiquing a plan is a real interview format and a daily PM task. Spotting solution-first thinking quickly is the core skill of this lesson." }
  ];

  M.mistakes = [
    { m: "Thinking the PM is the \"CEO of the product\".", fix: "You have responsibility without authority. You lead through clear problems, evidence and trust, not orders." },
    { m: "Treating the stakeholder's request as the requirement.", fix: "Treat it as evidence of a problem. Ask what happened, how often and what it cost." },
    { m: "Measuring success as \"shipped on time\".", fix: "Shipped is output. Write an outcome metric with a baseline and target before build." },
    { m: "Becoming the backlog secretary: tickets, standups, status.", fix: "Those can be shared or delegated. Your scarce time goes to problems, priorities and outcomes." },
    { m: "Saying yes to keep people happy.", fix: "Every yes is a no to something else. Show the trade-off in writing and let people argue with it." },
    { m: "Doing discovery forever.", fix: "Match evidence to reversibility. A 2-week change behind a flag needs less proof than a 6-month platform bet. Where frameworks fail: no lifecycle tells you when you know enough; that is judgement." },
    { m: "Reading the lifecycle as a strict waterfall.", fix: "It is a loop with overlapping stages. A small fix can go from signal to launch in days." }
  ];

  M.tradeoffs = [
    "Speed vs evidence: more discovery lowers risk but delays value. Match it to how reversible the decision is.",
    "Goodwill now vs focus later: a fast yes pleases a stakeholder and costs the team a quarter.",
    "Scope vs date: when the date is fixed, scope must flex, and the PM negotiates which part.",
    "Smallest test vs complete solution: ship the 2-week version that moves the metric; keep the 8-week version as a conditional v2.",
    "Depth vs breadth: a data PM is hired for data depth but still owns the whole loop."
  ];

  M.interview = [
    { q: "What does a product manager do?",
      a: "A PM is accountable for outcomes: the product changing something measurable for users and the business. To get there I find the real problem behind requests, decide what is worth building against everything else, define success before we build, make trade-offs with engineering and design, and measure whether it worked. For example, a request for failure alerts turned out to be a problem of leaders seeing stale data; a two-week freshness badge cut stale-data views from 9 a month to 1.",
      followUp: "How is that different from a project manager? (Short version: the project manager owns when and how the plan gets delivered; the PM owns why and what. Lesson 1.3 goes deep.)",
      trap: "Trap: listing activities (\"I write PRDs and run standups\"). Interviewers want accountability and judgement, not a job description." },
    { q: "A senior executive asks you to build a feature you think is wrong. What do you do?",
      a: "First I assume they are seeing a real problem, so I ask about it: what happened, how often, what it cost. Then I check the data myself. If the evidence supports a different fix, I write the problem and two or three options with their costs and show how each moves the outcome they care about. Most of the time the executive agrees once the trade-off is visible. If they still want their version and the cost is small and reversible, I may ship it as a test with a metric, so the result settles it.",
      followUp: "And if they still insist after seeing your data, and it is expensive?",
      trap: "Trap: either \"I'd push back\" with no method, or \"they're senior, I'd build it\". Both fail. The answer is evidence, options and a visible trade-off." },
    { q: "Tell me about something you shipped and how you knew it succeeded.",
      a: "Use STAR (Situation, Task, Action, Result) and lead the Result with a number against a target set before launch. Strong shape: \"The situation was X, which cost Y. I owned Z. I found that the real problem was A, chose the smallest version B, shipped to a pilot, and tracked metric C. It moved from 9 to 1 against a target of 1, and here is what I would do differently.\"",
      followUp: "What would you do differently, and how did you know the result was caused by your change?",
      trap: "Trap: \"Stakeholders loved it\" or \"it launched on time\". Those are not success; they are output and opinion." }
  ];

  M.spoken60 = "A product manager is accountable for whether a product actually changes something for users and the business, not for how much gets shipped. Requests come in as solutions, so my first job is to find the real problem: I ask about the last time it hurt, I check the data, and I talk to the people affected. Then I decide whether it is worth doing compared with everything else competing for the same engineers, and I write down the problem, the success metric and what we are not doing. Engineering and design own how it gets built; I own why and what, and I make the trade-offs with them as we learn what is hard. We ship small, often to a pilot first, and I measure the outcome against the target. Then the loop starts again. As a data PM, I can size problems and measure results myself, which makes that loop faster.";

  M.glossary = [
    { term: "Product manager (PM)", plain: "The person who decides what is worth building and why, and checks it worked.", formal: "Accountable for product outcomes across discovery, prioritisation, definition, delivery and measurement, usually without managing the team.", example: "Deciding to ship a freshness badge instead of a Slack alert." },
    { term: "Product", plain: "Anything people use repeatedly to get a job done.", formal: "A solution delivered to users that is maintained and improved over time, internal or external.", example: "Your internal ETL module is a product; its users are analysts and data engineers." },
    { term: "Stakeholder", plain: "Anyone who is affected by or can affect the product.", formal: "Individuals or groups with interest in or influence over product decisions: leaders, partner teams, legal, sales, support.", example: "The Head of Content Ops in the scene." },
    { term: "Output", plain: "What the team made.", formal: "Deliverables such as features, releases or documents.", example: "\"We launched a badge on 12 dashboards.\"" },
    { term: "Outcome", plain: "What changed because of what the team made.", formal: "A measurable change in user behaviour or business result attributable to the product.", example: "\"Stale-data views fell from 9 a month to 1.\"" },
    { term: "Product lifecycle", plain: "The loop an idea goes through: signal, discover, decide, define, build, launch, learn.", formal: "The recurring stages from identifying an opportunity to measuring and iterating a solution. Also used for a product's life from introduction to retirement.", example: "The ring of nodes in the scene." },
    { term: "Discovery", plain: "Finding out what problem is worth solving and whether your idea would solve it.", formal: "Research and experimentation that reduces the risk of building the wrong thing: value, usability, feasibility and viability.", example: "Steps 2 to 6: questions, logs, interviews, problem statement." },
    { term: "Delivery", plain: "Building and shipping the thing well.", formal: "Execution work: design, engineering, testing, release and rollout.", example: "Steps 9 to 12." },
    { term: "Problem statement", plain: "Two or three sentences saying who has what pain, how often, and why it matters, with no solution.", formal: "A concise, evidence-backed description of a user need and its impact, used to align a team before solutioning.", example: "Step 6 raw view." },
    { term: "Success metric", plain: "The number that should change if you got it right.", formal: "A pre-defined outcome measure with a baseline and target, tracked after launch.", example: "Stale-data views a month: baseline 9, target ≤1." },
    { term: "Guardrail metric", plain: "A number that must not get worse while you improve the main one.", formal: "A metric monitored to detect unintended harm from a change.", example: "Dashboard load time must stay under 3 seconds." },
    { term: "Prioritisation", plain: "Choosing what to do now, next, later or never.", formal: "Comparing opportunities by value, confidence and effort against limited capacity and strategy.", example: "Step 7's table." },
    { term: "One-pager / PRD", plain: "The document that says the problem, the goal, what's in, and what's out.", formal: "Product requirements document: problem, users, evidence, success metrics, scope, non-goals, risks and open questions.", example: "Step 8." },
    { term: "Non-goals", plain: "Things you have decided not to do in this version, written down.", formal: "Explicit scope exclusions that guide trade-offs and prevent scope creep.", example: "\"Full lineage is not in v1.\"" },
    { term: "Scope creep", plain: "Small extra asks piling up until the project is late.", formal: "Uncontrolled growth of requirements after work has started.", example: "The \"Scope creep\" failure in What breaks." },
    { term: "MVP / v1", plain: "The smallest version that can show whether the idea works.", formal: "Minimum viable product: the least effort that tests the riskiest assumption with real users. Often misused to mean \"a rushed first version\".", example: "Badge on 12 dashboards instead of all 140." },
    { term: "Feature flag", plain: "A switch that turns a feature on for some users and off instantly.", formal: "A runtime configuration that decouples deploy from release, enabling pilots, staged rollouts and fast rollback.", example: "freshness_badge_v1, on for Content Ops only." },
    { term: "HiPPO", plain: "Highest paid person's opinion: deciding by seniority instead of evidence.", formal: "Informal term for decisions driven by rank rather than data.", example: "The \"No success metric\" failure ends this way." }
  ];

  M.flashcards = [
    { q: "What is a PM accountable for, in one line?", a: "Outcomes: the product changing something measurable for users and the business." },
    { q: "Output vs outcome?", a: "Output is what the team made. Outcome is what changed because of it." },
    { q: "Who owns why/what, and who owns how?", a: "PM owns why and what. Engineering and design own how." },
    { q: "A request arrives as a solution. What is it really?", a: "Evidence of a problem. Find the problem before judging the solution." },
    { q: "Best first discovery question?", a: "\"Tell me about the last time this happened.\" Past behaviour beats predictions." },
    { q: "Name the lifecycle stages in order.", a: "Signal, discover, decide, define, build, launch, learn, and back to signal." },
    { q: "What must a problem statement not contain?", a: "A solution." },
    { q: "Three parts of a success metric?", a: "The metric, its baseline, and a target with a date." },
    { q: "Why write non-goals?", a: "So extra ideas can be refused or deferred politely. They are the main defence against scope creep." },
    { q: "Why ship behind a feature flag to a pilot?", a: "It limits damage, gets honest early feedback and allows instant rollback." },
    { q: "How much discovery is enough?", a: "Enough for the cost of being wrong. Reversible, small changes need less proof." },
    { q: "Why is \"CEO of the product\" wrong?", a: "A CEO has authority. A PM has responsibility without authority and leads by influence." },
    { q: "What is a guardrail metric?", a: "A number that must not get worse while you improve the main one, such as load time." },
    { q: "The three failures in this lesson?", a: "Skip discovery (build the ask), scope creep (yes to everything), no success metric (can't tell if it worked)." }
  ];

  M.summary = [
    "A PM is accountable for outcomes, not output: did something measurable change for users and the business?",
    "PM owns why and what. Engineering and design own how. You lead by influence, not authority.",
    "Requests arrive as solutions. Treat them as evidence of a problem and ask about the last real occurrence.",
    "Use data for how big and people for why. As a data PM you can do both yourself.",
    "Write the problem and the success metric (baseline, target, date) before anyone builds.",
    "Every yes is a no to something else. Make the trade-off visible in writing.",
    "Ship the smallest version that can move the metric, behind a flag, to a pilot first.",
    "Measure the outcome against the target, check other explanations, close the loop with stakeholders.",
    "The lifecycle is a loop: signal, discover, decide, define, build, launch, learn.",
    "Three classic failures: skip discovery, scope creep, no success metric."
  ];

  M.cheatsheet = [
    "PM = accountable for OUTCOMES (not output, not dates)",
    "PM: why + what  ·  Eng/Design: how  ·  Lead by influence",
    "LOOP  signal → discover → decide → define → build → launch → learn → signal",
    "Ask: last time it happened? how often? cost? today's workaround?",
    "Problem statement: who · pain · evidence · cost · NO solution",
    "Success metric: metric + baseline + target + date (+ 1 guardrail)",
    "Spec: problem · metric · in scope · NON-GOALS · risks · open questions",
    "Yes to X = no to Y. Write the comparison.",
    "Smallest version that moves the metric · feature flag · pilot",
    "Fails: skip discovery · scope creep · no metric · HiPPO decides"
  ];

  M.checklist = [
    { kind: "Explain", text: "what a PM is accountable for in under a minute, without listing activities" },
    { kind: "Explain", text: "the difference between output and outcome, with one example from my work" },
    { kind: "Do", text: "turn a feature request into a problem statement with a baseline and target" },
    { kind: "Do", text: "reply to a senior stakeholder with \"not yet\" without saying yes or no" },
    { kind: "Debug", text: "spot skip-discovery, scope creep and no-metric failures in a plan" }
  ];

  M.teachBack = "In chat, explain to a new analyst in five sentences what a PM does, using the ETL alert story. Then say which of the three failures you are most at risk of in your current job, and why. You will get blunt feedback on the gaps.";

  M.next = { label: "Lesson 1.2", title: "A PM's week",
    text: "Where a PM's hours actually go: discovery calls, writing, sprint rituals, stakeholder one-to-ones, data reviews and the glue work nobody sees. You will audit one real week of your calendar and re-plan it the way a PM would.",
    how: "It opens with 3 quick recall questions from this lesson. Say \"next\" in chat when you are ready; we do not move on before that." };
})();
