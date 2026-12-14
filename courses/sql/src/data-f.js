/* ===== SQL Module 1: glossary, flashcards, wrap-up, next (part F) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function g(term, plain, formal, example) { return { term: term, plain: plain, formal: formal, example: example }; }

  M.glossary = [
    g("Logical order", "The order in which SQL's clauses are evaluated to define the result, not the order you type them.", "FROM/JOIN, WHERE, GROUP BY, HAVING, SELECT, window functions, DISTINCT, ORDER BY, LIMIT/OFFSET/FETCH.", "Why WHERE cannot use watch_hours (step 9)."),
    g("Grain", "What one row of a table stands for.", "The level of detail defined by the table's key: the set of columns that makes a row unique.", "views: one row per viewing session; the answer: one row per genre."),
    g("Inner join", "Keeps only rows that find a partner in the other table.", "The subset of the cross product of two tables that satisfies the join predicate.", "View 112 (title 7) disappears at step 5."),
    g("Left (outer) join", "Keeps every row from the left table, with NULLs where there is no partner.", "Inner join result plus unmatched left rows padded with NULLs.", "Would keep view 112 with NULL genre."),
    g("Fan-out", "Rows multiplying because a join key repeats on the other side.", "A one-to-many or many-to-many join producing more rows than the driving table, inflating additive aggregates.", "The ratings join turned 225 Thriller minutes into 325."),
    g("Predicate", "A condition that is true, false or unknown for each row.", "A boolean expression evaluated under three-valued logic; only TRUE passes WHERE, ON and HAVING.", "t.language = 'Bengali'."),
    g("Aggregate function", "Summarises many rows into one value.", "A function over a set of rows (COUNT, SUM, AVG, MIN, MAX …) that ignores NULLs except COUNT(*).", "SUM(v.minutes) per genre."),
    g("HAVING", "WHERE for groups.", "A filter on grouped rows, evaluated after GROUP BY and able to reference aggregates.", "COUNT(DISTINCT v.user_id) >= 2."),
    g("Window function", "Computes a value per row from related rows, without collapsing them.", "A function with an OVER clause defining partition, order and frame, evaluated after HAVING.", "RANK() OVER (ORDER BY SUM(v.minutes) DESC)."),
    g("Alias", "A name you give a column or table.", "An identifier bound to an expression (SELECT … AS) or a table (FROM views v), with scope set by the logical order.", "watch_hours, usable in ORDER BY."),
    g("Optimiser", "The part of the engine that decides how to run your query.", "A cost-based component that enumerates equivalent physical plans and picks the cheapest by estimated cost.", "Chose a hash join and pruned partitions (step 3)."),
    g("Partition pruning", "Skipping whole chunks of a table that cannot match.", "Eliminating partitions or micro-partitions whose metadata (date range, min/max) proves no row can satisfy the predicate.", "Reading 7 of 365 daily partitions."),
    g("Sargable", "A filter the engine can use to skip data or seek an index.", "Search-ARGument-ABLE: a predicate on a bare column compared with constants or parameters.", "view_ts >= '2026-11-09' AND view_ts < '2026-11-16'."),
    g("Half-open interval", "A range that includes its start but not its end.", "[start, end): col >= start AND col < end.", "Correct for DATE and TIMESTAMP alike."),
    g("Reconciliation", "Checking that totals match a trusted number.", "Comparing row counts and sums across pipeline stages or against an independent source to detect loss or duplication.", "477 Bengali minutes before vs 345 + 132 after.")
  ];

  M.flashcards = [
    { q: "Logical order of a SELECT?", a: "FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT → window → DISTINCT → ORDER BY → LIMIT." },
    { q: "Why can't WHERE use a SELECT alias?", a: "WHERE runs before SELECT, so the alias does not exist yet." },
    { q: "WHERE vs HAVING?", a: "WHERE filters rows before grouping; HAVING filters groups after, and can use aggregates." },
    { q: "Which clause can portably use SELECT aliases?", a: "ORDER BY, because it runs after SELECT." },
    { q: "Two ways a join changes row count?", a: "Inner join drops unmatched rows; a repeating key on the other side multiplies rows (fan-out)." },
    { q: "Fan-out signature?", a: "COUNT(DISTINCT) looks right while SUM is inflated; totals grow through the join." },
    { q: "How to filter on a window function's result?", a: "Outer query or CTE with WHERE, or QUALIFY where supported." },
    { q: "Safe time range filter?", a: "Half-open: ts >= start AND ts < day after end." },
    { q: "What is sargable?", a: "A predicate on the bare column vs constants, so the engine can prune or seek." },
    { q: "LIMIT 3 returns 2 rows. Bug?", a: "No. LIMIT is a cap; only 2 rows reached it." },
    { q: "Logical vs physical plan?", a: "Logical defines the answer; physical (chosen by the optimiser) defines speed, and must give the same answer." },
    { q: "SUM(minutes) / 60 gives 3, not 3.75. Why?", a: "Integer division in PostgreSQL/SQL Server. Divide by 60.0." }
  ];

  M.summary = [
    "A query is a pipeline of tables; each clause takes a table and hands on a new one.",
    "Logical order: FROM/JOIN, WHERE, GROUP BY, HAVING, SELECT, window, DISTINCT, ORDER BY, LIMIT.",
    "Know every table's grain before joining: inner joins drop orphans, repeated keys multiply rows.",
    "WHERE filters rows, HAVING filters groups; aggregates belong in HAVING.",
    "Aliases are born in SELECT; only ORDER BY can portably use them. Windows are filtered outside or with QUALIFY.",
    "ORDER BY is the only order guarantee; LIMIT is a cap applied last.",
    "The optimiser reorders the physical work (pruning, pushdown, hash joins) without changing the answer; keep filters sargable so it can.",
    "Reconcile counts and totals before presenting a number."
  ];

  M.cheatsheet = [
    "ORDER      FROM → JOIN → WHERE → GROUP BY → HAVING → SELECT → window → DISTINCT → ORDER BY → LIMIT",
    "GRAIN      one row = one what?  check before every join:  SELECT k, COUNT(*) … GROUP BY k HAVING COUNT(*) > 1",
    "JOINS      inner drops orphans · LEFT keeps them (filter right table in ON, not WHERE) · EXISTS to filter without fan-out",
    "FILTERS    rows → WHERE · groups → HAVING · window results → outer query / QUALIFY",
    "ALIASES    born in SELECT · safe in ORDER BY only",
    "TIME       ts >= '2026-11-09' AND ts < '2026-11-16'   (never BETWEEN on timestamps)",
    "SPEED      bare columns in WHERE (sargable) · name columns, not * · cost = bytes scanned + join",
    "NUMBERS    / 60.0 not / 60 · round for display only",
    "TRUST      reconcile row counts and totals across joins and filters"
  ];

  M.checklist = [
    { kind: "Explain", text: "the logical order of a SELECT and the table that exists after each clause" },
    { kind: "Explain", text: "WHERE vs HAVING, alias scope, and why window results are filtered outside" },
    { kind: "Explain", text: "logical vs physical plans, pruning and pushdown, and what makes a filter sargable" },
    { kind: "Do", text: "predict row counts clause by clause, and state each join's cardinality before running it" },
    { kind: "Do", text: "run a query clause by clause and reconcile its totals (Lab 1)" },
    { kind: "Debug", text: "spot a fan-out, an alias in WHERE, BETWEEN on a timestamp and a non-sargable filter" }
  ];

  M.teachBack = "In chat, explain in your own words: in the fan-out replay, the viewer counts stayed correct (3 and 2) while the watch hours were wrong and the ranking flipped. Why did COUNT(DISTINCT) survive the fan-out and SUM did not, and what two fixes would you choose between?";

  M.whatChanged = "What changed: you followed one query through the engine in its logical order and saw the intermediate table after each clause (12 → 11 → 9 rows → 4 groups → 2 → 2), then saw that the optimiser does the same work in a different physical order without changing the answer. Then you broke it four ways: a fan-out and a timestamp BETWEEN that give plausible wrong numbers, an alias error the binder catches for free, and a non-sargable filter that returns the right rows at fifty times the cost.";

  M.progressNote = "PROGRESS NOTE · SQL course\nDone: Module 1 (logical order, grain, join row counts, WHERE vs HAVING, alias scope, windows after HAVING, ORDER BY and LIMIT, logical vs physical plans, sargable filters, reconciliation)\nLab 1: [done / not done]   Quiz 1: [score] of 5\nMini-project 1: [annotated work query pasted / not done]\nWeak spots: [fill in from quiz misses, or leave for me to fill]";

  M.next = { id: "m2", label: "Module 2", title: "Joins without surprises",
    text: "We take one question that needs four tables (users, subscriptions, views, titles) and follow it through every join type: inner, left, full, semi (EXISTS) and anti (NOT EXISTS), with the grain and row count at each step. You will meet the LEFT JOIN that quietly becomes an inner join, NOT IN with a NULL that returns nothing, many-to-many joins through a bridge table, and the self-join interviewers love.",
    how: "Take the 5-question quiz, send me your score, your teach-back and your Lab 1 output, then say \"next module\"." };
})();
