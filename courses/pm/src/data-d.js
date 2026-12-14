/* ===== Lesson 1.1 upgrade: essentials, charts, lab, quiz, extra interview, progress note (part D) ===== */
(function () {
  var M = window.COURSE.modules.l11;
  function wk(v) { return v + " wk"; }
  function n(v) { return String(v); }

  M.fits = "Lesson 1.1 is the map for the whole course. Each stage in this scene gets its own module later: discovery (Module 2), writing specs and prioritising (3), product sense (4), metrics and experiments (5), technical fluency (6), AI products (7), strategy (8) and interviews (9). Lessons 1.2 to 1.4 finish Module 1: the PM's week, PM vs project manager vs product owner, and discovery vs delivery.";

  M.essential = [
    ["Essential", "A PM is accountable for outcomes (what changed), not output (what shipped)"],
    ["Essential", "A request is evidence of a problem. Ask about the last real occurrence before judging the fix"],
    ["Essential", "Write the problem and a success metric (baseline, target, date) before build"],
    ["Essential", "Every yes is a no to something else: make the trade-off visible"],
    ["Essential", "The three failures: skip discovery, scope creep, no success metric"],
    ["Good to know", "Ship the smallest version behind a feature flag to a pilot group first"],
    ["Good to know", "Guardrail metrics: numbers that must not get worse while the main one improves"],
    ["Optional now", "Named frameworks (RICE, Kano, JTBD, Working Backwards): Modules 2 and 3 teach them"]
  ];

  M.compare = {
    bars: [
      { title: "Ask to result, by path",
        sub: "Weeks from the Head of Content Ops' message to a measured result. E.G. illustrative, from the replays in this lesson. Linear scale.",
        linear: { max: 12, ticks: ["0", "3 wk", "6 wk", "9 wk", "12 wk"], fmt: wk },
        series: [["Weeks to a measured result", "var(--c-hit)"]],
        groups: [
          { label: "Healthy flow", values: [7], notes: ["discovery 1 wk, build 2 wk, measure 4 wk"] },
          { label: "Skip discovery", values: [5], notes: ["faster, but the result is 'problem still there'"] },
          { label: "Scope creep", values: [12], notes: ["build grows from 2 to 8 weeks"] },
          { label: "No success metric", values: [7], notes: ["same time, but no result can be shown"] }
        ],
        note: "Skipping discovery looks fastest, but it reaches the wrong result. Speed only counts if you arrive at the outcome." },
      { title: "Stale-data views per month, before and after",
        sub: "How often an exec or analyst opened a dashboard while its data was stale. Count per month. E.G. illustrative.",
        linear: { max: 10, ticks: ["0", "2", "4", "6", "8", "10"], fmt: n },
        series: [["Stale views a month", "var(--c-req)"]],
        groups: [
          { label: "Before (baseline)", values: [9] },
          { label: "Skip discovery: Slack alert", values: [8], notes: ["channel muted by 31 of 38"] },
          { label: "Healthy: badge + owner alert", values: [1], notes: ["target was 1 or fewer"] }
        ],
        note: "Both teams shipped on time. Only one changed the number the stakeholder actually cared about." }
    ],
    grid: {
      title: "Who owns what in the ETL alert story",
      sub: "Owns = accountable, one per row; Helps = consulted or does part of the work; · = informed or not involved. Simplified RACI.",
      lab: { Y: "Owns", S: "Helps", P: "·" },
      layers: ["Name the problem", "Gather evidence", "Decide priority", "Write the one-pager", "Choose how to build", "Design the badge", "Ship + roll back", "Measure the outcome", "Decide what's next"],
      cols: ["PM", "Stakeholder", "Engineers", "Designer", "Analysts (users)"],
      cells: [
        ["Y", "S", "P", "P", "S"],
        ["Y", "S", "S", "P", "S"],
        ["Y", "S", "S", "S", "P"],
        ["Y", "S", "S", "S", "P"],
        ["S", "P", "Y", "S", "P"],
        ["S", "P", "S", "Y", "S"],
        ["S", "P", "Y", "P", "P"],
        ["Y", "S", "S", "P", "S"],
        ["Y", "S", "S", "S", "P"]
      ],
      note: "The PM owns why and what (problem, priority, metric). Engineering owns how it is built and shipped; design owns how it looks and works. A PM who writes 'Owns' in the engineering rows has become a project manager."
    },
    tables: [
      { title: "Output vs outcome",
        head: ["Output (what we made)", "Outcome (what changed)", "Why the outcome is the one to report"],
        rows: [
          ["Freshness badge on 12 dashboards", "Stale-data views 9 → 1 a month", "The badge could exist and be ignored"],
          ["Owner alert to the job owner", "Time to fix 19 h → 3 h", "Alerts can be sent and muted"],
          ["PRD signed off", "Team made trade-offs without the PM in the room", "A document only matters if it changes decisions"],
          ["Launched on time", "Exec review used fresh numbers 4 Fridays in a row", "On time and useless is still a miss"]
        ] },
      { title: "Who owns what: three similar titles",
        head: ["Role", "Owns", "Judged on", "In this story"],
        rows: [
          ["Product manager", "Why and what: problem, priority, metric", "Outcome moved", "Turns 'Slack alert' into the freshness badge"],
          ["Project or programme manager", "When and who: plan, dependencies, risks", "Delivered on plan", "Tracks the 2-week build and the pilot date"],
          ["Product owner (Scrum)", "The backlog: order and acceptance of stories", "Sprint value", "Often the PM's role in Scrum teams; Lesson 1.3 goes deeper"]
        ] },
      { title: "The asks funnel in one quarter",
        head: ["Stage", "Asks", "What happens"],
        rows: [
          ["Arrive", "56", "Slack, email, meetings, exec reviews"],
          ["Worth a discovery look", "about 20", "Evidence suggests a real, recurring problem"],
          ["Reach build", "about 6", "Win against everything else for the same engineers"],
          ["Say 'not now' with a reason", "about 50", "The PM's most frequent and least visible output"]
        ] }
    ]
  };

  M.lab = {
    title: "Lab 1.1 · Size the ask from the run log, then write the one-pager",
    time: "about 25 minutes · free · Python 3 (no packages) and a text editor",
    intro: "Part A does step 5 yourself: a 30-day failure log for four ETL jobs tells you how big the problem is and who notices first. Part B turns those numbers into a problem statement and a one-pager with a success metric. The script is also saved in the project files as pm-explorer/lab1/size_the_ask.py. Commands are for Windows PowerShell, with Mac and Linux in comments.",
    steps: [
      { t: "A1 · Make a folder and check Python", body: "Any recent Python 3 works.",
        code: "mkdir pm-lab\ncd pm-lab\npython --version        # Mac/Linux:  python3 --version",
        out: "Python 3.12.x   (any 3.x is fine)",
        fix: "'python' opens the Microsoft Store: use  py --version  and run scripts with  py .\nFolder already exists: just  cd pm-lab ." },
      { t: "A2 · Save the run-log script", body: "Save as size_the_ask.py. Each row is one failure: job, hour it failed, hours until fixed, and who noticed first (the data team's alert, or a dashboard viewer seeing stale numbers).",
        code: "failures = [\n    (\"revenue_daily\", 6, 26, \"viewer\"), (\"subs_hourly\", 2, 3, \"alert\"),\n    (\"revenue_daily\", 5, 31, \"viewer\"), (\"ads_rev\", 7, 19, \"viewer\"),\n    (\"subs_hourly\", 14, 2, \"alert\"),   (\"content_views_hourly\", 4, 22, \"viewer\"),\n    (\"revenue_daily\", 6, 40, \"viewer\"), (\"ads_rev\", 3, 4, \"alert\"),\n    (\"content_views_hourly\", 5, 19, \"viewer\"),   (\"subs_hourly\", 9, 1, \"alert\"),\n    (\"revenue_daily\", 6, 19, \"viewer\"), (\"content_views_hourly\", 5, 25, \"viewer\"),\n    (\"ads_rev\", 8, 6, \"alert\"),        (\"revenue_daily\", 6, 16, \"viewer\"),\n]\nn = len(failures)\nviewer_first = [f for f in failures if f[3] == \"viewer\"]\nfix = sorted(f[2] for f in failures)\nmedian = (fix[n // 2 - 1] + fix[n // 2]) / 2 if n % 2 == 0 else fix[n // 2]\nprint(f\"Failures in 30 days:          {n}\")\nprint(f\"Seen stale by a viewer first: {len(viewer_first)} of {n} ({100*len(viewer_first)/n:.0f}%)\")\nprint(f\"Median hours to fix:          {median:g} h\")\nby_job = {}\nfor f in viewer_first:\n    by_job[f[0]] = by_job.get(f[0], 0) + 1\nprint(\"Viewer-first failures by job:\", dict(sorted(by_job.items(), key=lambda kv: -kv[1])))\nalert_fix = [f[2] for f in failures if f[3] == \"alert\"]\nprint(f\"Avg fix when the team saw it first: {sum(alert_fix)/len(alert_fix):.1f} h\")\nprint(f\"Avg fix when a viewer saw it first: {sum(f[2] for f in viewer_first)/len(viewer_first):.1f} h\")",
        out: "(nothing yet, it is only saved)",
        fix: "Notepad saved it as size_the_ask.py.txt: in Save As pick 'All files'.\nKeep the 4-space indentation inside the for loop." },
      { t: "A3 · Run it", body: "These are the numbers behind step 5 of the scene. Read them like a PM: how often, how bad, and who feels it.",
        code: "python size_the_ask.py        # Mac/Linux:  python3 size_the_ask.py",
        out: "Failures in 30 days:          14\nSeen stale by a viewer first: 9 of 14 (64%)\nMedian hours to fix:          19 h\nViewer-first failures by job: {'revenue_daily': 5, 'content_views_hourly': 3, 'ads_rev': 1}\nAvg fix when the team saw it first: 3.2 h\nAvg fix when a viewer saw it first: 24.1 h",
        fix: "SyntaxError near f\"...\": Python older than 3.6, install a current one.\nDifferent numbers: a value in the list was mistyped; compare row by row." },
      { t: "A4 · Read the result", body: "Answer in one line each before you open the next step: (1) Is the problem 'failures' or 'nobody sees failures in time'? (2) Which single job would you pilot on? (3) What does the 3.2 h vs 24.1 h gap tell you about the value of the owner seeing it first?",
        out: "(1) Visibility: 9 of 14 were found by viewers, and those took 7 times longer to fix.\n(2) revenue_daily: 5 of the 9 viewer-first failures, and it feeds the Friday exec review.\n(3) When the owner sees it first, fixes take about 3 h instead of about 24 h. That gap is the size of the prize.",
        fix: "If you wrote 'add more alerts', go back to step 6 of the scene: a #data-alerts message existed and was muted. The gap is the reader, not the channel." },
      { t: "B1 · Write the problem statement", body: "Use this template in a text file called onepager.txt. No solution words allowed in PROBLEM (no 'alert', 'badge', 'Slack').",
        code: "PROBLEM   Who has the pain, what it is, how often, what it costs\nEVIDENCE  The 3 numbers from A3 + 1 quote from an analyst\nOUTCOME   Metric · baseline · target · date\nGUARDRAIL One number that must not get worse\nIN SCOPE  ...\nNON-GOALS At least 2 (things you will say no to)\nRISKS     ...",
        out: "Example of a strong PROBLEM line:\nExecs and analysts read Content dashboards without knowing the data is stale;\n9 of 14 failures last month were found by viewers first, and those took 24 h\nto fix vs 3 h when the owner saw them first.",
        fix: "Your PROBLEM line names a feature: rewrite it from the reader's side.\nNo baseline in OUTCOME: use 9 stale views a month and 19 h median fix time." },
      { t: "B2 · Self-check, then send it", body: "Tick each line honestly.",
        code: "[ ] PROBLEM has no solution words\n[ ] EVIDENCE has a number for how often and one for how bad\n[ ] OUTCOME has metric, baseline, target and date\n[ ] One guardrail metric\n[ ] At least 2 non-goals\n[ ] Pilot group named (who sees it first)\n[ ] One open question for engineering",
        out: "7 of 7 ticked → paste onepager.txt in chat. I review it as a hiring manager would.",
        fix: "Fewer than 6: re-read the Why line on steps 6 and 8 of the scene, then fix the gaps." }
    ],
    done: "Paste your one-pager and your A4 answers in chat. I score it out of 10 on problem framing, evidence, metric and scope, then tell you what a strong PM candidate would have written differently. Clean-up: none needed; delete the pm-lab folder whenever you like."
  };

  M.quiz = { pass: 4, items: [
    { q: "Which sentence describes a PM's accountability best?",
      options: ["Ship the roadmap on the dates promised", "Make sure what gets built changes a measurable result for users and the business", "Write tickets clear enough that engineers never ask questions"], answer: 1,
      explain: "Dates and tickets are means. A PM is judged on outcomes. A team can ship every item on time and still fail." },
    { q: "The Head of Content Ops asks for a Slack alert. What is the strongest first move?",
      options: ["Ask engineering for an estimate", "Ask about the last time it hurt: what happened, who noticed, what it cost", "Add it to the backlog with high priority because they are senior"], answer: 1,
      explain: "The request is evidence of a problem. 'Last time' questions get facts, not opinions, and they are how this ask turned into a reader problem, not a channel problem." },
    { q: "Which is a well-formed success metric?",
      options: ["Users like the badge", "Stale-data views per month from 9 to 1 or fewer within 4 weeks of launch", "Badge shipped to 12 dashboards"], answer: 1,
      explain: "Metric, baseline, target and date. The first is an opinion; the third is output." },
    { q: "Mid-build, three people ask to add lineage, a digest and a Teams bot. Best response?",
      options: ["Say yes to keep stakeholders happy", "Say no to everything", "Point to the non-goals, log them as v2 candidates, and rank them against the backlog after the pilot result"], answer: 2,
      explain: "Non-goals make 'not now' polite and specific. The same prioritisation applies to every idea, and the pilot result tells you whether v2 is even needed." },
    { q: "Four weeks after launch, stale views fell from 9 to 1. What should you check before claiming the badge caused it?",
      options: ["Nothing, the timing proves it", "Whether something else changed: fewer failures that month, a holiday, a new on-call rota", "How many people viewed the badge"], answer: 1,
      explain: "If failures fell for another reason, stale views would fall too. Check failure counts and other changes. Module 5 adds control groups to make this rigorous." }
  ] };

  M.interview = M.interview.concat([
    { q: "Halfway through a build, a director asks you to add a feature. What do you do?",
      a: "I thank them and ask what problem it solves, because sometimes it changes what we should build. Then I point to the one-pager: the outcome we committed to and the non-goals. If the new idea serves the same outcome and is small, I may swap something out so the date holds. Otherwise I log it as a v2 candidate and say when we will decide: after the pilot result. In my ETL story, lineage was an 8-week ask against a 2-week badge; deferring it let us ship and learn that the badge alone moved the metric.",
      followUp: "And if the director is your manager's manager and says it is not optional?",
      trap: "Trap: 'I'd push back' with no method. Show the cost in weeks and the effect on the outcome, offer a swap, and let the trade-off decide." },
    { q: "How would you measure success for an internal data tool nobody pays for?",
      a: "Internal tools still change behaviour and save time, so I measure that. First the outcome the tool exists for: here, stale-data views a month and hours to fix. Then adoption among the target users, and one guardrail such as dashboard load time. I set a baseline before launch and a target with a date. For a business case I convert it to money: hours saved times cost per hour, or decisions made on wrong numbers avoided.",
      followUp: "What if usage is high but the outcome does not move?",
      trap: "Trap: 'number of users' alone. Usage is a means; a tool can be used daily and still not fix the problem." },
    { q: "You have 10 years in data and analytics but no PM title. Why should we hire you as a PM?",
      a: "Because I have done the PM job without the title: I take vague asks from leaders, find the real decision behind them, size the problem with data, write specs, choose build or buy, and run acceptance testing. I measure outcomes myself instead of waiting for an analyst. Give a one-line example with a number. What I am building now is the formal craft: discovery interviews, prioritisation frameworks and experiment design, which is why I have structured examples ready for each.",
      followUp: "What is the hardest part of PM for you, coming from analytics?",
      trap: "Trap: apologising for the missing title, or listing tools. Lead with outcomes you owned; the title is the smallest part of the gap." }
  ]);

  M.daily = [
    { p: "A senior person sends a feature request in Slack with 'by Friday'.", fix: "Reply within the hour: confirm the need, ask one 'last time it happened' question, and offer a date for a recommendation, not for the feature." },
    { p: "Engineering says the ask is easy, so everyone wants to just build it.", fix: "Easy is not the same as worth it. Spend 30 minutes on the evidence first; cheap wrong things still cost trust and maintenance." },
    { p: "Your stakeholder will not agree to a metric ('just build it').", fix: "Propose one yourself with a baseline you already measured. People argue less with a number than with a blank." }
  ];

  M.whatChanged = "What changed: an ask for a Slack alert became a two-week freshness badge plus owner alert, with a metric agreed before build. Stale-data views fell from 9 to 1 a month and fix time from 19 h to 3 h. The 8-week lineage idea waits as a v2 candidate, decided by evidence, not by volume.";

  M.progressNote = "PROGRESS NOTE · Product Management course\nDone: Lesson 1.1 (outcomes vs output; lifecycle loop; problem statement; success metric; three failures)\nQuiz 1.1: [score] of 5      Lab 1.1 one-pager: [sent / not sent]\nExercise 1 (Excel-export reply): 5/10, rewrite [done / not done]\nWeak spots: feature questions before problem questions; no recommendation in trade-offs; written polish\nNext: Lesson 1.2 A PM's week (opens with 3 recall questions)";

  var T = window.COURSE.tracker;
  T.rows.splice(4, 0, ["Quizzes", "Quiz 1.1: not taken yet (5 questions, 4 to pass)"], ["Labs", "Lab 1.1 one-pager: not sent yet"]);
})();
