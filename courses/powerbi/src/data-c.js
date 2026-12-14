/* ===== Power BI Module 1 steps 1-7 (part C) ===== */
(function () {
  var S = window.COURSE.modules.m1.steps;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }
  var MEAS = "Watch Hours = DIVIDE ( SUM ( Views[Minutes] ), 60 )\nViewers     = DISTINCTCOUNT ( Views[UserId] )\nGenre Share = DIVIDE ( [Watch Hours], CALCULATE ( [Watch Hours], REMOVEFILTERS ( Title[Genre] ) ) )";

  S.push({
    n: 1, from: "user", to: "slicers", type: "req", at: 0, ms: 3000, info: "Slicers: Date[Week] = 2026-W46 · Title[Language] = Bengali",
    caption: "The programming lead picks week 46 in the Week slicer and Bengali in the Language slicer.",
    why: "A slicer does not change any chart directly. It adds a filter on one column of one table in the model. Everything that follows depends on which table that column lives in.",
    deep: "Each slicer is bound to a column: Week to Date[Week], Language to Title[Language]. Selecting values creates a filter on that column, in the slicer's table. Slicers filter every visual on the same page by default; the Edit interactions mode can switch that off per visual, and sync slicers can extend a slicer to other pages. A good model puts slicer columns on dimension tables (Title, Date), not on the fact table, so one small filter can be carried to the facts by a relationship.",
    say: "A slicer adds a filter on one column of one model table; slicer columns belong on dimensions.",
    tip: "A slicer is a filter on a column.",
    decode: {
      parts: [{ name: "Slicer 1", share: 50, fields: [
        f("Column", "Date[Week]", "On the Date dimension."),
        f("Selection", "2026-W46 (9 to 15 Nov)", "Seven dates.", true)
      ] }, { name: "Slicer 2", share: 50, fields: [
        f("Column", "Title[Language]", "On the Title dimension."),
        f("Selection", "Bengali", "About 1,900 of 6,200 titles.", true),
        f("Scope", "this page, all visuals", "Unless Edit interactions says otherwise.")
      ] }],
      raw: "Filter context added by slicers\n  Date[Week]      IN { \"2026-W46\" }\n  Title[Language] IN { \"Bengali\" }"
    }
  });

  S.push({
    n: 2, from: "slicers", to: "card", type: "req", ms: 20, info: "Both filters join the filter context of every visual on the page, including the Watch Hours card",
    caption: "Both slicer filters are attached to every visual on the page. The card now knows it must answer for week 46 and Bengali titles.",
    why: "Filter context is simply the set of filters a visual's question carries. Knowing every source of it (slicers, other visuals, the filter pane) is how you explain any number on a report.",
    deep: "A visual's filter context is the combination of: report-level, page-level and visual-level filters from the filter pane; slicers on the page; cross-filtering or cross-highlighting from other visuals; and, inside a matrix or chart, the row, column and axis values of each cell. The card has no axis, so its context is just the slicer and filter-pane filters. When filters are on different columns, they combine with AND. When two filters are on the same column, the more specific one usually wins (and KEEPFILTERS in DAX can change that, Module 5).",
    say: "A visual's filter context combines filter-pane filters, slicers, cross-filters and its own axis values, ANDed across columns.",
    tip: "Filter context: every filter the visual carries.",
    decode: {
      parts: [{ name: "Card's filter context", share: 100, fields: [
        f("From slicers", "Week = 2026-W46 · Language = Bengali", ""),
        f("From filter pane", "none", "Report, page and visual filters would add here."),
        f("From other visuals", "none yet", "The next click adds one."),
        f("Combination", "AND across columns", "Bengali AND week 46.")
      ] }],
      raw: "Card [Watch Hours] context\n  Date[Week]      = \"2026-W46\"\n  Title[Language] = \"Bengali\"\n  → shows 182.4K (all Bengali genres)"
    }
  });

  S.push({
    n: 3, from: "user", to: "genre", type: "req", ms: 2500, info: "Click the Thriller bar in the genre chart · cross-filter: Title[Genre] = Thriller",
    caption: "The lead clicks the Thriller bar in the genre chart. That click is itself a filter, sent to the other visuals on the page.",
    why: "Clicking a data point is another way of adding filter context. Interviewers love to ask why a card changed when someone clicked a chart: this is why.",
    deep: "Visual interactions come in two flavours: cross-filter (other visuals are filtered to the selection) and cross-highlight (other visuals keep their totals and highlight the selected part). Cards and most single-value visuals are cross-filtered. The interaction can be set per visual pair in Edit interactions, including None. The click adds Title[Genre] = \"Thriller\", on the same Title table as the language slicer.",
    say: "Clicking a data point cross-filters or cross-highlights the other visuals, adding the clicked value to their filter context.",
    tip: "A click on a bar is a filter too.",
    decode: {
      parts: [{ name: "Interaction", share: 100, fields: [
        f("Source", "Genre bar chart, bar 'Thriller'", ""),
        f("Filter added", "Title[Genre] = Thriller", "Same table as Language."),
        f("Mode to card", "Cross-filter", "Cards show the filtered value; charts may highlight instead.")
      ] }],
      raw: "Visual interactions (Format → Edit interactions)\n  Genre chart → Watch Hours card : Filter\n  Genre chart → Trend line        : Highlight\n  Genre chart → Top titles table  : Filter"
    }
  });

  S.push({
    n: 4, from: "genre", to: "card", type: "req", ms: 10, info: "Card's context now: Week 46 AND Bengali AND Thriller · the card must re-query",
    caption: "The card's filter context now has three filters: week 46, Bengali and Thriller. Its old answer is stale, so it asks the model again.",
    why: "Any change to a visual's filter context means a new query. That is why a page with 20 visuals sends about 20 queries on every click, and why page design affects speed.",
    deep: "Power BI caches query results, so going back to a previous selection can be instant. A new combination of filters always needs a query. On this page six visuals depend on the Genre chart, so one click fires up to six queries in parallel; each is independent, with its own filter context. Fewer, better visuals make faster pages (Module 8).",
    say: "Every change in a visual's filter context triggers a new DAX query for that visual; a page's speed is roughly the sum of its visuals' queries.",
    tip: "New context, new query.",
    decode: {
      parts: [{ name: "Final context", share: 70, fields: [
        f("Date[Week]", "2026-W46", ""),
        f("Title[Language]", "Bengali", ""),
        f("Title[Genre]", "Thriller", "From the click.")
      ] }, { name: "Page", share: 30, fields: [
        f("Queries fired", "6 visuals re-query", "One per visual affected.", true)
      ] }],
      raw: "Filter context for card [Watch Hours]\n  Date[Week]      IN { \"2026-W46\" }\n  Title[Language] IN { \"Bengali\" }\n  Title[Genre]    IN { \"Thriller\" }"
    }
  });

  S.push({
    n: 5, from: "card", to: "daxq", type: "write", ms: 2, info: "Card generates a DAX query: EVALUATE SUMMARIZECOLUMNS ( filters…, \"Watch_Hours\", [Watch Hours] )",
    caption: "The card turns its question into a DAX query. You can see this exact text in Performance Analyzer by copying the query.",
    why: "Reports do not talk to the data directly; they send DAX queries. Reading the query a visual generates is the fastest way to understand a surprising number.",
    deep: "Visuals use SUMMARIZECOLUMNS with the grouping columns of the visual (none for a card), filter tables built from the filter context (often with TREATAS or table constructors), and the measures as named expressions. The measure itself is not written in the query: [Watch Hours] is a reference to a model measure, DIVIDE(SUM(Views[Minutes]), 60). In Performance Analyzer, 'Copy query' gives you this text, which you can paste into DAX query view or DAX Studio to time and debug it.",
    say: "Each visual sends a SUMMARIZECOLUMNS query with its filters as table arguments and the measures as references; I copy it from Performance Analyzer to debug.",
    tip: "Every visual sends a DAX query.",
    predict: { question: "What does the card actually send to the model?",
      options: ["The chart image to be redrawn", "A DAX query naming the measure [Watch Hours] and the three filters, typically via SUMMARIZECOLUMNS", "A SQL query against the source database"], answer: 1,
      explain: "In Import mode, visuals query the in-memory model in DAX. The source database is not touched (that would be DirectQuery). The query names measures by reference; the model holds their definitions." },
    decode: {
      parts: [{ name: "Query", share: 60, fields: [
        f("Function", "SUMMARIZECOLUMNS", "What visuals use to group and compute."),
        f("Group-by columns", "none", "A card shows one value."),
        f("Filter tables", "3 (week, language, genre)", "The filter context, made explicit."),
        f("Measures", "[Watch Hours]", "A reference; the definition lives in the model.")
      ] }, { name: "Measure", share: 40, fields: [
        f("Definition", "DIVIDE ( SUM ( Views[Minutes] ), 60 )", "DIVIDE returns BLANK instead of an error if the denominator is 0."),
        f("Home table", "Views", "Where the measure is stored; does not change its result.")
      ] }],
      raw: "// Copied from Performance Analyzer (simplified)\nDEFINE\n  VAR __f1 = TREATAS ( { \"2026-W46\" }, 'Date'[Week] )\n  VAR __f2 = TREATAS ( { \"Bengali\" }, 'Title'[Language] )\n  VAR __f3 = TREATAS ( { \"Thriller\" }, 'Title'[Genre] )\nEVALUATE\n  SUMMARIZECOLUMNS ( __f1, __f2, __f3, \"Watch_Hours\", [Watch Hours] )\n\n// model measures\n" + MEAS
    }
  });

  S.push({
    n: 6, from: "daxq", to: "fe", type: "write", ms: 3, info: "Formula engine parses the query, expands [Watch Hours] → DIVIDE(SUM(Views[Minutes]), 60), plans 1 storage-engine request",
    caption: "The formula engine reads the query, looks up the measure's recipe, and works out the plan: ask the storage engine for one sum, then divide it by 60 itself.",
    why: "The formula engine is the brain: it understands all of DAX, but it works on one thread. Good DAX lets it hand the heavy lifting to the storage engine in a few big requests.",
    deep: "The FE builds a logical plan and then a physical plan. For simple aggregations (SUM, COUNT, DISTINCTCOUNT, MIN, MAX) over columns, filtered by columns, the work can be delegated to the storage engine in one xmSQL query, and the FE only receives a tiny result (a datacache). Logic the SE cannot do (complex IFs per row, many string functions, some context transitions) stays in the FE or forces the SE to call back into the FE per row (CallbackDataID in DAX Studio), which is the usual cause of slow measures: the 'Row-by-row IF in SUMX' failure.",
    say: "The formula engine plans the query and delegates simple aggregations to the storage engine; the art of fast DAX is keeping it that way.",
    tip: "FE: the brain, single-threaded.",
    decode: {
      parts: [{ name: "Plan", share: 100, fields: [
        f("Measure expanded", "DIVIDE ( SUM ( Views[Minutes] ), 60 )", ""),
        f("SE requests", "1", "SUM of Minutes, filtered by three dimension columns."),
        f("FE work left", "divide by 60", "Trivial. The scan is the cost."),
        f("Threads", "FE: 1 · SE: many", "Why delegation matters.")
      ] }],
      raw: "Formula engine plan (conceptual)\n  Divide\n    ├─ SE datacache: SUM ( Views[Minutes] )\n    │    WHERE Title[Language] = 'Bengali' AND Title[Genre] = 'Thriller'\n    │      AND Date[Week] = '2026-W46'\n    └─ constant 60"
    }
  });

  S.push({
    n: 7, from: "fe", to: "se", type: "write", ms: 1, info: "xmSQL request to VertiPaq: SUM(Views[Minutes]) with filters on Title and Date via relationships",
    caption: "The request goes to the storage engine in its own simple language, xmSQL: sum the Minutes column of Views, for rows whose title and date match the filters.",
    why: "The storage engine only knows simple operations: scan columns, filter, join along relationships, aggregate. That simplicity is what makes it fast and parallel.",
    deep: "xmSQL is an internal, SQL-like language that DAX Studio shows in Server Timings. The join to Title and Date is expressed as a LEFT OUTER JOIN along the model's relationships, and filters are pushed into the scan. VertiPaq stores each column separately, dictionary-encoded and compressed, in segments (about 1 million rows each by default in Power BI, up to about 8 million with the large semantic model storage format; treat these as approximate); each segment can be scanned by a separate thread. Only the columns named are read: Minutes, TitleId and DateKey from Views.",
    say: "The SE receives an xmSQL query: columns, filters and joins along relationships, executed as parallel scans over compressed column segments.",
    tip: "SE: simple, fast, parallel.",
    decode: {
      parts: [{ name: "xmSQL", share: 100, fields: [
        f("Aggregate", "SUM ( Views[Minutes] )", "Simple aggregate: SE-capable."),
        f("Joins", "Views → Title (TitleId), Views → Date (DateKey)", "Along the model's relationships."),
        f("Columns read", "Minutes, TitleId, DateKey", "Columnar: other columns are untouched.")
      ] }],
      raw: "-- DAX Studio, Server Timings (simplified)\nSET DC_KIND=\"AUTO\";\nSELECT SUM ( 'Views'[Minutes] )\nFROM 'Views'\n  LEFT OUTER JOIN 'Title' ON 'Views'[TitleId] = 'Title'[TitleId]\n  LEFT OUTER JOIN 'Date'  ON 'Views'[DateKey] = 'Date'[DateKey]\nWHERE 'Title'[Language] = 'Bengali'\n  AND 'Title'[Genre] = 'Thriller'\n  AND 'Date'[Week] = '2026-W46';"
    }
  });
})();
