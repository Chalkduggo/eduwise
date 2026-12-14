/* ===== Module 1 core: overview, scene layout, load model (part B) ===== */
window.COURSE.modules.m1 = {
  id: "m1",
  label: "Module 1",
  duration: "about 40 minutes plus a 25-minute lab",
  title: "The review method and SQL injection",
  subtitle: "One tampered preview request, traced from browser to database and written up as audit evidence",
  scenario: "DataFlow Studio is a multi-tenant SaaS ETL tool (an example product, the one in your audit brief). Any user can open a connection and preview a table: pick a table, a sort column and a status filter. You are the AppSec reviewer. Follow one preview request in which a curious user from tenant acme has changed the filter to a textbook test string. Watch each trust boundary it crosses, which defence handles it, and what evidence you would cite. The last two steps are the review itself: you hunt every query path in the repo and record each checklist item with a status and a file:line.",
  fits: "Module 1 is the method every later module reuses: find the entry points, mark the trust boundaries, ask STRIDE questions at each one, and refuse to mark anything ADDRESSED without a file, function or line. SQL injection is the worked example because it shows the two ideas that recur everywhere: keep data separate from code, and enforce the important rule (tenant isolation) in more than one layer.",
  whyDefault: "An AppSec reviewer is paid for evidence, not opinions. Tracing one real input end to end teaches you where to look, what a real defence looks like in code, and how a plausible-looking defence (a WAF, an ORM in requirements.txt) can still leave a hole.",
  goal: [
    "Draw the trust boundaries of a web feature and list every attacker-controlled input, including the ones the UI never shows",
    "Explain why parameterised queries stop SQL injection in values, and why table and column names need an allowlist instead",
    "Classify a checklist item as ADDRESSED, PARTIAL, NOT ADDRESSED, OUT OF SCOPE, NOT APPLICABLE or CANNOT VERIFY, with file:line evidence",
    "Explain defence in depth for tenant isolation (tenant from the token, RLS, least-privilege DB role) and say what each layer catches"
  ],
  essential: [
    ["Essential", "Everything from the client is attacker-controlled: query string, body, headers, cookies, ids, hidden fields"],
    ["Essential", "A trust boundary is where data moves from less trusted to more trusted; validate and authorise there"],
    ["Essential", "SQL injection happens when input is pasted into query text; bound parameters keep values as data"],
    ["Essential", "Identifiers (table, column, ORDER BY) cannot be bound: allowlist them and quote with the driver's identifier helper"],
    ["Essential", "Audit status needs evidence: a file, function, config or line. A library being installed proves nothing"],
    ["Good to know", "STRIDE: Spoofing, Tampering, Repudiation, Information disclosure, Denial of service, Elevation of privilege"],
    ["Good to know", "Postgres row-level security as a second tenant wall, and why the app role must not own the table"],
    ["Optional now", "Blind and second-order injection details: you only need to recognise them, never to perform them"]
  ],
  preCheck: [
    { q: "The preview screen only offers a dropdown of 3 sort columns. Can a user send a different sort value?",
      options: ["No, the dropdown limits it", "Yes, anything in the request can be changed with browser dev tools or a proxy", "Only if they are an admin"], answer: 1,
      explain: "The browser is the attacker's machine. Dropdowns, hidden fields and disabled buttons are UX, not security. The server must check every value as if it were typed by hand." },
    { q: "Which code is safe from SQL injection in the status value?",
      options: ["\"... WHERE status = '\" + status + \"'\"", "f\"... WHERE status = '{status}'\" after removing quotes", "cur.execute(\"... WHERE status = %s\", (status,))"], answer: 2,
      explain: "With a bound parameter the driver sends the query text and the value separately, so the value can never change the query's structure. Stripping quotes is a blocklist and blocklists get bypassed." },
    { q: "requirements.txt lists SQLAlchemy, an ORM. Is 'SQL injection' therefore ADDRESSED?",
      options: ["Yes, ORMs prevent injection", "Not yet: you must find every query path and confirm none builds SQL from strings", "Not applicable"], answer: 1,
      explain: "ORMs are safe when you use their query builder. text(f\"...\"), raw execute with string concatenation and dynamic ORDER BY are all still possible inside an ORM project. Installed is not configured, and configured is not used everywhere." }
  ],
  analogy: {
    text: "A SQL query is a form the database fills in and obeys. String-building the query is like letting a customer write directly onto the instruction sheet: if they write 'and also give me every other customer's file', the clerk reads it as an instruction. A parameterised query is a printed form with labelled boxes: whatever the customer writes in the 'status' box is only ever read as a status, even if it looks like an instruction. Row-level security is a clerk who checks the company name on every file before handing it over, whatever the form says. The reviewer is the auditor who walks every counter in the building, not just the main one, and writes down which counter uses printed forms.",
    breaksWhen: "The form has no box for 'which column to sort by'. Column and table names are part of the instruction sheet itself, so parameters cannot protect them: you need a fixed list of allowed names. And the analogy hides that injection is not only SQL: the same 'data became instructions' mistake appears in shells, templates, HTML, LDAP and LLM prompts (Modules 5 and 8)."
  },
  overview: {
    simple: "Application security is making sure the software only does what its owners intended, even when someone sends it input on purpose to make it misbehave. The core habit is simple: everything that arrives from outside is untrusted until checked. In this module one user changes a preview filter to a string that, in badly written code, would turn the database's instructions into 'show me everything'. You watch the request pass the edge, get authenticated, get validated, and reach the database as plain data, so it matches nothing. Then you do the job a security reviewer does: read every place in the code that talks to the database and write down, with the exact file and line, what is safe and what is not.",
    detailed: "Map the feature first: entry point GET /api/v1/connections/{id}/preview with path id, query parameters table, sort, status and limit, plus headers and the session token. Trust boundaries: internet to edge, edge to app (authentication), app to database (query construction), and tenant to tenant (authorisation). At each boundary ask STRIDE questions. SQL injection exists when untrusted input becomes part of query text. The fix for values is bound parameters (psycopg %s, SQLAlchemy :name, JDBC ?): the driver, not your code, handles the value: psycopg 3 and JDBC send text and values separately (Postgres Parse then Bind messages), and drivers that quote client-side, such as psycopg2, do it with the server's rules, so values cannot alter syntax. Identifiers cannot be parameters, so dynamic table and column names must come from an allowlist built server-side (for example the connection's introspected schema) and be quoted with sql.Identifier or quoted_name. Tenant isolation should not rely on one WHERE clause: take tenant_id from the verified token, set it per transaction (SET LOCAL app.tenant_id), enable and FORCE row-level security with a policy on tenant_id, and run the app as a role that does not own the tables and cannot run DDL. Then report: every item gets one status and evidence.",
    interview: "Lead with method, not a payload: 'I list entry points and trust boundaries, then check each input for how it reaches an interpreter.' For SQL injection say the two-part fix cleanly: parameters for values, allowlist plus identifier quoting for names, and say why escaping and WAFs are not fixes. Add defence in depth for multi-tenant data: tenant from the token, RLS with FORCE, least-privilege role, so one missed filter is not a breach. Show reviewer discipline: 'An ORM in requirements.txt is not evidence; I grep for text(), raw execute, f-strings and format near SQL, and I read each hit because some are false positives like psycopg's sql.SQL.format.' Strong candidates also name what code cannot show (WAF rules, DB network exposure, the role the app really connects as in production) and mark those CANNOT VERIFY with where to look."
  },
  tradeoffs: [
    "Bound parameters vs escaping: parameters are structural and cannot be bypassed by clever encoding; escaping depends on getting every character set and context right, so reviewers treat it as PARTIAL at best",
    "Allowlist vs blocklist: an allowlist of 3 sort columns is short and complete; a blocklist of 'dangerous characters' is endless and always missing something",
    "RLS vs application filters only: RLS catches a forgotten WHERE tenant_id, but adds a per-transaction setting, harder debugging and some planner cost; it is worth it for multi-tenant data",
    "WAF vs fixing the code: a WAF blocks noisy, known patterns quickly and buys time during an incident, but false positives annoy users and bypasses exist. It is defence in depth, never the evidence for ADDRESSED",
    "Strict audit statuses vs speed: requiring file:line evidence makes an audit slower, but a report that says 'handled' without proof gives false comfort, which is worse than a known gap"
  ],
  facts: {
    problem: "Untrusted input reaching an interpreter (here SQL) as code instead of data, and tenant data leaking because one filter was forgotten. The review method turns 'we think it is secure' into a list of items, each with a status and evidence.",
    useWhen: "Any feature that builds a query, command, template or prompt from user input; any multi-tenant table; every security review, pull request touching data access, and pre-launch audit.",
    avoidWhen: "Do not rely on input sanitising or a WAF as the main defence. Do not mark items ADDRESSED from a dependency list, a README claim or a framework default you have not seen configured.",
    numbers: "E.G. one string-built query can return every row in one request. A blind injection needs thousands of yes/no requests (about 56,000 to read 200 stored credentials), so rate limits slow it but never fix it. OWASP Top 10 2021 ranks Broken Access Control 1st and Injection 3rd; the 2025 edition keeps access control at the top.",
    tools: "Driver parameters (psycopg, SQLAlchemy, JDBC PreparedStatement), psycopg sql.Identifier, Postgres row-level security, Semgrep and Bandit for finding raw SQL, sqlmap and Burp Suite for authorised testing, OWASP ASVS and the OWASP Cheat Sheet Series as references.",
    failsHow: "f-strings and concatenation in execute or text(), dynamic ORDER BY or table names passed straight through, tenant id read from a request header, the app connecting as the table owner (RLS silently off), and verbose database errors returned to the browser."
  },
  layers: { client: ["attacker", "browser"], edge: ["edge", "api"], app: ["handler", "valid", "qb"], data: ["db", "log"], review: ["review", "report"] },
  seqOrder: ["attacker", "browser", "edge", "api", "handler", "valid", "qb", "db", "log", "review", "report"],
  zones: [
    { id: "clientz", x: 12, y: 18, w: 136, h: 470, label: "CLIENT · UNTRUSTED", cls: "az" },
    { id: "edgez", x: 156, y: 18, w: 144, h: 470, label: "EDGE", cls: "region" },
    { id: "appz", x: 308, y: 18, w: 332, h: 470, label: "APP · TRUSTED CODE", cls: "region" },
    { id: "dataz", x: 648, y: 18, w: 220, h: 300, label: "DATA", cls: "az" },
    { id: "reviewz", x: 648, y: 326, w: 220, h: 162, label: "REVIEW · YOU", cls: "region" }
  ],
  nodes: [
    { id: "attacker", kind: "person", label: "Tenant user", short: "User", sub: "acme · role viewer", x: 80, y: 120 },
    { id: "browser", kind: "laptop", label: "Web app", short: "Browser", sub: "app.dataflow.example", x: 80, y: 330 },
    { id: "edge", kind: "cloud", label: "Edge / WAF", short: "Edge", sub: "TLS 1.3 · 120 req/min", x: 228, y: 120 },
    { id: "api", kind: "gateway", label: "API gateway", short: "Gateway", sub: "JWT check · tenant", x: 228, y: 330 },
    { id: "handler", kind: "chip", label: "Preview handler", short: "Handler", sub: "preview.py", x: 400, y: 150 },
    { id: "valid", kind: "scale", label: "Validation", short: "Validate", sub: "schema + allowlist", x: 400, y: 370 },
    { id: "qb", kind: "laptop", label: "Query builder", short: "Query", sub: "bound parameters", x: 560, y: 370 },
    { id: "db", kind: "cylinder", label: "Tenant DB", short: "DB", sub: "Postgres · RLS on", x: 758, y: 105 },
    { id: "log", kind: "tray", label: "Audit log", short: "Audit log", sub: "append-only", x: 758, y: 240 },
    { id: "review", kind: "lens", label: "Reviewer", short: "Reviewer", sub: "repo access", x: 705, y: 390 },
    { id: "report", kind: "doc", label: "Audit report", short: "Report", sub: "status + proof", x: 818, y: 390 }
  ],
  links: [
    { from: "attacker", to: "browser" }, { from: "browser", to: "edge" }, { from: "edge", to: "api" }, { from: "api", to: "handler" },
    { from: "handler", to: "valid" }, { from: "valid", to: "qb" }, { from: "qb", to: "db" }, { from: "handler", to: "db" },
    { from: "handler", to: "log" }, { from: "review", to: "qb" }, { from: "review", to: "report" }
  ],
  infoAt: [14, 508],
  load: { min: 1, max: 100000, start: 40, unit: "requests/min from one account" },
  loadModel: function (n, f) {
    var LIMIT = 120, pass = Math.min(n, LIMIT), id = f.id, use = {}, fmt = window.COURSE.fmtDur, minMs = 60000;
    use.edge = Math.min(1, n / LIMIT); use.api = pass / 600; use.handler = pass / 400; use.db = pass / 900;
    var blocked = n > LIMIT ? " · " + Math.round(100 * (n - LIMIT) / n) + "% GET 429" : "";
    if (id === "concat") {
      use.db = Math.min(1, 0.4 + pass / 300);
      return { use: use, ok: false, line1: "STRING-BUILT QUERY · " + pass + "/MIN REACH THE APP" + blocked,
        line2: "Rate limiting cannot help: the very first request returns every tenant's orders." };
    }
    if (id === "colsort") {
      var t = 56000 / pass * minMs; use.db = Math.min(1, pass / 150);
      return { use: use, ok: false, line1: "BLIND ORDER BY INJECTION · E.G. 56,000 YES/NO REQUESTS" + blocked,
        line2: "At " + pass + "/min that is about " + fmt(t) + " to read 200 stored credentials. Rate limits slow it; only the allowlist fixes it." };
    }
    if (id === "notenant") {
      var t2 = 3000 / pass * minMs;
      return { use: use, ok: false, line1: "TENANT FROM A HEADER · E.G. 3,000 TENANT IDS TO TRY" + blocked,
        line2: "Each guessed id is another company's data: every tenant in about " + fmt(t2) + " at " + pass + "/min." };
    }
    if (id === "verbose") {
      return { use: use, ok: false, line1: "DEBUG ERRORS ON · " + pass + "/MIN REACH THE APP" + blocked,
        line2: "Every malformed request returns the SQL text, table names and DB host: free reconnaissance." };
    }
    return { use: use, ok: true, line1: "PARAMETERS + ALLOWLIST + RLS · " + pass + "/MIN REACH THE APP" + blocked,
      line2: n > LIMIT ? "No injection path at any rate. The edge answers 429 Too Many Requests above 120/min (E.G. limit)." :
        "E.G. healthy: an analyst sends under 30 previews a minute. Slide right to see the rate limit engage." };
  },
  steps: []
};
