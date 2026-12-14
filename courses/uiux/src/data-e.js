/* ===== Module 1: failures, practice, mistakes, interview (part E) ===== */
(function () {
  var M = window.COURSE.modules.m1;

  M.failures = [
    { id: "none", label: "Healthy (labelled filter, instant feedback, clear chart)", note: "" },
    { id: "icon", label: "Icon-only filter, top-right corner", killNodes: ["control"],
      note: "Same dashboard, but a designer tidied the filter bar away: filters now live behind a 24 px funnel icon in the top-right corner, with no label. The filter works perfectly. Watch what happens to the task.",
      fix: "Fix: bring back a visible, labelled filter bar where the eye already scans (top-left, under the title), showing the current value ('Region: All'). If space is tight, keep the most-used filter (Region) visible and put the rest behind a labelled 'More filters' button. Also make the map tile either really filter by region or look less clickable. In Lab 1 you will time both versions with real people.",
      patch: {
        4: { type: "fail", ms: 18000, info: "No 'Region' anywhere on the scan path · reads tile titles, scrolls down, scrolls back up · 18 s",
             caption: "The manager scans the top of the page for a region control and finds nothing labelled. They read tile titles, scroll down, scroll back up. Eighteen seconds pass.",
             why: "The affordance exists, but the signifier is gone. A feature people cannot find does not exist for them. This is a gulf of execution problem, not a user problem.", tip: "No signifier: the feature is invisible." },
        5: [{ from: "user", to: "chart", type: "fail", ms: 4000, info: "Clicks 'North' on the map tile (false affordance) · nothing happens · 1 error",
              caption: "They see North on a small map tile and click it, expecting it to filter. Nothing happens. One error.",
              why: "When the real control is hidden, people try whatever looks clickable. A map that looks interactive but is not is a false affordance, and it turns a hidden-control problem into an error." },
            { from: "user", to: "control", type: "req", ms: 9000, info: "Hovers icons in the top-right · finds the funnel · Fitts ID ≈ 5.6 bits for a 24 px target 1100 px away",
              caption: "Finally they try the small icons in the top-right corner, hover each one, and find the funnel. It is tiny and far from where they were looking, so it takes care to hit.",
              why: "Fitts's law: small, far targets are slow and error-prone. Hiding a frequent action there costs time on every single use." }],
        6: { type: "req", ms: 2500, info: "A side panel opens with 9 filters in one list · finds Region, then North",
             caption: "A side panel slides in with nine filters stacked together. The manager reads down to Region and picks North.",
             why: "Even once found, a long undifferentiated list makes people search. The most-used filter should not be buried among rarely used ones." },
        14: { type: "hit", ms: 3000, info: "Answer found, but time on task ≈ 51 s (about twice the healthy flow) · 1 error · visibly irritated",
              caption: "The manager gets the right answer in the end, but it took about twice as long, with one wrong click and a sigh. Next week they may ask an analyst instead.",
              why: "Success with high effort is still a usability problem. People quietly stop using tools that feel hard, and adoption drops without anyone filing a bug." },
        15: { type: "fail", info: "Log: success with difficulty · ≈ 51 s · 1 error · SEQ 3/7 · 'filter not discoverable', severity 3 (major)",
              caption: "You log the task as a success with difficulty, and rate 'filter not discoverable' as a major problem (3 of 4): it hits every user who needs a filter, every time.",
              why: "Severity combines frequency, impact and persistence. A hidden core control scores high on all three." }
      } },
    { id: "nofeed", label: "No loading feedback", killNodes: ["feedback"],
      note: "Same dashboard, but the loading states were never built. The control closes after the click and nothing on the page changes until all the data arrives, about 1.8 s later (and 6 s on a slow day). The old All-regions numbers stay on screen meanwhile.",
      fix: "Fix: acknowledge the click locally in under 0.1 s (the control reads 'Region: North' at once), replace affected tiles with skeletons or clearly dim them, add a short status note, and put the filter name in each tile's title ('North revenue'). Disable or debounce repeated identical requests. This is a few hours of front-end work that prevents a confident wrong answer.",
      patch: {
        7: { type: "fail", ms: 80, info: "Control closes · label still reads 'Region: All' until the data arrives",
             caption: "The list closes, but the control still says 'Region: All'. Nothing on the page shows the click did anything.",
             why: "No acknowledgement under 0.1 s. The user cannot tell whether the click registered." },
        9: [{ from: "control", to: "eye", type: "fail", ms: 1000, info: "1 s passes · old All-region tiles still showing, looking exactly like a result",
              caption: "A second goes by. The tiles still show the old numbers, which look exactly like a result. The manager is not sure anything happened.",
              why: "Past the 1-second limit without feedback, users lose confidence that the system heard them." },
            { from: "user", to: "control", type: "fail", ms: 900, info: "Clicks Region → North again · a duplicate request is sent · glances at the chart meanwhile",
              caption: "They open the filter and pick North again, just in case, and glance down at the chart while they wait.",
              why: "Repeating an action is the classic sign of missing feedback. Here it doubles the load on the API, and in a form it could submit an order twice." }],
        12: { type: "fail", ms: 300, info: "Data arrives · numbers silently swap in place · no highlight, no change in tile titles",
              caption: "The North numbers arrive and quietly replace the old ones. No highlight, and the tiles still just say 'Revenue', so nothing signals that the view changed.",
              why: "Silent updates are easy to miss. The user has already started reading the old view." },
        13: { type: "fail", ms: 5000, info: "Interpret: had already read the All-regions chart (both channels down) · takes it as North",
              caption: "The manager had already read the chart while waiting: both channels slightly down, which was the All-regions picture. They believe that is North.",
              why: "A stale number that looks current is the most dangerous state a data product can show. Interpretation failed without any visible error." },
        14: { type: "fail", ms: 2000, info: "Wrong answer, with confidence: 'North is down about 8% across every channel' · repeated on the 10:00 call",
              caption: "They conclude North is down across every channel, which is wrong, and say it on the sales call with confidence. The Leeds closure is never mentioned.",
              why: "The worst UX outcome for a decision tool: fast, confident and wrong. Nobody files a bug, because nobody knows it happened." },
        15: { type: "fail", info: "Log: task failure (wrong answer) · 2 repeated clicks · SEQ 6/7 (felt easy!) · severity 4 (catastrophe)",
              caption: "You log a task failure. Notice the user rated it easy: they did not know they were wrong. Severity 4: it leads to wrong decisions and is invisible to the user.",
              why: "Satisfaction scores alone would have missed this. Always check task success against the correct answer." }
      } },
    { id: "jargon", label: "Labels in the system's words", killNodes: [],
      note: "Same layout, but the filter was built straight from the data model: it is labelled 'Sales Org' and lists codes from the CRM: EMEA-N1, EMEA-N2, EMEA-S1, EMEA-S2, EMEA-E1, EMEA-W1. In the CRM, North is EMEA-N2. EMEA-N1 is Scotland.",
      fix: "Fix: use the users' words. Label the filter 'Region' and show 'North', 'Scotland' and so on, keeping the code as secondary text or a tooltip for the few who need it. Find the right words with research (card sorting and interviews, Modules 2 and 4), not from the database schema.",
      patch: {
        4: { type: "fail", ms: 9000, info: "Scans for 'Region' · sees 'Sales Org: All ▾' · hesitates, then guesses it might be regions · 9 s",
             caption: "The manager looks for a region filter. They find 'Sales Org', hesitate, and guess it is probably the one.",
             why: "The user searches with their own words. A label in the organisation's internal language widens the gulf of execution even when the control is in the right place." },
        6: { type: "fail", ms: 3500, info: "Options are codes: EMEA-N1, EMEA-N2, EMEA-S1… · guesses EMEA-N1 ('N1 must be North') · wrong: N1 is Scotland",
             caption: "The list shows codes, not names. The manager reasons that N1 must be North and picks it. It is actually Scotland.",
             why: "Recall instead of recognition. Users must remember a code mapping that lives in someone else's head. A plausible guess becomes a silent error." },
        13: { type: "fail", info: "Interprets Scotland's chart as North's: retail flat, online down 6%",
              caption: "The chart is perfectly clear, but it is Scotland's: retail flat, online down. The manager reads it as North.",
              why: "Every number on screen now answers the wrong question. Clear charts cannot rescue a wrong filter." },
        14: { type: "fail", info: "Wrong answer: 'North's online sales are down' · never sees the Leeds closure",
              caption: "They conclude North's online sales are the problem. Wrong region, wrong channel, wrong story.",
              why: "Mental-model mismatch errors are silent: the system did exactly what it was told." },
        15: { type: "fail", info: "Log: task failure · picked wrong code · quote: 'I just assumed N1 was North' · severity 4",
              caption: "You log a failure and write down the quote, which will convince the team faster than any principle.",
              why: "A participant's own words are powerful evidence in a findings readout." }
      } },
    { id: "colour", label: "Colour-only chart legend", killNodes: [],
      note: "Same flow, but the trend chart uses a red line and a green line explained by a legend in the corner, with no direct labels or line styles. This participant has red-green colour vision deficiency, like about 8% of men and 0.5% of women of Northern European descent.",
      fix: "Fix: never carry meaning by colour alone (WCAG 1.4.1 Use of Color). Label lines directly at their ends, add a second cue (solid vs dashed, or markers), choose a colour-blind-safe pair with enough contrast (non-text contrast at least 3:1, WCAG 1.4.11), and show values on hover and in an accessible table. Check with a colour-blindness simulator before shipping.",
      patch: {
        13: { type: "fail", ms: 14000, info: "Interpret: two lines look almost the same colour · legend says red = Retail, green = Online · cannot tell which line dropped · 14 s",
              caption: "The chart shows two lines that look almost alike to this participant. The legend says red is Retail and green is Online, but which line is which? They hover, squint and guess.",
              why: "Colour alone is not a reliable carrier of meaning: colour vision deficiency, glare, greyscale printing and small screens all break it. The gulf of evaluation widens for a large group of users." },
        14: { type: "fail", ms: 3000, info: "Guesses: 'Online dropped, retail held up' · wrong channel · low confidence",
              caption: "They guess Online dropped and Retail held up, which is backwards, and say they are not sure.",
              why: "An accessibility failure produced a business failure: the wrong team will be asked to explain the drop." },
        15: { type: "fail", info: "Log: task failure · colour-only encoding · WCAG 1.4.1 issue · severity 3, and a compliance risk",
              caption: "You log a failure and cite the guideline. In many markets this is not only usability but a legal accessibility requirement.",
              why: "Accessibility problems are usability problems for specific people, and often for everyone in poor conditions." }
      } }
  ];

  M.practice = [
    { level: "Easy", task: "For each problem, name the stage of action (goal, plan, specify, perform, perceive, interpret, compare) where it happens, and whether it is the gulf of execution or evaluation:\n(a) Users cannot find the export button.\n(b) After clicking Save, nothing changes, so users click again.\n(c) Users misread a chart because the y-axis does not start at zero.\n(d) A 'Delete' button sits right next to 'Download' and gets hit by mistake.",
      hint1: "Execution is about doing (finding and using controls). Evaluation is about knowing what happened and what it means.",
      hint2: "(d) is about the physical action itself; (c) is about meaning, not seeing.",
      solution: "(a) Plan/specify, execution: a signifier problem. (b) Perceive, evaluation: no feedback (and repeated action is the symptom). (c) Interpret, evaluation: the display distorts meaning. (d) Perform, execution: a slip caused by small, adjacent targets; fix with spacing, different placement or confirmation and undo for destructive actions.",
      why: "Placing a problem on a stage tells you the kind of fix: signifiers and labels for execution, feedback and clear display for evaluation." },
    { level: "Easy", task: "Affordance or signifier? For each, say which, and what it tells or lets the user do:\n(a) A button that can be clicked.\n(b) The underline and blue colour on a link.\n(c) A drag handle (six dots) on a dashboard tile.\n(d) A tile that can be dragged but shows no handle.",
      hint1: "An affordance is what is possible. A signifier is the clue that shows it.",
      hint2: "(d) is a case where one exists without the other.",
      solution: "(a) Affordance: clicking is possible. (b) Signifier: tells you the text is a link. (c) Signifier for the drag affordance. (d) An affordance with no signifier: a hidden feature most users will never discover.",
      why: "Interviewers often ask this to check you know Norman's revised distinction. On screens almost everything can be clicked, so signifiers do the real work." },
    { level: "Medium", task: "A designer proposes moving the Region filter from a 160 px labelled dropdown in the top-left filter bar to a 24 px icon in the top-right corner 'to save space'. Using Fitts's law and the seven stages, argue for or against in four sentences, with rough numbers.",
      hint1: "Compute the index of difficulty for both: log2(D/W + 1). Use D = 620 px for the bar and D = 1100 px for the corner.",
      hint2: "Fitts covers the click. Which stage does the missing label hurt, and is that cost bigger?",
      solution: "Against. The labelled control has an index of difficulty of about 2.3 bits against about 5.6 for the icon, so every click is slower and more error-prone on a trackpad. Bigger than that, the icon removes the label, so users must first discover it exists (a plan/specify problem in the gulf of execution), which in tests typically costs many seconds and some never find it. Region is the most-used filter, so the cost repeats on almost every visit. A compromise is to keep Region visible and move rarely used filters behind a labelled 'More filters' button.",
      why: "Good design arguments combine a principle, a rough number and the frequency of the task, and end with a constructive alternative." },
    { level: "Interview", task: "Interviewer: 'Our users say the sales dashboard is confusing. How would you approach improving it?'",
      hint1: "Do not start redesigning. What do you need to know first?",
      hint2: "Who uses it, for which decisions, and where exactly do they fail? How will you know you improved it?",
      solution: "First I would find out who 'users' are and what decisions they use it for, from usage analytics and a few short interviews. Then I would pick the two or three most important tasks, like 'find why a region is down', and watch five or so users do them while thinking aloud, logging success, time and errors. I would place each problem on the action cycle (cannot find, cannot understand, no feedback, misread) and rate severity, fix the worst first with small changes like labels, loading states and hierarchy, and re-test. I would define success up front, for example task success from 60% to 90% and time on task halved, and track the dashboard's usage after release.",
      why: "The interviewer is checking process and evidence: research before redesign, tasks before screens, measurement before and after." },
    { level: "Debug", task: "Find the four UX problems in this dashboard description and give a fix for each:\n\n'The Ops dashboard has 28 tiles of equal size in a grid. Filters are under a gear icon. Changing the date range shows a full-screen spinner for 4 to 9 seconds. Tile titles are column names like rev_net_gbp_wtd. Red and green dots show whether each KPI is on target.'",
      hint1: "Check hierarchy, discoverability, feedback, words and colour.",
      hint2: "One problem per sentence after the first. The first sentence is about hierarchy.",
      solution: "1 No hierarchy: 28 equal tiles turn every visit into a search. Pick the 3 to 5 KPIs that drive decisions, make them prominent, group the rest or move them to a detail page. 2 Hidden filters: a gear icon is a weak signifier and usually means settings. Use a visible, labelled filter bar showing current values. 3 Blocking feedback: a full-screen spinner for up to 9 s hides everything and is near the 10 s attention limit. Use in-place skeletons, keep the old view dimmed and readable, and show progress if it runs long; also fix the query time. 4 Database words: rev_net_gbp_wtd is recall, not recognition. Use 'Net revenue, week to date (£)'. 5 (bonus) Colour-only status: add a symbol or word (▲ On target, ▼ Below) and meet contrast.",
      why: "Real dashboards fail in clusters. Seeing all of them in one pass is the 'heuristic review' skill you will formalise with Nielsen's 10 heuristics." },
    { level: "Mini-project", task: "Mini-project 1 · Write a short usability log for a dashboard you use at work (or any public dashboard). Pick one real question it should answer. Watch one colleague try to answer it without help, thinking aloud, then write 3 to 5 rows in this format:\n# | Task | Success | Time | Errors | SEQ | Observation (behaviour) | Stage of action | Severity 0-4 | Fix",
      hint1: "Write the task as a scenario with a goal ('Your director asks why…'), not as instructions ('Click the Region filter').",
      hint2: "Keep behaviour ('hovered the map for 2 s') separate from interpretation ('expected the map to filter'). Only the second goes in your head, the first goes in the log.",
      solution: "A strong answer has a goal-based task, a clear success definition decided before the session, measured time, honest severity (most issues are 1 or 2, a few are 3 or 4), each observation placed on a stage of action, and one specific fix per row ('label the filter Region and show the current value', not 'improve the filter').",
      why: "This is the core artefact of UX work. Doing it once on a tool you know makes Module 3's full test rounds familiar." }
  ];

  M.mistakes = [
    { m: "Designing from personal taste or the loudest stakeholder's opinion.", fix: "Watch real users do real tasks and decide from what they did. Opinions are hypotheses to test." },
    { m: "Hiding core controls behind icons to make the screen look clean.", fix: "Keep frequent actions visible and labelled. Clean is not the goal; easy to use is." },
    { m: "Using the database's or the org chart's words in the UI.", fix: "Use the users' words, found through research. Keep codes as secondary detail." },
    { m: "No feedback, or feedback only when everything is done.", fix: "Acknowledge in under 0.1 s, show in-place loading after about 1 s, show progress after about 10 s." },
    { m: "Leaving stale numbers on screen while new ones load.", fix: "Remove or clearly dim affected values, and name the active filter in each tile's title." },
    { m: "Carrying meaning by colour alone.", fix: "Pair colour with labels, icons or line styles, and check contrast (4.5:1 text, 3:1 UI parts and graphics)." },
    { m: "Treating Fitts's and Hick's laws as exact predictions, or using Hick to justify cutting every menu to three items.", fix: "Use them for direction. Short sorted lists are cheap; unfamiliar, unsorted lists and tiny far targets are the real costs." },
    { m: "Saying 'users need training' when they fail a task.", fix: "If several users fail the same way, the design is the cause. Training is a last resort for genuinely complex domains." }
  ];

  M.daily = [
    { p: "A stakeholder asks for 10 more KPIs on the executive dashboard.", fix: "Ask which decision each KPI supports and who makes it. Keep the 3 to 5 that drive the main decisions prominent, and offer the rest on a linked detail page. Show them the Load slider argument: equal-weight tiles turn reading into searching." },
    { p: "Users keep asking analysts for numbers that are already on the dashboard.", fix: "That is a discoverability or trust problem, not a data problem. Watch two or three of them try to find the number, and log where they get stuck." },
    { p: "A Power BI report feels slow and people say the numbers 'look wrong' sometimes.", fix: "Check what users see during refresh: stale visuals that look current cause 'wrong' numbers. Add clear loading and 'as of' timestamps, and work with engineering on the slow queries (p95, not average)." }
  ];

  M.spoken60 = "When I look at a design, I start from the user's goal, not the screen. I picture one real person with one real task, like a sales manager who needs to know why their region is down before a call, and I walk through Norman's stages: can they see what to do, can they do it easily, does the screen tell them it worked, and can they understand the result well enough to act on it? The two places it usually breaks are the gulf of execution, where controls are hidden or labelled in the system's words, and the gulf of evaluation, where there is no feedback or the result is easy to misread. For feedback I use the response-time limits: acknowledge inputs in a tenth of a second, show in-place loading after about a second, and progress after about ten. I use Fitts's and Hick's laws for direction, not precise numbers. But I never settle a design argument from principles alone: I watch five or so target users try the task, log success, time, errors and severity, fix the worst problems first, and test again.";

  M.interview = [
    { q: "What is the difference between UX and UI?",
      a: "UI is the interface itself: the screens, controls, layout, type and colour that people see and touch. UX is the whole experience of trying to get something done with the product, which includes the UI but also whether it solves the right problem, the flow across screens, the words, the speed, accessibility, and even what happens outside the screen, like onboarding or support. A beautiful UI can still be bad UX if people cannot complete their task or get a wrong answer from it.",
      followUp: "Can you have good UX with a plain UI? (Yes: many internal tools are visually plain but fast, clear and reliable. Looks help perception of ease, but task success comes first.)",
      trap: "Trap: answering 'UX is research and UI is visual design'. That describes job titles at some companies, not the concepts." },
    { q: "Explain affordance and signifier with an example from software.",
      a: "An affordance is what an object makes possible for a particular person: a dashboard tile that can be dragged to rearrange it. A signifier is the perceivable clue that tells people the affordance exists and where to act: a six-dot drag handle that appears on hover. Norman added signifiers in the 2013 edition of The Design of Everyday Things because designers were saying 'add an affordance' when they meant 'add a visible clue'. On screens almost anything can be clicked, so the design work is mostly in signifiers, and the classic failure is a hidden affordance with no signifier, like a filter behind an unlabelled icon.",
      followUp: "What is a false affordance? (Something that looks actionable but is not, like a map that looks clickable but does not filter. It causes errors.)" },
    { q: "A user clicks a button and nothing seems to happen for two seconds. What is wrong and how do you fix it?",
      a: "It is a feedback problem in the gulf of evaluation. Around 0.1 seconds feels instant, around 1 second people notice and start doubting, and around 10 seconds they lose attention. At two seconds they will either click again, which can duplicate an action, or assume it failed. The fix has two parts: acknowledge the click immediately and locally, for example the button changes state or the filter label updates, and then show in-place progress for the result, with skeletons or a status message where the content will change. In data products I am strict about not leaving stale numbers on screen looking current. I would also work with engineering on the actual latency, looking at p95, not the average.",
      followUp: "When would you show a progress bar rather than a spinner? (When the wait is long, around 10 seconds or more, and you can estimate progress, so people can decide to wait or do something else.)" },
    { q: "How do you know whether a design is good?",
      a: "By watching people use it for real tasks and measuring the outcome, not by how it looks in a mock-up. The standard definition of usability, from ISO 9241-11, is effectiveness, efficiency and satisfaction for specified users and tasks. So I measure task success against a correct answer, time on task and errors, and perceived ease with something like the Single Ease Question or SUS. For a decision tool I care most about correct answers, because a fast, confident wrong answer is the worst outcome. After launch I track behavioural metrics, such as how many sessions reach the answer page or how often people ask analysts instead.",
      followUp: "How many users do you need? (For qualitative testing of a flow, about five per distinct user group per round finds most of the big problems, then iterate. For measuring numbers precisely or comparing designs statistically, you need many more.)",
      trap: "Trap: 'Five users is always enough.' It is a rule of thumb for qualitative, iterative testing of one flow with a homogeneous group, not for benchmarks or A/B comparisons." },
    { q: "Explain Fitts's law and Hick's law, and how you would use them.",
      a: "Fitts's law says the time to hit a target grows with the distance to it and shrinks with its size, roughly a plus b times log2 of distance over width plus one. So frequent and important actions should be large and close to where the user's attention already is, and dangerous ones should not sit right next to common ones. Hick's law says the time to choose among equally likely, familiar options grows with the log of the number of options, so adding items to a short, sorted list costs little. I use both directionally in design discussions, for example to argue against moving a common filter into a tiny corner icon, but I do not treat them as precise predictions, because constants change with device and person, and Hick does not apply to visual search through unfamiliar items, which grows roughly linearly.",
      followUp: "Does Hick's law mean menus should have as few items as possible? (No. Splitting one sorted list into several nested menus usually adds navigation time. Group and order items well instead.)" }
  ];
})();
