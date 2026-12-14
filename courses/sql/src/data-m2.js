/* ===== SQL Module 2: Joins without surprises ===== */
(function () {
  var C = window.COURSE;
  var R = C.roadmap.filter(function (r) { return r.id === "m2"; })[0]; if (R) R.status = "active";
  C.roadmap.filter(function (r) { return r.id === "m1"; }).forEach(function (r) { r.status = "done"; });
  var rows = {
    users: "user_id | name     | city     | referred_by\n11      | Anika    | Kolkata  | NULL\n12      | Bimal    | Howrah   | 11\n13      | Chaitali | Kolkata  | 11\n14      | Debu     | Siliguri | NULL\n15      | Esha     | Kolkata  | NULL\n16      | Faruk    | Durgapur | 12\n17      | Gita     | Kolkata  | NULL\n(7 rows, one per user)",
    subs: "sub_id | user_id | plan          | status\n1      | 11      | Premium       | active\n2      | 12      | Mobile        | active\n3      | 13      | Mobile        | active\n4      | 13      | Sports add-on | active\n5      | 15      | Mobile        | active\n6      | 99      | Premium       | active   <- user 99 does not exist\n7      | NULL    | Premium       | unclaimed <- gift card, no user yet\n(7 rows, one per subscription)"
  };
  function S(n, from, to, type, ms, info, caption, why, deep, say, tip, decode) {
    var o = { n: n, from: from, to: to, type: type, ms: ms, info: info, caption: caption, why: why, deep: deep, say: say, tip: tip };
    if (decode) o.decode = decode;
    return o;
  }
  function D(parts, raw) { return { parts: parts, raw: raw }; }
  function F(k, v, note) { return { k: k, v: v, note: note, example: false }; }

  C.modules.m2 = {
    id: "m2",
    label: "Module 2",
    duration: "about 40 minutes plus a 20-minute lab",
    title: "Joins without surprises",
    subtitle: "One retention question across users, subscriptions, views and titles, followed through inner, left, full, semi and anti joins, with the row count and the grain at every step",
    scenario: "Tuesday, 10:15, Kolkata. The retention manager at ReelStream, an example OTT platform, asks one question before the 12:00 meeting: for the 9 to 15 November week, which users have an active subscription but watched no Bengali content (churn risk), and which users watched Bengali content without any subscription (people to convert)? Four small tables are involved: users (7 people), subscriptions (7 rows, because one person can hold several), views (7 viewing sessions) and titles (4 shows). Each join type answers a different part of the question, and each one has a way to lose, multiply or silently ignore rows. You follow the question through them one at a time, counting rows after every join.",
    fits: "Module 1 gave you the pipeline and said a join is the first box. This module opens that box. Module 3 (aggregation and NULLs) leans on the grain ideas here, Module 4 (subqueries and CTEs) is how you write the 'aggregate first, then join' fix cleanly, Module 5 uses self-joins as the slow cousin of window functions, and Module 7 shows how the engine picks a join algorithm.",
    whyDefault: "Most wrong numbers in real dashboards are join bugs, not syntax bugs: the query runs, the table looks tidy, and the sum is 13% too high or a segment is missing. If you can state the grain of both sides before you join, and count rows after, you catch nearly all of them.",
    goal: [
      "State the grain of a table (one row is one what) and check it with COUNT(*) against COUNT(DISTINCT key) before joining",
      "Choose between inner, left, full, semi (EXISTS) and anti (NOT EXISTS) joins for a business question, and predict the row count each returns",
      "Spot the three classic traps: a LEFT JOIN turned inner by a WHERE, NOT IN with a NULL, and fan-out that inflates SUM",
      "Fix a fan-out by aggregating to the right grain first, and prove the fix with a reconciliation"
    ],
    essential: [
      ["Essential", "Before any join, say the grain of each side: users is one row per user, subscriptions is one row per subscription, so one user can match many rows"],
      ["Essential", "INNER keeps matches only. LEFT keeps every left row, with NULLs where nothing matched. FULL keeps both sides' unmatched rows too"],
      ["Essential", "A condition on the right table of a LEFT JOIN belongs in ON. In WHERE it removes the NULL rows and turns the join into an inner join"],
      ["Essential", "Joining to a 'many' table multiplies rows. Sums multiply with them; COUNT(DISTINCT) does not. Aggregate to the answer's grain first, then join"],
      ["Essential", "To ask 'does a match exist?' use EXISTS (semi) and NOT EXISTS (anti). They never multiply rows"],
      ["Good to know", "NOT IN returns nothing if the subquery list contains a single NULL, because x <> NULL is UNKNOWN. Prefer NOT EXISTS"],
      ["Good to know", "A self-join is an ordinary join of a table to itself with two aliases; use it for 'who referred whom' or 'manager of'"],
      ["Optional now", "CROSS JOIN, LATERAL joins, and the physical join algorithms (hash, merge, nested loop) come in Module 7"]
    ],
    preCheck: [
      { q: "users has 7 rows. subscriptions has 7 rows, and user 13 appears twice. What does users INNER JOIN subscriptions ON user_id return for user 13?",
        options: ["One row", "Two rows, one per matching subscription", "No rows, because the match is ambiguous"], answer: 1,
        explain: "A join returns one output row for every pair of matching rows. Two subscriptions match user 13, so user 13 appears twice. If you then SUM a column from users, that user's value is counted twice." },
      { q: "You write users LEFT JOIN subscriptions s ON s.user_id = users.user_id WHERE s.status = 'active'. Users with no subscription are missing from the result. Why?",
        options: ["LEFT JOIN never keeps unmatched rows", "WHERE runs after the join; unmatched users have s.status = NULL, which is UNKNOWN, so they are dropped", "status is a reserved word"], answer: 1,
        explain: "The LEFT JOIN did keep them, with NULLs. Then WHERE s.status = 'active' removed every row whose status is NULL. Put the condition in the ON clause to keep them." },
      { q: "SELECT * FROM users WHERE user_id NOT IN (SELECT user_id FROM subscriptions) returns no rows, yet 3 users have no subscription. What is the most likely cause?",
        options: ["The subquery list contains a NULL user_id", "NOT IN needs an ORDER BY", "The users table is empty"], answer: 0,
        explain: "If the list contains NULL, then user_id <> NULL is UNKNOWN for every user, so no row passes. Use NOT EXISTS, or filter the NULLs out of the subquery." }
    ],
    analogy: {
      text: "Joins are like a seating chart at a wedding. The guest list (users) and the table assignments (subscriptions) are two sheets. An inner join prints only guests who have a table. A left join prints every guest and leaves the table blank for those without one. A full join also prints tables that have no guest on the list. EXISTS asks 'does this guest have any table?' and prints the guest once. The surprise is that a guest with two table cards appears twice on a list that you then use to count plates.",
      breaksWhen: "A wedding list is read by a person who notices the repeat. A database does exactly what the join says and will happily double the plates. And a seating chart has no NULL: in SQL, a blank is not equal to another blank, which is why NOT IN and joins on nullable keys behave in ways a human would not expect."
    },
    overview: {
      simple: "A join puts two tables side by side by matching a key. The question to ask every time is: how many rows on the right match one row on the left? If the answer can be zero, an inner join will drop the row. If it can be more than one, the row will be repeated. Left, full, semi and anti joins are just different choices about what to do with the zero and the many.",
      detailed: "A join is a filtered cross product: every left row is paired with every right row, and the ON predicate keeps the pairs where it is TRUE. INNER keeps those pairs. LEFT adds back every left row that found no pair, padded with NULLs; RIGHT mirrors it; FULL adds back both sides' unmatched rows. Because a NULL key compares as UNKNOWN, rows with a NULL key never match in an equality join, even to another NULL. Semi and anti joins (EXISTS, NOT EXISTS, or IN and NOT IN with care) filter the left table by the existence of a match and never add right-hand columns, so they cannot multiply rows. A join's output row count is the sum over keys of (left rows with the key) times (right rows with the key), so duplicates on both sides multiply. The grain of the output is the grain of the finest side if keys are unique on the other, and a many-to-many mix of both otherwise.",
      interview: "Say 'what is the grain of each side, and what happens to unmatched and duplicated keys?' before you write a join. Know the five join shapes and give the row count each returns on a tiny example. Explain why a WHERE on the right table makes a LEFT JOIN inner, why NOT IN fails with NULLs, and the fix for fan-out (aggregate first). Mention the reconciliation habit: the total after the join must equal the total before it."
    },
    tradeoffs: [
      "JOIN vs EXISTS for filtering: a join gives you the right-hand columns but can multiply rows; EXISTS only filters and never multiplies. If you do not need columns from the other table, use EXISTS",
      "NOT IN vs NOT EXISTS vs LEFT JOIN ... IS NULL: NOT EXISTS is safest with NULLs and usually as fast as the others; LEFT JOIN with IS NULL is fine when the key is not nullable; NOT IN is only safe if the list can never contain NULL",
      "Aggregate then join vs join then aggregate: aggregating first gives the right grain and a smaller join, joining first is shorter to write and is where fan-out lives",
      "COUNT(DISTINCT) to hide duplicates vs fixing the join: DISTINCT counts survive a fan-out but SUMs do not, so the report looks right until someone adds a revenue column",
      "FULL JOIN vs UNION of two LEFT JOINs: FULL is clearer where supported; SQLite and MySQL older versions need the UNION form"
    ],
    facts: {
      problem: "Real questions need facts from several tables. Joins combine them, but each join has a rule for rows with no partner and rows with several partners, and getting that rule wrong changes the answer without any error.",
      useWhen: "Any time you attach a dimension (plan, genre, city) to a fact (views, payments), compare two systems' lists (billing vs access), find the missing (users without a plan) or find the duplicates. Think 'grain, orphans, duplicates' before writing ON.",
      avoidWhen: "Do not use a join just to filter (use EXISTS), do not join two fact tables to each other directly (aggregate each to a shared grain first), and do not trust a join on a nullable or non-unique key without checking both.",
      numbers: "E.G. this scene: 7 users, 7 subscriptions, 7 views. users x subscriptions returns 5 rows inner, 8 left, 10 full. At production size a hash join of 40M views to 6,200 titles is a fraction of a second; the same join that fans out 3x produces 120M rows and a wrong answer in several seconds.",
      tools: "PostgreSQL, SQL Server and Fabric Warehouse, Snowflake, BigQuery, Databricks SQL, DuckDB and SQLite. EXPLAIN to see the join algorithm; a COUNT(*) before and after each join as the first line of defence.",
      failsHow: "A WHERE that cancels a LEFT JOIN, NOT IN with a NULL, fan-out that inflates SUM, joins on text keys with different case or spaces, joins on nullable keys, and many-to-many joins written without a bridge in mind."
    },
    layers: { client: ["analyst", "editor", "result"], plan: ["wh", "grain"], rows: ["inner", "left", "full", "self"], groups: ["semi", "anti"], storage: ["users", "subs", "views", "titles"] },
    seqOrder: ["analyst", "editor", "users", "subs", "views", "titles", "inner", "left", "wh", "full", "semi", "anti", "grain", "self", "result"],
    zones: [
      { id: "youz", x: 12, y: 18, w: 128, h: 470, label: "YOU", cls: "region" },
      { id: "tbz", x: 160, y: 18, w: 140, h: 470, label: "TABLES", cls: "az" },
      { id: "jnz", x: 310, y: 18, w: 558, h: 470, label: "JOIN TYPES · ROWS IN, ROWS OUT", cls: "region" }
    ],
    nodes: [
      { id: "analyst", kind: "person", label: "You, analyst", short: "You", sub: "retention question", x: 76, y: 110 },
      { id: "editor", kind: "laptop", label: "SQL editor", short: "Editor", sub: "query + row counts", x: 76, y: 330 },
      { id: "users", kind: "cylinder", label: "users", short: "users", sub: "1 row per user · 7", x: 230, y: 85 },
      { id: "subs", kind: "cylinder", label: "subscriptions", short: "subs", sub: "1 row per sub · 7", x: 230, y: 200 },
      { id: "views", kind: "cylinder", label: "views", short: "views", sub: "1 row per session · 7", x: 230, y: 315 },
      { id: "titles", kind: "cylinder", label: "titles", short: "titles", sub: "1 row per show · 4", x: 230, y: 430 },
      { id: "inner", kind: "scale", label: "INNER JOIN", short: "INNER", sub: "matches only", x: 390, y: 95 },
      { id: "left", kind: "scale", label: "LEFT JOIN", short: "LEFT", sub: "keep every user", x: 540, y: 95 },
      { id: "wh", kind: "lens", label: "ON vs WHERE", short: "ON/WHERE", sub: "where the filter sits", x: 690, y: 95 },
      { id: "full", kind: "scale", label: "FULL JOIN", short: "FULL", sub: "both sides' orphans", x: 390, y: 255 },
      { id: "semi", kind: "lens", label: "SEMI · EXISTS", short: "EXISTS", sub: "has a match?", x: 540, y: 255 },
      { id: "anti", kind: "lens", label: "ANTI · NOT EXISTS", short: "NOT EXISTS", sub: "has no match?", x: 690, y: 255 },
      { id: "grain", kind: "tray", label: "Grain check", short: "Grain", sub: "aggregate, then join", x: 390, y: 415 },
      { id: "self", kind: "scale", label: "SELF JOIN", short: "SELF", sub: "who referred whom", x: 540, y: 415 },
      { id: "result", kind: "chart", label: "Final report", short: "Result", sub: "7 users, reconciled", x: 690, y: 415 }
    ],
    links: [
      { from: "analyst", to: "editor" }, { from: "editor", to: "users" }, { from: "users", to: "inner" }, { from: "subs", to: "inner" },
      { from: "inner", to: "left" }, { from: "left", to: "wh" }, { from: "wh", to: "full" }, { from: "full", to: "semi" },
      { from: "semi", to: "anti" }, { from: "anti", to: "grain" }, { from: "views", to: "grain" }, { from: "titles", to: "grain" },
      { from: "grain", to: "self" }, { from: "self", to: "result" }, { from: "result", to: "editor" }, { from: "editor", to: "analyst" }
    ],
    infoAt: [14, 508],
    load: { min: 10000, max: 1000000000, start: 62, unit: "users joined (rows in users)" },
    loadModel: function (n, f) {
      var id = f.id, use = {}, fmt = window.COURSE.fmtDur;
      var perUser = id === "fanout" ? 3 : 1.3;      /* E.G. 1.3 subscriptions per user on average; 3 views of fan-out */
      var rowsOut = n * perUser * (id === "fanout" ? 4 : 1);
      var ms = 30 + rowsOut / 6e4;                    /* E.G. hash join about 60M rows per second per node */
      use.users = Math.min(1, n / 4e8); use.subs = Math.min(1, n * 1.3 / 5e8); use.views = Math.min(1, n * 4 / 2e9);
      use.inner = Math.min(1, rowsOut / 8e8); use.left = Math.min(1, rowsOut / 8e8); use.full = Math.min(1, rowsOut / 5e8);
      use.grain = id === "fanout" ? Math.min(1, rowsOut / 3e8) : 0.05; use.wh = 0.02; use.semi = Math.min(1, n / 9e8); use.anti = Math.min(1, n / 9e8);
      var head = n.toLocaleString("en-IN") + " USERS · E.G. ≈ " + Math.round(rowsOut).toLocaleString("en-IN") + " JOINED ROWS · ≈ " + fmt(ms).toUpperCase();
      if (id === "fanout") return { use: use, ok: false, line1: head + " · FAN-OUT",
        line2: "The joined table is several times bigger than it needs to be, which costs time, and every SUM over it is wrong. Fixing the grain makes it both faster and correct." };
      if (id === "leftwhere" || id === "notin") return { use: use, ok: false, line1: head,
        line2: id === "leftwhere" ? "Size does not matter: the join silently becomes inner at any volume, and the missing users are exactly the ones you were looking for." : "Size does not matter: one NULL in the list makes NOT IN return nothing at any volume." };
      return { use: use, ok: ms < 4000, line1: head,
        line2: n <= 5e7 ? "E.G. comfortable. Hash joins scale roughly linearly with the larger side, so the cost is in the rows you carry, not in the join itself." : "E.G. several seconds. Reduce rows before joining (filter and aggregate first), and never carry columns you do not need." };
    },
    steps: [
      S(1, "analyst", "editor", "req", 120000, "Question → plan · which users have a sub but no Bengali minutes, and which watched with no sub",
        "You turn the retention question into three smaller ones: users with an active subscription, users with no subscription at all, and Bengali minutes per user. Each needs a different join.",
        "One business question hides several join questions. Split it first so each join has one clear job.",
        "Active-subscription users need a match test; users with no subscription need the opposite; minutes per user need views and titles aggregated to one row per user. Writing the three down, with the grain of the answer (one row per user), before typing any SQL is the habit that prevents most join bugs.",
        "I split the question into match, no-match and measure, and fix the answer's grain as one row per user.",
        "Split the question, then pick a join per part."),
      S(2, "editor", "users", "req", 25, "Grain check · users 7 rows · subscriptions 7 rows for 5 distinct users · views 7 rows for 5 users · titles 4 rows",
        "Before joining, the editor counts rows and distinct keys. users is one row per user. subscriptions has 7 rows but only 5 different users: some users hold several, some none. views is one row per viewing session.",
        "A join's row count is decided by the grain of the two sides, so measuring them is the first line of defence.",
        "COUNT(*) against COUNT(DISTINCT user_id) tells you at once whether a key is unique. subscriptions has 7 rows, 5 distinct users (one NULL, one orphan 99, and user 13 twice): a one-to-many from users. views is also one-to-many from users. Writing these as 'user 1:N subscription' and 'user 1:N views' predicts everything that follows.",
        "I count rows and distinct keys on both sides before any join, and write the relationship as one-to-many.",
        "Count rows and distinct keys first.",
        D([{ name: "users", share: 50, fields: [F("Grain", "one row per user", "7 rows, 7 distinct user_ids"), F("Key", "user_id", "Unique and never NULL")] }, { name: "subscriptions", share: 50, fields: [F("Grain", "one row per subscription", "7 rows, 5 distinct user_ids"), F("Oddities", "user 13 twice · user 99 not in users · one NULL user_id", "Every one of them changes a join's result")] }], rows.users + "\n\n" + rows.subs)),
      S(3, "users", "inner", "resp", 30, "users INNER JOIN subscriptions ON user_id · 7 users x 7 subs → 5 rows (users 14, 16, 17 gone, user 13 twice, subs 6 and 7 gone)",
        "The inner join keeps only matching pairs: five rows. Users 14, 16 and 17 have no subscription and disappear. Chaitali (13) appears twice because she has two subscriptions. Subscriptions 6 and 7 have no matching user and disappear too.",
        "An inner join answers 'who has both?'. Everything without a partner vanishes silently, which is right for some questions and a bug for others.",
        "The output grain is now one row per (user, subscription), not one per user. COUNT(*) of this table is 5, but COUNT(DISTINCT user_id) is 4. Three users and two subscriptions disappeared without any message: this is why you count rows after every join and compare to what you expected.",
        "Inner keeps matches only; I note that rows vanish and that user 13 now appears twice.",
        "Inner: matches only, many matches repeat.",
        D([{ name: "Result", share: 100, fields: [F("Rows", "5", "From 7 users and 7 subscriptions"), F("Dropped", "users 14, 16, 17 · subs 6, 7", "No partner on the other side"), F("Repeated", "user 13 (2 rows)", "Two matching subscriptions")] }], "user_id | name     | plan\n11      | Anika    | Premium\n12      | Bimal    | Mobile\n13      | Chaitali | Mobile\n13      | Chaitali | Sports add-on\n15      | Esha     | Mobile\n(5 rows)")),
      S(4, "inner", "left", "write", 30, "users LEFT JOIN subscriptions · 8 rows (users 14, 16, 17 kept with plan = NULL)",
        "A left join keeps every user. Debu, Faruk and Gita come back with a NULL plan. Chaitali still appears twice. Subscriptions 6 and 7 are still gone because they are not on the left.",
        "Use LEFT when the left table is the population you report on and the right table is optional information.",
        "Left join output has at least as many rows as the left table: 7 users become 8 rows because of the repeated user. The NULL plan is not a plan called NULL; it means 'no match'. That is also why a later test such as s.plan IS NULL finds users with no subscription.",
        "Left keeps every left row, fills NULLs when nothing matches, and can still repeat rows for several matches.",
        "Left: keep the population, NULL for no match.",
        D([{ name: "Result", share: 100, fields: [F("Rows", "8", "7 users + 1 extra for the second subscription"), F("Kept", "users 14, 16, 17 with NULL plan", "They have no subscription"), F("Still gone", "subs 6 and 7", "Not on the left side")] }], "user_id | name     | plan\n11      | Anika    | Premium\n12      | Bimal    | Mobile\n13      | Chaitali | Mobile\n13      | Chaitali | Sports add-on\n14      | Debu     | NULL\n15      | Esha     | Mobile\n16      | Faruk    | NULL\n17      | Gita     | NULL\n(8 rows)")),
      S(5, "left", "wh", "write", 30, "Condition on subscriptions goes in ON, not WHERE · status = 'active' in ON · still 8 rows, users 14, 16, 17 kept",
        "You only want active subscriptions, so the condition goes in the ON clause: the join then matches only active rows and still keeps every user. Eight rows, nobody lost.",
        "For a LEFT JOIN, a condition about the right table belongs in ON. The same condition in WHERE would delete the users you meant to keep.",
        "ON decides which pairs match; WHERE decides which output rows survive. After a LEFT JOIN, unmatched users have status NULL, and NULL = 'active' is UNKNOWN, so WHERE removes them. For an inner join the two places are equivalent, which is why the habit only bites on outer joins. Conditions on the LEFT table (for example city = 'Kolkata') are different: put them in WHERE.",
        "I put right-table conditions in ON for a left join, and left-table conditions in WHERE.",
        "Right-table filter: ON. Left-table filter: WHERE.",
        D([{ name: "ON version", share: 100, fields: [F("SQL", "LEFT JOIN subscriptions s ON s.user_id = u.user_id AND s.status = 'active'", "Filters which subscription rows match"), F("Rows", "8", "Users 14, 16, 17 kept with NULL")] }], "-- WRONG: LEFT JOIN ... WHERE s.status = 'active'  -> 5 rows\n-- RIGHT: condition inside ON                        -> 8 rows\nuser_id | name     | plan\n11 | Anika    | Premium\n12 | Bimal    | Mobile\n13 | Chaitali | Mobile\n13 | Chaitali | Sports add-on\n14 | Debu     | NULL\n15 | Esha     | Mobile\n16 | Faruk    | NULL\n17 | Gita     | NULL")),
      S(6, "wh", "full", "write", 40, "FULL JOIN · 10 rows (8 + subscription 6 for missing user 99 + subscription 7 with NULL user)",
        "A full join keeps the unmatched rows from both sides. The two orphan subscriptions come back with NULL user columns: subscription 6 belongs to user 99 who is not in users, and subscription 7 is an unclaimed gift card.",
        "FULL JOIN is the audit join: it shows what is on one list and not the other, in one table.",
        "Rows where the left columns are NULL are right-only; rows where the right columns are NULL are left-only. This is how you reconcile two systems, for example billing against access. Note that NULL keys never match each other, so subscription 7 can never match anything. SQLite and some MySQL versions lack FULL JOIN: write it as a LEFT JOIN UNION ALL the right-only rows.",
        "Full shows both sides' orphans, and I use it to reconcile two systems.",
        "Full: the audit join, orphans from both sides.",
        D([{ name: "Result", share: 100, fields: [F("Rows", "10", "8 matched or user-only + 2 sub-only"), F("Sub-only", "sub 6 (user 99) · sub 7 (NULL user)", "Billing rows with no user to explain them"), F("Use", "reconcile two systems", "Count rows in each category")] }], "uid  | name     | sub_id | plan\nNULL | NULL     | 6      | Premium\nNULL | NULL     | 7      | Premium\n11   | Anika    | 1      | Premium\n12   | Bimal    | 2      | Mobile\n13   | Chaitali | 3      | Mobile\n13   | Chaitali | 4      | Sports add-on\n14   | Debu     | NULL   | NULL\n15   | Esha     | 5      | Mobile\n16   | Faruk    | NULL   | NULL\n17   | Gita     | NULL   | NULL\n(10 rows)")),
      S(7, "full", "semi", "write", 25, "SEMI join · WHERE EXISTS (active subscription) · 4 users, one row each (Chaitali no longer repeats)",
        "EXISTS asks 'does this user have at least one active subscription?' and returns the user once. Four users: Anika, Bimal, Chaitali, Esha. No duplicates, no plan columns.",
        "When the question is 'who has one', use EXISTS: it filters the left table and cannot multiply rows.",
        "The inner join gave Chaitali twice because both of her subscriptions match. EXISTS stops at the first match, so the grain stays one row per user. Many engines turn IN and EXISTS into the same semi-join plan, but only EXISTS is safe to read at a glance. If you need the plan name too, join, but aggregate or pick one row first.",
        "Semi join filters by existence, keeps the left grain, and cannot fan out.",
        "Semi: EXISTS, one row per left row.",
        D([{ name: "Result", share: 100, fields: [F("Rows", "4", "Users with at least one active subscription"), F("Compare", "inner join gave 5 rows", "User 13 twice")] }], "SELECT u.user_id, u.name FROM users u\nWHERE EXISTS (SELECT 1 FROM subscriptions s\n              WHERE s.user_id = u.user_id AND s.status = 'active')\nuser_id | name\n11 | Anika\n12 | Bimal\n13 | Chaitali\n15 | Esha\n(4 rows)")),
      S(8, "semi", "anti", "write", 25, "ANTI join · WHERE NOT EXISTS (any subscription) · 3 users: Debu, Faruk, Gita",
        "NOT EXISTS returns the users with no subscription at all: Debu (14), Faruk (16) and Gita (17). These are the people to convert if they watched anything.",
        "Anti join is the 'who is missing?' question. NOT EXISTS gets it right even when the other table has NULLs.",
        "NOT EXISTS checks, for each user, that no subscription row has that user_id. The NULL user_id in subscription 7 simply never matches anyone. The tempting alternative NOT IN (SELECT user_id FROM subscriptions) breaks because that list contains a NULL: see the failure 'NOT IN with a NULL' in What breaks.",
        "Anti join with NOT EXISTS finds the missing; I avoid NOT IN unless the list cannot be NULL.",
        "Anti: NOT EXISTS, safe with NULLs.",
        D([{ name: "Result", share: 100, fields: [F("Rows", "3", "Users 14, 16, 17"), F("Equivalent", "LEFT JOIN ... WHERE s.user_id IS NULL", "Fine if the right key is non-null"), F("Avoid", "NOT IN (list with NULL)", "Returns 0 rows")] }], "SELECT u.user_id, u.name FROM users u\nWHERE NOT EXISTS (SELECT 1 FROM subscriptions s WHERE s.user_id = u.user_id)\nuser_id | name\n14 | Debu\n16 | Faruk\n17 | Gita\n(3 rows)")),
      S(9, "anti", "grain", "write", 60, "Aggregate views to one row per user first, then join · Bengali minutes: 11→100, 12→95, 13→40, 14→35, 16→30 · total 300",
        "To add Bengali minutes without multiplying rows, you first sum views per user (joined to titles for the language), giving one row per user. Then you LEFT JOIN that small table to users. Five users have minutes; Esha and Gita get 0.",
        "Fix the grain before the join, not after. A join between two tables that are both 'many' per user multiplies, and a SUM over the result is wrong.",
        "The CTE w has one row per user, so joining it to users keeps 7 rows. The total is 100 + 95 + 40 + 35 + 30 = 300, which equals the Bengali minutes you get straight from views: that equality is your reconciliation. COALESCE turns the NULL of a user with no views into 0 for display, but only after you have decided that 'no rows' really means zero minutes.",
        "I aggregate each many-side to the answer's grain, then join, and reconcile the total.",
        "Aggregate to one row per user, then join.",
        D([{ name: "Aggregated", share: 100, fields: [F("Grain", "one row per user", "7 rows after the LEFT JOIN"), F("Total", "300 minutes", "Equals SUM(minutes) straight from views for Bengali"), F("Zeros", "users 15 and 17", "COALESCE(minutes, 0) after the join")] }], "WITH w AS (SELECT v.user_id, SUM(v.minutes) AS minutes FROM views v\n  JOIN titles t ON t.title_id = v.title_id AND t.language = 'Bengali'\n  GROUP BY v.user_id)\nSELECT u.user_id, u.name, COALESCE(w.minutes,0) AS bengali_min\nFROM users u LEFT JOIN w ON w.user_id = u.user_id\nuser_id | name     | bengali_min\n11 | Anika    | 100\n12 | Bimal    | 95\n13 | Chaitali | 40\n14 | Debu     | 35\n15 | Esha     | 0\n16 | Faruk    | 30   (Hindi 110 excluded)\n17 | Gita     | 0")),
      S(10, "grain", "self", "write", 30, "Self-join users u JOIN users r ON u.referred_by = r.user_id · 3 rows: Bimal←Anika, Chaitali←Anika, Faruk←Bimal",
        "A table can join to itself using two aliases: one plays the new user, the other plays the referrer. Three users were referred; the four with a NULL referred_by do not match and drop out of an inner self-join.",
        "A self-join is a normal join where both sides happen to be the same table. Give them different aliases and say which is which.",
        "u.referred_by = r.user_id reads 'u was referred by r'. Use a LEFT self-join to keep everyone, with NULL for no referrer. Typical interview versions: employee and manager, a user and the previous session, a pair of items bought together. For 'previous row' problems, window functions (Module 5) are usually faster and clearer.",
        "A self-join aliases the same table twice; I state which alias is which and use LEFT to keep the roots.",
        "Self-join: same table, two aliases.",
        D([{ name: "Result", share: 100, fields: [F("Rows", "3", "Only users with a referrer"), F("Left variant", "7 rows", "Anika, Debu, Esha and Gita show NULL referrer")] }], "new_user | referred_by\nBimal    | Anika\nChaitali | Anika\nFaruk    | Bimal\n(3 rows)")),
      S(11, "self", "result", "resp", 40, "Final report · 7 users, one row each · active sub + 0 minutes: Esha (churn risk) · minutes + no sub: Debu 35, Faruk 30 (convert)",
        "Putting the pieces together gives one row per user. Esha has an active subscription and no Bengali minutes: a churn risk. Debu and Faruk watched Bengali content with no subscription: people to convert.",
        "The answer to the retention question is now two short lists, built from a semi join, an anti join and a pre-aggregated join, each with a known row count.",
        "Each part of the final query has a stated grain: users (7), EXISTS flag (7), minutes per user (7). Because every join is one-to-one at the user grain, nothing multiplies. Faruk's Hindi view (110 minutes) is excluded by the language filter; the CTE joins titles before aggregating, which is the point to double check when numbers look high.",
        "The final query keeps one row per user because each piece is built at that grain first.",
        "One row per user, three small joins.",
        D([{ name: "Lists", share: 100, fields: [F("Churn risk", "Esha (active, 0 min)", "Retention nudge"), F("Convert", "Debu 35 min · Faruk 30 min", "No subscription, did watch"), F("Rows", "7", "One per user")] }], "user_id | name     | active_sub | bengali_min | note\n11 | Anika    | yes | 100 |\n12 | Bimal    | yes | 95  |\n13 | Chaitali | yes | 40  |\n14 | Debu     | no  | 35  | convert\n15 | Esha     | yes | 0   | churn risk\n16 | Faruk    | no  | 30  | convert\n17 | Gita     | no  | 0   |")),
      S(12, "result", "editor", "hit", 90000, "Reconcile · users 7 = 7 · Bengali minutes 300 = 300 · active-sub users 4 = 4 · no-sub users 3 = 3",
        "Before sending, you check three numbers: the report has 7 rows like users, its minutes add to 300 like views, and 4 + 3 users with and without a subscription make 7. All match, so you can trust the lists.",
        "A reconciliation is a join's seatbelt: compare the total after against the total before. It is what separates 'looks right' from 'is right'.",
        "Row count of the report against COUNT(*) of the driving table; SUM of a measure against the SUM taken from its own table; and the semi and anti counts must add to the whole population. Any mismatch points at the join that changed the grain: fan-out raises sums, an inner join lowers counts.",
        "I reconcile row count, a sum and the semi plus anti split before I share any number.",
        "Reconcile: counts, sums, and the split.")
    ],
    failures: [
      { id: "none", label: "Healthy (every join with its right rule)", note: "" },
      { id: "leftwhere", label: "WHERE on the right table turns the LEFT JOIN inner", killNodes: ["wh"],
        note: "To keep only active subscriptions, a teammate writes users LEFT JOIN subscriptions s ON s.user_id = u.user_id WHERE s.status = 'active'. The query runs and returns tidy rows: it just no longer contains the users with no subscription, who are half of what you were asked to find.",
        fix: "Fix: put the right-table condition in ON (s.status = 'active' inside the ON clause) so unmatched users survive with NULLs, or use EXISTS if you only need to test for a match. Habit: count the rows before and after any WHERE that follows a LEFT JOIN.",
        patch: {
          "5": { type: "fail", ms: 30, info: "LEFT JOIN ... WHERE s.status = 'active' · 8 → 5 rows (users 14, 16, 17 have status NULL and are dropped)",
            caption: "The left join kept users 14, 16 and 17 with a NULL status. Then WHERE s.status = 'active' tested NULL = 'active', which is UNKNOWN, and removed them. The result has five rows and looks like an inner join.",
            why: "WHERE runs after the join and cannot tell a NULL made by the join from a real NULL. Only a condition inside ON is applied while matching, so it does not delete unmatched rows.",
            decode: D([{ name: "Effect", share: 100, fields: [F("Rows", "8 → 5", "Same as an inner join"), F("Lost", "Debu, Faruk, Gita", "Exactly the 'no subscription' people"), F("Signal", "row count equals the inner join's", "Compare against the LEFT JOIN alone")] }], "user_id | name     | plan\n11 | Anika    | Premium\n12 | Bimal    | Mobile\n13 | Chaitali | Mobile\n13 | Chaitali | Sports add-on\n15 | Esha     | Mobile\n(5 rows: the three users with no subscription vanished)") },
          "11": { type: "fail", ms: 40, info: "Final report has 4 users with a subscription and no one to convert · the convert list is empty",
            caption: "Debu and Faruk never reach the report, so the 'convert' list is empty. The report says there is nothing to do.",
            why: "The error does not show up as a number that looks wrong. It shows up as an empty list, which is easy to accept as good news." },
          "12": { type: "fail", ms: 90000, info: "Reconcile fails · report has 4 users but users has 7",
            caption: "Your row-count check against users catches it: the report has fewer rows than the population. Moving the filter into ON restores the 7 rows.",
            why: "A report that is supposed to keep one row per user should always have as many rows as users." }
        } },
      { id: "notin", label: "NOT IN with a NULL in the list", killNodes: ["anti"],
        note: "To find users with no subscription, someone writes WHERE user_id NOT IN (SELECT user_id FROM subscriptions). Subscription 7, an unclaimed gift card, has user_id NULL. The query returns zero rows and the team concludes everyone has a subscription.",
        fix: "Fix: use NOT EXISTS, or filter the NULLs out of the subquery (WHERE user_id IS NOT NULL). Habit: never use NOT IN against a column that can be NULL, and run the anti join both ways while you test.",
        patch: {
          "8": { type: "fail", ms: 25, info: "NOT IN (6 user_ids and one NULL) · 0 rows",
            caption: "The list contains a NULL. For every user, user_id NOT IN (11, 12, 13, 15, 99, NULL) expands to user_id <> 11 AND ... AND user_id <> NULL. The last part is UNKNOWN for everyone, so no user passes.",
            why: "NOT IN is a chain of <> tests joined by AND. One UNKNOWN makes the whole chain not TRUE. NOT EXISTS has no such chain, so it is unaffected by a NULL.",
            decode: D([{ name: "Why zero", share: 100, fields: [F("Test", "14 NOT IN (11, 12, 13, 15, 99, NULL)", "14<>11 AND 14<>12 ... AND 14<>NULL"), F("Last term", "UNKNOWN", "Comparison with NULL"), F("Result", "not TRUE → row dropped", "For every user, so 0 rows")] }], "SELECT u.user_id, u.name FROM users u\nWHERE u.user_id NOT IN (SELECT user_id FROM subscriptions)\nuser_id | name\n(0 rows)") },
          "11": { type: "fail", ms: 40, info: "Convert list empty · Debu 35 and Faruk 30 minutes never reach the report",
            caption: "Because the anti join returned nothing, the 'watched without a subscription' list is empty.",
            why: "The query is valid SQL and never errors, so the only protection is a sanity check against a known number." },
          "12": { type: "fail", ms: 90000, info: "Reconcile fails · with-sub 4 + no-sub 0 ≠ 7 users",
            caption: "The split check catches it: 4 users with a subscription and 0 without do not add up to 7.",
            why: "Semi and anti counts must add to the whole population. If they do not, one of the two is wrong." }
        } },
      { id: "fanout", label: "Fan-out: join subscriptions and views side by side", killNodes: ["grain"],
        note: "To get plan and minutes in one go, a colleague writes users LEFT JOIN subscriptions LEFT JOIN views, then SUMs minutes. Chaitali has two subscriptions, so each of her views is repeated twice. The report shows 340 Bengali minutes when views say 300.",
        fix: "Fix: aggregate views to one row per user (a CTE or subquery) before joining, or join only an EXISTS flag from subscriptions. Then reconcile the total: it must equal SUM(minutes) from views. COUNT(DISTINCT) would have hidden the problem for counts, which is why SUMs are the canary.",
        patch: {
          "9": { type: "fail", ms: 200, info: "users LEFT JOIN subs LEFT JOIN views · user 13's 40 minutes counted twice · total 340 instead of 300",
            caption: "Chaitali matches two subscription rows, and her one Bengali view matches each of them, so the view appears twice: 40 + 40. The total Bengali minutes become 340, 13% too high.",
            why: "Joining two 'many' tables to the same parent multiplies rows: 2 subscriptions x 1 view = 2 rows for this user. Any SUM across them counts the view once per subscription.",
            decode: D([{ name: "Fan-out", share: 100, fields: [F("User 13", "2 subs x 1 Bengali view = 2 rows", "40 minutes counted twice"), F("Total", "340 vs 300", "+40 minutes, +13%"), F("Hidden by", "COUNT(DISTINCT user_id)", "Still shows 5 watchers")] }], "user_id | sub | minutes\n13 | Mobile        | 40\n13 | Sports add-on | 40   <- same view, repeated\nSUM(minutes) = 340  (views alone: 300)") },
          "11": { type: "fail", ms: 40, info: "Final report · Chaitali's minutes show 80 instead of 40 · ranking by minutes shifts",
            caption: "In the report Chaitali now looks like a heavier viewer than she is, and anyone who ranks users by minutes gets the wrong order.",
            why: "A fan-out does not only inflate totals; it reorders rankings by an unrelated variable, the number of subscriptions." },
          "12": { type: "fail", ms: 90000, info: "Reconcile fails · 340 minutes in the report vs 300 in views",
            caption: "The reconciliation catches it: the report holds 340 Bengali minutes but views only has 300. You move the aggregation before the join and the totals match.",
            why: "A total that grows after a join is the signature of a fan-out." }
        } }
    ],
    practice: [
      { level: "Easy", task: "users has 7 rows. subscriptions has 7 rows, 2 of them for user 13. How many rows does users INNER JOIN subscriptions return if only users 11, 12, 13 and 15 have subscriptions (and user 13 has two)? How many does the LEFT JOIN return?", hint1: "Count matches per user, then add the unmatched users for the left join.", hint2: "Do not forget the orphan subscription rows: they are on the right and never appear in a LEFT JOIN from users.",
        solution: "Inner: 11, 12, 13 twice, 15 gives 5 rows. Left: those 5 plus users 14, 16, 17 once each gives 8 rows.", why: "Output rows = sum over left rows of max(1, matches) for a left join; sum of matches for an inner join." },
      { level: "Easy", task: "Rewrite 'users with at least one active subscription' using EXISTS. Why does it return 4 rows while the inner join version returns 5?", hint1: "EXISTS stops at the first matching row.", hint2: "Which user has two active subscriptions?",
        solution: "SELECT u.user_id, u.name FROM users u WHERE EXISTS (SELECT 1 FROM subscriptions s WHERE s.user_id = u.user_id AND s.status = 'active'). The join returns one row per matching subscription, so Chaitali appears twice; EXISTS asks only whether one exists.", why: "Use EXISTS when you only need existence." },
      { level: "Medium", task: "A teammate wants 'users with no subscription' and writes: users u LEFT JOIN subscriptions s ON s.user_id = u.user_id WHERE s.sub_id IS NULL. Does it work on our data, and when would it break?", hint1: "Which rows have sub_id NULL after the join?", hint2: "What if a subscription row existed with a NULL sub_id?",
        solution: "It works here: users 14, 16 and 17 have no match, so their s.sub_id is NULL, and sub_id is a primary key so a real row never has NULL. Always test a column that cannot be NULL in real rows (the key). It breaks if you test a nullable column such as s.plan, because a matched row with a NULL plan would be mistaken for no match. NOT EXISTS avoids the question.", why: "NULL made by the join and NULL stored in the data look the same in WHERE." },
      { level: "Medium", task: "views has the 7 sessions; titles has 4 rows. You INNER JOIN titles to views to get language, then filter Bengali. Session 106 points at title 4 (Hindi). How many sessions survive, and how would the count change if title 4 were missing from titles entirely?", hint1: "Count the Bengali titles' views.", hint2: "A missing title is an orphan view.",
        solution: "Six sessions survive (101 to 105 and 107). If title 4 were missing, session 106 would be dropped by the inner join even before the language filter, and the Bengali count would still be six, but a data-quality check on orphans would flag it.", why: "Separate 'dropped by the join' from 'dropped by the filter'." },
      { level: "Hard", task: "Write the query that returns, for each user, their number of distinct titles watched and the number of active subscriptions, without a fan-out.", hint1: "Aggregate each side to one row per user before joining.", hint2: "Use LEFT JOIN and COALESCE for users with no rows on one side.",
        solution: "WITH v AS (SELECT user_id, COUNT(DISTINCT title_id) AS titles_n FROM views GROUP BY user_id), s AS (SELECT user_id, COUNT(*) AS subs_n FROM subscriptions WHERE status='active' GROUP BY user_id) SELECT u.user_id, COALESCE(v.titles_n,0) AS titles_n, COALESCE(s.subs_n,0) AS subs_n FROM users u LEFT JOIN v ON v.user_id=u.user_id LEFT JOIN s ON s.user_id=u.user_id", why: "Two one-row-per-user summaries joined to users cannot multiply." },
      { level: "Hard", task: "Find users who watched on the same day as the person who referred them. Which join pieces do you need, and what is the grain of the answer?", hint1: "Self-join users on referred_by, then join views twice.", hint2: "Think about matching view_date between the two view rows.",
        solution: "users u JOIN users r ON u.referred_by = r.user_id, then JOIN views vu ON vu.user_id = u.user_id JOIN views vr ON vr.user_id = r.user_id AND vr.view_date = vu.view_date. The grain is one row per (user, referrer, day) pair; use SELECT DISTINCT u.user_id or EXISTS if you need one row per user.", why: "Joining views twice multiplies, so decide the answer's grain first." },
      { level: "Hard", task: "Interview: 'Table A has 1,000 rows, table B has 1,000 rows. What is the maximum and minimum row count of A INNER JOIN B and of A FULL JOIN B?'", hint1: "Think of all keys equal, and of no keys equal.", hint2: "A cross product is the maximum.",
        solution: "Inner join: minimum 0 (no key in common), maximum 1,000,000 (every row has the same key, so every pair matches). Full join: minimum 1,000 (every row matches exactly one row on the other side, nothing unmatched) and maximum 1,000,000 (all keys equal).", why: "Row counts depend on key duplicates, not on table size." }
    ],
    mistakes: [
      { m: "Joining first and checking the numbers later", fix: "Count rows and distinct keys on both sides before the join, and rows after. Write 'one-to-many' or 'one-to-one' in a comment." },
      { m: "Putting a right-table condition in WHERE after a LEFT JOIN", fix: "Use ON for right-table conditions. If you really want an inner join, write INNER JOIN so the reader knows." },
      { m: "NOT IN against a nullable column", fix: "Use NOT EXISTS, or add WHERE col IS NOT NULL inside the subquery." },
      { m: "SELECT DISTINCT to make a duplicate problem go away", fix: "DISTINCT hides the symptom and keeps the cost. Find which join multiplied the rows and fix the grain." },
      { m: "Joining on a key that is not unique on one side by accident", fix: "Check COUNT(*) vs COUNT(DISTINCT key) on the 'one' side before joining. Add a uniqueness test in your pipeline." },
      { m: "Using COUNT(DISTINCT) to defend against fan-out while summing something else", fix: "Sums and averages are not protected. Aggregate to the right grain first." },
      { m: "Forgetting that NULL keys never match", fix: "Decide what a NULL key means, handle it explicitly, and count the rows with a NULL key." },
      { m: "Joining on text keys without cleaning case, spaces or formats", fix: "Compare a sample of non-matching keys with a FULL JOIN or an anti join: look at the unmatched ones." }
    ],
    daily: [
      { p: "Revenue by plan is 10% higher than finance's number.", fix: "Check the join from payments to subscriptions for fan-out: one payment matching several subscription rows. Aggregate to the payment grain first and reconcile." },
      { p: "A 'users without a subscription' list is empty but the funnel says thousands.", fix: "Look for NOT IN with a nullable column. Rewrite with NOT EXISTS and compare counts." },
      { p: "A dashboard that was right last month drops a segment this month.", fix: "A new category or an unmatched key; compare a LEFT JOIN or FULL JOIN against the inner join and look at the unmatched rows." }
    ],
    spoken60: "Before a join I say the grain of each side and the relationship: one-to-one, one-to-many, or many-to-many. Inner keeps matches, left keeps the left side and fills NULLs, full keeps both sides' orphans, and for 'does a match exist' I use EXISTS or NOT EXISTS, which cannot multiply rows. A condition on the right table of a left join goes in ON, not WHERE. NOT IN breaks with a NULL in the list. If two many-sided tables hang off the same parent, I aggregate each to the parent's grain first and then join, and I reconcile the totals after.",
    interview: [
      { q: "Explain the difference between INNER, LEFT, RIGHT and FULL joins with an example.", a: "Inner returns pairs where the ON predicate is true. Left returns all rows from the left table, with NULLs on the right where nothing matched. Right is the mirror. Full returns all rows from both, with NULLs where nothing matched on either side. Example: users and subscriptions, 7 users, one with two subscriptions, three with none, two orphan subscriptions: inner 5 rows, left 8, full 10.", followUp: "How do you write a FULL JOIN in a database that does not support it?", trap: "Trap: saying left join 'returns all rows' without saying it can still repeat left rows when several right rows match." },
      { q: "A LEFT JOIN with a WHERE condition on the right table returns fewer rows than expected. Why?", a: "WHERE runs after the join. Unmatched rows have NULL for right-table columns, and a condition like status = 'active' is UNKNOWN for NULL, so those rows are removed and the join behaves like an inner join. Put the condition in ON, or use IS NULL OR deliberately.", followUp: "When does the same condition in ON and WHERE give the same result?", trap: "Trap: 'it is the same in ON and WHERE' (true only for inner joins)." },
      { q: "Why does NOT IN sometimes return no rows?", a: "NOT IN expands to a chain of <> comparisons ANDed together. If the list has a NULL, one comparison is UNKNOWN, so the whole condition is never TRUE and no row passes. Use NOT EXISTS or exclude NULLs in the subquery.", followUp: "Is IN affected by NULLs in the same way?", trap: "Trap: thinking NULL is just 'empty'. It is UNKNOWN." },
      { q: "Your report's total revenue went up after you joined another table. What happened and how do you fix it?", a: "Fan-out: the new table has several rows per key, so each fact row was repeated. Sums multiplied. Fix by aggregating the new table to the join key's grain first, or using EXISTS if you only needed a flag, then reconcile the total.", followUp: "Why did COUNT(DISTINCT) still look right?", trap: "Trap: adding DISTINCT to the select list to hide it." },
      { q: "When would you choose EXISTS over a join?", a: "When you only need to know if a match exists and do not need columns from the other table. EXISTS cannot multiply rows, short-circuits at the first match, and reads like the question.", followUp: "What about IN?", trap: "Trap: believing EXISTS is always faster. Modern optimisers often plan them the same; the safety and clarity are the reasons." },
      { q: "Write a query to list employees and their managers from one table.", a: "SELECT e.name, m.name AS manager FROM employees e LEFT JOIN employees m ON e.manager_id = m.emp_id. A LEFT self-join keeps the top person with a NULL manager.", followUp: "How would you get the manager's manager?", trap: "Trap: forgetting aliases or using an inner join, which drops the CEO." }
    ],
    glossary: [
      { term: "Join", plain: "Putting two tables side by side by matching rows on a key.", formal: "A filtered cross product: every pair of rows from the two inputs for which the ON predicate is TRUE.", example: "users joined to subscriptions on user_id (step 3)." },
      { term: "Grain", plain: "What one row of a table stands for.", formal: "The set of columns that uniquely identify a row; the level of detail.", example: "users: one row per user. subscriptions: one row per subscription (step 2)." },
      { term: "Inner join", plain: "Keep only rows that found a partner.", formal: "Returns pairs with a TRUE predicate; unmatched rows from both sides are dropped.", example: "5 rows from 7 users and 7 subscriptions." },
      { term: "Left join", plain: "Keep every row from the left table, partner or not.", formal: "Inner join plus unmatched left rows padded with NULLs.", example: "8 rows: users 14, 16, 17 get NULL plan." },
      { term: "Full join", plain: "Keep every row from both tables.", formal: "Left join plus unmatched right rows padded with NULLs.", example: "10 rows including the two orphan subscriptions." },
      { term: "Semi join", plain: "Keep left rows that have a partner, without bringing the partner's columns.", formal: "WHERE EXISTS (match); each left row appears at most once.", example: "4 users with an active subscription." },
      { term: "Anti join", plain: "Keep left rows that have no partner.", formal: "WHERE NOT EXISTS (match), or LEFT JOIN ... IS NULL.", example: "Debu, Faruk and Gita have no subscription." },
      { term: "Fan-out", plain: "A join that repeats rows because several rows match.", formal: "Output rows exceed the driving table's rows because the other side is not unique on the key; sums over repeated rows are inflated.", example: "40 minutes counted twice for Chaitali: total 340." },
      { term: "Orphan row", plain: "A row whose key points to something that does not exist.", formal: "A foreign key value with no match in the referenced table.", example: "Subscription 6 points at user 99." },
      { term: "ON vs WHERE", plain: "ON decides which rows match; WHERE removes rows afterwards.", formal: "ON is part of the join's predicate; WHERE filters the join's output.", example: "Step 5 and the 'WHERE turns LEFT into INNER' failure." },
      { term: "NULL key", plain: "A missing key. It never matches anything, not even another NULL.", formal: "A = NULL evaluates to UNKNOWN, so the pair is not kept.", example: "Subscription 7 (unclaimed gift)." },
      { term: "Self-join", plain: "Joining a table to itself under two names.", formal: "A join where both inputs are the same table with different aliases.", example: "users u JOIN users r ON u.referred_by = r.user_id." },
      { term: "Many-to-many", plain: "Rows on both sides can match several rows on the other.", formal: "Needs a bridge table with one row per pair; joining both sides directly multiplies.", example: "Users and titles are many-to-many through views." },
      { term: "Reconciliation", plain: "Checking that totals after a join equal totals before.", formal: "Comparing row counts and sums against an independent source.", example: "300 minutes in the report vs 300 in views." },
      { term: "COALESCE", plain: "Replace a NULL with a default value.", formal: "Returns the first non-NULL argument.", example: "COALESCE(minutes, 0) for users with no views." }
    ],
    flashcards: [
      { q: "Inner join keeps what?", a: "Only pairs where the ON predicate is TRUE; unmatched rows are dropped." },
      { q: "Left join keeps what?", a: "Every left row; NULLs for the right side when nothing matches. Still repeats rows when several match." },
      { q: "Where does a right-table filter go in a LEFT JOIN?", a: "In ON. In WHERE it removes the NULL rows and makes the join inner." },
      { q: "Full join use?", a: "Audit and reconcile: shows unmatched rows from both sides." },
      { q: "Semi join form?", a: "WHERE EXISTS (SELECT 1 ... match). One row per left row." },
      { q: "Anti join form?", a: "WHERE NOT EXISTS (...), or LEFT JOIN ... WHERE right_key IS NULL." },
      { q: "Why does NOT IN fail?", a: "A NULL in the list makes every comparison UNKNOWN, so no row passes." },
      { q: "What is fan-out?", a: "Rows repeated because several rows match. SUMs inflate, COUNT(DISTINCT) does not." },
      { q: "How to fix fan-out?", a: "Aggregate the many-side to the join key's grain first, then join. Reconcile." },
      { q: "Do NULL keys match each other?", a: "No. NULL = NULL is UNKNOWN." },
      { q: "Row count of an inner join?", a: "Sum over keys of left_rows x right_rows with that key." },
      { q: "Self-join in one line?", a: "Join a table to itself with two aliases: u JOIN users r ON u.referred_by = r.user_id." }
    ],
    summary: [
      "A join pairs rows by a key; the output row count is decided by how many rows match on each side.",
      "Inner keeps matches, left keeps the left side, full keeps both sides' orphans, semi and anti test existence.",
      "Always state the grain of both sides and count rows after every join.",
      "Conditions on the right table of a LEFT JOIN belong in ON; in WHERE they turn it into an inner join.",
      "NOT IN with a NULL returns nothing; use NOT EXISTS.",
      "Joining a second 'many' table multiplies rows and inflates sums; aggregate to the right grain first.",
      "Use EXISTS when you only need to know a match exists.",
      "Reconcile counts and sums before you trust or share a number."
    ],
    cheatsheet: [
      "GRAIN      SELECT k, COUNT(*) FROM t GROUP BY k HAVING COUNT(*) > 1   -- is k unique?",
      "INNER      matches only · LEFT keeps left · FULL keeps both · NULL key never matches",
      "LEFT+ON    LEFT JOIN s ON s.user_id = u.user_id AND s.status = 'active'   -- filter in ON",
      "SEMI       WHERE EXISTS (SELECT 1 FROM s WHERE s.user_id = u.user_id)",
      "ANTI       WHERE NOT EXISTS (...)   -- never NOT IN on a nullable column",
      "FAN-OUT    aggregate each many-side to the key's grain, then join; reconcile SUM",
      "SELF       FROM users u JOIN users r ON u.referred_by = r.user_id",
      "ROWS       inner = sum(l_k x r_k) · left = inner + unmatched left · full = left + unmatched right"
    ],
    checklist: [
      { kind: "Explain", text: "inner, left, full, semi and anti joins and the row count each returns on the 7-user example" },
      { kind: "Explain", text: "why a WHERE on the right table turns a LEFT JOIN into an inner join" },
      { kind: "Explain", text: "why NOT IN returns no rows when the list contains a NULL" },
      { kind: "Do", text: "check the grain of both sides before a join and reconcile after it" },
      { kind: "Do", text: "fix a fan-out by aggregating first, and prove it with a total" },
      { kind: "Run", text: "Lab 2 and predict each row count before running" }
    ],
    teachBack: "In chat, explain in your own words: in the fan-out replay, the report said 340 Bengali minutes when views said 300 and the number of distinct viewers still looked right. Which join caused it, why did the sum change but the distinct count not, and which two fixes would you choose between?",
    whatChanged: "What changed: you followed one question through five join types, counted rows after each, and saw three silent bugs (WHERE on a left join, NOT IN with NULL, fan-out) change the answer without an error.",
    progressNote: "PROGRESS NOTE · SQL course\nDone: Module 1 (logical order), Module 2 (joins: inner, left, full, semi, anti, fan-out, NOT IN, self-join)\nNext: Module 3 aggregation, GROUP BY and NULLs\nHabits to keep: state the grain, count rows after each join, reconcile totals\nOpen: Lab 2 output and teach-back",
    next: { id: "m3", label: "Module 3", title: "Aggregation, GROUP BY and NULLs", text: "We take the grain you just learned to control and look at what aggregates do with it: COUNT(*) vs COUNT(col) vs COUNT(DISTINCT), conditional aggregation with CASE, three-valued logic, COALESCE and the averages-of-averages trap.", how: "Take the 5-question quiz, send me your score, your teach-back and your Lab 2 output, then say \"next module\"." },
    recall: [
      { q: "From Module 1: which of these runs first in a SELECT?", options: ["SELECT", "FROM and JOIN", "ORDER BY"], answer: 1, explain: "FROM and JOIN build the first table. SELECT comes after WHERE, GROUP BY and HAVING; ORDER BY and LIMIT are last." },
      { q: "From Module 1: why can WHERE not use a SELECT alias?", options: ["WHERE runs before SELECT, so the alias does not exist yet", "Aliases are only for display", "WHERE only accepts numbers"], answer: 0, explain: "The alias is born in SELECT. Only ORDER BY, which runs later, can rely on it in standard SQL." },
      { q: "From Module 1: a join to a table with several rows per key does what to your SUM?", options: ["Nothing", "Repeats rows, so the SUM is inflated", "Makes it NULL"], answer: 1, explain: "That is a fan-out. COUNT(DISTINCT) survives it, SUM does not. This module is about controlling it." }
    ],
    compare: {
      bars: [
        { title: "Rows returned by each join of users and subscriptions", sub: "From this module's replays on 7 users and 7 subscriptions.", linear: { max: 10, ticks: ["0", "2", "4", "6", "8", "10"] },
          series: [["Rows", "var(--c-req)"]],
          groups: [{ label: "INNER JOIN", values: [5], notes: ["14, 16, 17 gone · 13 twice"] }, { label: "LEFT JOIN", values: [8], notes: ["every user kept"] }, { label: "FULL JOIN", values: [10], notes: ["+ subs 6 and 7"] }, { label: "EXISTS (active)", values: [4], notes: ["one per user"] }, { label: "NOT EXISTS", values: [3], notes: ["14, 16, 17"] }],
          note: "The same two tables give 3, 4, 5, 8 or 10 rows depending on the join. Choosing the join is choosing the question." },
        { title: "Bengali minutes: correct vs broken queries", sub: "views says 300 minutes. Which variant says what?", linear: { max: 400, ticks: ["0", "100", "200", "300", "400"] },
          series: [["Minutes", "var(--c-resp)"]],
          groups: [{ label: "Aggregate first, then join", values: [300], notes: ["matches views"] }, { label: "Join subscriptions then views", values: [340], notes: ["+40: Chaitali counted twice"] }, { label: "Inner join users x views x titles", values: [300], notes: ["right sum, but loses users with no views"] }],
          note: "Only the reconciliation tells the first and the third apart, because one has 7 user rows and the other 5." }
      ],
      grid: { title: "Which habit catches which join bug", sub: "Catches = finds it every time · Helps = often · None = no effect.", lab: { Y: "Catches", S: "Helps", P: "None" },
        layers: ["WHERE cancels LEFT JOIN", "NOT IN with NULL", "Fan-out on SUM", "Orphan rows dropped", "NULL key never matches"],
        cols: ["State the grain", "Count rows after", "Reconcile totals", "Anti join both ways", "FULL JOIN audit"],
        cells: [["P", "Y", "Y", "P", "S"], ["P", "S", "Y", "Y", "P"], ["Y", "Y", "Y", "P", "P"], ["S", "S", "S", "P", "Y"], ["S", "S", "P", "S", "Y"]],
        note: "Counting rows after every join is the cheapest habit and the one that catches the most." },
      tables: [
        { title: "Join types at a glance (users 7 rows, subscriptions 7 rows)", head: ["Join", "Keeps", "Unmatched left", "Unmatched right", "Can repeat rows?", "Rows here"],
          rows: [["INNER", "matching pairs", "dropped", "dropped", "Yes", "5"], ["LEFT", "all left + matches", "kept, NULLs", "dropped", "Yes", "8"], ["FULL", "everything", "kept, NULLs", "kept, NULLs", "Yes", "10"], ["SEMI (EXISTS)", "left rows with a match", "dropped", "n/a", "No", "4"], ["ANTI (NOT EXISTS)", "left rows without a match", "kept", "n/a", "No", "3"]] },
        { title: "Where to put a condition", head: ["Join", "Condition on left table", "Condition on right table"],
          rows: [["INNER", "ON or WHERE (same)", "ON or WHERE (same)"], ["LEFT", "WHERE (filters the result)", "ON (keeps unmatched left rows)"], ["FULL", "Think twice: usually filter first in a CTE", "Think twice: usually filter first in a CTE"]] }
      ]
    },
    lab: {
      title: "Lab 2 · Run every join on the 4 tables and break three of them", time: "about 20 minutes · free · Python 3.8 or later, nothing to install",
      intro: "join_lab.py builds the 4 tables from this module in SQLite (it ships with Python) and runs 14 queries. For each one, write down the row count you expect before you run it.",
      steps: [
        { t: "1 · Get the script", body: "Download join_lab.py from the project files (sql-explorer/lab2/join_lab.py) into an empty folder.", code: "sql-explorer/lab2/join_lab.py   (one file, about 6 KB)", out: "A Python file. Read the CREATE TABLE statements: they are the tables in the scene.", fix: "No Python? Paste the CREATE and INSERT statements into any SQL tool and run the queries by hand." },
        { t: "2 · Predict, then run", body: "Write down your expected row counts for queries 2 to 6 (inner, left, left with WHERE, left with ON, full). Then run the script.", code: "python join_lab.py", out: "-- 2 INNER JOIN ... (5 rows)\n-- 3 LEFT JOIN ... (8 rows)\n-- 4 LEFT JOIN + WHERE ... (5 rows)\n-- 5 same condition in ON ... (8 rows)\n-- 6 FULL OUTER JOIN via UNION ... (10 rows)", fix: "'python' not found on Windows: try py join_lab.py. On macOS: python3 join_lab.py." },
        { t: "3 · Semi, anti and the NULL trap", body: "Compare queries 7 and 8 (EXISTS vs join), then 9 and 10 (NOT EXISTS vs NOT IN).", code: "python join_lab.py", out: "-- 7 SEMI join ... (4 rows)\n-- 8 join version ... (5 rows, user 13 twice)\n-- 9 ANTI join ... (3 rows)\n-- 10 NOT IN with a NULL ... (0 rows)", fix: "If query 10 returns 3 rows, check that the NULL row (sub 7) is in the script; the whole point is that one NULL empties the result." },
        { t: "4 · Create and fix a fan-out", body: "Query 11 joins subscriptions and views side by side; query 12 sums straight from views; query 13 aggregates first.", code: "python join_lab.py", out: "-- 11 Fan-out ... bengali_minutes 340\n-- 12 Reconcile ... bengali_minutes 300\n-- 13 Fix ... 7 rows, total 100+95+40+35+0+30+0 = 300", fix: "If 11 shows 300, you may have changed the join order. Keep subscriptions joined before views." },
        { t: "5 · Break it yourself", body: "Add one more subscription row for user 12 and re-run. Predict first: which of the 14 queries change row counts, and which totals stay correct?", code: "INSERT INTO subscriptions VALUES (8,12,'Premium','active');", out: "Inner, left and full grow by 1, EXISTS stays 4 users, the fan-out total rises by 95, the fixed version stays 300.", fix: "If the fixed query changes, check that the CTE groups by user_id before joining." }
      ],
      done: "Send me in chat: your predicted vs actual row counts for queries 2 to 6, the output of 10 (and why it is empty), and the two totals from 11 and 12 with the difference explained."
    },
    quiz: {
      pass: 4,
      items: [
        { q: "users has 7 rows. subscriptions has 7 rows with user 13 twice, users 14, 16, 17 absent and two orphan rows. How many rows does users LEFT JOIN subscriptions return?", options: ["5", "8", "10"], answer: 1, explain: "Matches: 11, 12, 13 x2, 15 = 5, plus users 14, 16 and 17 once each = 8. The orphan subscriptions are on the right and are not kept by a left join." },
        { q: "Which is the safest way to find users with no subscription when subscriptions.user_id can be NULL?", options: ["WHERE user_id NOT IN (SELECT user_id FROM subscriptions)", "WHERE NOT EXISTS (SELECT 1 FROM subscriptions s WHERE s.user_id = u.user_id)", "INNER JOIN subscriptions"], answer: 1, explain: "NOT EXISTS is unaffected by NULLs in the subquery. NOT IN returns nothing when the list contains NULL, and an inner join does not find missing rows at all." },
        { q: "You LEFT JOIN subscriptions and then add WHERE s.status = 'active'. What happens to users with no subscription?", options: ["They are kept with NULL", "They are removed, because NULL = 'active' is UNKNOWN", "The query errors"], answer: 1, explain: "WHERE runs after the join and removes rows where the condition is not TRUE. Put the condition in ON to keep them." },
        { q: "After joining users to subscriptions and views, the total minutes is 340 but views alone gives 300. What is the most likely cause?", options: ["The views table has duplicates", "A fan-out: a user with two subscriptions had each view counted twice", "SUM rounds up"], answer: 1, explain: "Two subscriptions for user 13 repeat her 40-minute view. Aggregate views to one row per user first and reconcile." },
        { q: "You only need users who have at least one active subscription and no columns from subscriptions. Best choice?", options: ["INNER JOIN, then DISTINCT", "EXISTS", "FULL JOIN"], answer: 1, explain: "EXISTS filters by existence, keeps one row per user and cannot fan out. DISTINCT would hide a problem that EXISTS avoids." }
      ]
    }
  };
  C.current = "m2";
  if (C.tracker) {
    C.tracker.rows = [
      ["Course", "SQL · 10 modules · started 20 Nov 2026"],
      ["Angle", "Analytics SQL for an OTT content team, plus the engine knowledge and patterns asked in GCC, Big 4 and product-company interviews"],
      ["Now", "Module 2 · Joins without surprises"],
      ["Modules done", "1 of 10 (Module 2 built, waiting for your quiz, teach-back and Lab 2)"],
      ["Hands-on", "0 of 2 · Lab 2: run all five join types on 4 tables and break three of them"],
      ["Quizzes", "None taken · Quiz 2 (5 questions) is in the Teach panel"]
    ];
  }
})();
