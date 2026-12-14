/* ===== Power BI Module 1 steps 8-14 (part D) ===== */
(function () {
  var S = window.COURSE.modules.m1.steps;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 8, from: "se", to: "title", type: "write", ms: 1, info: "Filter Title: Language = Bengali AND Genre = Thriller · 412 of 6,200 titles",
    caption: "The engine first applies the two Title filters to the small Title table: 412 Bengali thrillers out of 6,200 titles.",
    why: "Filtering a 6,200-row dimension is almost free. The star schema is designed so that all filtering happens on small tables, and only a list of keys travels to the big one.",
    deep: "Title holds descriptive columns (name, genre, language, release year) with one row per TitleId. Its columns have low cardinality (a few dozen genres, a dozen languages), which compresses extremely well. The output of this step is effectively a set of TitleId values. If genre and language were stored on the 180M-row fact table instead (a flat table design), the engine would filter long text columns on every row, and the model would be several times larger.",
    say: "Dimension filters run on small tables and produce a set of keys; that is the point of a star schema.",
    tip: "Filter the small table first.",
    decode: {
      parts: [{ name: "Title filter", share: 100, fields: [
        f("Rows", "6,200 → 412", "Bengali AND Thriller.", true),
        f("Output", "set of 412 TitleIds", "What travels to the fact table."),
        f("Cardinality", "Genre 38 values · Language 14", "Low cardinality compresses well.", true)
      ] }],
      raw: "Title (6,200 rows)\nTitleId | Title               | Genre    | Language\n1       | Byomkesh Returns    | Thriller | Bengali\n2       | Kolkata Nights      | Thriller | Bengali\n…       | (412 rows match)"
    }
  });

  S.push({
    n: 9, from: "title", to: "views", type: "write", ms: 1, info: "Relationship Title[TitleId] 1 → * Views[TitleId], single direction · Date[DateKey] 1 → * Views[DateKey] · both filters reach the fact",
    caption: "The relationships carry the filters across. Title's 412 keys and Date's 7 dates flow down the one-to-many relationships into the Views fact table.",
    why: "Filters only travel along relationships, and by default only from the one side to the many side. If this line did not exist in the Model view, the slicer would filter nothing.",
    deep: "A one-to-many relationship with single cross-filter direction lets a filter on the dimension (one side) restrict the fact (many side), not the reverse. Both relationships here are active; an inactive relationship (dashed line in Model view) does not propagate filters unless a measure activates it with USERELATIONSHIP. Bidirectional filtering lets the fact filter the dimension too, which is occasionally needed (for example to show only genres that had views) but can create ambiguous paths between tables and slower queries, so it is a deliberate choice, not a default. Many-to-many relationships are allowed but have their own semantics (Module 3).",
    say: "Filters propagate along active relationships from the one side to the many side; I keep relationships single-direction unless a measure needs otherwise.",
    tip: "Filters flow one → many, along relationships.",
    predict: { question: "With a default single-direction relationship Title (1) → Views (*), which way does a filter travel?",
      options: ["From Views to Title only", "From Title to Views: a filter on Title restricts Views, but a filter on Views does not restrict Title", "Both ways, always"], answer: 1,
      explain: "Single direction means the one side filters the many side. To make the fact filter a dimension you would need bidirectional filtering, or CROSSFILTER or TREATAS inside a specific measure." },
    decode: {
      parts: [{ name: "Relationships", share: 70, fields: [
        f("Title → Views", "TitleId, 1:*, single, active", "Carries the language and genre filters."),
        f("Date → Views", "DateKey, 1:*, single, active", "Carries the week filter."),
        f("Device → Views", "DeviceKey, 1:*, single, active", "No device filter set, so it restricts nothing.")
      ] }, { name: "Effect", share: 30, fields: [
        f("Fact rows left", "≈ 2.1M of 180M", "Sessions of 412 titles on 7 dates.", true)
      ] }],
      raw: "Model view (star)\n   Title 1 ──▶ * Views * ◀── 1 Date\n                 ▲\n                 1\n               Device\nArrows show the filter direction (single)."
    }
  });

  S.push({
    n: 10, from: "views", to: "se", type: "resp", ms: 6, info: "VertiPaq scans Minutes for ≈ 2.1M matching rows, in parallel segments · SUM = 3,912,600 · ≈ 6 ms",
    caption: "The storage engine scans the compressed Minutes column for the matching rows, across many segments in parallel, and adds them up: 3,912,600 minutes, in about 6 milliseconds.",
    why: "This is why Import mode feels instant: summing millions of compressed numbers in memory with many threads takes milliseconds. The engine never sees row 'objects', only columns.",
    deep: "Dictionary encoding replaces each distinct value with a small integer, and run-length encoding stores repeated values once, so a column like Minutes compresses to a few bits per row. The scan filters by TitleId and DateKey (also encoded), and aggregation happens inside each segment before partial sums are combined. The result goes into a datacache: here a single row with one number. E.G. SE time 6 ms; the SE also caches results, so repeating the same request is often 0 ms.",
    say: "VertiPaq scans compressed columns in parallel and returns a small datacache; that is where Import mode's speed comes from.",
    tip: "Compressed columns, parallel scans.",
    decode: {
      parts: [{ name: "Scan", share: 100, fields: [
        f("Rows matched", "≈ 2.1M", "Bengali thriller sessions in week 46.", true),
        f("SUM(Minutes)", "3,912,600", "", true),
        f("SE time", "≈ 6 ms", "Parallel across segments.", true),
        f("Datacache", "1 row × 1 column", "All the FE receives.")
      ] }],
      raw: "Server Timings (E.G.)\n  Total 41 ms   FE 35 ms   SE 6 ms   SE queries 1   SE cache 0\n  Line 1  Scan  6 ms  rows 1  'Views'[Minutes] SUM"
    }
  });

  S.push({
    n: 11, from: "se", to: "fe", type: "resp", ms: 1, info: "Datacache to FE · DIVIDE(3,912,600, 60) = 65,210 hours",
    caption: "The formula engine receives one number and finishes the recipe: 3,912,600 minutes divided by 60 is 65,210 watch hours.",
    why: "When the storage engine does the scan, the formula engine has almost nothing left to do. That balance, big SE requests and a tiny FE finish, is what fast DAX looks like.",
    deep: "DIVIDE(numerator, denominator) is preferred to the / operator because it returns BLANK (or an alternate result) when the denominator is zero, avoiding errors in visuals. The FE time in Server Timings includes query parsing and plan building too, which is why FE often shows tens of milliseconds even for trivial measures. For a slow measure, the red flag is a high FE share combined with many SE queries or SE queries containing CallbackDataID.",
    say: "With good DAX the FE just combines small datacaches; slow measures show high FE time or callbacks from the SE.",
    tip: "FE finishes the arithmetic.",
    decode: {
      parts: [{ name: "Finish", share: 100, fields: [
        f("Numerator", "3,912,600 minutes", "From the SE.", true),
        f("Denominator", "60", ""),
        f("Result", "65,210 hours", "", true),
        f("DIVIDE vs /", "BLANK on divide-by-zero", "Visuals stay clean when a filter returns no rows.")
      ] }],
      raw: "Watch_Hours\n65210"
    }
  });

  S.push({
    n: 12, from: "fe", to: "card", type: "resp", ms: 48, info: "Card renders 65.2K · Genre Share card: CALCULATE(…, REMOVEFILTERS(Title[Genre])) = 182,400 → 35.8%",
    caption: "The card draws 65.2K. The Genre Share card next to it runs a second query that removes the genre filter to get all Bengali hours, 182,400, and divides: Thrillers are 35.8 percent.",
    why: "The share card shows what CALCULATE is for: the same measure, evaluated in a changed filter context. Here it removes the genre filter while keeping week and language.",
    deep: "Genre Share = DIVIDE([Watch Hours], CALCULATE([Watch Hours], REMOVEFILTERS(Title[Genre]))). The numerator is evaluated in the visual's context (week 46, Bengali, Thriller). The denominator is evaluated in the same context with the filter on Title[Genre] removed, so only week 46 and Bengali remain: 182,400 hours. 65,210 / 182,400 = 0.3575, shown as 35.8%. If you used REMOVEFILTERS(Title) instead, you would also remove the Bengali filter, which is on the same table, and get the share of all languages: a classic bug that Module 5 dissects.",
    say: "CALCULATE evaluates a measure in a modified filter context; for a share of total I remove only the filter I mean to, here Title[Genre].",
    tip: "CALCULATE changes the context.",
    decode: {
      parts: [{ name: "Numerator", share: 45, fields: [
        f("Context", "Week 46 · Bengali · Thriller", ""),
        f("[Watch Hours]", "65,210", "", true)
      ] }, { name: "Denominator", share: 55, fields: [
        f("Context", "Week 46 · Bengali (genre removed)", "REMOVEFILTERS(Title[Genre])."),
        f("[Watch Hours]", "182,400", "All Bengali genres.", true),
        f("Share", "65,210 / 182,400 = 35.8%", "", true),
        f("Bug to avoid", "REMOVEFILTERS(Title)", "Would also drop Bengali: share of all languages.")
      ] }],
      raw: "Genre Share =\nDIVIDE (\n    [Watch Hours],\n    CALCULATE ( [Watch Hours], REMOVEFILTERS ( Title[Genre] ) )\n)\n-- 65,210 / 182,400 = 0.3575 → 35.8%"
    }
  });

  S.push({
    n: 13, from: "card", to: "perf", type: "write", ms: 0, info: "Performance Analyzer · Watch Hours card: DAX query 41 ms · Visual display 48 ms · Other 120 ms",
    caption: "Performance Analyzer records how long the card took: 41 milliseconds for the DAX query, 48 to draw, and 120 waiting behind other visuals.",
    why: "When a report is slow, this is where you start: it tells you whether the time is in the query (fix the DAX or model), in rendering (simplify the visual) or in waiting (too many visuals on the page).",
    deep: "Performance Analyzer (View → Performance analyzer → Start recording, then interact) lists each visual with three parts. DAX query: time from sending the query to receiving results; copy the query to analyse in DAX Studio, where Server Timings splits FE from SE. Visual display: rendering, including images and custom visuals. Other: time the visual waited for other operations, mostly other visuals' queries, since a page's visuals queue for resources. A high 'Other' with low DAX times means the page has too many visuals.",
    say: "I start every performance investigation in Performance Analyzer, then take the slow visual's query to DAX Studio for the FE and SE split.",
    tip: "Measure before tuning.",
    decode: {
      parts: [{ name: "Timings (E.G.)", share: 100, fields: [
        f("DAX query", "41 ms", "Model and DAX side.", true),
        f("Visual display", "48 ms", "Rendering.", true),
        f("Other", "120 ms", "Waiting for the other 5 visuals.", true),
        f("Total", "≈ 209 ms", "Feels instant (under about 1 s).", true)
      ] }],
      raw: "Performance analyzer\n▾ Watch Hours (card)          209 ms\n    DAX query                 41\n    Visual display            48\n    Other                    120\n    Copy query"
    }
  });

  S.push({
    n: 14, from: "card", to: "user", type: "hit", ms: 30000, info: "Lead reads: 65.2K hours, 35.8% of Bengali viewing · decides to keep the thriller slot in the January line-up",
    caption: "The lead sees 65.2K watch hours and a 35.8 percent share, checks the trend line, and keeps thrillers as the anchor of the January Bengali line-up.",
    why: "The whole journey took well under a second and touched six engine steps. The number is right only because every filter reached the fact table and the measure was evaluated in the right context.",
    deep: "Before anyone acts on a number from a report, the analyst's job is to be able to say which filters produced it and why they reached the data. A quick way: hover the card's filter icon (it lists the filters affecting the visual), and in Desktop use DAX query view with the copied query. The What-breaks replays show three common ways the same click returns a believable wrong number or a slow one.",
    say: "I can explain any number on the page by listing its filter context and the path each filter took to the fact table.",
    tip: "Right filters, right path, right number.",
    decode: {
      parts: [{ name: "Insight", share: 100, fields: [
        f("Watch hours", "65.2K (Bengali thrillers, week 46)", "", true),
        f("Share", "35.8% of Bengali viewing", "", true),
        f("Decision", "keep thrillers as the January anchor", "", true),
        f("Check", "filter icon on the card lists 3 filters", "A habit worth building.")
      ] }],
      raw: "Card tooltip · Filters and slicers affecting this visual\n  Week is 2026-W46\n  Language is Bengali\n  Genre is Thriller (from Genre chart)"
    }
  });
})();
