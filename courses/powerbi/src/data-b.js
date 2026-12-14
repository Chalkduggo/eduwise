/* ===== Power BI Module 1 core: overview, scene layout, load model (part B) ===== */
window.COURSE.modules.m1 = {
  id: "m1",
  label: "Module 1",
  duration: "about 35 minutes plus a 30-minute lab",
  title: "How a report answers a click",
  subtitle: "Two slicers and one click on a bar, traced from the report canvas through DAX, the formula engine and VertiPaq, and back to one number on a card",
  scenario: "Monday, 10:30, Kolkata. ReelStream's (an example OTT platform) content team opens Content Pulse, a Power BI report on a star-schema semantic model: a Views fact table (one row per viewing session, about 180 million rows, E.G.) and Title, Date and Device dimensions. A programming lead sets two slicers, week 46 and Bengali, then clicks the Thriller bar in the genre chart. The Watch Hours card changes to 65.2K and a second card says Thrillers are 35.8% of Bengali watch hours. Follow that click: how it becomes filter context, which DAX query the card sends, how the formula engine and the VertiPaq storage engine split the work, how relationships carry the filters from dimensions to the fact table, and what Performance Analyzer shows.",
  fits: "Module 1 is the mental model for everything else. Power Query (2) is how the tables get into the model, modelling (3) decides which way filters can flow, DAX basics and CALCULATE (4, 5) are about reading and rewriting the filter context you see here, time intelligence (6) is CALCULATE with dates, and performance (9) is about the split between the two engines you meet in steps 6 to 11. Direct Lake and Fabric capacities are covered in depth in the Fabric course (Module 6 there).",
  whyDefault: "Most wrong numbers in Power BI come from not knowing which filters a measure sees, and most slow reports come from making the single-threaded formula engine do work the storage engine should do. Both become obvious once you have watched one click travel through the engine.",
  goal: [
    "Describe how slicers, cross-filtering and visual-level filters combine into the filter context of one visual",
    "Explain how a filter on a dimension reaches the fact table through a one-to-many relationship, and what happens when the relationship is missing",
    "Say what the formula engine and the VertiPaq storage engine each do, and read a Performance Analyzer line",
    "Tell a measure from a calculated column by when it is evaluated, and explain why a calculated column ignores slicers"
  ],
  essential: [
    ["Essential", "Every visual asks its own DAX query. Slicers, cross-filters and filter-pane filters become that query's filter context"],
    ["Essential", "Filters flow along relationships from the one side (dimension) to the many side (fact), in single-direction models"],
    ["Essential", "A measure is evaluated at query time in the current filter context; a calculated column is computed at refresh, row by row, and stored"],
    ["Essential", "The storage engine (VertiPaq) scans compressed columns fast and in parallel; the formula engine (single-threaded) does the logic. Fast DAX pushes work to the storage engine"],
    ["Essential", "Star schema: narrow dimensions filter one big fact table. It is what the engine is designed for"],
    ["Good to know", "CALCULATE changes the filter context, for example REMOVEFILTERS(Title[Genre]) to get a share of total"],
    ["Good to know", "Performance Analyzer splits a visual's time into DAX query, visual display and other; DAX Studio splits the query into FE and SE"],
    ["Optional now", "xmSQL, the storage engine's internal query language: readable in DAX Studio, not something you write"]
  ],
  preCheck: [
    { q: "A report page has a Language slicer set to Bengali. Which visuals on the page does it filter, by default?",
      options: ["Only the visual next to it", "Every visual on the page whose data is related to the slicer's table, unless edit interactions turned it off", "Every page in the report"], answer: 1,
      explain: "A slicer filters all visuals on its page by default (sync slicers can extend it to other pages). Whether a visual actually changes depends on relationships: the slicer's table must be able to filter the visual's data." },
    { q: "Your card shows the same total no matter which date you pick in the slicer. Most likely cause?",
      options: ["The visual needs refreshing", "The Date table has no active relationship to the fact table, so the date filter cannot reach it", "DAX does not support dates"], answer: 1,
      explain: "Filters travel only along relationships. A slicer on a disconnected table filters nothing in the fact, so every selection shows the grand total." },
    { q: "What is the main difference between a measure and a calculated column?",
      options: ["Measures are for numbers, columns are for text", "A measure is computed when a visual asks for it, in that visual's filter context; a calculated column is computed once per row at refresh and stored", "There is no real difference"], answer: 1,
      explain: "This timing difference explains most 'why does my number not change?' questions. Calculated columns cannot see slicers, because slicers do not exist at refresh time." }
  ],
  analogy: {
    text: "A Power BI report is like a library with a very fast librarian and a very fast shelf robot. When you ask a question at the desk ('How many hours did people spend on Bengali thrillers in week 46?'), the filters you set (week, language, genre) are written on the request slip. The librarian (the formula engine) reads the slip and the recipe for the answer (the measure), and sends the robot (the storage engine) to fetch exactly the numbers needed. The robot is fast because the shelves are sorted by column and compressed, and it can work with many arms at once. The catalogue cards (dimensions) point to the shelves (the fact table) through the reference numbers (relationships). If a catalogue card has no reference number, the robot cannot use it to narrow anything, and brings back everything.",
    breaksWhen: "A librarian answers one question at a time; a report page sends a query per visual, all at once, and the engine caches recent results. And the librarian is the slow one here: the formula engine is single-threaded, so the best DAX gives the robot big, simple jobs instead of asking the librarian to check rows one by one."
  },
  overview: {
    simple: "When you click a slicer or a bar in Power BI, you are not changing the chart directly. You are adding a filter, for example 'Language is Bengali'. Every chart and card on the page then asks the data model its own question, written in a language called DAX, with your filters attached. The model holds the data in tables linked by relationships: small descriptive tables (titles, dates) that filter one big table of facts (every viewing session). Inside, one part of the engine works out the logic and another part scans the compressed data very quickly. The answer comes back and the card shows 65.2K hours. If a link between tables is missing, or a number was calculated in the wrong way, the card can show a believable number that ignores your click.",
    detailed: "Each visual generates a DAX query, typically EVALUATE SUMMARIZECOLUMNS(group-by columns, filter tables, \"name\", [Measure]). Slicers, cross-highlighting or cross-filtering from other visuals, and filter-pane filters at visual, page and report level become filter arguments, and together they form the filter context the measure is evaluated in. The formula engine (FE) parses the query, expands measures and builds a plan; it is single-threaded and holds intermediate results in memory. It asks the storage engine (SE) for data caches through xmSQL queries. In Import mode the SE is VertiPaq: an in-memory, columnar, compressed store (dictionary and run-length encoding) that scans columns in parallel and can do simple aggregations (SUM, COUNT, DISTINCTCOUNT, MIN, MAX) and joins along relationships itself. Filters propagate from the one side of a relationship to the many side; in a star schema the dimension filters (Title[Language] = \"Bengali\", Title[Genre] = \"Thriller\", Date[Week] = \"2026-W46\") reach the Views fact through TitleId and DateKey. The SE returns a tiny datacache (here one row), and the FE finishes the arithmetic (DIVIDE by 60). Measures are evaluated at query time; calculated columns are evaluated at refresh in row context and stored, so they cannot react to slicers.",
    interview: "Interviewers probe three things. First, filter context: say where it comes from (slicers, visual interactions, filter pane, row and column headers of the visual) and that CALCULATE is the only function that changes it. Second, relationships: one-to-many, filter direction from dimension to fact, why the star schema is preferred over a flat table or a snowflake, and why bidirectional filters are a last resort (ambiguity and performance). Third, the engines: the storage engine is fast, multi-threaded and simple; the formula engine is flexible and single-threaded, so performance tuning means fewer, larger SE queries and less FE iteration (avoid row-by-row IF in SUMX over big fact tables, watch for CallbackDataID in DAX Studio). Mention the tools: Performance Analyzer in Desktop, DAX Studio's Server Timings, VertiPaq Analyzer. The trap answer is 'measures and calculated columns are the same thing, just written in different places'."
  },
  tradeoffs: [
    "Measure vs calculated column: measures react to filters and cost nothing at refresh; calculated columns are fast to filter and slice by but use memory and are frozen at refresh. Use columns for things you group or filter by, measures for numbers you aggregate",
    "Star schema vs one flat table: a flat table is quick to build, but repeats text on 180M rows (memory), makes filters ambiguous and makes DAX harder. A star is the default for anything shared",
    "Single vs bidirectional relationships: bidirectional solves some many-to-many cases but creates ambiguous paths and slower queries. Prefer single direction plus explicit CROSSFILTER or TREATAS in the measures that need it",
    "Import vs DirectQuery vs Direct Lake: Import is fastest to query but must refresh and fit the capacity's memory; DirectQuery is always current but every click becomes a source query; Direct Lake reads Delta tables in OneLake without import, with fallbacks to know about (Fabric course, Module 6)",
    "Many visuals vs fast pages: every visual is a query. Ten small cards are ten queries; one well-designed matrix or a multi-row card may be one"
  ],
  facts: {
    problem: "Business users need to slice large data interactively and get the right number in well under a second, without writing queries. Power BI turns clicks into filter context and filter context into engine queries over a compressed in-memory model.",
    useWhen: "Interactive reporting on a well-modelled star schema: content performance, subscriber funnels, finance and operations. Think in filter context whenever a number does not change when you expect it to, or changes when you do not.",
    avoidWhen: "Do not use it as an ETL tool for heavy transformations (do them upstream in the warehouse, lakehouse or Power Query with folding), do not model as one flat wide table, and do not put row-by-row logic in calculated columns or iterators when a simple aggregate would do.",
    numbers: "E.G. this scene: Views 180M rows, about 1.4 GB in memory after compression; filter selects 412 of 6,200 titles and 7 dates, about 2.1M fact rows; SE scan ≈ 6 ms, DAX query ≈ 41 ms, visual display ≈ 48 ms. Semantic model size limit with a Pro licence: 1 GB; larger models need Premium Per User or a Premium/Fabric capacity. Aim for interactions under about a second (UX Module 1 limits).",
    tools: "Power BI Desktop (Model view, Performance Analyzer, DAX query view), Power BI service, DAX Studio (Server Timings, query plans), Tabular Editor, VertiPaq Analyzer, Fabric for Direct Lake models.",
    failsHow: "Missing or inactive relationships (filters do nothing), calculated columns used where measures are needed (numbers ignore slicers), bidirectional and many-to-many paths (ambiguous or inflated totals), iterators with row-by-row logic over the fact table (formula-engine bound and slow), and high-cardinality columns that bloat the model."
  },
  layers: { report: ["user", "slicers", "genre", "card"], dax: ["daxq", "perf"], engine: ["fe", "se"], model: ["title", "date", "views"] },
  seqOrder: ["user", "slicers", "genre", "card", "daxq", "fe", "se", "title", "date", "views", "perf"],
  zones: [
    { id: "rz", x: 12, y: 18, w: 290, h: 470, label: "REPORT · POWER BI DESKTOP / SERVICE", cls: "region" },
    { id: "dz", x: 312, y: 18, w: 250, h: 470, label: "QUERY · DAX + FORMULA ENGINE", cls: "az" },
    { id: "mz", x: 572, y: 18, w: 296, h: 470, label: "SEMANTIC MODEL · VERTIPAQ", cls: "region" }
  ],
  nodes: [
    { id: "user", kind: "person", label: "Programming lead", short: "User", sub: "two slicers, one click", x: 80, y: 110 },
    { id: "slicers", kind: "chip", label: "Slicers", short: "Slicers", sub: "Week 46 · Bengali", x: 225, y: 110 },
    { id: "genre", kind: "chart", label: "Genre bar chart", short: "Genre chart", sub: "click: Thriller", x: 80, y: 330 },
    { id: "card", kind: "chart", label: "Watch Hours card", short: "Card", sub: "[Watch Hours]", x: 225, y: 330 },
    { id: "daxq", kind: "doc", label: "DAX query", short: "DAX query", sub: "SUMMARIZECOLUMNS", x: 437, y: 110 },
    { id: "fe", kind: "gateway", label: "Formula engine", short: "FE", sub: "1 thread, logic", x: 437, y: 290 },
    { id: "perf", kind: "lens", label: "Performance Analyzer", short: "Perf", sub: "ms per visual", x: 437, y: 410 },
    { id: "title", kind: "cylinder", label: "Title (dimension)", short: "Title", sub: "6,200 rows", x: 650, y: 100 },
    { id: "date", kind: "cylinder", label: "Date (dimension)", short: "Date", sub: "1,096 rows", x: 800, y: 100 },
    { id: "se", kind: "fleet", label: "Storage engine", short: "SE", sub: "VertiPaq, many threads", x: 650, y: 330 },
    { id: "views", kind: "lake", label: "Views (fact)", short: "Views", sub: "180M rows", x: 800, y: 330 }
  ],
  links: [
    { from: "user", to: "slicers" }, { from: "slicers", to: "card" }, { from: "user", to: "genre" }, { from: "genre", to: "card" },
    { from: "card", to: "daxq" }, { from: "daxq", to: "fe" }, { from: "fe", to: "se" }, { from: "se", to: "title" }, { from: "se", to: "date" },
    { from: "title", to: "views" }, { from: "date", to: "views" }, { from: "views", to: "se" }, { from: "fe", to: "card" },
    { from: "card", to: "perf" }, { from: "card", to: "user" }
  ],
  infoAt: [14, 508],
  load: { min: 1000000, max: 10000000000, start: 57, unit: "rows in the Views fact table" },
  loadModel: function (n, f) {
    var id = f.id, use = {}, fmt = window.COURSE.fmtDur;
    var gb = n * 8 / 1e9;                          /* E.G. ~8 bytes per row after VertiPaq compression for this table */
    var se = 2 + n / 3.5e7;                         /* E.G. ms to scan the filtered columns, many threads */
    var fe = 4;
    if (id === "slow") fe = 4 + n / 6e5 * 0.012 * 100;   /* FE callback per filtered row */
    use.se = Math.min(1, se / 400); use.fe = Math.min(1, fe / 2000); use.views = Math.min(1, gb / 25); use.card = Math.min(1, (se + fe) / 3000);
    var lic = gb <= 1 ? "FITS A PRO 1 GB MODEL" : gb <= 25 ? "NEEDS PPU OR A PREMIUM / FABRIC CAPACITY" : "BEYOND MOST CAPACITIES' MEMORY: AGGREGATIONS, DIRECT LAKE OR DIRECTQUERY";
    var head = n.toLocaleString("en-IN") + " ROWS · E.G. ≈ " + (gb < 1 ? Math.round(gb * 1000) + " MB" : Math.round(gb * 10) / 10 + " GB") + " · " + lic;
    if (id === "slow") return { use: use, ok: false, line1: head + " · FORMULA-ENGINE BOUND",
      line2: "The row-by-row IF runs in the single-threaded formula engine for every filtered row: E.G. ≈ " + fmt(fe) + " for this card. Rewrite so the storage engine can aggregate." };
    if (id === "norel" || id === "calccol") return { use: use, ok: false, line1: head,
      line2: "Size is not the problem here: the number is wrong at any size, because the filter never reaches the data." };
    return { use: use, ok: gb <= 25 && se < 400, line1: head,
      line2: gb <= 1 ? "E.G. small model: every interaction is a few milliseconds of storage-engine time." :
        gb <= 25 ? "E.G. still interactive: VertiPaq scans compressed columns in parallel. Memory and refresh time, not query speed, become the limits." :
        "Import is no longer realistic: summarise with aggregation tables, or query Delta tables in place with Direct Lake." };
  },
  steps: []
};
