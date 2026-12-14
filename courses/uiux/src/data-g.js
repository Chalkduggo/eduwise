/* ===== Module 1: compare tab, lab, quiz (part G). Lab page tested in Chromium; example times are illustrative ===== */
(function () {
  var M = window.COURSE.modules.m1, fmt = window.COURSE.fmtDur;

  M.compare = {
    bars: [
      { title: "Time on task for the same question, by design",
        sub: "E.G. times from this module's replays: one participant, one task ('why is North down?'). Real numbers come from your own tests.",
        linear: { max: 60000, ticks: ["0", "10 s", "20 s", "30 s", "40 s", "50 s", "60 s"], fmt: fmt },
        series: [["Time on task", "var(--c-req)"]],
        groups: [
          { label: "Healthy: labelled filter, instant feedback, clear chart", values: [24000], notes: ["right answer · 0 errors · SEQ 6"] },
          { label: "Icon-only filter in the top-right corner", values: [51000], notes: ["right answer · 1 error · SEQ 3"] },
          { label: "No loading feedback", values: [23000], notes: ["WRONG answer, faster than healthy · SEQ 6"] },
          { label: "Labels in system codes (EMEA-N2)", values: [31000], notes: ["WRONG region · SEQ 4"] },
          { label: "Colour-only chart legend", values: [32000], notes: ["WRONG channel · low confidence"] }
        ],
        note: "Time alone would rank 'No loading feedback' as the best design. That is why usability is measured as success, time and satisfaction together: three of these five designs gave the wrong answer." }
    ],
    grid: {
      title: "Which design move fixes which problem",
      sub: "Fixes = removes the problem · Helps = reduces it · None = no effect. For this module's dashboard task.",
      lab: { Y: "Fixes", S: "Helps", P: "None" },
      layers: ["Cannot find the filter", "Clicks twice, unsure it worked", "Reads stale numbers as new", "Picks the wrong option", "Misreads which line dropped", "Slow to hit the control"],
      cols: ["Visible label", "Users' words", "Instant acknowledgement", "In-place loading", "Filter named in tile titles", "Direct labels + 2nd cue", "Bigger, nearer target"],
      cells: [
        ["Y", "S", "P", "P", "P", "P", "S"],
        ["P", "P", "Y", "S", "P", "P", "P"],
        ["P", "P", "S", "Y", "S", "P", "P"],
        ["S", "Y", "P", "P", "S", "P", "P"],
        ["P", "S", "P", "P", "P", "Y", "P"],
        ["S", "P", "P", "P", "P", "P", "Y"]
      ],
      note: "Each problem has one main fix, and they are different. That is why a UX review walks every stage of the task instead of stopping at the first issue, and why 'make it look cleaner' fixes none of these rows."
    },
    tables: [
      { title: "The seven stages, the question each asks, and the design that answers it",
        head: ["Stage", "User's question", "Design answers with", "In this scene"],
        rows: [
          ["1 Goal", "What do I want?", "Research into real goals and context", "Why is North down? (step 1)"],
          ["2 Plan", "How could I get it?", "Familiar patterns, visible tools", "Narrow the dashboard to North (step 4)"],
          ["3 Specify", "Which exact action?", "Signifiers, labels in the user's words", "Region: All ▾ (step 4)"],
          ["4 Perform", "Do it", "Big, near targets; constraints", "160 px control, 6 valid options (steps 5, 6)"],
          ["5 Perceive", "What happened?", "Feedback in 0.1 s, loading states", "Region: North ✕, skeletons (steps 7, 9, 12)"],
          ["6 Interpret", "What does it mean?", "Clear display, direct labels, context", "Retail ▼ 21%, Leeds note (step 13)"],
          ["7 Compare", "Is that what I wanted?", "Results that answer the goal, next steps", "Answer for the 10:00 call (step 14)"]
        ] },
      { title: "Nielsen's 10 usability heuristics, with a dashboard example",
        head: ["Heuristic", "Dashboard example"],
        rows: [
          ["1 Visibility of system status", "'Updating for North…' and skeletons while loading; 'as of 09:00' timestamps"],
          ["2 Match between system and the real world", "'Region: North', not 'Sales Org: EMEA-N2'"],
          ["3 User control and freedom", "✕ to clear a filter; Back undoes it"],
          ["4 Consistency and standards", "Filters in a top bar like other dashboards; same date format everywhere"],
          ["5 Error prevention", "Only valid regions listed; confirm before deleting a saved view"],
          ["6 Recognition rather than recall", "Show region names in a list; show the active filters on screen"],
          ["7 Flexibility and efficiency of use", "Saved views and keyboard shortcuts for daily analysts"],
          ["8 Aesthetic and minimalist design", "5 decision KPIs prominent, not 28 equal tiles"],
          ["9 Help users recognise, diagnose and recover from errors", "'No data for North this week: the feed is delayed, last update 07:40'"],
          ["10 Help and documentation", "A short 'what this metric means' tooltip on each KPI"]
        ] },
      { title: "Human limits worth remembering",
        head: ["Limit", "Rough value", "Design consequence", "Source"],
        rows: [
          ["Instant response", "≈ 0.1 s", "Acknowledge every input locally", "Miller 1968; Card et al. 1991"],
          ["Flow of thought", "≈ 1 s", "Beyond it, show in-place loading", "Same"],
          ["Attention", "≈ 10 s", "Beyond it, show progress and let people do other things", "Same"],
          ["First visual impression", "≈ 50 ms", "Hierarchy and order must read before any text", "Lindgaard et al. 2006"],
          ["Working memory", "≈ 4 chunks", "Show options and state; do not make people remember codes", "Cowan 2001"],
          ["Pre-attentive pop-out", "< ≈ 250 ms", "One accent colour for the one thing that matters", "Perception research (Treisman, Healey)"],
          ["Text contrast", "4.5:1 (3:1 large)", "Check grey-on-white labels and axis text", "WCAG 2.x, 1.4.3"],
          ["Non-text contrast", "3:1", "Chart lines, control borders, focus rings", "WCAG 2.1+, 1.4.11"],
          ["Pointer target size", "≥ 24×24 CSS px (AA)", "Bigger for touch; 44 to 48 px is common guidance", "WCAG 2.2, 2.5.8"]
        ] },
      { title: "UX roles you will hear about",
        head: ["Role", "Main question", "Typical outputs"],
        rows: [
          ["UX researcher", "What do users need, and where do they struggle?", "Interview findings, usability test reports, personas"],
          ["Interaction / UX designer", "How should the flow and controls work?", "User flows, wireframes, prototypes, specs"],
          ["UI / visual designer", "How should it look and read?", "Visual design, type, colour, components"],
          ["Product designer", "All of the above, end to end, with the product team", "From research to shipped screens"],
          ["Content / UX writer", "What should it say?", "Labels, microcopy, error messages"],
          ["Design systems designer", "How do we stay consistent at scale?", "Components, tokens, guidelines"]
        ] }
    ]
  };

  M.lab = {
    title: "Lab 1 · Time an icon-only filter against a labelled one, with real people",
    time: "about 25 minutes · free · any laptop browser, no install, no internet needed · 2 or 3 colleagues for 2 minutes each",
    intro: "You will run a tiny usability test. The lab page shows the same fake sales dashboard in two versions: A has a labelled 'Region: All ▾' filter in a top bar, B has the same filter behind an unlabelled icon in the top-right corner. The page times how long each person takes to show North only and counts wrong clicks. You practise the researcher's real job: a neutral task, staying silent, logging behaviour, and comparing designs with evidence.",
    steps: [
      { t: "1 · Save the lab page", body: "Download filter_test.html from the project files (uiux-explorer/lab1/filter_test.html) to your laptop, or copy its source into a new file with that name.",
        code: "uiux-explorer/lab1/filter_test.html   (one file, about 5 KB, no internet needed)",
        out: "A page titled FILTER TEST with a Participant box and two buttons: Start version A, Start version B.",
        fix: "It opens as text: the file was saved as .txt. Rename it to end in .html and double-click it again." },
      { t: "2 · Try it yourself first (pilot)", body: "Run each version once yourself so you know the flow, then refresh the page to clear your runs. Researchers always pilot: it catches a broken task before you waste a participant.",
        code: "Start version A → do the task → Start version B → do the task → refresh (F5)",
        out: "You should be fast on both, because you know where everything is. That is exactly why your own times do not count.",
        fix: "Nothing happens when you pick North: make sure you clicked the item in the list, not the button again." },
      { t: "3 · Write down your prediction", body: "Before testing anyone, write down: which version will be faster, by roughly how much, and which wrong clicks you expect. Predictions make the result teach you something.",
        code: "My prediction: A median ≈ __ s, B median ≈ __ s, wrong clicks in B: __ (likely on: ______)",
        out: "(your note, keep it for chat)",
        fix: "Not sure? Use Fitts and the gulf of execution: which version needs the user to discover the control first?" },
      { t: "4 · Run 2 or 3 colleagues", body: "Type a participant id (P1, P2, …). Read the task aloud, press Start, then say nothing and do not point. Alternate the order: P1 does A then B, P2 does B then A, so learning the dashboard does not favour one version. Ask them to think aloud and note what they say.",
        code: "Read aloud: \"Your director asks why North revenue is down this week.\n  Make the dashboard show North only.\"\nThen silence. Note: where they look first, what they say, any wrong click.",
        out: "E.G. summary after 3 people (yours will differ):\nVersion A (labelled)  : 3 runs · median 3.1 s · wrong clicks 0\nVersion B (icon only) : 3 runs · median 11.8 s · wrong clicks 4",
        fix: "Someone gives up on B: that is a valid result. Stop the run, show them, and log it as a task failure in your notes (the page only records finished runs)." },
      { t: "5 · Log it like a researcher", body: "Copy the Summary box. Then write one usability log row per participant for version B, in the module's format: success, time, wrong clicks, a behaviour note, the stage of action, and a severity from 0 to 4.",
        code: "# | Participant | Version | Success | Time | Wrong clicks | Behaviour | Stage | Severity\n1 | P1          | B       | Yes     | __ s | __           | ______    | _____ | _",
        out: "E.G. 1 | P2 | B | Yes | 14.2 s | 2 | clicked the map tile, then the ⟳ icon | specify (execution) | 3",
        fix: "Keep behaviour neutral ('clicked the map') and put your reading of it ('expected the map to filter') in a separate note." }
    ],
    done: "Send me in chat: your prediction, the Summary box text, your log rows for version B, and one sentence on what surprised you. I will review them as a senior UX researcher would, including whether your severity ratings are honest."
  };

  M.quiz = { pass: 4, items: [
    { q: "Users cannot find the export feature, which sits behind an unlabelled '⋯' menu. Which gulf and which fix?",
      options: ["Gulf of evaluation: add a success message after exporting", "Gulf of execution: add a visible, labelled Export button where users look for it", "Neither: write a help article"], answer: 1,
      explain: "Not finding how to do something is the gulf of execution. The affordance exists, the signifier is missing. A help article is a last resort, not the fix." },
    { q: "A query takes about 3 seconds. Which is the best feedback design?",
      options: ["Nothing until the data is ready", "Update the control's state at once, then show loading in the affected tiles with the old values removed or dimmed", "A full-screen spinner"], answer: 1,
      explain: "Acknowledge within 0.1 s, then show in-place loading past about 1 s. Never leave stale numbers that look current; a full-screen spinner hides what is not changing." },
    { q: "What is the difference between an affordance and a signifier?",
      options: ["They are the same thing", "An affordance is what is possible; a signifier is the perceivable clue that shows it", "A signifier is what is possible; an affordance is the label"], answer: 1,
      explain: "Norman's revised definitions. On screens nearly everything can be clicked, so designers mostly work on signifiers." },
    { q: "A teammate wants to split a sorted 6-item region list into two nested 3-item menus 'because of Hick's law'. Good idea?",
      options: ["Yes, fewer choices is always faster", "No: Hick's law grows only logarithmically, and the extra menu adds a click and a decision, so it is usually slower", "Yes, but only on mobile"], answer: 1,
      explain: "log2(7) ≈ 2.8 bits for one list vs two decisions of log2(4) = 2 bits each, plus an extra click. Group and order well instead of nesting." },
    { q: "In a test, a participant answers quickly, rates the task 6 of 7 for ease, but gives the wrong answer. How do you log it?",
      options: ["Success: they found it easy and fast", "Task failure, high severity: satisfaction does not override effectiveness", "Ignore it as an outlier"], answer: 1,
      explain: "Usability is effectiveness, efficiency and satisfaction together. A confident wrong answer from a decision tool is the most serious kind of failure, and the user does not even know it happened." }
  ] };
})();
