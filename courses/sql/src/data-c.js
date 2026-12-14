/* ===== SQL Module 1 steps 1-7 (part C) ===== */
(function () {
  var S = window.COURSE.modules.m1.steps;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }
  var Q = "SELECT t.genre,\n       COUNT(DISTINCT v.user_id)        AS viewers,\n       ROUND(SUM(v.minutes) / 60.0, 1)  AS watch_hours,\n       RANK() OVER (ORDER BY SUM(v.minutes) DESC) AS rnk\nFROM   views v\nJOIN   titles t ON v.title_id = t.title_id\nWHERE  v.view_date BETWEEN '2026-11-09' AND '2026-11-15'\n  AND  t.language = 'Bengali'\nGROUP BY t.genre\nHAVING COUNT(DISTINCT v.user_id) >= 2\nORDER BY watch_hours DESC\nLIMIT 3;";

  S.push({
    n: 1, from: "analyst", to: "editor", type: "req", at: 0, ms: 90000, info: "Question → query · 'top Bengali genres by watch hours, week 46, ≥ 2 viewers, top 3' · 12 lines",
    caption: "You turn a business question into a query: which Bengali genres got the most watch hours last week, counting only genres at least two people watched, top three.",
    why: "Every part of the question maps to one clause. Writing that map down first (week → WHERE, per genre → GROUP BY, at least two people → HAVING, top three → ORDER BY + LIMIT) is how you avoid putting a condition in the wrong place.",
    deep: "Before typing, pin down three things: the grain of each table (views: one row per viewing session; titles: one row per show), the grain of the answer (one row per genre), and the definitions (watch hours = sum of minutes / 60; viewer = distinct user_id; last week = 9 to 15 November, IST, inclusive). Most wrong queries are right SQL for a vaguely defined question. Note that 'at least two people' is a condition on a group, so it can only be tested after grouping, and 'top three' is a condition on a sorted result.",
    say: "I start by fixing the grain of each table and of the answer, then map each part of the question to a clause.",
    tip: "Question first: map each phrase to a clause.",
    decode: {
      parts: [{ name: "Question → clause", share: 60, fields: [
        f("'Bengali', 'last week'", "WHERE", "Conditions on single rows: a view's date, a title's language. Tested before grouping."),
        f("'per genre'", "GROUP BY t.genre", "The grain of the answer: one output row per genre."),
        f("'at least two people'", "HAVING COUNT(DISTINCT user_id) >= 2", "A condition on a whole group, so it can only be checked after grouping."),
        f("'most watch hours', 'top three'", "ORDER BY watch_hours DESC LIMIT 3", "Sort the finished rows, then cut. Ranking is shown with RANK().")
      ] }, { name: "Grain", share: 40, fields: [
        f("views", "1 row = 1 viewing session", "user_id, title_id, view_date, minutes, device. Many rows per title.", true),
        f("titles", "1 row = 1 show", "title_id is unique here, so joining views to titles is many-to-one and cannot multiply rows.", true),
        f("Answer", "1 row = 1 genre", "Everything else in SELECT must be an aggregate or a GROUP BY column.")
      ] }],
      raw: Q
    }
  });

  S.push({
    n: 2, from: "editor", to: "parser", type: "req", ms: 4, info: "Parse + bind · syntax tree built · names resolved: v.user_id, t.genre … · 0 errors",
    caption: "The engine reads the text, checks the grammar, and confirms that every table and column you named really exists and that you are allowed to read it.",
    why: "Errors like 'column does not exist' or 'invalid column name' come from this stage, before any data is read. Knowing that tells you an error here is about names and order, never about the data.",
    deep: "Parsing turns text into a syntax tree. Binding (name resolution) attaches each name to a real object: v is views, t is titles, t.genre is titles.genre. The binder resolves names according to scope rules that follow the logical order: in WHERE only the FROM tables are in scope, so a SELECT alias like watch_hours is unknown there (PostgreSQL: column \"watch_hours\" does not exist; SQL Server and Fabric Warehouse: Invalid column name 'watch_hours'). It also checks that every non-aggregated SELECT column is in GROUP BY (MySQL with ONLY_FULL_GROUP_BY off and SQLite are lenient and pick an arbitrary value instead, a common source of quiet bugs). Permissions are checked here too.",
    say: "Name and permission errors come from the binder, before any rows are read; it resolves names in the logical order, which is why WHERE cannot see SELECT aliases.",
    tip: "Parse and bind: names checked before data.",
    decode: {
      parts: [{ name: "Parse", share: 40, fields: [
        f("Statement", "SELECT with 1 join, 2 predicates, GROUP BY, HAVING, window, ORDER BY, LIMIT", "The tree the rest of the engine works from."),
        f("Syntax", "OK", "Commas, brackets and keywords in valid positions.")
      ] }, { name: "Bind", share: 60, fields: [
        f("v", "→ reelstream.views", "Aliases in FROM are visible to every later clause."),
        f("t.language", "→ titles.language VARCHAR", "Each column gets its type, which decides which comparisons are legal.", true),
        f("watch_hours", "defined in SELECT", "Only ORDER BY can rely on it in every dialect, because only ORDER BY runs after SELECT."),
        f("GROUP BY check", "t.genre grouped · other columns aggregated", "Strict engines reject a bare v.device in SELECT here.")
      ] }],
      raw: "-- bound tree (simplified)\nLimit(3)\n  Sort(watch_hours DESC)\n    Window(rank() over (order by sum(minutes) desc))\n      Project(genre, viewers, watch_hours)\n        Filter[HAVING](count(distinct user_id) >= 2)\n          Aggregate(group by genre)\n            Filter[WHERE](view_date between … and language = 'Bengali')\n              Join(inner, v.title_id = t.title_id)\n                Scan(views v)  Scan(titles t)"
    }
  });

  S.push({
    n: 3, from: "parser", to: "planner", type: "req", ms: 18, info: "Optimiser picks a physical plan · prune views to 7 date partitions · push language filter into titles scan · hash join",
    caption: "The optimiser now decides how to do the work fastest. It reads only last week's slice of views, filters titles to Bengali before joining, and picks a hash join.",
    why: "The logical order says what the answer is; the physical plan says how to get it. The optimiser is free to move work earlier, as long as the answer is identical. That is why logical order explains results, and the plan explains speed.",
    deep: "A cost-based optimiser estimates row counts from table statistics and chooses among equivalent plans. Predicate pushdown moves the WHERE conditions as close to the scans as possible: the date predicate prunes views to the partitions (or micro-partitions, or columnstore row groups) for 9 to 15 November, and language = 'Bengali' is applied while scanning titles, so the join sees fewer rows. A columnar engine reads only the referenced columns (user_id, title_id, view_date, minutes) and skips device. A hash join builds a hash table on the smaller input (Bengali titles, about 900 rows, E.G.) and probes it with each view row. None of this changes the result, because for an inner join filtering before or after the join is equivalent. It would not be equivalent for a filter on the right side of a LEFT JOIN, which is a Module 2 trap.",
    say: "Logical order defines the result; the optimiser builds a physical plan that pushes filters down and prunes partitions, which is safe because it returns the same rows.",
    tip: "Plan: how, not what. Same answer, less work.",
    predict: { question: "Logically, which clause is evaluated first?",
      options: ["SELECT, because it is written first", "FROM (with its JOINs), because every later clause needs a table to work on", "WHERE, because filtering early is faster"], answer: 1,
      explain: "Logically FROM comes first: nothing else can run until there is a table. Physically the optimiser may apply WHERE conditions during the scan, but that is a speed trick that must not change the answer. SELECT is near the end, which is why its aliases are not visible to WHERE, GROUP BY (in strict dialects) or HAVING." },
    decode: {
      parts: [{ name: "Physical plan", share: 65, fields: [
        f("Scan views", "partitions 2026-11-09 … 2026-11-15 only", "Partition pruning: the other 51 weeks of the year are never read.", true),
        f("Columns read", "user_id, title_id, view_date, minutes", "Columnar storage: unread columns cost nothing. SELECT * would read them all.", true),
        f("Scan titles", "filter language = 'Bengali' during scan", "Predicate pushdown: about 900 of 6,200 titles reach the join.", true),
        f("Join", "Hash join, build on titles", "Hash the small side, stream the big side through it.")
      ] }, { name: "Estimates", share: 35, fields: [
        f("Rows from views", "≈ 48,000,000", "From table statistics. Bad statistics are a top cause of bad plans.", true),
        f("Bytes scanned", "≈ 1.1 GB", "What most cloud warehouses bill or meter on.", true)
      ] }],
      raw: "EXPLAIN (simplified, PostgreSQL-style)\nLimit  (rows=3)\n  -> Sort  (key: watch_hours DESC)\n    -> WindowAgg\n      -> HashAggregate  (group key: t.genre; filter: count(DISTINCT user_id) >= 2)\n        -> Hash Join  (v.title_id = t.title_id)\n          -> Seq Scan on views_2026w46 v   (filter: view_date between …)\n          -> Hash\n            -> Seq Scan on titles t  (filter: language = 'Bengali')"
    }
  });

  S.push({
    n: 4, from: "views", to: "join", type: "req", ms: 380, info: "FROM views v · sample shows all 12 rows (real week ≈ 48M) · 4 columns read",
    caption: "Logically, the first table to exist is views: every viewing session. In the 12-row sample you can see each one: who watched, which title, when, for how many minutes.",
    why: "Always picture the starting table and its grain. Every later count and sum is built from these rows, so if you misjudge what one row means, every number after it is wrong.",
    deep: "Logically FROM produces the whole table; physically, pruning already limited it to last week, so the sample below includes one row (view 111, 16 November) that the logical WHERE will drop later, to show you both views of the same work. View 112 points to title_id 7, which does not exist in titles: an orphan row, as happens in real systems when a title is unpublished or the catalogue feed lags. Note that minutes is an integer here; dividing an integer by 60 in some engines (PostgreSQL, SQL Server) does integer division and silently truncates, which is why the query divides by 60.0.",
    say: "I picture FROM's output first, with its grain: here one row per viewing session.",
    tip: "FROM: the starting table and its grain.",
    decode: {
      parts: [{ name: "views (sample)", share: 100, fields: [
        f("Rows", "12", "One per viewing session. Real table: about 48M a week.", true),
        f("Orphan", "view 112 → title_id 7 (not in titles)", "An inner join will drop it. Worth a data quality check of its own."),
        f("Out of range", "view 111 on 2026-11-16", "Logically still here; WHERE removes it later. Physically, pruning never read it.")
      ] }],
      raw: "view_id | user_id | title_id | view_date  | minutes | device\n101     | 11      | 1        | 2026-11-09 | 52      | TV\n102     | 12      | 1        | 2026-11-10 | 48      | Mobile\n103     | 11      | 2        | 2026-11-11 | 95      | TV\n104     | 13      | 3        | 2026-11-11 | 40      | Mobile\n105     | 14      | 3        | 2026-11-12 | 35      | Web\n106     | 15      | 4        | 2026-11-13 | 110     | TV\n107     | 12      | 5        | 2026-11-13 | 60      | Mobile\n108     | 16      | 6        | 2026-11-14 | 22      | Mobile\n109     | 13      | 3        | 2026-11-14 | 45      | TV\n110     | 17      | 2        | 2026-11-15 | 30      | Mobile\n111     | 11      | 1        | 2026-11-16 | 50      | TV\n112     | 18      | 7        | 2026-11-12 | 41      | Web\n(12 rows)"
    }
  });

  S.push({
    n: 5, from: "titles", to: "join", type: "req", ms: 120, info: "JOIN titles t ON v.title_id = t.title_id · many-to-one · 12 → 11 rows (orphan view 112 dropped)",
    caption: "Each view is matched to its show to pick up genre and language. Eleven views find their show. The orphan view of title 7 finds nothing and silently disappears.",
    why: "A join changes the row count in two ways: an inner join drops rows with no match, and a join to a table with several rows per key multiplies rows. Here titles has one row per title_id, so nothing multiplies; one row is lost.",
    deep: "Logically a join is the cross product of both tables filtered by the ON condition, so the output has one row for every matching pair. Because title_id is unique in titles (it is the primary key), each view matches at most one title: a many-to-one join, safe for sums. If titles had two rows for title 1 (for example one per language version), views of title 1 would appear twice and every SUM would double: the fan-out failure in What breaks. The orphan is dropped silently. Whether that is right is a business decision: for 'watch hours by genre' an unknown genre cannot be placed anyway, but for 'total watch hours' you would use a LEFT JOIN and report the unmatched minutes as 'Unknown'.",
    say: "Before joining I check the key is unique on one side, so the join is many-to-one and cannot fan out, and I decide on purpose whether orphans should be dropped.",
    tip: "JOIN: drops non-matches, multiplies duplicates.",
    predict: { question: "views has 12 rows. title_id is unique in titles, and one view (112) has title_id 7, which is not in titles. How many rows leave the inner join?",
      options: ["12: a join never removes rows", "11: the orphan has no match, so the inner join drops it", "6: one per title"], answer: 1,
      explain: "Each view matches at most one title (unique key), so there is no multiplication, and the one view with no match is dropped. A LEFT JOIN would have kept 12 rows, with NULL genre and language for view 112." },
    decode: {
      parts: [{ name: "Join", share: 55, fields: [
        f("Type", "INNER", "Keeps only matching pairs."),
        f("Key", "title_id, unique in titles", "One side unique means many-to-one: row count can only stay the same or drop."),
        f("Rows out", "11", "12 views minus 1 orphan.")
      ] }, { name: "New columns", share: 45, fields: [
        f("genre, language", "from titles", "Now every view row knows its show's genre and language."),
        f("Dropped", "view 112 (41 minutes)", "Silently. A reconciliation (rows before vs after) would catch it.")
      ] }],
      raw: "view_id | user_id | genre    | language | view_date  | minutes\n101     | 11      | Thriller | Bengali  | 2026-11-09 | 52\n102     | 12      | Thriller | Bengali  | 2026-11-10 | 48\n103     | 11      | Thriller | Bengali  | 2026-11-11 | 95\n104     | 13      | Drama    | Bengali  | 2026-11-11 | 40\n105     | 14      | Drama    | Bengali  | 2026-11-12 | 35\n106     | 15      | Family   | Bengali  | 2026-11-13 | 110\n107     | 12      | Thriller | Hindi    | 2026-11-13 | 60\n108     | 16      | Comedy   | Bengali  | 2026-11-14 | 22\n109     | 13      | Drama    | Bengali  | 2026-11-14 | 45\n110     | 17      | Thriller | Bengali  | 2026-11-15 | 30\n111     | 11      | Thriller | Bengali  | 2026-11-16 | 50\n(11 rows · view 112 gone)"
    }
  });

  S.push({
    n: 6, from: "join", to: "where", type: "write", ms: 30, info: "WHERE view_date 9–15 Nov AND language = 'Bengali' · 11 → 9 rows (drops 107 Hindi, 111 on 16 Nov)",
    caption: "WHERE checks each row on its own and keeps those where the condition is true: the right week and a Bengali title. The Hindi view and the view from Sunday 16 November drop out.",
    why: "WHERE works one row at a time, before any grouping, so it can only use columns that exist on the row: from views and titles. It cannot use totals or SELECT names, because those do not exist yet.",
    deep: "A row passes WHERE only if the predicate is TRUE. If it is FALSE or UNKNOWN (any comparison with NULL, for example language = 'Bengali' when language is NULL), the row is dropped. BETWEEN is inclusive at both ends, which is right here because view_date is a DATE. On a TIMESTAMP column, BETWEEN '2026-11-09' AND '2026-11-15' stops at midnight at the start of the 15th and loses that whole day: the 'between' failure in What breaks. The safe pattern for any time range is a half-open interval: view_ts >= '2026-11-09' AND view_ts < '2026-11-16'.",
    say: "WHERE filters individual rows before grouping, keeps only TRUE (not UNKNOWN), and for time ranges I use a half-open interval.",
    tip: "WHERE: row by row, before grouping.",
    decode: {
      parts: [{ name: "Predicate", share: 50, fields: [
        f("Date", "BETWEEN '2026-11-09' AND '2026-11-15'", "Inclusive both ends. Safe on DATE, unsafe on TIMESTAMP."),
        f("Language", "t.language = 'Bengali'", "Uses a joined column: fine, the join already happened logically."),
        f("Logic", "TRUE keeps · FALSE or UNKNOWN drops", "NULL comparisons are UNKNOWN, so NULL-language rows vanish too.")
      ] }, { name: "Effect", share: 50, fields: [
        f("Dropped", "107 (Hindi), 111 (16 Nov)", "Two rows, for two different reasons."),
        f("Rows out", "9", "These are the only rows any count or sum will see.")
      ] }],
      raw: "view_id | user_id | genre    | minutes\n101     | 11      | Thriller | 52\n102     | 12      | Thriller | 48\n103     | 11      | Thriller | 95\n104     | 13      | Drama    | 40\n105     | 14      | Drama    | 35\n106     | 15      | Family   | 110\n108     | 16      | Comedy   | 22\n109     | 13      | Drama    | 45\n110     | 17      | Thriller | 30\n(9 rows)"
    }
  });

  S.push({
    n: 7, from: "where", to: "group", type: "write", ms: 160, info: "GROUP BY t.genre · 9 rows → 4 groups · per group: views, distinct users, minutes",
    caption: "The nine surviving rows are sorted into piles, one per genre: Thriller, Drama, Family, Comedy. From now on each pile is one row, and you can only ask about the pile as a whole.",
    why: "GROUP BY changes the grain of the table from one row per view to one row per genre. After it, individual columns like minutes or user_id no longer exist on their own; only the grouping key and aggregates of the pile do.",
    deep: "Grouping collapses every set of rows with the same key into one output row and computes aggregate functions over each set. COUNT(*) counts rows in the pile (Thriller: 4 views), COUNT(DISTINCT v.user_id) counts different people (Thriller: users 11, 12, 17 = 3, because user 11 watched twice), SUM(v.minutes) adds minutes (Thriller: 52 + 48 + 95 + 30 = 225). Aggregates ignore NULLs, except COUNT(*). Logically, HAVING, SELECT, window functions and ORDER BY can only see the grouping columns and aggregates from here on, which is exactly why strict databases reject a non-aggregated column that is not in GROUP BY. In a real engine this is usually a hash aggregate, the most expensive step after the scan and join.",
    say: "GROUP BY changes the grain: after it, each row is a group, and only the grouping keys and aggregates exist.",
    tip: "GROUP BY: new grain, one row per key.",
    decode: {
      parts: [{ name: "Groups", share: 60, fields: [
        f("Thriller", "4 views · 3 users · 225 min", "User 11 watched two Thrillers, so 4 views but 3 distinct viewers."),
        f("Drama", "3 views · 2 users · 120 min", "User 13 watched twice."),
        f("Family", "1 view · 1 user · 110 min", "One long session."),
        f("Comedy", "1 view · 1 user · 22 min", "")
      ] }, { name: "Rules now", share: 40, fields: [
        f("Allowed later", "genre, COUNT, SUM, AVG, MIN, MAX …", "Grouping keys and aggregates only."),
        f("Not allowed", "bare v.minutes, v.device", "Which of the pile's values would it be? Strict engines refuse to guess.")
      ] }],
      raw: "genre    | views_n | viewers | minutes\nComedy   | 1       | 1       | 22\nDrama    | 3       | 2       | 120\nFamily   | 1       | 1       | 110\nThriller | 4       | 3       | 225\n(4 rows · order not guaranteed until ORDER BY)"
    }
  });
})();
