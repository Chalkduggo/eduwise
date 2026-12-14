/* ===== SQL Module 1: failures, practice, mistakes, interview (part E) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  M.failures = [
    { id: "none", label: "Healthy (the query as written)", note: "" },
    { id: "fanout", label: "Fan-out: a ratings join added before SUM", killNodes: ["join"],
      note: "A colleague wants average stars next to watch hours, so they add JOIN ratings r ON r.title_id = t.title_id to the same query. ratings has one row per rating, several per title. The query runs, returns two tidy rows, and is wrong.",
      fix: "Fix: never join a second 'many' table into a query that sums the first. Aggregate each table to the answer's grain first, then join the summaries: WITH w AS (SELECT genre, SUM(minutes) … GROUP BY genre), r AS (SELECT genre, AVG(stars) … GROUP BY genre) SELECT … FROM w LEFT JOIN r USING (genre). And reconcile: total minutes after the join must equal total minutes before it.",
      patch: {
        5: { type: "fail", ms: 210, info: "JOIN titles, then JOIN ratings (2, 1 and 3 rows per title) · 12 → 17 rows · each view copied once per rating",
             caption: "Each view now matches every rating of its title. Byomkesh Returns has 2 ratings, so its views appear twice; Durga Pujo Diaries has 3, so its views appear three times. Titles with no ratings vanish.",
             why: "Joining to a table with many rows per key multiplies rows. That is correct for a join and wrong for your sum, because the sum now counts each view's minutes once per rating.",
             decode: { parts: [{ name: "Fan-out", share: 100, fields: [
               f("Byomkesh Returns (title 1)", "3 views × 2 ratings = 6 rows", "Every one of its views is now counted twice."),
               f("Kolkata Nights (title 2)", "2 views × 1 rating = 2 rows", "Unchanged, which is why the bug hides."),
               f("Durga Pujo Diaries (title 3)", "3 views × 3 ratings = 9 rows", "Tripled."),
               f("Family, Comedy, Hindi titles", "no ratings → dropped", "The inner join also removes unrated titles.")] }],
               raw: "views ⋈ titles ⋈ ratings\n12 view rows → 17 joined rows\nrows per title_id: 1→6, 2→2, 3→9, 4→0, 5→0, 6→0" } },
        6: { type: "fail", ms: 40, info: "WHERE week 46 + Bengali · 17 → 15 rows (view 111's two copies drop)",
             caption: "The filter works exactly as before, on the inflated rows. Fifteen remain.", why: "Nothing in WHERE can see that rows were duplicated." },
        7: { type: "fail", ms: 170, info: "GROUP BY genre · Thriller 6 rows, 3 users, 325 min · Drama 9 rows, 2 users, 360 min",
             caption: "Grouping produces two genres. Distinct viewer counts look right (3 and 2), but the minutes are inflated: Thriller 325 instead of 225, Drama 360 instead of 120.",
             why: "COUNT(DISTINCT) is immune to duplicates, SUM is not. A correct-looking count next to a wrong sum is the classic fan-out signature." },
        9: { type: "fail", ms: 2, info: "watch_hours: Thriller 325/60.0 = 5.4 · Drama 360/60.0 = 6.0 (true values 3.8 and 2.0)",
             caption: "Watch hours come out as 5.4 for Thriller and 6.0 for Drama. Drama has tripled.", why: "The error is proportional to the number of ratings per title, so it also distorts the ranking." },
        10: { type: "fail", ms: 3, info: "RANK: Drama 1, Thriller 2 · the ranking has flipped",
              caption: "Drama is now ranked first, because its title happens to have the most ratings.", why: "A fan-out does not just inflate numbers; it reorders them by an unrelated variable." },
        14: { type: "fail", ms: 60000, info: "Reconcile fails: 685 minutes in the result vs 477 Bengali minutes in views · fan-out found",
              caption: "Your reconciliation catches it: the result holds 685 minutes, but views only had 477 Bengali minutes that week. You split the query into two aggregates and join the summaries.",
              why: "A total that grows through a join is the fastest fan-out test there is. Without it, Drama would have been announced as the top genre." }
      } },
    { id: "alias", label: "Alias in WHERE: AND watch_hours > 1", killNodes: ["parser"],
      note: "You want only genres with more than an hour, so you add AND watch_hours > 1 to the WHERE clause. On PostgreSQL, SQL Server or the Fabric Warehouse the query fails at once.",
      fix: "Fix: a condition on an aggregate goes in HAVING, written out in full: HAVING COUNT(DISTINCT v.user_id) >= 2 AND SUM(v.minutes) / 60.0 > 1. Or compute the aggregates in a CTE and filter the CTE's named column in the outer query, which reads better when conditions pile up.",
      patch: {
        2: { type: "fail", ms: 3, info: "ERROR: column \"watch_hours\" does not exist (PostgreSQL) · Invalid column name 'watch_hours' (T-SQL)",
             caption: "The binder stops the query before any data is read. In WHERE's scope, only views and titles columns exist; watch_hours will not be born until SELECT.",
             why: "Two problems in one: the alias does not exist yet, and even written out as SUM(…), an aggregate cannot be used in WHERE, which runs before grouping.",
             decode: { parts: [{ name: "Binder", share: 100, fields: [
               f("Clause", "WHERE", "Scope: FROM tables only."),
               f("Name", "watch_hours", "Defined in SELECT, which runs later."),
               f("Lenient engines", "SQLite and Snowflake accept the alias", "Snowflake evaluates it as an expression; SQLite does too here, because watch_hours names a row-level expression in the lab. With an aggregate behind it, both still fail. Portable code never relies on it."),
               f("Fix", "HAVING SUM(v.minutes) / 60.0 > 1", "")] }],
               raw: "ERROR:  column \"watch_hours\" does not exist\nLINE 8:   AND watch_hours > 1\n              ^" } },
        3: null, 4: null, 5: null, 6: null, 7: null, 8: null, 9: null, 10: null, 11: null, 12: null, 13: null,
        14: { type: "hit", ms: 30000, info: "You move the condition to HAVING · query runs · Thriller 3.8, Drama 2.0 both pass",
              caption: "You move the condition into HAVING as SUM(v.minutes) / 60.0 > 1 and rerun. Both genres pass, the answer is unchanged.",
              why: "Errors from the binder are cheap: nothing ran, nothing was billed, and the message names the exact problem. Silent wrong answers are the expensive kind." }
      } },
    { id: "between", label: "BETWEEN on a timestamp column", killNodes: ["where"],
      note: "In the production table the column is view_ts TIMESTAMP, not a DATE. The same BETWEEN '2026-11-09' AND '2026-11-15' now means up to 2026-11-15 00:00:00. View 110 started at 21:40 on Saturday the 15th, prime time.",
      fix: "Fix: for any time range use a half-open interval on the raw column: view_ts >= '2026-11-09' AND view_ts < '2026-11-16'. It is correct for DATE, TIMESTAMP and any precision, and it stays sargable (partition pruning still works). Also decide the time zone: a week in IST is not a week in UTC (Module 6).",
      patch: {
        6: { type: "fail", ms: 30, info: "view_ts BETWEEN '2026-11-09' AND '2026-11-15' · ends 15 Nov 00:00 · 11 → 8 rows · view 110 (15 Nov 21:40) lost",
             caption: "WHERE drops the Hindi view and the Sunday view as before, but also view 110 from Saturday night: the string '2026-11-15' became midnight at the start of the day.",
             why: "A date literal compared with a timestamp is converted to midnight. The last day of every range loses everything after 00:00, and for an OTT platform that is the evening peak." },
        7: { type: "fail", ms: 160, info: "GROUP BY · Thriller 3 views, 2 users, 195 min · Drama 3, 2, 120 · Family, Comedy as before",
             caption: "Thriller now has 195 minutes and only 2 viewers. It still passes HAVING, so nothing looks odd.", why: "The bug only moves numbers, it does not break anything visible." },
        9: { type: "fail", ms: 2, info: "watch_hours: Thriller 195/60.0 = 3.3 (true 3.8) · Drama 2.0",
             caption: "Thriller shows 3.3 hours instead of 3.8: 13 percent low, for a reason nobody will guess from the result.", why: "Plausible wrong numbers are the dangerous ones." },
        14: { type: "fail", ms: 60000, info: "Reconcile vs the daily dashboard: 447 vs 477 Bengali minutes · 30 min missing, all on 15 Nov",
              caption: "Your reconciliation against the daily dashboard is 30 minutes short, all from Saturday. You switch to a half-open range and the numbers match.",
              why: "When a total is short and the missing rows cluster on the last day of the range, suspect BETWEEN on a timestamp." }
      } },
    { id: "nonsarg", label: "Function on the date column (no pruning)", killNodes: ["views"],
      note: "You rewrite the date filter as WHERE EXTRACT(YEAR FROM view_ts) = 2026 AND EXTRACT(WEEK FROM view_ts) = 46. The answer is the same. The plan is not: on most engines the pruner cannot see through a function wrapped around the column, so every partition is read.",
      fix: "Fix: keep filtered columns bare and put the computation on the constant side: view_ts >= DATE '2026-11-09' AND view_ts < DATE '2026-11-16'. A predicate the engine can use to skip data is called sargable. Also, ISO week numbers differ between engines (EXTRACT(WEEK) in PostgreSQL is ISO, DATEPART(week) in SQL Server is not), another reason to avoid them in filters.",
      patch: {
        3: { type: "fail", ms: 22, info: "Optimiser: predicate wraps view_ts in EXTRACT() · cannot prune · plan scans all 52 weekly partitions",
             caption: "The optimiser cannot turn 'week number of view_ts is 46' into a range of partitions, so it plans to read the whole year.",
             why: "Partition pruning and index seeks need a predicate on the bare column compared with constants. A function on the column hides the range." },
        4: { type: "fail", ms: 34000, info: "FROM views · ≈ 2.5B rows, ≈ 57 GB scanned · then filtered down to the same 48M",
             caption: "The scan reads a year of viewing to keep one week. The rows that reach the join are exactly the same as before.", why: "The result is identical; the cost is about fifty times higher, every time the report refreshes." },
        13: { type: "fail", ms: 40, info: "Same 2 rows · ≈ 41 s instead of 0.9 s · ≈ 57 GB scanned instead of 1.1 GB",
              caption: "The same two rows arrive after about 41 seconds. On a pay-per-scan warehouse, the bill is about fifty times higher too.",
              why: "Performance bugs do not show in the result. You only see them in the query profile, or the invoice." }
      } }
  ];

  M.practice = [
    { level: "Easy", task: "Put these clauses in logical (evaluation) order: ORDER BY, SELECT, HAVING, FROM, LIMIT, WHERE, GROUP BY, window functions, JOIN.",
      hint1: "Start with whatever produces the first table.", hint2: "Windows come after SELECT's plain expressions but before ORDER BY.",
      solution: "FROM → JOIN → WHERE → GROUP BY → HAVING → SELECT → window functions → (DISTINCT) → ORDER BY → LIMIT.",
      why: "Every 'why does this error' question in this module is answered by this one line." },
    { level: "Easy", task: "For each condition, say whether it belongs in WHERE or HAVING:\n(a) device = 'TV'\n(b) SUM(minutes) > 600\n(c) view_date >= '2026-11-01'\n(d) COUNT(*) > 10\n(e) genre <> 'Comedy' (genre is the GROUP BY key)",
      hint1: "Does the condition need more than one row to be answered?", hint2: "(e) could go in either. Which is better, and why?",
      solution: "(a) WHERE. (b) HAVING. (c) WHERE. (d) HAVING. (e) Either works because genre is a grouping key, but WHERE is better: it drops rows before the expensive grouping and it is where readers expect row conditions.",
      why: "Aggregates need HAVING; everything else should be in WHERE." },
    { level: "Medium", task: "Without running anything, give the row count after each clause for this query on the Module 1 sample (12 views, 6 titles, view 112 is an orphan):\nSELECT t.language, COUNT(*) FROM views v LEFT JOIN titles t ON v.title_id = t.title_id WHERE v.minutes >= 40 GROUP BY t.language;",
      hint1: "A LEFT JOIN keeps every view, even the orphan, with NULL language.", hint2: "Count views with minutes >= 40, including the orphan (41 min). Then count distinct languages, remembering NULL is its own group.",
      solution: "FROM + LEFT JOIN: 12 rows (orphan kept, language NULL). WHERE minutes >= 40: drops 105 (35), 108 (22) and 110 (30) → 9 rows. GROUP BY language: Bengali (101, 102, 103, 104, 106, 109, 111 = 7), Hindi (107 = 1), NULL (112 = 1) → 3 groups.",
      why: "GROUP BY treats NULL as one group. Predicting counts like this is the skill interviewers test when they hand you a query and ask what it returns." },
    { level: "Medium", task: "Rewrite this so it runs on PostgreSQL or the Fabric Warehouse, without changing its meaning:\nSELECT genre, SUM(minutes)/60.0 AS hrs FROM v WHERE hrs > 2 GROUP BY genre ORDER BY hrs DESC;",
      hint1: "Which clause can test an aggregate?", hint2: "Which clause may keep using the alias?",
      solution: "SELECT genre, SUM(minutes) / 60.0 AS hrs FROM v GROUP BY genre HAVING SUM(minutes) / 60.0 > 2 ORDER BY hrs DESC;\nOr: WITH g AS (SELECT genre, SUM(minutes) / 60.0 AS hrs FROM v GROUP BY genre) SELECT * FROM g WHERE hrs > 2 ORDER BY hrs DESC;",
      why: "Both are portable. The CTE version scales better when there are several derived conditions." },
    { level: "Interview", task: "Interviewer: 'Walk me through what happens when this query runs', pointing at the Module 1 query. Answer in under a minute.",
      hint1: "Two layers: logical order (what the answer is) and physical plan (how it is computed).", hint2: "Mention the grain change at GROUP BY and one thing the optimiser does.",
      solution: "The text is parsed and names are bound, which is where alias or missing-column errors come from. Logically FROM and the join build one row per view with its genre and language; WHERE keeps last week's Bengali rows; GROUP BY changes the grain to one row per genre with counts and sums; HAVING drops genres with fewer than two viewers; SELECT computes and names the output columns; RANK runs over those rows; ORDER BY sorts and LIMIT cuts. Physically the optimiser prunes views to last week's partitions, pushes the language filter into the titles scan and uses a hash join, which changes speed but not the result.",
      why: "Two layers, the grain change and one concrete optimisation: that is a strong answer." },
    { level: "Debug", task: "A dashboard tile says 'Total watch hours last week: 12,480'. The finance team's number is 9,360. The tile's SQL joins views to titles to episodes (one row per episode of each title) to filter on titles that have at least one episode released this year. Find the bug and fix it.",
      hint1: "What is the grain of episodes relative to titles?", hint2: "12,480 / 9,360 ≈ 1.33. What would cause an average multiplication like that?",
      solution: "Joining titles to episodes is one-to-many, so each view is repeated once per matching episode: a fan-out that inflates SUM(minutes). Fix: filter with a semi-join instead of a join: WHERE EXISTS (SELECT 1 FROM episodes e WHERE e.title_id = t.title_id AND e.release_year = 2026). EXISTS checks for a match without multiplying rows. Then reconcile against views alone.",
      why: "Joining to filter is the most common source of fan-out. EXISTS (semi-join) is the tool for 'has at least one'." },
    { level: "Mini-project", task: "Mini-project 1 · Take one real query you use at work (remove anything confidential). Annotate it with: the grain of every table, the logical order with the expected row count after each clause, every join's cardinality (one-to-one, many-to-one, one-to-many), and one reconciliation check you would run. Paste it to me in chat.",
      hint1: "Grain first: one row per what, for every table and for the output.", hint2: "For each join, write the key and whether it is unique on either side.",
      solution: "A strong annotation states each table's grain and key, marks every join's cardinality and justifies why it cannot fan out (or how it is protected), gives approximate row counts after each clause, and ends with a reconciliation such as 'SUM(minutes) after the joins equals SUM(minutes) from views alone for the same filter'.",
      why: "This is how senior analysts review each other's SQL, and it turns your daily queries into interview stories." }
  ];

  M.mistakes = [
    { m: "Reading SQL top to bottom and expecting it to run that way.", fix: "Read it in logical order: FROM, JOIN, WHERE, GROUP BY, HAVING, SELECT, window, ORDER BY, LIMIT." },
    { m: "Using a SELECT alias or an aggregate in WHERE.", fix: "Aggregates go in HAVING; for reuse, compute in a CTE and filter outside." },
    { m: "Joining a second 'many' table into a query that sums the first.", fix: "Aggregate each table to the answer's grain first, then join the summaries; or use EXISTS to filter." },
    { m: "Hiding a fan-out with COUNT(DISTINCT) or DISTINCT.", fix: "If you need DISTINCT to make numbers look right, the join is wrong. Fix the grain." },
    { m: "BETWEEN on timestamps.", fix: "Half-open ranges: >= start AND < day after end." },
    { m: "Wrapping filtered columns in functions (YEAR(ts) = 2026, CAST(ts AS DATE) = …).", fix: "Keep the column bare and move the work to the constants, so pruning and indexes work." },
    { m: "LIMIT without ORDER BY, or ORDER BY without a tie-breaker.", fix: "Always order explicitly, and add a unique column as the last sort key." },
    { m: "Integer division when converting units (SUM(minutes) / 60).", fix: "Divide by 60.0 or CAST to decimal; round only for display." }
  ];

  M.daily = [
    { p: "Two dashboards show different watch hours for the same week.", fix: "Compare their SQL clause by clause in logical order: date range (BETWEEN on timestamps? IST vs UTC?), join cardinality (fan-out?), and filters in ON vs WHERE. Reconcile both against views alone." },
    { p: "A weekly report query got 10 times slower after someone 'tidied' it.", fix: "Look for functions wrapped around partition or index columns in WHERE, and SELECT * on a wide columnar table. Check the profile's bytes scanned before and after." },
    { p: "A stakeholder asks why their favourite genre is missing from a top-five list.", fix: "Check HAVING and WHERE rules that remove groups, and put those rules in the slide's footnote. Missing is often correct, but must be explainable." }
  ];

  M.spoken60 = "When I read or write a query I think in its logical order, because the engine does not run it top to bottom. FROM and the joins build one table, and before joining I check each table's grain so I know whether a join can drop rows or multiply them. WHERE filters single rows, so it can only use columns from those tables. GROUP BY changes the grain to one row per group, and from then on only the keys and aggregates exist, which is why conditions on totals go in HAVING. SELECT runs after that, so its aliases are only safely usable in ORDER BY, and window functions run after SELECT, so I filter on them in an outer query or with QUALIFY. ORDER BY gives the only guaranteed order, and LIMIT runs last. Separately, the optimiser builds a physical plan that prunes partitions, pushes filters into scans and picks join algorithms, which changes speed but never the answer. And I never trust a result until I have reconciled row counts and totals across the joins.";

  M.interview = [
    { q: "What is the logical order of execution of a SQL SELECT statement, and why does it matter?",
      a: "FROM and JOINs first, then WHERE, GROUP BY, HAVING, SELECT, window functions, DISTINCT, ORDER BY, and finally LIMIT or TOP. It matters because it explains behaviour: WHERE cannot see SELECT aliases or aggregates because it runs before both, HAVING exists because filtering on aggregates must happen after grouping, ORDER BY can use aliases because it runs after SELECT, and window results must be filtered in an outer query. It is a logical model: the optimiser may physically reorder work, for example pushing filters into scans, as long as the result is identical.",
      followUp: "If the optimiser can reorder things, why does the logical order still matter? (Because it defines the result. Physical reordering is only allowed when it cannot change that result, which is also why a filter on the right side of a LEFT JOIN cannot simply be moved.)",
      trap: "Trap: 'SQL runs in the order you write it' or 'SELECT runs first because it is first'." },
    { q: "What is the difference between WHERE and HAVING?",
      a: "WHERE filters individual rows before grouping, so it can use any column from the FROM tables but no aggregates. HAVING filters groups after GROUP BY, so it can use aggregates like COUNT or SUM. If a condition does not need an aggregate, I put it in WHERE even if HAVING would accept it, because it filters earlier and is clearer. Without GROUP BY, HAVING treats the whole result as one group.",
      followUp: "Can you use HAVING without GROUP BY? (Yes: SELECT COUNT(*) FROM views HAVING COUNT(*) > 100 returns one row or none.)" },
    { q: "Your revenue total doubled after you added a join. What happened and how do you fix it?",
      a: "Almost certainly a fan-out: I joined to a table that has more than one row per key, so each original row was repeated once per match and the SUM counted it multiple times. I would check the grain of the joined table, for example with SELECT key, COUNT(*) … GROUP BY key HAVING COUNT(*) > 1. The fix depends on why I joined: if only to filter, use EXISTS, a semi-join; if I need columns from it, aggregate it to the right grain first and then join; or pick one row per key with ROW_NUMBER. I would not fix it with DISTINCT, which hides the symptom in counts but not in sums.",
      followUp: "How would you prevent it in a pipeline? (Uniqueness tests on join keys, for example dbt's unique test, and a reconciliation check that totals before and after the join match.)",
      trap: "Trap: 'Add DISTINCT.' It can remove legitimate duplicate rows and does not fix SUM." },
    { q: "Why does WHERE with a function on a date column make a query slow?",
      a: "Because the engine can only skip data, through partition pruning, zone maps or index seeks, when the predicate compares the bare column with constants. YEAR(ts) = 2026 or CAST(ts AS DATE) = … hides the range from the optimiser, so it reads everything and computes the function per row. The fix is a sargable range on the raw column: ts >= '2026-01-01' AND ts < '2027-01-01'. Some engines can see through specific casts, but writing it sargably is portable and safe.",
      followUp: "What does sargable stand for? (Search ARGument ABLE: a predicate the engine can use to seek or skip rather than scan.)" },
    { q: "How do you get the top three titles by watch time in each genre?",
      a: "LIMIT only cuts the whole result, so it cannot do per-group top-N. I would rank within each genre with a window function and filter outside: WITH r AS (SELECT genre, title, SUM(minutes) AS m, ROW_NUMBER() OVER (PARTITION BY genre ORDER BY SUM(minutes) DESC, title) AS rn FROM … GROUP BY genre, title) SELECT * FROM r WHERE rn <= 3. I would choose RANK instead of ROW_NUMBER if ties should all be shown, and say which I chose. In Snowflake, BigQuery or Databricks I could use QUALIFY rn <= 3 instead of the outer query.",
      followUp: "Why can't you put rn <= 3 in the same query's WHERE? (WHERE runs before window functions are computed.)" },
    { q: "What is the difference between a logical and a physical query plan?",
      a: "The logical plan is the relational algebra the query means: scan, join, filter, aggregate, project, sort, limit, in the logical order. The physical plan is how the engine actually executes it: which access paths (full scan, index seek, pruned partitions), which join algorithms (hash, merge, nested loop), the join order, parallelism and where filters are applied. The optimiser picks the physical plan from many equivalent ones using cost estimates based on statistics. I read physical plans with EXPLAIN or the query profile when something is slow.",
      followUp: "What is a common reason for a bad physical plan? (Stale or missing statistics, so row estimates are wrong and the optimiser picks the wrong join order or algorithm.)" }
  ];
})();
