/* ===== SQL Module 1 core: overview, scene layout, load model (part B) ===== */
window.COURSE.modules.m1 = {
  id: "m1",
  label: "Module 1",
  duration: "about 35 minutes plus a 20-minute lab",
  title: "How a query really runs",
  subtitle: "One Monday question about Bengali genres, traced clause by clause from the text you type to the rows you get back",
  scenario: "Monday, 9:40, Kolkata. You run content analytics for ReelStream, an example OTT platform. Before the 11:00 content review you need one table: which Bengali-language genres earned the most watch hours last week (9 to 15 November), counting only genres that at least two different people watched, top three only. You write one query against two tables, views (one row per viewing session) and titles (one row per show). Follow it through the engine: parsed, planned, then executed in SQL's logical order, with the intermediate table after every clause. The real views table holds about 48 million rows a week (E.G.); the decode view shows a 12-row sample so you can see every row move.",
  fits: "Module 1 is the mental model the rest of the course uses. Joins (Module 2) are what happens at the JOIN stage, aggregation and NULLs (3) at GROUP BY and HAVING, CTEs (4) are a way of naming the intermediate tables you see here, window functions (5) run at their own stage after HAVING, and performance (7) is about how the physical plan can reorder this logical pipeline without changing the answer.",
  whyDefault: "Most SQL bugs and most interview trick questions come from one gap: people read SQL top to bottom, but the engine evaluates it in a different order. Once you can say what table exists after each clause, questions like 'why can't I use my alias in WHERE?', 'why did my LEFT JOIN lose rows?' and 'why is revenue doubled?' answer themselves.",
  goal: [
    "Say the logical order of a SELECT (FROM and JOIN, WHERE, GROUP BY, HAVING, SELECT, window functions, DISTINCT, ORDER BY, LIMIT) and what table exists after each step",
    "Predict the row count after each clause of a query, and spot where a join multiplies or drops rows",
    "Explain why WHERE cannot see SELECT aliases or aggregates, and choose correctly between WHERE and HAVING",
    "Tell the logical order from the physical plan, and explain why the optimiser may push filters down without changing the answer"
  ],
  essential: [
    ["Essential", "A query is a pipeline of tables: each clause takes a table in and hands a new table on"],
    ["Essential", "Logical order: FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT → window → DISTINCT → ORDER BY → LIMIT"],
    ["Essential", "WHERE filters rows before grouping; HAVING filters groups after it. Aggregates belong in HAVING"],
    ["Essential", "Aliases are born in SELECT, so only ORDER BY (which runs later) can rely on them in standard SQL"],
    ["Essential", "An inner join drops rows with no match; a join to a 'many' table multiplies rows (fan-out)"],
    ["Good to know", "The optimiser rewrites the physical plan (filter pushdown, partition pruning, join order) but must return the same rows as the logical order"],
    ["Good to know", "Window functions run after HAVING, so you filter on them with an outer query, a CTE or QUALIFY"],
    ["Optional now", "Dialect quirks: SQLite, Snowflake and BigQuery GROUP BY accept some aliases early; PostgreSQL and T-SQL do not in WHERE. Write portable SQL"]
  ],
  preCheck: [
    { q: "You write SELECT genre, SUM(minutes) AS total FROM v GROUP BY genre and then add WHERE total > 100. PostgreSQL and SQL Server reject it. Why?",
      options: ["The syntax is wrong; WHERE must come after GROUP BY", "WHERE runs before GROUP BY and SELECT, so neither the sum nor the alias exists yet. Use HAVING SUM(minutes) > 100", "SUM cannot be compared with a number"], answer: 1,
      explain: "WHERE works on individual rows, before any grouping. The total only exists after GROUP BY, and the alias only after SELECT. HAVING runs after grouping, so it can test aggregates." },
    { q: "views has 12 rows. You INNER JOIN titles on title_id, and one view points to a title_id that is missing from titles. How many rows come out?",
      options: ["12", "11", "It depends on the ORDER BY"], answer: 1,
      explain: "An inner join keeps only rows that find a match. The orphan view disappears silently. A LEFT JOIN would keep it, with NULLs for the title columns." },
    { q: "Which clause can use the alias watch_hours defined in SELECT, in every major database?",
      options: ["WHERE", "GROUP BY", "ORDER BY"], answer: 2,
      explain: "ORDER BY runs after SELECT, so the alias exists. WHERE runs before SELECT. Some databases allow aliases in GROUP BY, but not all, so it is not portable." }
  ],
  analogy: {
    text: "A SQL query is like the kitchen of a restaurant turning a written order into a plate. The order is written in the menu's order (dish first, then sides, then 'no onions'), but the kitchen works in its own order: fetch ingredients from the store (FROM), combine ones that belong together (JOIN), throw out what was not ordered (WHERE), sort into piles per dish (GROUP BY), drop piles that are too small to serve (HAVING), plate and garnish each pile (SELECT), number the plates by size (window), line them up (ORDER BY) and send out the first three (LIMIT). The head chef (the optimiser) may change how the work is done, like checking 'no onions' while still in the store room, but never what lands on the plate.",
    breaksWhen: "A kitchen cooks once per order; a database may stream rows through several stages at the same time and run them in parallel on many cores. And the head chef's shortcuts are only safe because SQL is declarative: you describe the result, not the steps. If you write a query whose result depends on the order rows happen to arrive in (LIMIT without ORDER BY), the shortcuts can change your answer between runs."
  },
  overview: {
    simple: "SQL is how you ask a database a question. You describe the table you want back, and the database works out how to build it. Even though you type SELECT first, the database starts somewhere else: it first collects the rows (FROM and JOIN), throws away the ones you do not want (WHERE), puts the rest into groups (GROUP BY), drops groups you do not want (HAVING), works out the columns you asked for (SELECT), then sorts them and keeps the first few (ORDER BY, LIMIT). After every step there is a new, smaller or reshaped table. If you can picture that table at every step, you can write, fix and explain any query.",
    detailed: "A SELECT statement is evaluated, logically, as a pipeline of relational operations: FROM and JOINs build one wide table (a join is a filtered cross product); WHERE keeps rows whose predicate is TRUE (not FALSE, not UNKNOWN, which matters for NULLs); GROUP BY collapses rows into one row per distinct key; aggregate functions summarise each group; HAVING filters groups; SELECT evaluates expressions and names columns; window functions are computed over the selected rows; DISTINCT removes duplicate rows; ORDER BY sorts; LIMIT, TOP or FETCH FIRST cuts. Before execution the text is parsed into a tree, names are bound to tables and columns (the binder raises 'column does not exist' errors), and a cost-based optimiser chooses a physical plan: which table to scan first, whether to use an index, partition pruning or a columnstore segment skip, hash or merge join, and where to push predicates. The physical plan may run in a very different order, in parallel and streaming, but it must produce the same result as the logical order. Here, on a columnar warehouse, the date filter prunes the views table to one week's partitions and the language filter is pushed into the titles scan before the hash join.",
    interview: "Say the logical order out loud and use it to explain behaviour: 'WHERE cannot use the alias because it runs before SELECT', 'HAVING is for conditions on aggregates', 'a window function result can only be filtered in an outer query or with QUALIFY'. Distinguish logical from physical: the optimiser pushes filters down and reorders joins, so writing the filter in WHERE versus in a subquery usually makes no performance difference for inner joins, but for outer joins the position of a filter (ON versus WHERE) changes the result. Always state the grain of each table before joining ('views is one row per session, titles one row per show, so this join is many-to-one and cannot fan out'). Interviewers also listen for LIMIT discipline: no LIMIT without ORDER BY, and ties handled deliberately with RANK or ROW_NUMBER. The trap answer is 'SQL runs top to bottom'."
  },
  tradeoffs: [
    "One big query vs several CTE steps: one query lets the optimiser see everything, CTEs are easier to read and test. Modern engines usually inline CTEs, so readability rarely costs speed (Module 4 covers when it does)",
    "Filter in WHERE vs in the JOIN's ON: identical for inner joins; for outer joins ON keeps unmatched rows and WHERE removes them. Choose by meaning, not habit",
    "RANK vs ROW_NUMBER for top-N: RANK keeps ties (you may get more than N rows), ROW_NUMBER always gives N but breaks ties arbitrarily unless you add a tie-breaker",
    "COUNT(DISTINCT) for safety vs fixing the grain: DISTINCT can hide a fan-out in counts while sums stay inflated. Fix the join, do not paper over it",
    "Portable SQL vs dialect shortcuts: QUALIFY, alias reuse and GROUP BY ALL are convenient but not everywhere. For interviews and shared code, write the portable form first"
  ],
  facts: {
    problem: "You need a precise answer from tables you did not design, quickly and repeatably. SQL lets you describe the result and leaves the 'how' to an optimiser that knows the data's size, indexes and partitions.",
    useWhen: "Any question over structured data: reports, metric definitions, data quality checks, feature tables, pipelines in dbt or Fabric, and almost every data interview. Think in the logical order whenever a query errors, returns too many rows or too few.",
    avoidWhen: "Do not trust a result you have not reconciled (row counts and totals against a known number), do not use LIMIT without ORDER BY for anything that matters, and do not use SQL for things it is poor at, such as complex string parsing or iterative algorithms, when a Python step is clearer.",
    numbers: "E.G. this scene: views 48M rows a week, about 1.1 GB scanned after pruning, result in about 0.9 s on a columnar warehouse. Columnar engines read only the columns you name, so SELECT * can cost many times more. A hash join of millions of rows to thousands runs in well under a second; a sort of 4 groups is free compared with a sort of 48M rows.",
    tools: "PostgreSQL, SQL Server and the Fabric Warehouse (T-SQL), Snowflake, BigQuery, Databricks SQL, DuckDB and SQLite for local work. EXPLAIN or the query profile to see the physical plan. dbt for version-controlled SQL models.",
    failsHow: "Fan-out joins that double sums, inner joins that silently drop orphans, aliases used too early, filters on the right table of a LEFT JOIN, BETWEEN on timestamps that loses the last day, NOT IN with NULLs, functions on filtered columns that disable pruning, and LIMIT without ORDER BY."
  },
  layers: { client: ["analyst", "editor"], plan: ["parser", "planner"], rows: ["join", "where"], groups: ["group", "having", "select", "window", "sort", "result"], storage: ["views", "titles"] },
  seqOrder: ["analyst", "editor", "parser", "planner", "views", "titles", "join", "where", "group", "having", "select", "window", "sort", "result"],
  zones: [
    { id: "youz", x: 12, y: 18, w: 128, h: 470, label: "YOU", cls: "region" },
    { id: "planz", x: 160, y: 18, w: 410, h: 150, label: "ENGINE · PARSE + PLAN", cls: "az" },
    { id: "stz", x: 160, y: 185, w: 140, h: 303, label: "STORAGE", cls: "az" },
    { id: "exz", x: 310, y: 185, w: 558, h: 303, label: "EXECUTION · LOGICAL ORDER", cls: "region" }
  ],
  nodes: [
    { id: "analyst", kind: "person", label: "You, analyst", short: "You", sub: "Monday review", x: 76, y: 110 },
    { id: "editor", kind: "laptop", label: "SQL editor", short: "Editor", sub: "query text", x: 76, y: 330 },
    { id: "parser", kind: "gateway", label: "Parser + binder", short: "Parser", sub: "syntax, names", x: 270, y: 92 },
    { id: "planner", kind: "chip", label: "Optimiser", short: "Optimiser", sub: "picks the plan", x: 460, y: 92 },
    { id: "views", kind: "cylinder", label: "views", short: "views", sub: "48M rows/week", x: 230, y: 265 },
    { id: "titles", kind: "cylinder", label: "titles", short: "titles", sub: "6,200 shows", x: 230, y: 425 },
    { id: "join", kind: "scale", label: "1 FROM + JOIN", short: "JOIN", sub: "match title_id", x: 380, y: 265 },
    { id: "where", kind: "lens", label: "2 WHERE", short: "WHERE", sub: "keep rows", x: 530, y: 265 },
    { id: "group", kind: "tray", label: "3 GROUP BY", short: "GROUP", sub: "one row per genre", x: 680, y: 265 },
    { id: "having", kind: "lens", label: "4 HAVING", short: "HAVING", sub: "keep groups", x: 810, y: 265 },
    { id: "select", kind: "doc", label: "5 SELECT", short: "SELECT", sub: "compute, name", x: 810, y: 425 },
    { id: "window", kind: "chart", label: "6 Window", short: "Window", sub: "RANK() OVER", x: 680, y: 425 },
    { id: "sort", kind: "tray", label: "7 ORDER BY + LIMIT", short: "ORDER", sub: "sort, cut", x: 530, y: 425 },
    { id: "result", kind: "chart", label: "Result set", short: "Result", sub: "rows back", x: 380, y: 425 }
  ],
  links: [
    { from: "analyst", to: "editor" }, { from: "editor", to: "parser" }, { from: "parser", to: "planner" },
    { from: "views", to: "join" }, { from: "titles", to: "join" }, { from: "join", to: "where" }, { from: "where", to: "group" },
    { from: "group", to: "having" }, { from: "having", to: "select" }, { from: "select", to: "window" }, { from: "window", to: "sort" },
    { from: "sort", to: "result" }, { from: "result", to: "editor" }, { from: "planner", to: "views" }, { from: "editor", to: "analyst" }
  ],
  infoAt: [14, 508],
  load: { min: 10000, max: 10000000000, start: 62, unit: "rows in views for the week scanned" },
  loadModel: function (n, f) {
    var id = f.id, use = {}, fmt = window.COURSE.fmtDur;
    var bytes = n * 23;                      /* E.G. ~23 bytes per row for the 4 columns read, compressed columnar */
    if (id === "nonsarg") bytes = bytes * 52; /* pruning lost: every week of the year is read */
    var scanMs = 40 + bytes / 2.5e6;         /* E.G. ~2.5 GB/s effective scan throughput */
    use.views = Math.min(1, scanMs / 4000); use.join = Math.min(1, n / 2.5e9); use.where = Math.min(1, n / 6e9);
    use.group = Math.min(1, n / 4e9); use.sort = 0.02; use.window = 0.02; use.planner = 0.05;
    if (id === "fanout") use.join = Math.min(1, use.join * 2.5 + 0.3);
    var head = n.toLocaleString("en-IN") + " ROWS · E.G. SCAN ≈ " + (bytes / 1e9 < 1 ? Math.round(bytes / 1e6) + " MB" : (Math.round(bytes / 1e8) / 10) + " GB") + " · ≈ " + fmt(scanMs).toUpperCase();
    if (id === "nonsarg") return { use: use, ok: false, line1: head + " · NO PARTITION PRUNING",
      line2: "Wrapping view_ts in a function hides it from the pruner, so all 52 weeks are read for a one-week answer. Same rows back, about 50x the bytes and the bill." };
    if (id === "fanout") return { use: use, ok: false, line1: head + " · JOIN FAN-OUT",
      line2: "More rows makes the fan-out more expensive, but the real problem is not speed: the sums are wrong at any size." };
    if (id === "alias" || id === "between") return { use: use, ok: false, line1: head,
      line2: id === "alias" ? "Data size is irrelevant here: the query never runs. The binder rejects it before a single row is read." : "Size does not cause this bug. Every week loses the last day's evening, whatever the volume." };
    return { use: use, ok: scanMs < 4000, line1: head,
      line2: n <= 5e7 ? "E.G. comfortable: pruning plus columnar reads keep the scan to about a gigabyte. Note that GROUP BY, ORDER BY and LIMIT stay tiny: they see 4 groups, not millions of rows." :
        n <= 3e8 ? "E.G. still fine, a few seconds. The scan is the cost; everything after GROUP BY works on a handful of rows." :
        "The scan and the join now dominate. Ask for fewer columns, pre-aggregate daily (Module 7), or use a summary table. Sorting the result is never the bottleneck here." };
  },
  steps: []
};
