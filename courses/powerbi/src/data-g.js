/* ===== Power BI Module 1: compare tab, lab, quiz (part G). Lab data script tested on Python 3.13; Power BI Desktop clicks follow current menus but were not run here ===== */
(function () {
  var M = window.COURSE.modules.m1, fmt = window.COURSE.fmtDur;

  M.compare = {
    bars: [
      { title: "DAX query time for the same card, by model and measure design",
        sub: "E.G. timings from this module's replays (180M-row fact, Import mode). Log scale.",
        log: { lo: 0, hi: 4, ticks: ["1 ms", "10 ms", "100 ms", "1 s", "10 s"], fmt: fmt },
        series: [["DAX query", "var(--c-req)"]],
        groups: [
          { label: "Healthy: SUM measure on a star schema", values: [41], notes: ["1 SE query, 6 ms scan, right number"] },
          { label: "Title relationship missing", values: [46], notes: ["fast and WRONG: 612K, share 100%"] },
          { label: "Hours as a Title calculated column", values: [12], notes: ["fastest and WRONG: ignores the week"] },
          { label: "Row-by-row MIN + RELATED in SUMX", values: [2610], notes: ["right number, 60× slower: CallbackDataID"] }
        ],
        note: "Speed says nothing about correctness: the two fastest designs give wrong numbers. And the only correct-but-slow design is slow because the single-threaded formula engine does row work." }
    ],
    grid: {
      title: "Which part of the engine handles what",
      sub: "Does it = handles it itself · Shares = with help from the other · No = not its job.",
      lab: { Y: "Does it", S: "Shares", P: "No" },
      layers: ["Parse DAX and plan the query", "Scan compressed columns", "Join along relationships", "SUM, COUNT, DISTINCTCOUNT, MIN, MAX", "Complex per-row logic (IF, string functions)", "CALCULATE filter changes", "Cache results"],
      cols: ["Formula engine", "Storage engine (VertiPaq)"],
      cells: [
        ["Y", "P"],
        ["P", "Y"],
        ["P", "Y"],
        ["S", "Y"],
        ["Y", "S"],
        ["Y", "S"],
        ["S", "Y"]
      ],
      note: "'Shares' on per-row logic is the CallbackDataID case: the SE scans but must call the FE per row. Fast DAX keeps work in rows where the right-hand column says Does it."
    },
    tables: [
      { title: "Measure or calculated column?",
        head: ["Question", "Measure", "Calculated column"],
        rows: [
          ["When is it computed?", "At query time, per visual cell", "At refresh, once per row"],
          ["Which context?", "Filter context of the visual", "Row context of its table"],
          ["Reacts to slicers?", "Yes", "No"],
          ["Uses memory?", "No", "Yes, like any column"],
          ["Can go on an axis or in a slicer?", "No (field parameters aside)", "Yes"],
          ["Typical use", "Watch Hours, Viewers, Share, YoY", "Runtime band, age group, a flag to filter on"],
          ["Better alternative for columns", "-", "Compute upstream or in Power Query"]
        ] },
      { title: "Storage modes at a glance (details in Module 9 and the Fabric course)",
        head: ["Mode", "Where data lives", "Query speed", "Freshness", "Watch out for"],
        rows: [
          ["Import", "Compressed in the model (VertiPaq)", "Fastest", "As of last refresh", "Model size limits, refresh time"],
          ["DirectQuery", "In the source (SQL, warehouse)", "Depends on the source; every visual is a source query", "Live", "Source load, slow pages, some DAX limits"],
          ["Dual", "Both, chosen per query", "Fast for dimension lookups", "Mixed", "Used with aggregations and composite models"],
          ["Direct Lake (Fabric)", "Delta tables in OneLake, loaded on demand", "Close to Import", "Near real time after framing", "Fallback to DirectQuery in some cases"]
        ] },
      { title: "Sources of filter context, strongest habit first",
        head: ["Source", "Where to see it", "Common surprise"],
        rows: [
          ["Visual's own rows, columns, axis", "The visual itself", "Totals row has no row filter, so it is not the sum of rows for non-additive measures"],
          ["Slicers", "On the page; sync slicers pane", "A slicer on another page synced here"],
          ["Cross-filter / highlight", "Edit interactions", "A click on another visual filtering this one"],
          ["Filter pane (visual, page, report)", "Filters pane", "A hidden report-level filter"],
          ["Row-level security", "Manage roles / View as", "Different users see different totals"],
          ["CALCULATE inside the measure", "The measure's DAX", "ALL or REMOVEFILTERS undoing a slicer"]
        ] }
    ]
  };

  M.lab = {
    title: "Lab 1 · Build the Content Pulse model, then break it three ways",
    time: "about 30 minutes · free · Power BI Desktop (Windows, free from the Microsoft Store or Microsoft download centre) and Python 3.8+ to make the data",
    intro: "make_model_data.py writes a small star schema as four CSVs (67,263 views, 240 titles, 92 dates, 4 devices) and prints the exact numbers your report should show. You build the model, the three measures and the page from the scene, check your numbers against the script, then recreate two What-breaks failures and see the symptoms yourself. If you are not on Windows, use a work or trial Fabric workspace and create the model in the browser; the steps are the same in spirit.",
    steps: [
      { t: "1 · Make the data", body: "Download make_model_data.py from the project files (powerbi-explorer/lab1/make_model_data.py) into an empty folder and run it. Keep the printed numbers.",
        code: "python make_model_data.py",
        out: "Wrote 67,263 views, 240 titles, 92 dates to ./content_pulse_data/\n\nYour report should show (Week 2026-W46, Language Bengali):\n  Watch Hours, Thriller selected      : 89.9\n  Watch Hours, all Bengali genres     : 808.4\n  Genre Share for Thriller            : 11.1%\n\nBroken-model numbers to recognise:\n  Title relationship missing (week 46, everything) : 4,482.8  and Genre Share 100.0%\n  Hours as a Title calculated column (all dates)   : 731.8  whatever week you pick",
        fix: "These were my numbers on Python 3.13. If your Python version generates slightly different random data, use the numbers your own run prints: they are computed from your files." },
      { t: "2 · Load and model", body: "Power BI Desktop → Get data → Text/CSV, load all four files. In Model view, check or create three relationships: Title[TitleId] → Views[TitleId], Date[DateKey] → Views[DateKey], Device[DeviceKey] → Views[DeviceKey]; all one-to-many, single direction. Delete any relationship Desktop guessed between other columns.",
        code: "Title 1 ──▶ * Views * ◀── 1 Date\n                 ▲\n                 1\n               Device",
        out: "Model view shows a star: Views in the middle, three dimensions around it, arrows pointing into Views.",
        fix: "DateKey loaded as text on one side and number on the other: set both to Whole number in Power Query, or the relationship cannot be created." },
      { t: "3 · Measures and the page", body: "Create the three measures on the Views table. Build a page with a Week slicer (Date[Week]), a Language slicer (Title[Language]), a bar chart of [Watch Hours] by Title[Genre], and two cards: [Watch Hours] and [Genre Share] (format as %). Select 2026-W46 and Bengali, then click the Thriller bar.",
        code: "Watch Hours = DIVIDE ( SUM ( Views[Minutes] ), 60 )\nViewers     = DISTINCTCOUNT ( Views[UserId] )\nGenre Share = DIVIDE ( [Watch Hours], CALCULATE ( [Watch Hours], REMOVEFILTERS ( Title[Genre] ) ) )",
        out: "Watch Hours card: 89.9 (shown as 89.9 or 90 depending on format)\nGenre Share card: 11.1%",
        fix: "Share shows 100%? You clicked nothing, or the card's interaction with the bar chart is set to None (Format → Edit interactions)." },
      { t: "4 · Look inside", body: "View → Performance analyzer → Start recording, click the Thriller bar again, expand the Watch Hours card, choose Copy query, and paste it into DAX query view. Run it.",
        code: "EVALUATE SUMMARIZECOLUMNS ( … , \"Watch_Hours\", [Watch Hours] )",
        out: "Performance analyzer: DAX query, Visual display, Other (a few ms each on this small model). DAX query view returns one row: 89.9.",
        fix: "No Copy query link: expand the visual's line in the pane; it appears under the timings." },
      { t: "5 · Break it twice", body: "(a) In Model view, delete the Title → Views relationship. Note the card and the share. Undo (Ctrl+Z) or recreate it. (b) Add a calculated column on Title: Title Hours = CALCULATE ( SUM ( Views[Minutes] ) ) / 60. Put SUM of Title[Title Hours] on a card and change the week.",
        code: "Title Hours = CALCULATE ( SUM ( Views[Minutes] ) ) / 60   -- calculated column on Title",
        out: "(a) Watch Hours ≈ 4,482.8, Genre Share 100%, every genre bar the same height\n(b) the Title Hours card shows 731.8 for every week",
        fix: "In (b), forgetting CALCULATE gives every title the grand total (no context transition), a second lesson worth noticing." }
    ],
    done: "Send me in chat: your two healthy card values, the two broken values from step 5, and one sentence each on why the week filter could not reach Title Hours and why the share became 100%. I will review them and use any gap as the opening recall for Module 2."
  };

  M.quiz = { pass: 4, items: [
    { q: "A slicer on Title[Language] filters the Views fact table because...",
      options: ["Slicers filter every table in the model", "There is an active one-to-many relationship from Title to Views, and filters flow from the one side to the many side", "The measure mentions Title"], answer: 1,
      explain: "Filters reach other tables only along relationships, in the allowed direction." },
    { q: "Which should be a measure rather than a calculated column?",
      options: ["Runtime band of each title, used as a slicer", "Watch hours, which must change with the week slicer", "Age group of each viewer"], answer: 1,
      explain: "Anything that should react to filters at query time is a measure. Bands and groups you slice by are columns, ideally computed upstream." },
    { q: "In DAX Studio, a slow measure shows high formula-engine time and an xmSQL query containing CallbackDataID. What does that suggest?",
      options: ["The model needs more memory", "The storage engine is calling the single-threaded formula engine per row for logic it cannot do itself", "The report has too many pages"], answer: 1,
      explain: "Row-level logic inside an iterator is the usual cause. Precompute the logic or restructure so the SE can aggregate." },
    { q: "Genre Share = DIVIDE([Watch Hours], CALCULATE([Watch Hours], REMOVEFILTERS(Title))). With Bengali and Thriller selected, what is wrong?",
      options: ["Nothing", "REMOVEFILTERS(Title) also removes the Bengali filter (same table), so the share is of all languages, not of Bengali", "DIVIDE cannot take a CALCULATE"], answer: 1,
      explain: "Remove only the column you mean: REMOVEFILTERS(Title[Genre])." },
    { q: "Every row of a matrix (genres on rows) shows the same value as the total. Most likely cause?",
      options: ["The measure uses SUM", "The genre's table has no active relationship to the fact table the measure reads", "Too many rows in the fact table"], answer: 1,
      explain: "If the row filter cannot reach the fact, every row sees the unfiltered total." }
  ] };
})();
