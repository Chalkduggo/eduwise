/* ===== SQL Module 1: compare tab, lab, quiz (part G). Lab outputs are real runs of lab1/watch_lab.py on Python 3.13 / SQLite ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function hrs(v) { return (Math.round(v * 10) / 10).toFixed(1) + " h"; }
  function gb(v) { return v < 1 ? Math.round(v * 1000) + " MB" : (Math.round(v * 10) / 10) + " GB"; }

  M.compare = {
    bars: [
      { title: "Thriller and Drama watch hours, by variant of the query",
        sub: "From this module's replays on the 12-row sample. Only one variant is right; two others look just as believable.",
        linear: { max: 7, ticks: ["0", "1 h", "2 h", "3 h", "4 h", "5 h", "6 h", "7 h"], fmt: hrs },
        series: [["Thriller", "var(--c-req)"], ["Drama", "var(--c-resp)"]],
        groups: [
          { label: "Healthy query", values: [3.8, 2.0], notes: ["rank 1 · correct", "rank 2 · correct"] },
          { label: "Fan-out: ratings joined before SUM", values: [5.4, 6.0], notes: ["inflated ×1.4", "inflated ×3, now rank 1"] },
          { label: "BETWEEN on a timestamp", values: [3.3, 2.0], notes: ["Saturday night lost", "unchanged, so nothing looks odd"] },
          { label: "Function on the date column", values: [3.8, 2.0], notes: ["right answer", "right answer, at 50x the scan"] }
        ],
        note: "Correct-looking output is not evidence. Only the reconciliation in step 14 (477 Bengali minutes before, 345 + 132 after) separates the right answer from the believable wrong ones." },
      { title: "Bytes scanned for the same two-row answer",
        sub: "E.G. production-sized table: 48M views a week, a year of daily partitions, columnar storage.",
        linear: { max: 60, ticks: ["0", "10 GB", "20 GB", "30 GB", "40 GB", "50 GB", "60 GB"], fmt: gb },
        series: [["Bytes scanned", "var(--c-write)"]],
        groups: [
          { label: "Sargable range, 4 columns", values: [1.1], notes: ["≈ 0.9 s"] },
          { label: "Sargable range, SELECT * (12 columns)", values: [3.6], notes: ["E.G. ≈ 3x: unread columns are free only if you do not name them"] },
          { label: "EXTRACT(WEEK FROM view_ts) = 46", values: [57], notes: ["≈ 41 s · no pruning"] }
        ],
        note: "On pay-per-scan warehouses the bar is also the bill. Keeping filters sargable and naming only the columns you need are the two cheapest optimisations in SQL." }
    ],
    grid: {
      title: "Which habit catches which bug",
      sub: "Catches = finds it every time · Helps = often finds it · None = no effect. For this module's four failures plus two from the practice tab.",
      lab: { Y: "Catches", S: "Helps", P: "None" },
      layers: ["Fan-out from a 'many' join", "Alias or aggregate in WHERE", "BETWEEN on a timestamp", "Function on a filtered column", "Orphans dropped by an inner join", "LIMIT without ORDER BY"],
      cols: ["Say the logical order", "Check grain before joining", "Reconcile totals", "Read EXPLAIN / profile", "Half-open ranges", "Code review"],
      cells: [
        ["S", "Y", "Y", "S", "P", "S"],
        ["Y", "P", "P", "P", "P", "S"],
        ["P", "P", "Y", "P", "Y", "S"],
        ["P", "P", "P", "Y", "S", "S"],
        ["S", "Y", "Y", "P", "P", "S"],
        ["Y", "P", "P", "P", "P", "S"]
      ],
      note: "No single habit catches everything. Grain checks and reconciliation catch the silent wrong answers; the profile catches the silent costs; the logical order explains the errors."
    },
    tables: [
      { title: "The logical order, with what each clause can see",
        head: ["#", "Clause", "Input → output", "Can use aggregates?", "Can use SELECT aliases?", "Rows in this scene"],
        rows: [
          ["1", "FROM + JOIN", "tables → one wide table", "No", "No", "12 → 11"],
          ["2", "WHERE", "rows → fewer rows", "No", "No (standard)", "11 → 9"],
          ["3", "GROUP BY", "rows → one row per key", "Computes them", "Some dialects", "9 → 4"],
          ["4", "HAVING", "groups → fewer groups", "Yes", "No (standard)", "4 → 2"],
          ["5", "SELECT", "compute and name columns", "Yes", "Defines them", "2"],
          ["6", "Window functions", "add per-row values", "Yes", "Not in the same SELECT", "2"],
          ["7", "DISTINCT", "remove duplicate rows", "-", "-", "2"],
          ["8", "ORDER BY", "sort", "Yes", "Yes", "2"],
          ["9", "LIMIT / TOP / FETCH", "cut", "-", "-", "2 (asked for 3)"]
        ] },
      { title: "Dialect differences you will meet at work",
        head: ["Behaviour", "PostgreSQL", "SQL Server / Fabric Warehouse", "Snowflake", "SQLite / DuckDB"],
        rows: [
          ["Row limit", "LIMIT n", "TOP (n) or OFFSET … FETCH", "LIMIT n", "LIMIT n"],
          ["Alias in WHERE", "Error", "Error", "Allowed (lateral alias)", "SQLite allowed; DuckDB allowed"],
          ["Alias in GROUP BY", "Allowed (output column names)", "Error", "Allowed", "Allowed"],
          ["Filter on window result", "Outer query", "Outer query", "QUALIFY", "DuckDB: QUALIFY; SQLite: outer query"],
          ["Integer / integer", "Integer", "Integer", "Decimal", "SQLite: integer; DuckDB: decimal for /"],
          ["Non-grouped column in SELECT", "Error", "Error", "Error", "SQLite: allowed, value arbitrary"]
        ] },
      { title: "Join cardinality quick reference",
        head: ["Left : right", "Example", "Rows after inner join", "Safe to SUM left-table measures?"],
        rows: [
          ["many : one (key unique on right)", "views → titles", "≤ left rows", "Yes"],
          ["one : one", "users → user_profile", "≤ min of both", "Yes"],
          ["one : many", "titles → episodes", "can exceed left rows", "No: fan-out"],
          ["many : many", "views → ratings via title_id", "product of matches per key", "No: aggregate first or use EXISTS"]
        ] }
    ]
  };

  M.lab = {
    title: "Lab 1 · Run the Module 1 query clause by clause, then break it",
    time: "about 20 minutes · free · Python 3.8 or later, nothing to install (SQLite ships with Python) · no internet needed",
    intro: "watch_lab.py builds the same 12-row views table and 6-row titles table you saw in the scene, inside an in-memory SQLite database, and runs the query one clause at a time so you see every intermediate table. Then it runs the broken versions from What breaks. Before you run each part, write down the row count you expect; that prediction is the actual exercise.",
    steps: [
      { t: "1 · Get the script", body: "Download watch_lab.py from the project files (sql-explorer/lab1/watch_lab.py) into an empty folder.",
        code: "sql-explorer/lab1/watch_lab.py   (one file, about 4 KB)",
        out: "A Python file. Open it once and read the two CREATE TABLE statements: they are the scene's tables.",
        fix: "No Python? Paste the CREATE and INSERT statements into any SQL tool you have (Fabric Warehouse, SSMS, DBeaver with DuckDB) and run the queries from the file by hand." },
      { t: "2 · Predict, then run", body: "Write down your expected row counts for steps 1 to 5 (FROM, JOIN, WHERE, GROUP BY, full query). Then run the script.",
        code: "python watch_lab.py",
        out: "-- 1 FROM views ... rows_in_views 12\n-- 2 FROM views JOIN titles ... (11 rows)\n-- 3 + WHERE week 46 and Bengali ... (9 rows)\n-- 4 + GROUP BY genre ... Comedy 1|1|22 · Drama 3|2|120 · Family 1|1|110 · Thriller 4|3|225 (4 rows)\n-- 5 The full Module 1 query\ngenre | viewers | watch_hours | rnk\nThriller | 3 | 3.8 | 1\nDrama | 2 | 2.0 | 2\n(2 rows)",
        fix: "'python' not found on Windows: try py watch_lab.py. On macOS: python3 watch_lab.py." },
      { t: "3 · Read the broken versions", body: "The second half prints four failures. For each, say which clause is responsible before reading the explanation.",
        code: "A alias in WHERE · B fan-out with ratings · C LEFT JOIN turned inner · D NOT IN with a NULL",
        out: "B Fan-out: Drama | 360, Thriller | 325   (true: 120 and 225)\nC LEFT JOIN + WHERE on right table: rows_kept 10 · fixed with filter in ON: 12\nD NOT IN with NULL: users 0 · fixed with NOT EXISTS: users 7\nA SQLite accepts the alias in WHERE; the script prints which engines reject it",
        fix: "Surprised that A runs? That is the point of the note it prints: SQLite is lenient, PostgreSQL and T-SQL are not. Never rely on it." },
      { t: "4 · Reconcile", body: "Add one query at the bottom that proves the healthy result: total Bengali minutes in week 46 from views and titles alone, and the minutes removed by HAVING. They must add up.",
        code: "SELECT SUM(v.minutes) FROM views v JOIN titles t ON v.title_id = t.title_id\nWHERE v.view_date BETWEEN '2026-11-09' AND '2026-11-15' AND t.language = 'Bengali';",
        out: "477   (= 225 Thriller + 120 Drama in the result + 132 removed by HAVING)",
        fix: "Getting 447? You lost view 110 (15 November); check the end of your date range." },
      { t: "5 · Your own variant", body: "Change one thing and predict the result first: replace RANK with ROW_NUMBER, or change HAVING to >= 1, or make it a LEFT JOIN and drop the language filter. Run it and compare with your prediction.",
        code: "e.g. HAVING COUNT(DISTINCT v.user_id) >= 1   → expect 4 genres, LIMIT 3 keeps Thriller, Drama, Family",
        out: "Thriller | 3 | 3.8 | 1\nDrama | 2 | 2.0 | 2\nFamily | 1 | 1.8 | 3",
        fix: "If your prediction was wrong, find the clause where your mental table differed from the engine's, and tell me in chat." }
    ],
    done: "Send me in chat: your predicted vs actual row counts for steps 1 to 5, the reconciliation number, and the variant you tried with your prediction. I will review them and turn any miss into the opening recall questions for Module 2."
  };

  M.quiz = { pass: 4, items: [
    { q: "Which list is the logical order of evaluation?",
      options: ["SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY", "FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT", "FROM, SELECT, WHERE, GROUP BY, ORDER BY, HAVING"], answer: 1,
      explain: "FROM (with joins) builds the table, then WHERE, GROUP BY, HAVING, SELECT (and window functions), ORDER BY, LIMIT." },
    { q: "You need genres with more than 1,000 viewing sessions. Where does COUNT(*) > 1000 go?",
      options: ["WHERE", "HAVING", "ORDER BY"], answer: 1,
      explain: "It is a condition on an aggregate over each group, so it can only be evaluated after GROUP BY: HAVING." },
    { q: "After adding a join, SUM(minutes) went up but COUNT(DISTINCT user_id) did not change. Most likely cause?",
      options: ["NULLs in minutes", "A fan-out: the joined table has several rows per key, duplicating rows", "The optimiser chose a different plan"], answer: 1,
      explain: "Duplicated rows inflate sums but not distinct counts. A different plan cannot change results; NULLs would lower a sum, not raise it." },
    { q: "Which filter lets the engine prune to one week's partitions?",
      options: ["WHERE CAST(view_ts AS DATE) BETWEEN '2026-11-09' AND '2026-11-15'", "WHERE view_ts >= '2026-11-09' AND view_ts < '2026-11-16'", "WHERE EXTRACT(WEEK FROM view_ts) = 46"], answer: 1,
      explain: "A bare column compared with constants is sargable and also correct for timestamps. Functions on the column hide the range from the pruner on most engines." },
    { q: "Why can ORDER BY use the alias watch_hours when WHERE cannot?",
      options: ["ORDER BY is special-cased by every database", "ORDER BY runs after SELECT, where the alias is created; WHERE runs before", "Aliases only work with numeric columns"], answer: 1,
      explain: "Alias scope follows the logical order. Only clauses evaluated after SELECT can see its names." }
  ] };
})();
