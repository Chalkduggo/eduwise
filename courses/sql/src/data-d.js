/* ===== SQL Module 1 steps 8-14 (part D) ===== */
(function () {
  var S = window.COURSE.modules.m1.steps;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 8, from: "group", to: "having", type: "write", ms: 1, info: "HAVING COUNT(DISTINCT v.user_id) >= 2 · 4 → 2 groups (Family and Comedy had 1 viewer each)",
    caption: "HAVING checks each genre pile as a whole: did at least two different people watch it? Thriller (3) and Drama (2) pass. Family and Comedy, watched by one person each, drop out.",
    why: "HAVING is WHERE for groups. It runs after GROUP BY, so it can test aggregates. Putting this condition in WHERE is impossible, because a single row cannot know how many people watched its genre.",
    deep: "Notice what HAVING removed: Family had 110 minutes, the second-largest total, but only one viewer. Without the HAVING rule it would rank second. That is the business reason for the rule (one binge-watcher should not make a genre look popular), and also why you should say such rules out loud in a review: they change rankings. A condition that does not need an aggregate (like language = 'Bengali') can technically be written in HAVING if the column is grouped, but put it in WHERE: it filters earlier, and readers expect row conditions there. HAVING repeats the aggregate expression rather than using an alias, because in standard SQL aliases are not visible yet (PostgreSQL rejects HAVING viewers >= 2; MySQL and SQLite accept it).",
    say: "WHERE filters rows before grouping; HAVING filters groups after it, using aggregates. Row conditions stay in WHERE.",
    tip: "HAVING: WHERE for groups.",
    decode: {
      parts: [{ name: "Test per group", share: 60, fields: [
        f("Thriller", "3 viewers ≥ 2 → keep", ""),
        f("Drama", "2 viewers ≥ 2 → keep", "Exactly on the boundary; >= keeps it, > would not."),
        f("Family", "1 viewer → drop", "Big minutes, one person. The rule exists for cases like this."),
        f("Comedy", "1 viewer → drop", "")
      ] }, { name: "Why not WHERE", share: 40, fields: [
        f("WHERE sees", "one view row at a time", "A row has a user_id, not a count of users."),
        f("HAVING sees", "one genre group at a time", "The group has COUNT(DISTINCT user_id).")
      ] }],
      raw: "genre    | views_n | viewers | minutes\nDrama    | 3       | 2       | 120\nThriller | 4       | 3       | 225\n(2 groups)"
    }
  });

  S.push({
    n: 9, from: "having", to: "select", type: "write", ms: 2, info: "SELECT: genre, viewers, watch_hours = ROUND(225/60.0, 1) = 3.8 · Drama 120/60.0 = 2.0 · aliases are born here",
    caption: "Now SELECT builds the columns you asked for from each surviving group: the genre, the number of viewers, and watch hours rounded to one decimal. The names viewers and watch_hours exist from this moment.",
    why: "SELECT runs late, which surprises most people. It is the reason aliases cannot be used in WHERE, GROUP BY (in strict dialects) or HAVING: those clauses ran before the names existed.",
    deep: "Thriller: 225 / 60.0 = 3.75, rounded to one decimal = 3.8 (ROUND on exact numerics rounds half away from zero in PostgreSQL, SQL Server and SQLite; on floating-point values the result can differ by dialect, a reason to round only for display). Drama: 120 / 60.0 = 2.0. Using 60.0 forces decimal division; SUM(minutes) / 60 would give 3 and 2 in PostgreSQL and SQL Server, because integer divided by integer is integer. In standard SQL, all expressions in one SELECT are evaluated 'at the same time', so one column cannot use another column's alias in the same SELECT (Snowflake and Databricks allow lateral alias reuse; PostgreSQL and T-SQL do not).",
    say: "SELECT runs after HAVING, so aliases are born there; only ORDER BY can portably use them. I also watch for integer division when converting units.",
    tip: "SELECT runs late: aliases are born here.",
    predict: { question: "Why does PostgreSQL reject WHERE watch_hours > 1 in this query?",
      options: ["Because watch_hours is a decimal", "Because WHERE runs before GROUP BY and SELECT, so watch_hours (an alias of an aggregate) does not exist yet", "Because you must write HAVING before WHERE"], answer: 1,
      explain: "Two reasons stack up: the alias is created in SELECT, which runs after WHERE, and the value is an aggregate, which only exists after GROUP BY. The fix is HAVING SUM(v.minutes) / 60.0 > 1, or computing it in a CTE and filtering in the outer query." },
    decode: {
      parts: [{ name: "Expressions", share: 70, fields: [
        f("genre", "t.genre", "The grouping key, allowed as is."),
        f("viewers", "COUNT(DISTINCT v.user_id) → 3, 2", "An aggregate, given a name."),
        f("watch_hours", "ROUND(SUM(v.minutes) / 60.0, 1) → 3.8, 2.0", "60.0, not 60: avoids integer division in PostgreSQL and SQL Server."),
        f("Scope", "aliases visible to ORDER BY only", "Portable rule. Some dialects relax it; interviews expect the strict answer.")
      ] }, { name: "Not shown", share: 30, fields: [
        f("views_n, minutes", "computed but not selected", "Aggregates used only by HAVING or the window do not need to appear in SELECT.")
      ] }],
      raw: "genre    | viewers | watch_hours\nThriller | 3       | 3.8\nDrama    | 2       | 2.0\n(2 rows · order still not guaranteed)"
    }
  });

  S.push({
    n: 10, from: "select", to: "window", type: "write", ms: 3, info: "RANK() OVER (ORDER BY SUM(v.minutes) DESC) · Thriller 1, Drama 2 · rows are not collapsed",
    caption: "The window function looks across all the rows that are left and gives each a rank by watch minutes: Thriller first, Drama second. Unlike GROUP BY, it keeps every row.",
    why: "Window functions run after HAVING and SELECT's plain expressions, over the rows that survived. That is why you cannot filter on a window result in WHERE or HAVING: use an outer query, a CTE, or QUALIFY where supported.",
    deep: "A window function computes a value for each row from a 'window' of related rows, defined by OVER (PARTITION BY … ORDER BY … frame). Here there is no PARTITION BY, so the window is all surviving rows, ordered by total minutes. Because this query is grouped, the window's ORDER BY may use an aggregate (SUM(v.minutes)): the window runs over the grouped rows. RANK gives ties the same rank and then skips (1, 1, 3); DENSE_RANK does not skip (1, 1, 2); ROW_NUMBER never ties (1, 2, 3) and breaks ties arbitrarily unless you add a tie-breaker. To keep only rank 1 you would write SELECT * FROM (this query) q WHERE rnk = 1, or QUALIFY rnk = 1 in Snowflake, BigQuery, Databricks and DuckDB. Module 5 is all about windows.",
    say: "Window functions run after grouping and HAVING and keep every row; to filter on them I wrap the query or use QUALIFY.",
    tip: "Window: computed per row, rows kept.",
    decode: {
      parts: [{ name: "Window", share: 65, fields: [
        f("Function", "RANK()", "Ties share a rank, next rank is skipped."),
        f("PARTITION BY", "(none)", "One window over all rows. PARTITION BY language would rank within each language."),
        f("ORDER BY", "SUM(v.minutes) DESC", "Legal because the window runs after GROUP BY."),
        f("Result", "Thriller 1 · Drama 2", "")
      ] }, { name: "Filtering", share: 35, fields: [
        f("WHERE rnk = 1", "error", "WHERE ran long before the window existed."),
        f("Fix", "outer query, CTE or QUALIFY", "QUALIFY is a dialect feature, not standard SQL.")
      ] }],
      raw: "genre    | viewers | watch_hours | rnk\nThriller | 3       | 3.8         | 1\nDrama    | 2       | 2.0         | 2"
    }
  });

  S.push({
    n: 11, from: "window", to: "sort", type: "write", ms: 2, info: "ORDER BY watch_hours DESC · alias allowed here · sorts 2 rows, not 48M",
    caption: "Now the rows are put in order, biggest watch hours first. ORDER BY can use the alias watch_hours, because it runs after SELECT.",
    why: "Until ORDER BY, a table has no guaranteed order, even if results 'usually' come back sorted. Any answer that depends on order needs an explicit ORDER BY, with a tie-breaker.",
    deep: "Relational tables are sets: unordered. Engines often return rows in an order that looks sorted (because of an index or the way a hash aggregate happened to run), and it can change with data volume, parallelism or a new plan. ORDER BY is the only guarantee. Because sorting happens after grouping, it sorts 2 rows here: cheap. Sorting 48M raw rows is a very different cost, which is why 'ORDER BY in a subquery' that feeds a GROUP BY is pointless and often removed by the optimiser. If two genres could tie on watch_hours, add a tie-breaker (ORDER BY watch_hours DESC, genre) so the output is deterministic.",
    say: "Without ORDER BY there is no order; I always add one, with a tie-breaker, when order matters.",
    tip: "ORDER BY: the only order guarantee.",
    decode: {
      parts: [{ name: "Sort", share: 100, fields: [
        f("Key", "watch_hours DESC", "Alias usable: SELECT already ran."),
        f("Rows sorted", "2", "After grouping, sorting is nearly free."),
        f("Ties", "none here; add genre as tie-breaker", "Deterministic output makes tests and reports repeatable.")
      ] }],
      raw: "genre    | viewers | watch_hours | rnk\nThriller | 3       | 3.8         | 1\nDrama    | 2       | 2.0         | 2"
    }
  });

  S.push({
    n: 12, from: "sort", to: "result", type: "resp", ms: 1, info: "LIMIT 3 · only 2 rows exist, so 2 come back · LIMIT is a cap, not a promise",
    caption: "LIMIT keeps at most three rows. Only two genres passed HAVING, so you get two. LIMIT never invents rows; it only cuts.",
    why: "Asking for 'top three' and getting two is correct here, and is itself an insight: only two Bengali genres had more than one viewer last week. A report that silently assumes three rows can break.",
    deep: "LIMIT n (PostgreSQL, MySQL, SQLite, Snowflake, DuckDB), TOP n (SQL Server, Fabric Warehouse) and FETCH FIRST n ROWS ONLY (standard) all run last. With ties, LIMIT cuts arbitrarily among equals; FETCH FIRST n ROWS WITH TIES (standard, supported by PostgreSQL 13+ and SQL Server's TOP n WITH TIES) keeps them. LIMIT without ORDER BY returns 'some' n rows: fine for peeking at data, never for an answer. For top-N per group (top three titles in each genre), LIMIT is the wrong tool; you need ROW_NUMBER() OVER (PARTITION BY genre ORDER BY …) and a filter, which is Module 5.",
    say: "LIMIT runs last and is a cap; for top-N per group I use a window function, and I never use LIMIT without ORDER BY for answers.",
    tip: "LIMIT: last, a cap, not a promise.",
    decode: {
      parts: [{ name: "Cut", share: 100, fields: [
        f("Syntax", "LIMIT 3 · TOP (3) in T-SQL", "Same idea, dialect-specific spelling."),
        f("Rows in", "2", ""),
        f("Rows out", "2", "Fewer than asked. Not an error.")
      ] }],
      raw: "genre    | viewers | watch_hours | rnk\nThriller | 3       | 3.8         | 1\nDrama    | 2       | 2.0         | 2\n(2 rows)"
    }
  });

  S.push({
    n: 13, from: "result", to: "editor", type: "resp", ms: 40, info: "2 rows returned · E.G. 0.9 s total · 1.1 GB scanned · plan used pruning + hash join",
    caption: "The two-row result comes back to your editor in under a second. Most of that time went into reading last week's views; everything after GROUP BY took almost nothing.",
    why: "Knowing where time goes stops you optimising the wrong thing. The cost of an analytics query is almost always the scan and the join, not the sort or the LIMIT.",
    deep: "On a columnar cloud warehouse the profile would show roughly 70 to 80 percent of the time in the scan of views, then the join and aggregate (E.G.). Bytes scanned is what Snowflake credits, BigQuery on-demand pricing and Fabric capacity units are most sensitive to, so reading fewer columns and fewer partitions is both faster and cheaper. Drag the Load slider to see the scan dominate as the table grows, and replay 'Function on the date column' to see what losing partition pruning does.",
    say: "Analytics query cost is dominated by bytes scanned and the join; I check the profile before tuning anything.",
    tip: "Cost lives in the scan, not the sort.",
    decode: {
      parts: [{ name: "Profile (E.G.)", share: 100, fields: [
        f("Scan views", "≈ 680 ms", "Dominant cost.", true),
        f("Hash join + aggregate", "≈ 190 ms", "", true),
        f("Window, sort, limit", "< 10 ms", "Two rows.", true),
        f("Bytes scanned", "≈ 1.1 GB", "Of about 57 GB for the full year.", true)
      ] }],
      raw: "Query profile (E.G.)\n  TableScan views      78%   rows 48.1M   bytes 1.1 GB   partitions 7 of 365\n  HashJoin             14%   rows 6.9M\n  Aggregate             7%   groups 11\n  Window/Sort/Limit    <1%   rows 2\nTotal 0.9 s"
    }
  });

  S.push({
    n: 14, from: "editor", to: "analyst", type: "hit", ms: 60000, info: "Reconcile: 9 rows · 477 Bengali minutes · 345 in result + 132 removed by HAVING = 477 ✓ · write the insight",
    caption: "Before pasting the result into the review deck, you reconcile it: do the minutes add up to the known weekly total? Then you write the insight: Thriller leads with 3.8 hours from 3 viewers; Family's 110 minutes came from a single viewer.",
    why: "A query that runs is not a query that is right. A quick reconciliation (row counts and totals before and after each join and filter) catches fan-outs, dropped orphans and wrong date ranges before they reach a meeting.",
    deep: "Reconciliation for this query: Bengali views in the week = 9 rows, 477 minutes (52 + 48 + 95 + 40 + 35 + 110 + 22 + 45 + 30). The result covers Thriller 225 + Drama 120 = 345 minutes; the other 132 minutes (Family 110, Comedy 22) were removed by HAVING, on purpose. Separately, one orphan view (41 minutes) was dropped by the join: worth a data quality ticket. Writing the HAVING rule and the orphan count in the footnote of the slide is what makes the number defensible when the head of content asks 'why is Family not here?'.",
    say: "I reconcile row counts and totals at each step and footnote the rules that removed data, so the number survives questions.",
    tip: "Reconcile before you present.",
    decode: {
      parts: [{ name: "Reconcile", share: 60, fields: [
        f("Bengali minutes, week 46", "477", "All 9 rows after WHERE."),
        f("In result", "345 (Thriller 225 + Drama 120)", ""),
        f("Removed by HAVING", "132 (Family 110, Comedy 22)", "By design: one-viewer genres excluded."),
        f("Dropped by join", "1 orphan view, 41 min", "Its language and genre are unknown. Raise a data quality ticket.")
      ] }, { name: "Insight", share: 40, fields: [
        f("Headline", "Thriller leads: 3.8 h from 3 viewers", ""),
        f("Footnote", "Genres with < 2 viewers excluded (Family: 110 min, 1 viewer)", "Rules that change rankings belong on the slide.")
      ] }],
      raw: "Slide note · Bengali genres, week 46 (9–15 Nov 2026, IST)\n1. Thriller  3.8 h  3 viewers\n2. Drama     2.0 h  2 viewers\nExcluded (fewer than 2 viewers): Family 1.8 h, Comedy 0.4 h\nData note: 1 view (41 min) has an unknown title_id 7 · ticket DQ-112"
    }
  });
})();
