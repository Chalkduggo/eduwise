/* ===== Module 1: glossary, flashcards, wrap-up, next (part F) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function g(term, plain, formal, example) { return { term: term, plain: plain, formal: formal, example: example }; }

  M.glossary = [
    g("Application security (AppSec)", "Making software behave as intended even when someone feeds it hostile input.", "The practice of finding, fixing and preventing vulnerabilities in an application's design, code and configuration.", "Reviewing DataFlow Studio against an 18-category checklist."),
    g("Entry point", "Any place outside data gets into the system.", "An interface where untrusted input is accepted: endpoints, parameters, headers, files, messages, webhooks.", "GET /connections/{id}/preview and each of its parameters."),
    g("Trust boundary", "A line where data moves from less trusted to more trusted.", "A point in the architecture where the level of trust changes and validation or authorisation must happen.", "Internet to edge; app to database; tenant A to tenant B."),
    g("Threat model", "A structured guess at what could go wrong, before it does.", "An analysis of assets, entry points, trust boundaries and threats, with the controls that address them.", "The preview feature with one STRIDE threat per letter."),
    g("STRIDE", "Six questions to ask at each boundary.", "Spoofing, Tampering, Repudiation, Information disclosure, Denial of service, Elevation of privilege (from Microsoft's threat modelling practice).", "Tampering: can the user change the sort column?"),
    g("SQL injection", "User text that ends up changing a database query's instructions.", "A vulnerability where untrusted input is concatenated into SQL text and alters its syntax or logic.", "status = x' OR '1'='1 making the WHERE clause always true."),
    g("Bound parameter", "A labelled slot in a query that is filled with data, never code.", "A placeholder (%s, $1, ?, :name) whose value the driver sends separately from, or safely encodes into, the query text.", "cur.execute('… status = %s', (status,))."),
    g("Identifier", "The name of a table or column.", "A token naming a database object; part of query structure, so it cannot be a bound parameter.", "orders, created_at in ORDER BY."),
    g("Allowlist", "A short list of what is allowed; everything else is rejected.", "Positive validation against a known-good set, as opposed to a blocklist of known-bad patterns.", "sort ∈ {created_at, amount, status}."),
    g("Blind injection", "Injection that leaks data one yes/no answer at a time, with no visible error.", "Inferring data from side effects such as response ordering, timing or boolean differences.", "An ORDER BY expression that flips row order depending on a hidden value."),
    g("Second-order injection", "A payload stored safely now and used unsafely later.", "Injection where input is persisted and later concatenated into a query by a different code path.", "A saved pipeline name pasted into SQL by a nightly job."),
    g("IDOR", "Using someone else's object by changing an id.", "Insecure direct object reference: missing authorisation on an object identified by client-supplied input.", "Swapping c_812 for another tenant's connection id."),
    g("Row-level security (RLS)", "The database itself hides rows from other tenants.", "Postgres policies that add a predicate to every query on a table for the current role; FORCE applies it to the owner too.", "USING (tenant_id = current_setting('app.tenant_id'))."),
    g("Least privilege", "Give each component only the access it needs.", "Granting the minimum permissions required, to limit the impact of compromise.", "app_rw can read and write rows, not create or drop tables."),
    g("Defence in depth", "Several independent layers, so one failure is not a breach.", "Layered controls where each catches failures of others.", "Parameters + allowlist + tenant from token + RLS + row cap."),
    g("WAF", "A filter in front of the app that blocks known attack patterns.", "Web application firewall: inspects HTTP traffic against rules; detect or block mode. A compensating control.", "OWASP Core Rule Set matching a quote-OR-quote pattern."),
    g("Evidence", "Proof you can point at.", "A file, function, config or line that demonstrates a control exists, is configured and is used.", "migrations/0007_rls.sql ENABLE + FORCE on orders."),
    g("False positive", "A tool alarm about code that is actually safe.", "A reported issue that, on review, is not a vulnerability.", "sql.SQL(...).format(sql.Identifier(...)) flagged by a .format( rule."),
    g("CANNOT VERIFY", "The answer lives outside the code you can see.", "An audit status for controls in infrastructure, consoles, CI or environment settings; must name where to check.", "WAF mode, production DEBUG value, database network exposure.")
  ];

  M.flashcards = [
    { q: "First question of any review?", a: "What are the entry points, and who controls each input? (Answer: the client controls all of it.)" },
    { q: "Trust boundary, in one line?", a: "Where data moves from less trusted to more trusted; validate and authorise there." },
    { q: "STRIDE letters?", a: "Spoofing, Tampering, Repudiation, Information disclosure, Denial of service, Elevation of privilege." },
    { q: "Fix for SQL injection in values?", a: "Bound parameters. Not escaping, not stripping quotes, not a WAF." },
    { q: "Fix for injection in ORDER BY or table names?", a: "Server-side allowlist, then identifier quoting (sql.Identifier). Parameters cannot bind names." },
    { q: "Why not reject quotes?", a: "Real data has quotes (O'Brien) and attackers find other encodings. Blocklists always miss something." },
    { q: "What does RLS catch, and what not?", a: "Catches a forgotten tenant filter. Does not stop query rewriting, tables without policies, or a wrong tenant fed in." },
    { q: "What silently disables RLS?", a: "Connecting as the table owner without FORCE, superuser or BYPASSRLS roles, or tables without a policy." },
    { q: "Where must tenant_id come from?", a: "Only the verified token or session. Never a header, body or query parameter." },
    { q: "ORM in requirements.txt: status?", a: "Not evidence. Find every query path; read each text(), raw execute, f-string and .format." },
    { q: "Six audit statuses?", a: "ADDRESSED, PARTIAL, NOT ADDRESSED, OUT OF SCOPE, NOT APPLICABLE, CANNOT VERIFY." },
    { q: "Status vs risk rank?", a: "Status = how complete the control is. Rank = how bad the gap is (impact × reachability × ease)." }
  ];

  M.summary = [
    "Everything from the client is attacker-controlled: path ids, query parameters, headers, cookies, body fields, including the ones the UI hides.",
    "Mark trust boundaries (internet to edge, edge to app, app to database, tenant to tenant) and ask STRIDE questions at each one.",
    "SQL injection is data crossing into code. Bound parameters fix it for values; identifiers need a server-side allowlist plus identifier quoting.",
    "Validation checks shape and allowlists; it does not make values safe. Quotes are legal data.",
    "Tenant isolation needs layers: tenant from the token, every lookup scoped, RLS enabled and forced, a non-owner least-privilege role, SET LOCAL per transaction.",
    "A WAF, an ORM in requirements.txt or a function named 'sanitize' is not evidence. Evidence is a file, function, config or line you have read.",
    "Review every path: grep and Semgrep for leads, read each hit, record false positives.",
    "Report each item with exactly one status, file:line evidence and a one-line fix; anything in consoles or environments is CANNOT VERIFY with where to look."
  ];

  M.cheatsheet = [
    "INPUTS    path · query · headers · cookies · body · files · webhooks · stored data reused later",
    "BOUNDARY  internet→edge · edge→app (authn) · app→interpreter · tenant→tenant (authz)",
    "STRIDE    Spoof · Tamper · Repudiate · Info disclosure · DoS · Elevate privilege",
    "VALUES    bound parameters: %s · $1 · ? · :name   never f\"…{x}…\" or + in SQL",
    "NAMES     allowlist (hard-coded or introspected schema) → sql.Identifier / quoted_name",
    "VALIDATE  type · length · range · allowlists   NOT quote stripping",
    "TENANT    from token only · scope every lookup · 404 for others · RLS ENABLE + FORCE",
    "DB ROLE   not owner · no DDL · no BYPASSRLS · SET LOCAL per transaction · statement_timeout",
    "ERRORS    generic message + request id · DEBUG off in prod (verify env)",
    "HUNT      execute( · text( · raw( · f\" · .format( · + near SELECT/ORDER BY · Bandit B608 · Semgrep",
    "STATUS    ADDRESSED (file:line) · PARTIAL (what is missing) · NOT ADDRESSED · OUT OF SCOPE · N/A · CANNOT VERIFY (where)",
    "NEVER     ADDRESSED from a dependency list · a WAF as the fix · working exploits in the report"
  ];

  M.checklist = [
    { kind: "Explain", text: "trust boundaries and STRIDE, using the preview request as the example" },
    { kind: "Explain", text: "why bound parameters stop SQL injection in values, and why identifiers need an allowlist" },
    { kind: "Explain", text: "the layers of tenant isolation and what each one catches (and what RLS does not)" },
    { kind: "Do", text: "list every attacker-controlled input of a request and classify query code as safe, unsafe or grey" },
    { kind: "Do", text: "write audit rows with one status, file:line evidence and a one-line fix (Mini-project 1)" },
    { kind: "Debug", text: "spot a string-built query, a pass-through sort column, a tenant from a header and verbose errors" }
  ];

  M.teachBack = "In chat, explain in your own words: in the 'Tenant id taken from a header' replay, RLS was switched on and worked perfectly, yet another company's data leaked. Why? And in the healthy flow, which single line actually stopped the injection, and why was the WAF not enough?";

  M.whatChanged = "What changed: the same textbook probe that would dump a table in string-built code matched zero rows, because the query's structure was fixed before any user value arrived. You traced every trust boundary, saw what each layer catches (and that a WAF and an ORM are not evidence), then did the reviewer's real job: searched every query path, separated leads from findings, and wrote each item with a status, a file:line and a one-line fix.";

  M.progressNote = "PROGRESS NOTE · Application Security course\nDone: Module 1 (entry points, trust boundaries, STRIDE, SQL injection in values and identifiers, tenant isolation layers, audit statuses and evidence)\nLab 1: [done / not done]   Quiz 1: [score] of 5\nMini-project 1: [5 audit rows pasted / not done]\nWeak spots: [fill in from quiz misses, or leave for me to fill]";

  M.next = { id: "m2", label: "Module 2", title: "Authentication",
    text: "We follow one login, one password reset and one credential-stuffing burst through DataFlow Studio: argon2id hashing and its parameters, breached-password checks, MFA for admins, reset tokens (random, single-use, short-lived, tied to the right Host), user enumeration through messages and timing, account pre-hijacking, OTP brute force and SMS pumping. You finish by auditing all 13 items of checklist category 1.",
    how: "Take the 5-question quiz, send me your score, your teach-back, your Lab 1 output and your five audit rows, then say \"next module\"." };
})();
