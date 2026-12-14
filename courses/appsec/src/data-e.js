/* ===== Module 1: failures, practice, mistakes, interview (part E) ===== */
(function () {
  var M = window.COURSE.modules.m1;

  M.failures = [
    { id: "none", label: "Healthy (parameters + allowlist + RLS)", note: "" },
    { id: "concat", label: "String-built query", killNodes: ["qb"],
      note: "Rewind. An earlier version of preview.py, written in a hurry: the tenant and status are pasted into an f-string. Validation and RLS are still in place. Watch what they can and cannot save.",
      fix: "Fix: build the query with placeholders and pass values as parameters (preview.py:41), one changed line. Then add a Semgrep or Bandit B608 rule to CI so a string-built query fails the build. RLS limited this to one tenant's orders, but the same hole could read any table without RLS, such as stored connection credentials.",
      patch: {
        7: { type: "fail", info: "f\"… WHERE tenant_id = '{tenant}' AND status = '{status}' …\": the user's text becomes part of the SQL",
             caption: "The builder pastes the status into the SQL text. The user's quote closes the string the developer opened, and OR '1'='1' becomes part of the query's logic.",
             why: "Injection is exactly this moment: data crossing into code. Everything before it (TLS, JWT, validation) did its job and could not help.", tip: "Data became code." },
        8: { type: "fail", info: "Query text sent: … WHERE tenant_id = 'acme' AND status = 'x' OR '1'='1' ORDER BY created_at",
             caption: "Postgres receives one string of SQL. It cannot tell which parts the developer wrote and which the user typed.",
             why: "Without parameters, the database has no way to know where the user's input starts and ends." },
        9: { type: "fail", info: "Condition is always true · RLS still filters to acme · a UNION over the unprotected connections table would not be filtered",
             caption: "The WHERE clause is now always true, so every acme order the policy allows comes back. RLS saved other tenants' orders, but it cannot stop the attacker from adding their own query against a table that has no policy, such as the connections table with every tenant's stored credentials.",
             why: "RLS limits which rows a query sees; it does not stop someone rewriting the query. Parameters and RLS solve different problems." },
        10: { type: "fail", info: "100 rows returned (the server-side cap is the only thing still limiting the leak)",
              caption: "The handler receives 100 rows that should have matched nothing. The row cap and named columns are now the only limit on what leaks.", why: "Layers that seemed minor (LIMIT, named columns) decide how bad a breach is." },
        12: { type: "fail", info: "200 OK · 100 rows for a filter that should match none · no error, no alert",
              caption: "The user sees a full table for a nonsense filter, which tells them the field is injectable. Nothing errored, so nothing alerted.", why: "Successful injection is usually silent. Detection needs the audit log (rows vs filter) and the WAF score together." },
        14: { type: "fail", info: "Record: SQL injection NOT ADDRESSED on preview.py:41 · rank 1 in the top-10 risks",
              caption: "In the report, the item is NOT ADDRESSED on the main data path, with the line and the fix. It goes to the top of the risk list, before any customer data touches the product.", why: "Status says how complete the control is; the ranking says how urgently to fix it." }
      } },
    { id: "colsort", label: "Sort column passed through", killNodes: ["valid"],
      note: "Same healthy design, but the sort allowlist was removed so customers can sort by any column, and the builder pastes sort into ORDER BY. Values are still bound as parameters. The user sets sort to an expression like the one in Lab 1.",
      fix: "Fix: allowlist sortable columns per table on the server (from the connection's schema cache) and quote with sql.Identifier. Parameters cannot help here because ORDER BY takes a name, not a value. Slide Load: a rate limit turns minutes into hours, but only the allowlist closes the hole.",
      patch: {
        6: { type: "fail", info: "status, table, limit validated · sort accepted as any string",
             caption: "Validation still checks the status and the table, but sort now accepts anything, including an SQL expression.", why: "One unvalidated identifier is enough. Reviewers check every input, not most of them." },
        7: { type: "fail", info: "f\"… ORDER BY {sort}\" · values still bound with %s, the name is pasted",
             caption: "The query uses parameters for values, which looks safe in review, but pastes the sort text straight into ORDER BY.",
             why: "Parameters only protect values. This is why the checklist says 'including column and table names'." },
        9: { type: "fail", info: "The attacker's expression decides the row order: one yes/no answer per request (blind injection)",
             caption: "The database runs the expression inside ORDER BY. The rows come back in one order if a hidden condition is true and another if false. One request answers one yes/no question.",
             why: "Blind injection leaks data one bit at a time without errors or visible output. Slow, quiet and real." },
        12: { type: "fail", info: "200 OK every time · E.G. ≈ 56,000 requests read 200 stored credentials",
              caption: "Every response is a normal 200. Repeated thousands of times, the yes/no answers spell out data the user should never see.",
              why: "No error and no unusual row count, so only rate limits, WAF scores and audit-log volume give it away." },
        14: { type: "fail", info: "Record: SQL injection in identifiers NOT ADDRESSED (preview.py:41 ORDER BY) · high risk",
              caption: "The report marks identifier injection NOT ADDRESSED with the line, even though value parameters are used everywhere.", why: "A query that is 'parameterised' can still be injectable." }
      } },
    { id: "notenant", label: "Tenant id taken from a header", killNodes: [],
      note: "A developer added X-Tenant-Id 'so the support console can switch tenants'. The handler now prefers the header over the token. The acme user sets it to globex.",
      fix: "Fix: read tenant_id only from the verified token (middleware/auth.py), delete the header path, and give support a separate, audited impersonation flow. Add a test: request with a valid acme token and X-Tenant-Id: globex must return 404. RLS was on and did exactly what it was told: the wall is only as good as the tenant you hand it.",
      patch: {
        2: { type: "req", info: "Same request plus header X-Tenant-Id: globex",
             caption: "The user adds one header in their proxy: X-Tenant-Id: globex, a tenant name they saw on a public case study.", why: "Any header can be set by the client. Trusting one for identity is spoofing." },
        4: { type: "fail", info: "JWT verified (tid = acme) · handler prefers X-Tenant-Id → tenant_id = globex",
             caption: "Authentication passes, because the token is valid. Then the handler overwrites the tenant with the header value.", why: "Authentication was fine; the bug is using an untrusted source for an authorisation decision." },
        5: { type: "fail", info: "Lookup scoped to globex · globex's connection c_813 loads",
             caption: "The ownership check now checks against globex, so globex's connection passes it.", why: "An authorisation check is only as good as its inputs." },
        8: { type: "fail", info: "SET LOCAL app.tenant_id = 'globex' (from the header)",
             caption: "The session tells Postgres this transaction belongs to globex.", why: "Defence in depth fails when every layer is fed the same bad value." },
        9: { type: "fail", info: "RLS filters faithfully to globex: another company's orders returned",
             caption: "Row-level security works perfectly and returns globex's rows, because that is the tenant it was given.", why: "RLS stops forgotten filters, not a wrong tenant. The source of the tenant id is the real control." },
        12: { type: "fail", info: "200 OK · globex's orders shown to an acme viewer",
              caption: "The acme user sees another customer's data. In a SaaS ETL tool this is the incident that ends enterprise deals.", why: "Cross-tenant leakage is usually rated critical: one bug, every customer." },
        14: { type: "fail", info: "Record: Missing tenant filters / privilege escalation NOT ADDRESSED (handlers/preview.py:18 reads X-Tenant-Id) · critical",
              caption: "The report marks cross-tenant isolation NOT ADDRESSED with the exact line that reads the header, and puts it first in the top risks.", why: "Say the line, the impact (every tenant) and the one-task fix." }
      } },
    { id: "verbose", label: "Debug errors on", killNodes: [],
      note: "Production was deployed with DEBUG=true after a late-night fix. The user sends a status value the database cannot store (E.G. a NUL byte) to see what happens.",
      fix: "Fix: a global exception handler that returns 'Preview failed' plus a request id (main.py:58), DEBUG forced off in production with a startup assertion, and errors logged server-side only. Verify the deployed value in the hosting environment's settings: from code it is CANNOT VERIFY.",
      patch: {
        9: { type: "fail", info: "Postgres raises an error on the value (E.G. invalid byte sequence)",
             caption: "The database rejects the value with an error. That is fine and safe; what matters is where the error goes next.", why: "Errors are normal. Leaking them is the bug." },
        10: { type: "fail", info: "Exception propagates to the framework's debug handler",
              caption: "No handler catches it, and debug mode turns it into a detailed HTML page.", why: "Debug pages are built for developers, who need every detail. Attackers like the same details." },
        12: { type: "fail", info: "500 · stack trace with SQL text, table and column names, host db-prod-1.internal:5432, library versions",
              caption: "The user receives the full stack trace: the query text, internal table names, the database host and the exact library versions to look up CVEs for.", why: "Information disclosure turns a blind attack into a guided one." },
        14: { type: "fail", info: "Record: Verbose errors NOT ADDRESSED · Debug mode CANNOT VERIFY (env) → check hosting settings",
              caption: "Two rows in the report: the missing handler is NOT ADDRESSED, and the production DEBUG value is CANNOT VERIFY with the exact settings page to check.", why: "Separate what code proves from what only the environment can show." }
      } }
  ];

  M.practice = [
    { level: "Easy", task: "List every attacker-controlled input in this request, then name the trust boundaries it crosses:\n\nPOST /api/v1/pipelines/p_77/run?dry_run=false\nCookie: session=…\nX-Forwarded-For: 10.0.0.5\nContent-Type: application/json\n\n{ \"tenant_id\": \"acme\", \"params\": { \"since\": \"2026-11-01\" } }",
      hint1: "Path, query string, headers, cookies and body all came from the client.",
      hint2: "Boundaries: internet to edge, edge to app (authentication), app to database or job runner, tenant to tenant.",
      solution: "Inputs: pipeline id p_77, dry_run, the session cookie, X-Forwarded-For (spoofable unless set by your own proxy), Content-Type, the body's tenant_id (must be ignored: take the tenant from the session) and params.since (validate as a date). Boundaries: internet to edge, edge to app (authentication), app to the job queue or worker (the run), app or worker to the database, and tenant to tenant (p_77 must belong to the caller's tenant).",
      why: "Listing inputs and boundaries is the first 10 minutes of every review. Findings like 'tenant_id from the body' come straight out of this list." },
    { level: "Easy", task: "Safe or unsafe? One reason each.\n(a) cur.execute(\"SELECT * FROM orders WHERE id = %s\", (order_id,))\n(b) cur.execute(f\"SELECT * FROM orders WHERE id = {int(order_id)}\")\n(c) conn.execute(text(f\"SELECT * FROM orders ORDER BY {sort}\"))\n(d) sql.SQL(\"SELECT * FROM orders ORDER BY {}\").format(sql.Identifier(sort))   # sort not checked\n(e) session.query(Order).filter(Order.status == status)",
      hint1: "Ask of each: can the user's text change the structure of the query?",
      hint2: "int() makes (b) a number; Identifier makes (d) a quoted name, but which name?",
      solution: "(a) Safe: bound parameter. (b) Safe for this value because int() rejects non-numbers, but fragile; reviewers ask for a parameter anyway. (c) Unsafe: identifier injection in ORDER BY. (d) Not injectable, because Identifier quotes it, but PARTIAL: without an allowlist the user can sort by any column, including hidden ones such as password_hash, which leaks information through ordering. (e) Safe: the ORM binds the value.",
      why: "Reading query code quickly and precisely is the core skill of the review, including the grey cases (b) and (d)." },
    { level: "Medium", task: "Run STRIDE on the preview feature. Give one concrete threat per letter and the control (with where you would look for evidence).",
      hint1: "S Spoofing, T Tampering, R Repudiation, I Information disclosure, D Denial of service, E Elevation of privilege.",
      hint2: "Map each to a step: token (4), inputs (2, 6, 7), audit log (11), errors and limits (10, 12), connection ownership and tenant (5, 8, 9).",
      solution: "S: forged or replayed token → pinned algorithm, signature, exp and aud checks (middleware/auth.py). T: tampered status or sort → parameters and allowlist (preview.py:41, schemas/preview.py). R: user denies running a query → structured audit log (audit.py) in append-only storage. I: other tenants' rows or verbose errors → tenant from token, RLS with FORCE (migrations/0007), generic errors (main.py:58), named columns. D: huge or slow previews → LIMIT 100, statement_timeout 5 s, rate limit at the edge. E: viewer using another tenant's connection or an admin-only table → ownership check (preview.py:22), role checks, least-privilege DB role.",
      why: "STRIDE gives you a checklist of questions at each boundary so you do not stop after the first threat you think of." },
    { level: "Interview", task: "Interviewer: 'Our ETL product lets users sort and filter on any column of their own databases, so we cannot hard-code a list of columns. How do you prevent SQL injection?'",
      hint1: "Values and identifiers need different answers.",
      hint2: "Where could a trustworthy list of column names come from, if not hard-coded?",
      solution: "Values: always bound parameters, never string-built. Identifiers: build the allowlist dynamically on the server from the connection's own schema (introspect information_schema when the connection is added, cache it per connection and tenant, refresh on demand), check the requested table and column against that cache, then quote with the driver's identifier helper (sql.Identifier). Filters arrive as structured JSON (column, operator from a fixed set, value), never as SQL text. Defence in depth: the connector's database user is read-only, statement_timeout and row limits apply, and the query runs in the tenant's own connection so RLS or per-tenant credentials limit any mistake. Test it: a Semgrep rule in CI for string-built SQL, and tests that a column not in the schema returns 422.",
      why: "This is the real version of the problem for a data product, and the answer shows you understand why parameters alone are not enough." },
    { level: "Debug", task: "Find the three security problems and fix each:\n\n@app.get(\"/api/v1/reports/{report_id}\")\ndef get_report(report_id: str, request: Request, sort: str = \"created_at\"):\n    tenant = request.headers.get(\"X-Tenant-Id\")\n    q = f\"SELECT * FROM reports WHERE id = '{report_id}' AND tenant_id = '{tenant}' ORDER BY {sort}\"\n    try:\n        return db.execute(q).fetchall()\n    except Exception as e:\n        return {\"error\": str(e), \"query\": q}",
      hint1: "Where does the tenant come from? How is the SQL built? What does the error path return?",
      hint2: "Three different checklist items: tenant isolation, injection (values and identifiers), verbose errors.",
      solution: "1 Tenant from a header: spoofable, cross-tenant read. Take tenant_id from the verified session or token. 2 f-string SQL: report_id and tenant are value injection; sort is identifier injection. Bind values with placeholders and allowlist sort, then quote with sql.Identifier. Also name the columns instead of SELECT *. 3 The error path returns the exception text and the query: information disclosure. Log it server-side with a request id and return a generic message. Bonus: no LIMIT, and a missing report should return 404.",
      why: "Real findings cluster. A reviewer who spots one bug in a handler reads the rest of it carefully." },
    { level: "Mini-project", task: "Mini-project 1 · Write real audit rows. Run Lab 1 part B (find_raw_sql.py) to create the 3-file repo dataflow_mini. Then, in the brief's table format (# | Item | Status | Evidence or Reason | Fix), write rows for: 4.1 SQL injection (including column and table names), 2.1 Missing RLS or tenant filters, 6.4 Verbose errors and stack traces, 13.2 No lockfiles or unpinned versions, and 10.8 No WAF or DDoS protection. Acceptance criteria: (1) every status is one of the six; (2) every ADDRESSED or PARTIAL cites a file:line; (3) every PARTIAL or NOT ADDRESSED has a one-line fix naming the file; (4) anything outside the 3 files is CANNOT VERIFY with where to check; (5) state at least one assumption.",
      hint1: "Read all three .py files and requirements.txt, not only the scanner's output. Which hit is the false positive?",
      hint2: "There is no migration folder, no error handler and no lockfile in the repo. What does that make RLS, errors and pinning?",
      solution: "A strong answer: 4.1 PARTIAL · preview.py:6-8 uses sql.SQL + Identifier + %s (safe; the scanner hit is a false positive) but only checks sort against ALLOWED_SORT, which is not defined in the repo; export.py:4 f-string ORDER BY {sort}; admin.py:2 concatenates email · Fix: export.py allowlist + quoted_name/Identifier; admin.py bind email; define ALLOWED_SORT. 2.1 PARTIAL · preview.py and export.py filter by tenant_id; admin.py:2 queries users with no tenant scope; no RLS migrations in repo · Fix: add tenant scope or confirm admin is platform-staff only; add RLS migration. 6.4 CANNOT VERIFY / NOT ADDRESSED · no error handler in these files; framework settings not present · check the app entry point and production settings. 13.2 PARTIAL · requirements.txt pins exact versions (SQLAlchemy==2.0.36) but there is no lockfile with hashes for transitive dependencies · Fix: pip-compile --generate-hashes to requirements.lock. 10.8 CANNOT VERIFY · no edge config in repo · check the CDN or cloud WAF console. Assumption: admin.py is reachable only by platform staff, not tenant admins.",
      why: "This is the exact output your target role produces. Doing it once on 3 files makes the 18-category version a matter of scale, not a new skill." }
  ];

  M.mistakes = [
    { m: "Marking SQL injection ADDRESSED because an ORM is in requirements.txt.", fix: "Find every query construction site (text(), raw execute, f-strings, .format, +) and read each. Installed ≠ configured ≠ used everywhere." },
    { m: "Fixing injection by escaping or stripping quotes.", fix: "Use bound parameters for values. Escaping is context-dependent and breaks legitimate data like O'Brien." },
    { m: "Assuming parameters also protect ORDER BY, table names or column names.", fix: "Identifiers cannot be bound. Allowlist from a server-side source and quote with the driver's identifier helper." },
    { m: "Treating the WAF as the fix.", fix: "Fix the code; the WAF is defence in depth. Its rules are outside the repo, so mark them CANNOT VERIFY and say where to check." },
    { m: "Reading tenant_id from a header, body or query parameter.", fix: "Take it only from the verified token or session. Test that a mismatched tenant returns 404." },
    { m: "Enabling RLS but connecting as the table owner (or with SET instead of SET LOCAL behind a pool).", fix: "FORCE ROW LEVEL SECURITY, a non-owner app role without BYPASSRLS, and transaction-scoped SET LOCAL." },
    { m: "Reporting a scanner hit as a finding without reading it.", fix: "Treat tool output as leads. Record false positives with the reason (for example sql.SQL.format with Identifier)." },
    { m: "Including a working exploit in the report.", fix: "Describe the impact and the reproduction steps in plain words for the fix owner; keep testing payloads inside authorised test scope." }
  ];

  M.daily = [
    { p: "A dashboard tool lets analysts type a custom WHERE clause for their tile.", fix: "That is a feature that runs user SQL. Treat it as code execution: a read-only database user, per-tenant credentials or RLS, statement timeouts and row limits, and preferably a structured filter builder (column, operator, value) instead of free SQL." },
    { p: "A pull request adds a 'sort by any column' option to an API.", fix: "Ask where the column list comes from. Require a server-side allowlist (hard-coded or from schema introspection) and identifier quoting, plus a test that an unknown column returns 422." },
    { p: "A penetration test report says 'SQL injection, critical' on an endpoint you thought was safe.", fix: "Reproduce in a test environment, find the exact line, check sibling endpoints for the same pattern (bugs travel in families), fix with parameters or allowlists, and add a CI rule so it cannot come back." }
  ];

  M.spoken60 = "When I review a feature for injection, I start by listing every entry point and every input the client controls: path ids, query parameters, headers, cookies, body fields, including the ones the UI hides behind dropdowns. Then I follow each input to wherever it meets an interpreter: SQL, a shell, a template, a prompt. For SQL the rule is simple to say: values always go in as bound parameters, and names such as columns or tables, which cannot be parameters, come from a server-side allowlist and get quoted with the driver's identifier helper. I do not accept escaping, input stripping or a WAF as the fix. Then I search the whole repo for every place SQL is built, raw execute calls, text with f-strings, format calls, concatenation, and read each hit, because scanners give leads and false positives. For multi-tenant data I also check the second wall: tenant from the token, row-level security with FORCE, and a least-privilege database role. Finally I write each checklist item with a status and a file and line, and anything I cannot see in code I mark cannot verify and say exactly where to look.";

  M.interview = [
    { q: "What is SQL injection, and how do you prevent it?",
      a: "It is when untrusted input becomes part of the text of a SQL query, so the user can change what the query does instead of just supplying a value. The fix is structural: use bound parameters for every value, so the driver sends the query and the data separately and the data can never change the syntax. For anything that cannot be a parameter, like a column in ORDER BY or a table name, I use a server-side allowlist and quote with the driver's identifier function. On top of that I add defence in depth: a least-privilege database role, row-level security for tenant data, and generic error messages. I would not count escaping or a WAF as the fix, only as extra layers.",
      followUp: "Are stored procedures safe? (Only if they do not build dynamic SQL inside with string concatenation; EXEC with a concatenated string is just as injectable.)",
      trap: "Trap: answering 'use an ORM'. ORMs help, but raw text(), extra() or string-built filters inside an ORM project are still injectable, and identifiers still need an allowlist." },
    { q: "Why can't you parameterise a column name, and what do you do instead?",
      a: "Parameters stand in for values in an already-parsed query. A column or table name is part of the query's structure, which the database has to know at parse and planning time, so drivers only let you bind values. For names I check the requested name against an allowlist built on the server, either hard-coded or, for a data product with arbitrary schemas, introspected from the connection and cached per tenant, and then I pass it through the driver's identifier quoting, like psycopg's sql.Identifier, so even an odd but allowed name cannot break out.",
      followUp: "Is quoting with Identifier enough without the allowlist? (It stops injection, but users could sort or filter on hidden columns, such as a password hash, and learn things from the ordering. Keep both.)" },
    { q: "How would you isolate tenants in a multi-tenant Postgres application?",
      a: "Several layers, so one mistake is not a breach. The tenant id comes only from the verified token, never from a header or body. Every lookup is scoped by tenant, and other tenants' objects return 404. In the database, row-level security is enabled and forced on every tenant table with a policy on tenant_id, set per transaction with SET LOCAL from the request context. The app connects as a role that does not own the tables and has no BYPASSRLS. And there are tests that log in as tenant A and assert nothing from tenant B ever comes back, including in exports, search and caches.",
      followUp: "What silently breaks RLS? (Connecting as the owner without FORCE, superuser or BYPASSRLS roles, a plain SET that leaks across pooled connections, new tables added without a policy, and security definer functions or views that run as the owner.)" },
    { q: "Walk me through how you would run a security review of a new product.",
      a: "I agree scope and context first: surfaces, stack, tenants, data and the stage. Then I draw the architecture with trust boundaries and list entry points, and run STRIDE at each boundary to get candidate threats. I review the code against a checklist, using tools like Semgrep, Bandit and secret scanning for leads, but reading every relevant path myself. Each item gets exactly one status, ADDRESSED, PARTIAL, NOT ADDRESSED, out of scope, not applicable or cannot verify, with file and line evidence, and anything in cloud consoles or CI settings I list separately with where to check. I finish with a ranked top-risk list and a fix plan split by milestone: before customer data, before launch, before enterprise sales, with each fix small enough for one task.",
      followUp: "How do you rank risks? (Impact times likelihood: what data or tenants are exposed, who can reach it (anonymous, any tenant, admin only), how easy it is to exploit, and whether it is detectable. A cross-tenant read by any user ranks above an admin-only issue.)" },
    { q: "We already have a WAF that blocks SQL injection. Do we still need to fix the code?",
      a: "Yes. A WAF matches patterns in requests, and the vulnerability is in how the query is built. Encodings, JSON bodies, second-order injection where the payload is stored first and used later, and new bypass techniques all get past signature rules. The WAF is useful as a layer and during an incident to buy time, but the fix is the bound parameter or the allowlist in the code, plus a CI rule so it does not come back. In the audit I record the code fix as the evidence, and the WAF itself as cannot verify from the repo.",
      followUp: "When would you use the WAF as a temporary control? (While a fix is being deployed: a virtual patch on the specific path, in block mode, with monitoring, and a ticket to remove it once the code is fixed.)",
      trap: "Trap: saying 'the WAF handles it'. Interviewers use this to see whether you know the difference between a control and a compensating control." },
    { q: "What is second-order SQL injection, and how would you find it in a review?",
      a: "The payload is stored safely first, for example as a pipeline name or a saved filter, and becomes dangerous later when some other code, often a background job or an admin report, reads it back and builds SQL from it with string formatting. The first request looks clean, so request-based tools and WAFs miss it. In review I treat data read from my own database as untrusted when it was originally user input, and I check the query construction in workers, schedulers and report generators as carefully as in API handlers.",
      followUp: "Where in an ETL product is it likely? (Saved transformations, user-defined column names reused in generated SQL, scheduled exports and templated destination table names.)" }
  ];
})();
