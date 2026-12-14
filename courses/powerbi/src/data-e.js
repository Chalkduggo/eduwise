/* ===== Power BI Module 1: failures, practice, mistakes, interview (part E) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  M.failures = [
    { id: "none", label: "Healthy (star schema, measures, single-direction relationships)", note: "" },
    { id: "norel", label: "Title relationship deleted in a model change", killNodes: ["title"],
      note: "During a model clean-up someone deleted the Title → Views relationship and meant to recreate it on a new key. They forgot. The report still opens, every visual still shows numbers, and the slicers still look like they work.",
      fix: "Fix: recreate the relationship Title[TitleId] 1 → * Views[TitleId], single direction, and add a model check to your release routine: open Model view, confirm every dimension has an active relationship to each fact it should filter. In DAX query view, a quick test is EVALUATE SUMMARIZECOLUMNS(Title[Genre], \"h\", [Watch Hours]): if every genre shows the same number, the relationship is missing.",
      patch: {
        8: { type: "write", ms: 1, info: "Filter Title: Bengali AND Thriller · 412 of 6,200 titles · …but there is no relationship to carry the keys",
             caption: "The engine still filters the Title table to 412 Bengali thrillers. Nothing connects those keys to the Views table any more.", why: "A filter on a disconnected table is computed and then goes nowhere." },
        9: { type: "fail", ms: 1, info: "No Title → Views relationship · language and genre filters cannot reach the fact · only the week filter applies",
             caption: "Only the Date relationship remains. The week filter reaches Views; the language and genre filters stop at the Title table.",
             why: "Filters travel only along relationships. Without one, the slicer is decoration.",
             decode: { parts: [{ name: "Model", share: 100, fields: [
               f("Title → Views", "missing", "The filter has no path."),
               f("Date → Views", "active", "Week 46 still applies."),
               f("Symptom", "every genre shows the same number", "The quickest test for a missing relationship.")] }],
               raw: "Model view\n   Title          Views * ◀── 1 Date\n   (no line)       ▲\n                   1\n                 Device" } },
        10: { type: "fail", ms: 11, info: "Scan ≈ 9.2M rows (all week-46 sessions, every language and genre) · SUM = 36,720,000 min",
              caption: "The scan covers every session in week 46, whatever its language or genre.", why: "The engine did exactly what the model allowed it to do." },
        11: { type: "fail", ms: 1, info: "DIVIDE → 612,000 hours", caption: "612,000 hours: the whole platform's week, labelled as Bengali thrillers.", why: "A believable big number, because it is a real total, just not the one asked for." },
        12: { type: "fail", ms: 48, info: "Card shows 612K · Genre Share = 612,000 / 612,000 = 100%",
              caption: "The card shows 612K, and the Genre Share card says thrillers are 100 percent of Bengali viewing.",
              why: "The 100 percent share is the giveaway: removing a filter that never applied changes nothing. Ratios that come out at exactly 100 percent are worth a second look." },
        14: { type: "fail", ms: 30000, info: "Lead: 'Thrillers are 100% of Bengali?' · loses trust in the report",
              caption: "The lead spots the 100 percent and stops trusting the report. If the share card had not been there, 612K would have gone into the line-up deck.",
              why: "A missing relationship gives real totals under the wrong labels. Sanity checks such as shares and slicing by every dimension catch it." }
      } },
    { id: "calccol", label: "Watch Hours built as a calculated column", killNodes: ["date"],
      note: "An earlier version of the model computed hours per title as a calculated column on Title: Title[Title Hours] = CALCULATE(SUM(Views[Minutes])) / 60, and the card shows SUM(Title[Title Hours]). It was validated against last year's total, so everyone trusts it.",
      fix: "Fix: replace the column with a measure, Watch Hours = DIVIDE(SUM(Views[Minutes]), 60), evaluated at query time in the visual's filter context. Use calculated columns only for values you slice, group or filter by (a genre group, a runtime band), and compute them upstream or in Power Query when you can. Rule of thumb: if it should change when someone clicks a slicer, it is a measure.",
      patch: {
        5: { type: "write", ms: 2, info: "Card's query: SUMMARIZECOLUMNS(filters…, \"Hours\", SUM ( Title[Title Hours] ))",
             caption: "The card now sums a column stored on the Title table, instead of calling a measure over Views.", why: "Looks equivalent in the field list. It is not: the column was computed long before anyone clicked anything." },
        6: { type: "write", ms: 3, info: "FE plan: SUM over Title[Title Hours], filtered by Title columns only",
             caption: "The plan only needs the Title table: sum a stored number for each matching title.", why: "The Views table, and therefore the Date filter, are no longer involved." },
        7: { type: "fail", ms: 1, info: "SE request: SUM ( Title[Title Hours] ) WHERE Language = Bengali AND Genre = Thriller · Date filter has no path to Title",
             caption: "The week filter cannot reach the Title table: relationships carry filters from Date to Views, not to Title.",
             why: "The stored hours were computed at the last refresh, for all dates, in row context. A slicer cannot reach back into a value that is already stored." },
        8: { type: "fail", ms: 1, info: "412 titles · each with its all-time hours, fixed at refresh", caption: "Each of the 412 titles carries its all-time hours, frozen at the last refresh.", why: "Calculated columns are computed once per row at refresh, never per query." },
        9: null, 10: null,
        11: { type: "fail", ms: 1, info: "SUM of 412 stored values = 2,950,000 hours (all dates)", caption: "The sum is 2.95 million hours: Bengali thrillers since the platform began.", why: "Language and genre filters worked because they are on Title. The week filter silently did nothing." },
        12: { type: "fail", ms: 48, info: "Card shows 2.95M whatever week is selected", caption: "Change the week slicer: the card does not move.", why: "'The number does not change when I click the slicer' is the classic symptom of a calculated column used as a measure." },
        14: { type: "fail", ms: 30000, info: "Lead compares weeks for the deck · every week shows 2.95M", caption: "The lead tries to compare week 45 with week 46 and gets the same number twice.", why: "Calculated columns are evaluated at refresh time; measures are evaluated at query time." }
      } },
    { id: "slow", label: "Row-by-row IF in SUMX: formula-engine bound", killNodes: ["fe"],
      note: "To cap unattended-TV sessions (the Applied Maths 1.1 problem), someone rewrote the measure as Watch Hours = SUMX(Views, MIN(Views[Minutes], RELATED(Title[Runtime]) * 3)) / 60. The numbers are right. The page now takes almost three seconds per click.",
      fix: "Fix: move row-level logic out of the measure. Compute CappedMinutes once per row upstream (warehouse, lakehouse or Power Query), then Watch Hours = DIVIDE(SUM(Views[CappedMinutes]), 60) runs entirely in the storage engine again. If it must stay in DAX, rewrite so the SE can aggregate (for example group by Runtime first and iterate the much smaller table). Confirm in DAX Studio: no CallbackDataID, one SE query, FE time back to milliseconds.",
      patch: {
        6: { type: "fail", ms: 15, info: "FE plan: iterate Views rows · per row MIN(Minutes, RELATED(Runtime) × 3) · cannot be pushed to the SE as a plain SUM",
             caption: "The formula engine sees per-row logic it cannot hand to the storage engine as a simple sum.", why: "Iterators with row-level functions often force the storage engine to call back into the formula engine for each row." },
        7: { type: "fail", ms: 1, info: "xmSQL with CallbackDataID: SE scans rows but asks the FE to compute each value",
             caption: "The storage engine scans in parallel, but for every row it calls back to the single-threaded formula engine to compute the capped value.", why: "CallbackDataID in DAX Studio is the fingerprint of this problem." },
        10: { type: "fail", ms: 2550, info: "≈ 2.1M callbacks · SE 2.55 s, mostly waiting on the FE · SUM is correct",
              caption: "Two million callbacks later, the sum arrives. It is correct, and it took about 2.5 seconds instead of 6 milliseconds.",
              why: "Correct but slow is still a bug: past about 1 second users lose their flow (UX Module 1) and start clicking twice." },
        13: { type: "fail", ms: 0, info: "Performance Analyzer · DAX query 2,610 ms · Visual display 48 ms · Other 2,900 ms",
              caption: "Performance Analyzer shows the DAX query at 2.6 seconds, and every other visual waiting behind it.", why: "One slow measure used in several visuals makes the whole page slow." },
        14: { type: "fail", ms: 30000, info: "Lead waits 3 s per click, stops exploring, exports to Excel instead",
              caption: "The lead gets the right number, slowly, and after a few clicks exports to Excel instead.", why: "Slow reports lose their users quietly, like confusing ones do." }
      } }
  ];

  M.practice = [
    { level: "Easy", task: "List every source of filter context for one cell of a matrix that shows [Watch Hours] with Genre on rows and Device on columns, on a page with a Language slicer and a report-level filter Region = India.",
      hint1: "Think of the filter pane levels, the slicers, other visuals, and the matrix itself.", hint2: "The cell's own row and column are filters too.",
      solution: "Report-level filter Region = India; page and visual filters (none here); the Language slicer; any cross-filter from another visual that was clicked; and the cell's own coordinates: Genre = (that row) and Device = (that column). They combine with AND across columns.",
      why: "Listing context sources is how you explain any number, and it is the first step of every DAX debugging session." },
    { level: "Easy", task: "Measure or calculated column? (a) Watch hours. (b) Runtime band ('< 30 min', '30–60', '> 60') for each title, used as a slicer. (c) Share of genre in total. (d) Viewer's age group from date of birth. (e) Average watch time per viewer.",
      hint1: "Does it need to change when someone clicks a slicer?", hint2: "Will you put it on an axis or in a slicer?",
      solution: "(a) Measure. (b) Column (better: computed upstream or in Power Query), because you slice by it. (c) Measure. (d) Column on the Viewer dimension (upstream if possible), used for grouping. (e) Measure: DIVIDE([Watch Hours], [Viewers]).",
      why: "Things you aggregate are measures; things you group and filter by are columns." },
    { level: "Medium", task: "A Device slicer does not affect the Watch Hours card, but it does affect a table visual on the same page. Give three possible causes and how you would check each.",
      hint1: "Think model, interactions and the measure itself.", hint2: "One cause lives in Format → Edit interactions.",
      solution: "1 Edit interactions set to None between the Device slicer and the card: check with Edit interactions. 2 The card uses a measure that removes the device filter, for example CALCULATE(…, ALL(Device)) or REMOVEFILTERS: read the measure. 3 The card's measure reads a different fact table (for example a daily summary table) that has no relationship to Device: check Model view. The table visual works because it uses a measure or fact that is related.",
      why: "Systematic causes: interaction settings, measure logic, model paths. Check all three before rewriting anything." },
    { level: "Interview", task: "Interviewer: 'Explain filter context and row context, with an example of each.'",
      hint1: "Filter context comes from the report; row context comes from iterating a table.", hint2: "Mention where each occurs and that row context does not filter by itself.",
      solution: "Filter context is the set of filters active when a measure is evaluated: slicers, filter-pane filters, cross-filters and the row and column headers of a visual cell, for example Week 46 and Bengali for our card. Row context exists when DAX iterates a table row by row, in a calculated column or an iterator like SUMX, and lets you refer to the current row's values, for example Views[Minutes] for the current row. Row context does not filter other tables on its own; CALCULATE turns it into filter context (context transition), which is why CALCULATE(SUM(Views[Minutes])) in a Title calculated column gives each title's own total.",
      why: "This is the most common DAX interview question. Naming context transition earns the follow-up." },
    { level: "Debug", task: "A report shows 'Total Hours' = 4.2M in a card. In a matrix by Genre, every genre row also shows 4.2M, and the total row shows 4.2M. Diagnose and fix.",
      hint1: "If every row shows the grand total, the genre filter is not reaching the data.", hint2: "Where does Genre live, and how is that table connected to the fact?",
      solution: "The Genre column's table (Title) is not related to the fact table, or the relationship is inactive, or it runs in the wrong direction (for example Views filtering Title only). Check Model view; create or activate Title[TitleId] 1 → * Views[TitleId], single direction. Then every genre shows its own value and the rows add up to the total. If the relationship exists but is inactive by design, use USERELATIONSHIP inside the measure.",
      why: "'Every row equals the total' is the signature of a missing filter path." },
    { level: "Mini-project", task: "Mini-project 1 · Open a Power BI report you use at work. Pick one visual. Record it in Performance Analyzer, copy its DAX query, and write down: (1) its full filter context, (2) which tables the filters live on and the relationship path each takes to the fact, (3) the DAX query, DAX query and visual display times. Paste it to me (remove anything confidential).",
      hint1: "View → Performance analyzer → Start recording → Refresh visuals.", hint2: "In Model view, trace each filter's table to the fact along the relationship lines.",
      solution: "A strong write-up lists every filter source, names each relationship (key, cardinality, direction, active), shows the query text, and ends with one observation such as 'the card waits 400 ms in Other because the page has 18 visuals' or 'the slicer is on the fact table instead of a dimension'.",
      why: "This turns Module 1 into a diagnosis of a real report, which is exactly what interviewers ask you to describe." }
  ];

  M.mistakes = [
    { m: "Using calculated columns for numbers that should react to slicers.", fix: "If it should change with a click, make it a measure." },
    { m: "Putting slicer columns on the fact table.", fix: "Slicers on dimensions; facts hold keys and numbers." },
    { m: "One flat wide table for everything.", fix: "Star schema: one fact per business process, narrow dimensions." },
    { m: "Turning on bidirectional filtering to 'make it work'.", fix: "Find the real modelling issue; use CROSSFILTER or TREATAS in the specific measure if needed." },
    { m: "Row-by-row IF or RELATED inside SUMX over the fact table.", fix: "Precompute row logic upstream; keep measures as simple aggregates the SE can run." },
    { m: "REMOVEFILTERS(Table) when you meant one column.", fix: "Remove only the column you mean: REMOVEFILTERS(Title[Genre])." },
    { m: "Using / instead of DIVIDE.", fix: "DIVIDE handles divide-by-zero with BLANK." },
    { m: "Tuning DAX without measuring.", fix: "Performance Analyzer first, then DAX Studio Server Timings." }
  ];

  M.daily = [
    { p: "A stakeholder says 'the number doesn't change when I pick a different week'.", fix: "Check: is it a calculated column? Is the Date table related to that fact, and active? Is there an ALL or REMOVEFILTERS in the measure? Use the card's filter icon and copy the query." },
    { p: "The content report takes 4 seconds per click since last sprint.", fix: "Performance Analyzer to find the slow visual, DAX Studio Server Timings on its query: look for high FE time, many SE queries or CallbackDataID. Usually one new measure with row-level logic." },
    { p: "Two reports show different Bengali watch hours for the same week.", fix: "Compare their measures and their models: same fact table? Same date logic (week definition)? Same exclusion of unattended sessions? Agree a single certified semantic model." }
  ];

  M.spoken60 = "When someone clicks a slicer or a bar in Power BI, they add a filter on a column, and every visual on the page re-runs its own DAX query with that filter context, which combines slicers, filter-pane filters, cross-filters from other visuals and the visual's own axis values. In a star schema those filters sit on small dimension tables and travel to the fact table along one-to-many relationships, from the one side to the many side. Inside the engine, the formula engine parses the query and plans the work on a single thread, and hands simple aggregations to the storage engine, VertiPaq, which scans compressed columns in parallel and returns tiny results. Measures are evaluated at query time in that context; calculated columns are computed at refresh and stored, so they never react to slicers. CALCULATE is how a measure changes its own context, for example removing the genre filter to get a share of total. When a number looks wrong I list its filter context and trace each filter's path through the model; when a page is slow I use Performance Analyzer and DAX Studio to see whether the formula engine is doing work the storage engine should do.";

  M.interview = [
    { q: "What is the difference between a measure and a calculated column?",
      a: "A calculated column is computed once per row when the model refreshes, in row context, and stored in the model; it uses memory and cannot react to slicers, but you can slice, filter and group by it. A measure is computed at query time, in the filter context of each visual cell, and stores nothing; it is what you use for any number that should aggregate and respond to filters. My rule: if it goes on an axis or in a slicer, it is a column, ideally computed upstream; if it is a number that should change with clicks, it is a measure.",
      followUp: "Why might a CALCULATE inside a calculated column give a different result from the same expression without it? (Context transition: CALCULATE turns the current row into a filter context, so the expression is evaluated for that row's values, for example that title's own total.)",
      trap: "Trap: 'They are the same, just written in different places.'" },
    { q: "Why is a star schema recommended for Power BI?",
      a: "Because the engine is built for it. Filters sit on small dimension tables with low-cardinality columns, which compress well and filter almost instantly, and travel to one big fact table along simple one-to-many relationships. DAX measures stay simple because each filter has one clear path. A flat table repeats descriptive text on every fact row, inflating memory and making filters ambiguous; a snowflake adds extra joins and paths. Star schemas also make the model easy for report authors to understand.",
      followUp: "When would you deviate from a pure star? (Many-to-many with a bridge table, for example titles with several genres, or multiple facts at different grains sharing conformed dimensions.)" },
    { q: "What do the formula engine and the storage engine do?",
      a: "The storage engine, VertiPaq in Import mode, holds compressed columns in memory and executes simple operations very fast and in parallel: scans, filters, joins along relationships and basic aggregations. The formula engine understands the full DAX language, builds the query plan, requests data caches from the storage engine and does everything else, but on a single thread. Fast DAX pushes as much as possible into a few storage engine queries; slow DAX makes the formula engine iterate large tables or forces callbacks. I check the split in DAX Studio's Server Timings.",
      followUp: "What is CallbackDataID? (A storage engine query that calls back into the formula engine for an expression it cannot compute itself, often per row, a typical cause of slow iterators.)" },
    { q: "How do filters propagate through relationships, and when would you use bidirectional filtering?",
      a: "By default a one-to-many relationship filters in one direction, from the one side to the many side: a filter on Title restricts Views. Only active relationships propagate; inactive ones are used with USERELATIONSHIP inside a measure. Bidirectional filtering lets the many side filter the one side, which is sometimes needed, for example to show only genres that have views or in some many-to-many designs, but it can create ambiguous paths and slower queries, so I prefer to enable it inside a specific measure with CROSSFILTER, or use TREATAS, rather than on the relationship for the whole model.",
      followUp: "What happens if a slicer's table has no relationship to the fact? (The filter cannot reach it, so every selection shows the same total; in a matrix every row equals the grand total.)" },
    { q: "A report page is slow. How do you investigate?",
      a: "Start with Performance Analyzer to find which visuals are slow and whether the time is in the DAX query, the visual display or waiting in Other. For a slow query, copy it into DAX Studio and run Server Timings to see formula engine versus storage engine time, the number of storage engine queries and any callbacks. Typical fixes: rewrite measures to avoid row-by-row logic over the fact, precompute columns upstream, reduce high-cardinality columns, remove bidirectional relationships, and cut the number of visuals per page. For very large data, consider aggregation tables, or DirectQuery or Direct Lake with their own trade-offs.",
      followUp: "How would you shrink a model that is too big? (Remove unused columns, especially high-cardinality ones like GUIDs and timestamps to the second; split datetime into date and time; use integer keys; summarise where detail is not needed. VertiPaq Analyzer shows which columns use the memory.)" }
  ];
})();
