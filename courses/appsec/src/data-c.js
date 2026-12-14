/* ===== Module 1 steps 1-7 (part C) ===== */
(function () {
  var S = window.COURSE.modules.m1.steps;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 1, from: "attacker", to: "browser", type: "req", at: 0, ms: 0, info: "Preview: connection Shop DB · table orders · sort created_at · status = x' OR '1'='1",
    caption: "A viewer in tenant acme opens the preview of the orders table. Out of curiosity, they type a well-known test string into the status filter instead of a real status.",
    why: "Every attack starts at an entry point: a place where someone outside the system gets to choose bytes the system will process. A review starts by listing them.",
    deep: "The string x' OR '1'='1 is the textbook SQL injection probe, harmless on its own: it only matters if the server pastes it into SQL text, where the quote would close the string and OR '1'='1' would make the condition always true. Insiders count: this user is authenticated and belongs to a paying tenant, which is exactly who most multi-tenant attacks come from. Threat modelling calls this a malicious or curious tenant, and in STRIDE terms the first question here is Tampering: can this user change what the server does?",
    say: "I start with entry points and who controls them; here an authenticated tenant user controls every field of the preview request.",
    tip: "Entry point: a user-controlled input.",
    decode: {
      parts: [{ name: "Who", share: 30, fields: [
        f("User", "maya@acme.example", "A real, logged-in user. Authentication tells you who they are, not that their input is safe.", true),
        f("Tenant / role", "acme · viewer", "Viewers can preview but not edit pipelines.", true)
      ] }, { name: "What they choose", share: 70, fields: [
        f("Connection", "Shop DB (c_812)", "Chosen from a list, but the id travels in the URL, so it can be swapped.", true),
        f("Table / sort", "orders / created_at", "Dropdowns in the UI. Still just text in the request."),
        f("Status filter", "x' OR '1'='1", "Free text. The quote and OR are the probe: they only do anything if the server builds SQL from strings.")
      ] }],
      raw: "UI · Preview table\n  Connection  [ Shop DB          v ]\n  Table       [ orders           v ]\n  Sort by     [ created_at       v ]\n  Status      [ x' OR '1'='1       ]   <- typed by the user\n  [ Preview 100 rows ]"
    }
  });

  S.push({
    n: 2, from: "browser", to: "edge", type: "req", ms: 40, info: "GET /api/v1/connections/c_812/preview?table=orders&sort=created_at&status=x%27%20OR%20%271%27%3D%271",
    caption: "The browser sends the preview as an HTTPS request. This is the first trust boundary: from here on, nothing in the request can be trusted, because the user can edit any of it before it leaves.",
    why: "Reviewers enumerate every attacker-controlled input, not just the one the UI exposes as free text. The hidden ones (ids, sort, headers) are where real findings usually are.",
    deep: "Count the inputs: the path id c_812, query parameters table, sort and status, any limit or page parameter, headers (Host, Origin, X-Forwarded-For, any X-Tenant-Id a developer might trust), cookies and the Authorization token. With a proxy such as Burp Suite (in an authorised test) or plain browser dev tools, all of them can be changed. URL encoding (%27 is a quote) is transport, not protection: the server decodes it back to the same characters.",
    say: "Every part of this request is attacker-controlled: path id, table, sort, status, headers and cookies. The dropdowns constrain the UI, not the request.",
    tip: "Trust boundary 1: internet to edge.",
    predict: { question: "Which parts of this request can the user change before it reaches the server?",
      options: ["Only the status filter, because it is the only free-text box", "Status and sort, the visible fields", "All of it: connection id, table, sort, status, headers and cookies"], answer: 2,
      explain: "The browser is under the user's control. Dropdown values, ids in the path and headers are as editable as the text box. A reviewer lists them all as inputs, which is why the sort and table names get their own defence at step 6." },
    decode: {
      parts: [{ name: "Path", share: 30, fields: [
        f("Method", "GET", "A read. Still dangerous if it reaches an interpreter."),
        f("Connection id", "c_812", "Attacker-controlled. If the server does not check ownership, swapping it is an IDOR (step 5).", true)
      ] }, { name: "Query string", share: 45, fields: [
        f("table", "orders", "An identifier, not a value. Cannot be a bound parameter (step 6)."),
        f("sort", "created_at", "Also an identifier. The ORDER BY slot is a classic second entry point."),
        f("status", "x%27%20OR%20%271%27%3D%271", "URL-encoded. Decodes to x' OR '1'='1. Encoding is not a defence.")
      ] }, { name: "Headers", share: 25, fields: [
        f("Authorization", "Bearer eyJhbGciOiJSUzI1NiIs…", "The session token. Verified at step 4.", true),
        f("Origin / Host", "app.dataflow.example", "Editable by non-browser clients; never use them for security decisions without checks.", true)
      ] }],
      raw: "GET /api/v1/connections/c_812/preview?table=orders&sort=created_at&status=x%27%20OR%20%271%27%3D%271&limit=100 HTTP/2\nHost: api.dataflow.example\nAuthorization: Bearer eyJhbGciOiJSUzI1NiIs... (E.G.)\nOrigin: https://app.dataflow.example\nAccept: application/json"
    }
  });

  S.push({
    n: 3, from: "edge", to: "api", type: "req", ms: 3, info: "TLS ends · rate limit 7 of 120 this minute · WAF SQLi rule matched, mode = detect, passed",
    caption: "The edge terminates HTTPS, counts the request against this account's rate limit, and its web application firewall notices an SQL-looking pattern. It is in detect mode, so it logs and lets the request through.",
    why: "A WAF is defence in depth. It can slow noisy attacks and buy time in an incident, but bypasses exist and its rules live outside the code, so it is never the evidence that an injection item is ADDRESSED.",
    deep: "WAF managed rule sets (for example the OWASP Core Rule Set, AWS WAF or Cloudflare managed rules) score requests against known patterns. Detect mode logs; block mode rejects above a threshold. Two review points. First, a WAF sees the request, not the query, so encodings, JSON bodies and second-order input (stored now, used in SQL later) slip past. Second, its configuration is in a cloud console, not the repo, so from code you write CANNOT VERIFY and say where to check (WAF rule group, mode, and which paths it covers). The rate limit (E.G. 120 requests per minute per account) matters later: it slows blind attacks that need thousands of requests.",
    say: "The WAF is a useful extra layer, but I would never accept it as the fix; its rules are outside the repo, so I mark that part CANNOT VERIFY and say where to check.",
    tip: "WAF = speed bump, not a wall.",
    decode: {
      parts: [{ name: "TLS", share: 25, fields: [
        f("Protocol", "TLS 1.3", "Encrypts the request in transit. Says nothing about what is inside it.", true)
      ] }, { name: "Rate limit", share: 30, fields: [
        f("Key", "account u_5531", "Per account, not only per IP, so one user cannot hammer from many IPs.", true),
        f("Count", "7 of 120 / min", "Under the limit, so it passes. Above it the edge answers 429.", true)
      ] }, { name: "WAF", share: 45, fields: [
        f("Rule", "SQLi pattern in query string", "Matched on the quote-OR-quote shape.", true),
        f("Mode", "detect", "Logs only. Even in block mode, encoded or stored payloads can slip through."),
        f("Audit status", "CANNOT VERIFY", "Rules and mode live in the cloud console. Name the console page to check.")
      ] }],
      raw: "edge log (E.G.)\n2026-11-19T10:42:07Z req=9f3c… acct=u_5531 rl=7/120 tls=1.3\n  waf.rule=sqli-querystring score=5 action=LOG mode=DETECT\n  forward -> api-gw.internal:8443"
    }
  });

  S.push({
    n: 4, from: "api", to: "handler", type: "req", ms: 2, info: "JWT verified (RS256 · exp · aud) · tenant_id = acme, role = viewer taken from claims",
    caption: "The gateway checks the token's signature, expiry and audience, then hands the handler the user, tenant and role it read from the verified token. Nothing about identity comes from the request body or headers.",
    why: "Authentication answers 'who is this?'. Taking the tenant from the verified token, never from a parameter, is what makes the later tenant checks trustworthy.",
    deep: "Check four things in code: the algorithm is pinned (RS256 or ES256, never 'none' and not 'whatever the header says'), the signature is verified with the right key, exp and aud are enforced, and tenant_id is read from claims. A common multi-tenant bug is a handler that reads tenant_id from a query parameter or an X-Tenant-Id header 'for convenience': the user then picks their tenant. Sessions and tokens get their own module (Module 4); here the point is where identity comes from.",
    say: "Identity and tenant come only from the verified token; I check the algorithm is pinned and that no handler reads tenant from the request.",
    tip: "Trust boundary 2: authentication.",
    decode: {
      parts: [{ name: "Token check", share: 50, fields: [
        f("alg", "RS256 (pinned)", "The server decides the algorithm, so an attacker cannot switch it to 'none'."),
        f("exp / aud", "valid · api.dataflow.example", "Expired or wrong-audience tokens are rejected.", true),
        f("Evidence", "middleware/auth.py:27", "Where you would cite it in the audit. Read the function, do not trust its name.", true)
      ] }, { name: "Context passed on", share: 50, fields: [
        f("user_id", "u_5531", "From the sub claim.", true),
        f("tenant_id", "acme", "From the token. Any tenant id in the request is ignored."),
        f("role", "viewer", "Used for function-level checks (Module 3).")
      ] }],
      raw: "# middleware/auth.py (E.G.)\nclaims = jwt.decode(token, PUBLIC_KEY, algorithms=[\"RS256\"],\n                    audience=\"api.dataflow.example\")\nrequest.state.ctx = Ctx(user_id=claims[\"sub\"],\n                        tenant_id=claims[\"tid\"],   # never from headers/params\n                        role=claims[\"role\"])"
    }
  });

  S.push({
    n: 5, from: "handler", to: "db", type: "hit", ms: 4, info: "SELECT … FROM connections WHERE id = %s AND tenant_id = %s → 1 row: acme owns c_812",
    caption: "Before touching the customer's data, the handler loads connection c_812 with a filter on both its id and the caller's tenant. It exists and belongs to acme, so the request may continue.",
    why: "This is the authorisation check that stops IDOR: changing c_812 to another tenant's connection id would find no row and return 404.",
    deep: "IDOR (insecure direct object reference) is the most common multi-tenant bug: the server trusts an id from the request without checking that the caller may use that object. The fix is to scope every lookup by tenant (and by role where needed) and to return 404 rather than 403 for other tenants' objects, so ids cannot be confirmed. Random, non-sequential ids (c_812 here is short for readability) make guessing harder but are not authorisation. Module 3 goes deep on this.",
    say: "Every object lookup is scoped by the caller's tenant, so a swapped id returns 404; random ids are a bonus, not the control.",
    tip: "Authorisation: is this object yours?",
    decode: {
      parts: [{ name: "Query", share: 55, fields: [
        f("Filter", "id = %s AND tenant_id = %s", "Both values bound as parameters. The tenant comes from the token."),
        f("Params", "('c_812', 'acme')", "Data, never part of the SQL text.", true)
      ] }, { name: "Outcome", share: 45, fields: [
        f("Result", "1 row", "acme owns this connection, continue.", true),
        f("If swapped", "0 rows → 404", "Another tenant's id behaves exactly like a non-existent one.")
      ] }],
      raw: "# preview.py:22 (E.G.)\nconn_row = db.fetch_one(\n    \"SELECT id, dsn_secret_ref, schema_cache FROM connections\"\n    \" WHERE id = %s AND tenant_id = %s\",\n    (connection_id, ctx.tenant_id))\nif conn_row is None:\n    raise NotFound()      # 404 for missing AND for other tenants"
    }
  });

  S.push({
    n: 6, from: "handler", to: "valid", type: "req", ms: 1, info: "table ∈ schema cache · sort ∈ {created_at, amount, status} · status: string ≤ 64 chars → passes",
    caption: "Validation checks the shape of each input. The table must be one this connection really has, the sort must be one of three allowed columns, and the status must be a string of at most 64 characters. The test string passes, because it is a valid string.",
    why: "Validation enforces shape and allowlists; it is not where SQL safety comes from. Names get an allowlist because they cannot be parameters. Values are allowed to contain quotes, and step 7 makes that harmless.",
    deep: "Two different jobs. Identifiers (table and column names) become part of the SQL text, so the only safe approach is to accept them from a fixed set built on the server (here the connection's introspected schema and a list of sortable columns) and then quote them with the driver's identifier helper. Values such as status may legitimately contain quotes (O'Brien, a product called Kids' Shoes), so rejecting quotes breaks real users and still misses other tricks. Validate values for type and length (a 64-character cap also limits abuse), then bind them as parameters. A tampered sort value such as created_at;-- would fail here with 422 Unprocessable Entity.",
    say: "I validate identifiers against a server-side allowlist and values only for type and length; safety for values comes from parameters, not from stripping characters.",
    tip: "Names: allowlist. Values: type and length, then bind.",
    predict: { question: "The status value contains a quote and the word OR. What should validation do with it?",
      options: ["Reject it: quotes are dangerous", "Accept it: it is a valid string, and the query will bind it as data", "Strip the quotes and continue"], answer: 1,
      explain: "Rejecting or stripping quotes is a blocklist: it breaks legitimate data like O'Brien and attackers find other encodings. The real control is the bound parameter at step 7, which makes any characters harmless. Validation's job is shape: type, length and allowlists for names." },
    decode: {
      parts: [{ name: "Identifiers", share: 50, fields: [
        f("table", "orders ✓", "Checked against the tables this connection actually has (introspected schema cache)."),
        f("sort", "created_at ✓", "Checked against an allowlist of 3 sortable columns."),
        f("If tampered", "created_at;-- → 422", "Anything not on the list is rejected before SQL exists.")
      ] }, { name: "Values", share: 50, fields: [
        f("status", "x' OR '1'='1 ✓", "A 12-character string. Allowed: quotes are legal data."),
        f("limit", "100 ✓", "Integer, capped at 100 so a preview cannot dump a table."),
        f("Evidence", "schemas/preview.py:9-31", "Pydantic model with Literal / validator for sort.", true)
      ] }],
      raw: "# schemas/preview.py (E.G.)\nclass PreviewQuery(BaseModel):\n    table: str\n    sort: Literal[\"created_at\", \"amount\", \"status\"] = \"created_at\"\n    status: constr(max_length=64) | None = None\n    limit: conint(ge=1, le=100) = 100\n\n    @field_validator(\"table\")\n    def known_table(cls, v, info):  # vs connection schema cache\n        ..."
    }
  });

  S.push({
    n: 7, from: "valid", to: "qb", type: "req", ms: 1, info: "sql.SQL(…).format(Identifier('orders'), Identifier('created_at')) · values as %s placeholders",
    caption: "The query builder assembles the SQL. The two names, already allowlisted, are inserted with the driver's identifier quoting. The status value is not inserted at all: the text only has a placeholder, and the value travels separately.",
    why: "This is the line that actually stops SQL injection. The query's structure is fixed before any user value is seen, so no value can change it.",
    deep: "With psycopg 3, sql.SQL and sql.Identifier compose safe query text: Identifier double-quotes the name and escapes any quotes inside it. The %s placeholders are filled by the driver with the parameters tuple. Note the trap for reviewers: this line contains .format(, which naive grep rules flag as dangerous. It is safe, because sql.SQL.format only accepts Composable objects such as Identifier and Literal, not raw strings. Lab 1's scanner flags exactly this as a false positive, and your job is to read the hit and say why it is fine.",
    say: "Structure is fixed first: identifiers through sql.Identifier after an allowlist, values only as placeholders bound by the driver.",
    tip: "Trust boundary 3: app to interpreter.",
    decode: {
      parts: [{ name: "Query text", share: 55, fields: [
        f("Template", "SELECT … FROM {} WHERE tenant_id = %s AND status = %s ORDER BY {} LIMIT %s", "Fixed by the developer. No user text inside."),
        f("Identifiers", "\"orders\", \"created_at\"", "Quoted by sql.Identifier, after the allowlist check."),
        f("Evidence", "preview.py:41", "The line you cite for 'SQL injection in values: ADDRESSED' on this path.", true)
      ] }, { name: "Parameters", share: 45, fields: [
        f("$1 tenant_id", "acme", "From the token."),
        f("$2 status", "x' OR '1'='1", "Sent as a value. To the database it is just 12 characters to compare against."),
        f("$3 limit", "100", "Integer.")
      ] }],
      raw: "# preview.py:38-44 (E.G.)\nq = sql.SQL(\n    \"SELECT id, status, amount, created_at FROM {} \"\n    \"WHERE tenant_id = %s AND status = %s ORDER BY {} LIMIT %s\"\n).format(sql.Identifier(p.table), sql.Identifier(p.sort))\ncur.execute(q, (ctx.tenant_id, p.status, p.limit))"
    }
  });
})();
