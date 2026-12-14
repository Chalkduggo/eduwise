/* ===== Module 1 steps 8-14 (part D) ===== */
(function () {
  var S = window.COURSE.modules.m1.steps;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 8, from: "qb", to: "db", type: "req", ms: 6, info: "Role app_rw (not owner, no DDL) · SET LOCAL app.tenant_id = 'acme' · query + params sent separately",
    caption: "The query reaches Postgres. The app connects as a limited role that can read and write rows but cannot change tables, and it first tells the database which tenant this transaction is for.",
    why: "Least privilege limits the blast radius if something above fails. The per-transaction tenant setting feeds the second tenant wall at step 9.",
    deep: "Three things to check. The role: if the app connects as the table owner or a superuser, row-level security is skipped (owners bypass RLS unless the table has FORCE ROW LEVEL SECURITY; superusers and BYPASSRLS roles always bypass), and an injection could drop tables. The setting: SET LOCAL lasts only for the transaction, so a pooled connection cannot carry acme's tenant into the next request; a plain SET would leak across pooled requests. The protocol: with psycopg 3 the text and values travel as separate Parse and Bind messages. The role the app really uses in production lives in the deployment's secrets, so part of this is CANNOT VERIFY from code.",
    say: "The app runs as a non-owner role without DDL, and the tenant is set with SET LOCAL per transaction so pooled connections cannot leak it.",
    tip: "Least privilege: limit the blast radius.",
    decode: {
      parts: [{ name: "Session", share: 45, fields: [
        f("Role", "app_rw", "SELECT, INSERT, UPDATE on app tables. Not the owner, no CREATE or DROP.", true),
        f("Tenant setting", "SET LOCAL app.tenant_id = 'acme'", "Transaction-scoped, so it cannot bleed into the next request on the same pooled connection."),
        f("Timeout", "statement_timeout = 5s", "A runaway or abusive query is cancelled.", true)
      ] }, { name: "Wire", share: 55, fields: [
        f("Parse", "SELECT … WHERE tenant_id = $1 AND status = $2 …", "The SQL text, with numbered placeholders."),
        f("Bind", "$1='acme', $2='x'' OR ''1''=''1', $3=100", "Values only. Shown escaped here for display; on the wire they are raw bytes in a separate field."),
        f("Evidence", "db/session.py:15 · migrations/0003_roles.sql", "Role grants and the SET LOCAL helper. Production DSN: CANNOT VERIFY.", true)
      ] }],
      raw: "-- migrations/0003_roles.sql (E.G.)\nCREATE ROLE app_rw LOGIN;\nGRANT SELECT, INSERT, UPDATE ON orders, connections TO app_rw;\n-- no ownership, no CREATE on schema, no BYPASSRLS\n\n-- per request, db/session.py\nBEGIN;\nSET LOCAL app.tenant_id = 'acme';\n<preview query>\nCOMMIT;"
    }
  });

  S.push({
    n: 9, from: "db", to: "qb", type: "hit", ms: 3, info: "RLS policy tenant_isolation also applies tenant_id = 'acme' · status = the literal 12-char string · 0 rows",
    caption: "Postgres compares the status column with the whole string x' OR '1'='1, finds no order with that status, and returns nothing. Separately, the row-level security policy would have hidden other tenants' rows even if the code had no tenant filter.",
    why: "The injection probe failed because it was data, not code. RLS is the second wall: one forgotten WHERE tenant_id in some future endpoint is then a bug, not a cross-tenant breach.",
    deep: "The policy: ALTER TABLE orders ENABLE ROW LEVEL SECURITY; ALTER TABLE orders FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON orders USING (tenant_id = current_setting('app.tenant_id')). Note what RLS does not fix: an injection can still read anything the tenant can see, run expensive queries, or read tables without RLS (for example a shared connections table holding credentials). So RLS complements parameters, it does not replace them. Review evidence is the migration that enables and forces RLS on every tenant table, plus a test that queries as tenant A and asserts no tenant B rows.",
    say: "The value was compared as a literal, so 0 rows. RLS with FORCE is the second wall that turns a missed tenant filter into a non-event.",
    tip: "Defence in depth: the second wall.",
    predict: { question: "Imagine a developer forgot AND tenant_id = %s in this query. With the RLS policy forced on orders, what would the preview return?",
      options: ["Orders from every tenant", "Only acme's orders that match the filter", "An error, because the filter is missing"], answer: 1,
      explain: "The policy adds tenant_id = current_setting('app.tenant_id') to every query on orders for this role, whatever the SQL says. That is why multi-tenant reviews check for RLS with FORCE: it catches the filter someone forgets. Without FORCE, an app connecting as the table owner would bypass it." },
    decode: {
      parts: [{ name: "Policy", share: 50, fields: [
        f("Table", "orders", "RLS enabled and forced, so even the owner is filtered.", true),
        f("USING", "tenant_id = current_setting('app.tenant_id')", "The tenant set at step 8."),
        f("Evidence", "migrations/0007_rls.sql", "Cite the migration, and check every tenant table has one.", true)
      ] }, { name: "Execution", share: 50, fields: [
        f("Predicate", "status = 'x'' OR ''1''=''1'", "One string comparison. The quote and OR are characters, not syntax."),
        f("Rows", "0", "No order has that status."),
        f("Not covered", "tables without RLS", "Shared tables (connections, users) need their own policy or no tenant access.")
      ] }],
      raw: "-- migrations/0007_rls.sql (E.G.)\nALTER TABLE orders ENABLE ROW LEVEL SECURITY;\nALTER TABLE orders FORCE ROW LEVEL SECURITY;\nCREATE POLICY tenant_isolation ON orders\n  USING (tenant_id = current_setting('app.tenant_id'));\n\n-- effective plan (E.G.)\nLimit  ->  Index Scan using orders_tenant_status_idx on orders\n  Index Cond: (tenant_id = 'acme' AND status = 'x'' OR ''1''=''1')"
    }
  });

  S.push({
    n: 10, from: "qb", to: "handler", type: "resp", ms: 1, info: "0 rows · LIMIT 100 · columns: id, status, amount, created_at (no PII)",
    caption: "The handler gets back an empty result. Even a successful preview could never return more than 100 rows, and it only selects four columns, none of them personal data.",
    why: "Limits and column selection reduce what any bug can leak. A reviewer checks what a feature returns at its worst, not only on a normal day.",
    deep: "Excessive data exposure (OWASP API3:2023, broken object property level authorization) happens when handlers return SELECT * and let the frontend hide fields. Here the query names its columns. For connector previews of customer tables, Module 8 adds masking of sensitive columns (email, phone) in samples. The LIMIT is enforced on the server (validated at step 6 and in SQL), not by the UI.",
    say: "The preview returns named columns and at most 100 rows, enforced server-side, so even a bug cannot dump a table through this path.",
    tip: "Least data: name columns, cap rows.",
    decode: {
      parts: [{ name: "Result", share: 50, fields: [
        f("Rows", "0", "The probe matched nothing."),
        f("Row cap", "100", "Server-enforced in validation and SQL.")
      ] }, { name: "Exposure", share: 50, fields: [
        f("Columns", "id, status, amount, created_at", "Named, not SELECT *."),
        f("PII", "none in this table's preview", "Customer tables with emails need masking (Module 8).", true)
      ] }],
      raw: "rows = []        # cur.fetchall()\ncolumns = [\"id\", \"status\", \"amount\", \"created_at\"]"
    }
  });

  S.push({
    n: 11, from: "handler", to: "log", type: "write", ms: 2, info: "Audit event (JSON): user, tenant, connection, table, filter (escaped), rows = 0, waf_score = 5, request id",
    caption: "The handler records who previewed which table, with which filter, and how many rows came back. The filter is stored as an escaped JSON string, so it cannot forge extra log lines.",
    why: "Audit logs answer 'who looked at what' after an incident, and repeated probe strings in them are an early warning. Structured logging also prevents log injection.",
    deep: "Log injection: if a handler writes free text such as 'filter=' + status and the value contains a newline, an attacker can forge a fake log entry. JSON-encoding the field escapes newlines and quotes. What to log: actor, tenant, object, action, result size, request id, and the WAF score so the security team can correlate. What not to log: secrets, tokens, full row data. Checklist 14 covers audit log coverage and tamper resistance (append-only storage, separate account); here you only note the evidence.",
    say: "Data access is audit-logged as structured JSON with the actor, tenant and row count, which also neutralises log injection.",
    tip: "Repudiation: who did what, provably.",
    decode: {
      parts: [{ name: "Event", share: 60, fields: [
        f("actor / tenant", "u_5531 / acme", "Who did it.", true),
        f("action / object", "preview / c_812.orders", "What they touched."),
        f("filter", "\"x' OR '1'='1\"", "JSON-escaped string: a newline would become \\n, not a new log line.")
      ] }, { name: "Signals", share: 40, fields: [
        f("rows", "0", "Result size. Large values flag mass reads."),
        f("waf_score", "5", "Correlates app logs with the edge.", true),
        f("Evidence", "audit.py:12 · logging config", "Storage immutability: CANNOT VERIFY from code.", true)
      ] }],
      raw: "{\"ts\":\"2026-11-19T10:42:07.112Z\",\"req\":\"9f3c…\",\"actor\":\"u_5531\",\"tenant\":\"acme\",\n \"action\":\"preview\",\"object\":\"c_812.orders\",\"filter\":{\"status\":\"x' OR '1'='1\"},\n \"rows\":0,\"waf_score\":5}   (E.G.)"
    }
  });

  S.push({
    n: 12, from: "handler", to: "browser", type: "resp", ms: 30, info: "200 OK · { rows: [], count: 0 } · errors would be generic: 'Preview failed', request id 9f3c…",
    caption: "The user sees an empty preview. Nothing about the database, the query or the code is revealed. Had something gone wrong, they would see a generic message and a request id that support can look up.",
    why: "Responses are an output trust boundary. Verbose errors (SQL text, stack traces, hostnames) give attackers a map; generic errors with a request id give support the same detail safely.",
    deep: "In FastAPI or Django, debug mode returns stack traces; check that it is off in production settings and that a global exception handler returns a generic body. In the 'Debug errors on' replay you will see what leaks. Response headers (CSP, HSTS, X-Content-Type-Options) are Module 5. For now, record: generic error handler exists (file:line), debug off in the production config (if the config is in the repo; if it comes from environment variables, CANNOT VERIFY and name the deployment setting).",
    say: "The response reveals nothing about the query; errors are generic with a request id, and I verify debug is off in the production config.",
    tip: "Information disclosure: say little, log a lot.",
    decode: {
      parts: [{ name: "Response", share: 50, fields: [
        f("Status", "200 OK", "The request was valid; it simply matched nothing."),
        f("Body", "{ rows: [], count: 0 }", "No hint that the string looked suspicious.")
      ] }, { name: "On error", share: 50, fields: [
        f("Message", "Preview failed", "Generic text only."),
        f("request_id", "9f3c…", "Lets support find the full error in the logs.", true),
        f("Evidence", "main.py:58 exception handler · settings DEBUG=False", "Production value from env: CANNOT VERIFY.", true)
      ] }],
      raw: "HTTP/2 200\ncontent-type: application/json\nx-request-id: 9f3c…\n\n{\"columns\":[\"id\",\"status\",\"amount\",\"created_at\"],\"rows\":[],\"count\":0}"
    }
  });

  S.push({
    n: 13, from: "review", to: "qb", type: "req", ms: 1800000, info: "Trace every query path: 42 execute / text() calls · 3 string-built leads · 1 real finding (export.py:88)",
    caption: "Now the review itself. One safe path proves nothing about the others, so you search the whole repo for every place SQL is built, and read each match. Three look risky; one is a false positive and two are real.",
    why: "Attackers need one hole, so the reviewer's unit of work is every path, not the main one. Tools find leads; reading the code turns a lead into a finding or a false positive.",
    deep: "Search for: execute(, executemany(, text(, raw(, cursor, f\" or .format( or + near SELECT/INSERT/UPDATE/ORDER BY, and dynamic identifiers. Semgrep and Bandit have rules for this (Bandit B608 flags string-built SQL). Read each hit: preview.py:41 uses sql.SQL.format with Identifier (safe, false positive); export.py:88 builds ORDER BY {sort} with an f-string inside SQLAlchemy text() and no allowlist (real: identifier injection, reachable by any role with export); admin.py:14 concatenates an email into SQL (real, value injection, admin-only, still a finding). Lab 1 reproduces this exact search on a 3-file repo.",
    say: "I enumerate every query construction site with grep plus Semgrep, then read each one; tool hits are leads, and I record false positives too so the next reviewer does not redo them.",
    tip: "Every path, not just the happy one.",
    decode: {
      parts: [{ name: "Search", share: 35, fields: [
        f("Patterns", "execute( · text( · f\" · .format( · + near SQL", "Where SQL text gets built.", true),
        f("Tools", "grep, Semgrep, Bandit B608", "Fast leads. They miss some and flag some safe code.")
      ] }, { name: "Leads", share: 65, fields: [
        f("preview.py:41", "sql.SQL(…).format(Identifier…)", "False positive: Composable objects only. Safe.", true),
        f("export.py:88", "text(f\"… ORDER BY {sort}\")", "Real. Sort from the request, no allowlist. Identifier injection.", true),
        f("admin.py:14", "\"… email = '\" + email + \"'\"", "Real. Value injection on an admin page. Admin input is still untrusted.", true)
      ] }],
      raw: "$ semgrep --config p/python --config p/sql-injection .   (E.G.)\nexport.py:88   python.sqlalchemy.security.sqlalchemy-execute-raw-query\nadmin.py:14    python.lang.security.audit.formatted-sql-query\n$ bandit -r . -t B608\n>> Issue: [B608:hardcoded_sql_expressions] Possible SQL injection vector\n   Location: ./export.py:88\n   Location: ./admin.py:14\n   Location: ./preview.py:41   <- read it: false positive"
    }
  });

  S.push({
    n: 14, from: "review", to: "report", type: "write", ms: 600000, info: "Record: values PARTIAL (admin.py:14) · identifiers PARTIAL (export.py:88) · RLS ADDRESSED · WAF CANNOT VERIFY",
    caption: "You write the findings in the brief's format: one status per item, evidence as file:line, a one-line fix for anything PARTIAL or NOT ADDRESSED, and a note on what code cannot show.",
    why: "The report is the product of the review. Precise status plus evidence lets an engineer fix the right line in one task and lets a manager trust the counts.",
    deep: "Rules from your brief, applied: no ADDRESSED without evidence; a library being installed is not evidence; one unsafe path makes an item PARTIAL (and its severity still goes into the top risks); things in consoles and environments are CANNOT VERIFY with an exact place to look. A useful habit is to separate the item status (how complete the control is) from the risk ranking (how bad the gap is): export.py:88 is reachable by every tenant with export rights, so it ranks high even though most paths are safe.",
    say: "SQL injection is PARTIAL: parameters are used on 40 of 42 paths, with two string-built queries at export.py:88 and admin.py:14; fix both, add a Semgrep rule to CI, and the item becomes ADDRESSED.",
    tip: "Status + evidence + one-line fix.",
    predict: { question: "Preview is safe, but export.py:88 puts the sort value straight into ORDER BY. How do you record 'SQL injection (including column and table names)'?",
      options: ["ADDRESSED: 40 of 42 paths are safe and the ORM is installed", "PARTIAL: parameters are used, but export.py:88 and admin.py:14 build SQL from input; fix both", "NOT APPLICABLE: export is a minor feature"], answer: 1,
      explain: "Some protection exists, so PARTIAL, and the evidence must name exactly what is missing. ADDRESSED would be false comfort: attackers only need the one path. The gap still ranks high in the top-10 risks because any tenant with export rights can reach it." },
    decode: {
      parts: [{ name: "Category 4 · Injection", share: 55, fields: [
        f("SQL injection", "PARTIAL", "Bound params on 40 of 42 paths (preview.py:41 …). Gaps: export.py:88 (ORDER BY), admin.py:14 (email). Fix: allowlist + Identifier; bind email.", true),
        f("Log injection", "ADDRESSED", "audit.py:12 writes JSON; fields are escaped.", true)
      ] }, { name: "Cross-cutting", share: 45, fields: [
        f("Missing RLS / tenant filters", "ADDRESSED", "migrations/0007_rls.sql ENABLE + FORCE on orders; tenant test tests/test_rls.py:8.", true),
        f("Verbose errors", "PARTIAL", "main.py:58 generic handler; DEBUG comes from env → CANNOT VERIFY prod value.", true),
        f("WAF", "CANNOT VERIFY", "Check the edge console: rule group, mode (detect vs block), paths covered.", true)
      ] }],
      raw: "| #   | Item                                  | Status        | Evidence or Reason                                   | Fix |\n| 4.1 | SQL injection (incl. column/table)    | PARTIAL       | params on 40/42 paths, preview.py:41;                | export.py:88 allowlist + sql.Identifier;\n|     |                                       |               | export.py:88 f-string ORDER BY; admin.py:14 concat   | admin.py:14 bind email as parameter |\n| 2.1 | Missing RLS or tenant filters         | ADDRESSED     | migrations/0007_rls.sql ENABLE+FORCE; tests/test_rls.py:8 | — |\n| 6.4 | Verbose errors and stack traces       | PARTIAL       | main.py:58 generic handler; DEBUG from env           | assert DEBUG=False at startup in prod |\n| 10.8| WAF / DDoS protection                 | CANNOT VERIFY | config not in repo                                   | check edge console: rules, mode, paths |\n(E.G. file names and line numbers)"
    }
  });
})();
