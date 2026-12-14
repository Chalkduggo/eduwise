/* ===== Module 1: glossary, flashcards, wrap-up, next (part F) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function g(term, plain, formal, example) { return { term: term, plain: plain, formal: formal, example: example }; }

  M.glossary = [
    g("UX (user experience)", "How well and how pleasantly a person gets their goal done with a product.", "A person's perceptions and responses resulting from the use of a product, system or service (ISO 9241-210).", "The manager getting a correct answer in 24 seconds, calmly."),
    g("UI (user interface)", "The screens and controls people see and touch.", "The parts of a system through which a user interacts with it: layout, controls, text, visuals, feedback.", "The filter bar, tiles and trend chart."),
    g("Usability", "How easy it is for specific people to do specific tasks.", "The extent to which a product can be used by specified users to achieve specified goals with effectiveness, efficiency and satisfaction in a specified context (ISO 9241-11).", "Task success, time on task and SEQ for Task 1."),
    g("Seven stages of action", "The steps everyone goes through to do anything with a tool.", "Norman's model: goal; plan, specify, perform (execution); perceive, interpret, compare (evaluation).", "Steps 1, 4, 5, 3/6, 13 and 14 of this scene."),
    g("Gulf of execution", "The gap between wanting something and knowing how to do it.", "The difference between the user's intentions and the actions the system makes visible and allows.", "No visible Region filter in the icon-only replay."),
    g("Gulf of evaluation", "The gap between what the system did and the user understanding it.", "The effort needed to perceive and interpret the system's state and judge it against the goal.", "Stale numbers read as North in the no-feedback replay."),
    g("Mental model", "The user's own picture of how the product works.", "A person's internal representation of a system, built from experience, which guides their expectations and actions.", "Expecting filters at the top, like last week and like Excel."),
    g("Affordance", "What an object lets a person do.", "The relationship between an object's properties and a person's capabilities that determines how it could be used (Norman, Gibson).", "A tile can be dragged; a dropdown can be opened."),
    g("Signifier", "The visible clue that tells you what you can do and where.", "A perceivable indicator that communicates appropriate behaviour (Norman, 2013).", "The label 'Region' and the ▾ chevron."),
    g("False affordance", "Something that looks usable but is not.", "A perceived action possibility that does not exist.", "A map tile that looks clickable but does not filter."),
    g("Feedback", "The system telling you it heard you and what happened.", "Immediate, informative communication of the result of an action.", "'Region: North ✕' within 80 ms, then skeletons."),
    g("Response-time limits", "How long people will wait before doubting or drifting.", "About 0.1 s (instant), 1 s (flow of thought), 10 s (attention), from Miller 1968 and Card et al. 1991.", "The 1.8 s query needs a loading state."),
    g("Skeleton screen", "Grey placeholder shapes where content is about to appear.", "A loading pattern that renders the layout of pending content before its data arrives.", "The 7 affected tiles in step 9."),
    g("Fitts's law", "Bigger, closer targets are quicker to hit.", "MT = a + b·log2(D/W + 1), where D is distance and W target width.", "160 px dropdown ≈ 2.3 bits vs 24 px corner icon ≈ 5.6 bits."),
    g("Hick's law", "More choices take longer, but only a little more each time.", "T = a + b·log2(n + 1) for n equally likely, familiar alternatives.", "6 regions ≈ 2.8 bits; 12 would be ≈ 3.7."),
    g("Recognition over recall", "Show options instead of making people remember them.", "Nielsen heuristic 6: minimise memory load by making elements, actions and options visible.", "Listing 'North', not asking for 'EMEA-N2'."),
    g("Jakob's law", "People expect your product to work like the others they use.", "Users spend most of their time on other sites and prefer yours to work the same way (Jakob Nielsen).", "Filters in a bar at the top; Back undoes a filter."),
    g("Visual hierarchy", "Arranging things so the most important is noticed first.", "Use of size, contrast, colour, position and spacing to signal relative importance.", "One 48 px KPI above smaller tiles."),
    g("Pre-attentive attributes", "Visual features the eye notices without trying.", "Properties such as colour, size, orientation and position processed in under about 250 ms, before focused attention.", "One red arrow on a grey page."),
    g("Time on task", "How long a task takes.", "Elapsed time from task start to completion, an efficiency measure.", "24 s healthy, ≈ 51 s with the icon-only filter."),
    g("Single Ease Question (SEQ)", "One question after a task: how easy was that?", "A 7-point post-task rating of overall difficulty.", "6 of 7 for Task 1."),
    g("Severity rating", "How serious a usability problem is.", "Nielsen's 0 to 4 scale based on frequency, impact and persistence.", "Hidden core filter = 3; confident wrong answer = 4."),
    g("Think-aloud", "Asking people to say what they are thinking as they work.", "A usability testing method in which participants verbalise their thoughts during a task.", "\"Where's the region…\" in step 3.")
  ];

  M.flashcards = [
    { q: "The seven stages of action?", a: "Goal; plan, specify, perform (execution); perceive, interpret, compare (evaluation)." },
    { q: "Gulf of execution vs gulf of evaluation?", a: "Execution: 'how do I do it?' (find and use controls). Evaluation: 'did it work, and what does it mean?' (feedback and display)." },
    { q: "Affordance vs signifier?", a: "Affordance = what is possible. Signifier = the visible clue that shows it. Screens mainly need signifiers." },
    { q: "Response-time limits?", a: "0.1 s instant · 1 s flow of thought kept · 10 s attention limit." },
    { q: "What to show for a 2 s data load?", a: "Instant acknowledgement on the control, then in-place loading where data will change. Never stale numbers that look current." },
    { q: "Fitts's law in one line?", a: "Time to hit a target grows with distance and shrinks with size: MT = a + b·log2(D/W + 1)." },
    { q: "Hick's law in one line, and its limit?", a: "Choice time grows with log2(n + 1) for familiar, equally likely options. It does not cover searching unfamiliar or unsorted items." },
    { q: "Recognition over recall, example?", a: "Show 'North' in a list instead of making users remember 'EMEA-N2'." },
    { q: "Three parts of usability (ISO 9241-11)?", a: "Effectiveness (task success), efficiency (time, errors), satisfaction (perceived ease)." },
    { q: "Nielsen severity scale?", a: "0 not a problem, 1 cosmetic, 2 minor, 3 major, 4 catastrophe. Based on frequency, impact, persistence." },
    { q: "Why is a confident wrong answer the worst outcome?", a: "Nobody knows it happened, so nobody reports it, and decisions are made on it." },
    { q: "Colour rule for charts?", a: "Never colour alone: add labels, line styles or icons, and meet 3:1 contrast for graphics and UI parts." }
  ];

  M.summary = [
    "UX is whether people reach their goal well; UI is the screens and controls they do it through.",
    "Every task runs through seven stages: goal, plan, specify, perform, perceive, interpret, compare.",
    "Problems sit in the gulf of execution (cannot see or do the action) or the gulf of evaluation (cannot tell what happened or what it means).",
    "Affordances are what is possible; signifiers make them visible. A feature without a signifier is invisible.",
    "Feedback limits: acknowledge in 0.1 s, show in-place loading after about 1 s, progress after about 10 s. Never leave stale numbers looking current.",
    "Use the user's words and mental model. Recognition beats recall.",
    "Fitts and Hick give direction: big, close targets; short, sorted lists are fine; unsorted search is the real cost.",
    "Judge designs by observed task success, time, errors and ease, with severity ratings, not by taste."
  ];

  M.cheatsheet = [
    "STAGES     goal → plan → specify → perform → perceive → interpret → compare",
    "GULFS      execution: can I see how? · evaluation: did it work, what does it mean?",
    "CLUES      affordance = possible · signifier = visible clue · false affordance = looks possible, is not",
    "TIMING     0.1 s acknowledge · 1 s in-place loading · 10 s progress + let them leave",
    "FITTS      MT = a + b·log2(D/W + 1)  →  big, close, frequent",
    "HICK       T = a + b·log2(n + 1)  →  short sorted lists fine; unsorted search ≈ linear",
    "WORDS      user's vocabulary, not schema or org codes · recognition over recall",
    "COLOUR     never alone · text 4.5:1 · large text, UI parts, graphics 3:1",
    "MEASURE    success · time on task · errors · SEQ · severity 0–4"
  ];

  M.checklist = [
    { kind: "Explain", text: "the seven stages and the two gulfs, using the dashboard task as the example" },
    { kind: "Explain", text: "affordance vs signifier, and the three response-time limits with what each means for design" },
    { kind: "Explain", text: "Fitts's and Hick's laws, with rough numbers, and their limits" },
    { kind: "Do", text: "place a usability problem on the right stage and propose a fix that narrows the right gulf" },
    { kind: "Do", text: "run a short think-aloud session and log success, time, errors, SEQ and severity (Lab 1, Mini-project 1)" },
    { kind: "Debug", text: "spot a hidden control, missing feedback, system jargon and colour-only meaning on a real dashboard" }
  ];

  M.teachBack = "In chat, explain in your own words: in the 'No loading feedback' replay, the user rated the task 6 of 7 for ease, yet you logged it as a failure with severity 4. Why both? And which stage of action failed, and which gulf does that belong to?";

  M.whatChanged = "What changed: you followed one question from a manager's head to an answer on screen and saw where design helps at every stage: hierarchy for the first glance, signifiers and the user's words to find the control, big near targets to use it, instant feedback and in-place loading while waiting, and a chart built to be understood. Then you broke it four ways and saw that most UX failures are not errors on screen but slow, frustrated or confidently wrong users, which only observation catches.";

  M.progressNote = "PROGRESS NOTE · UI/UX course\nDone: Module 1 (seven stages, gulfs of execution and evaluation, affordance vs signifier, feedback and response-time limits, Fitts and Hick, recognition over recall, usability measures and severity)\nLab 1: [done / not done]   Quiz 1: [score] of 5\nMini-project 1: [usability log rows pasted / not done]\nWeak spots: [fill in from quiz misses, or leave for me to fill]";

  M.next = { id: "m2", label: "Module 2", title: "User research",
    text: "We follow one research question from a vague stakeholder request ('make the dashboard better') to insights a team can act on: choosing interviews vs observation vs analytics, recruiting the right five people, writing questions that do not lead, jobs to be done, personas built from evidence rather than imagination, and affinity mapping notes into findings. Your Lab 1 log becomes the first evidence.",
    how: "Take the 5-question quiz, send me your score, your teach-back and your Lab 1 results, then say \"next module\"." };
})();
