/* ===== Module 1: compare tab, lab, quiz (part G). Lab outputs are real runs of lab1/*.py on Python 3.13 ===== */
(function () {
  var M = window.COURSE.modules.m1;

  M.compare = {
    bars: [
      { title: "Time for one account to read 200 stored credentials",
        sub: "E.G. 0.3 s per request, about 56,000 yes/no requests for blind extraction, log scale (each gridline is 10×).",
        log: { lo: 2, hi: 8, ticks: ["100 ms", "1 s", "10 s", "100 s", "17 min", "2.8 h", "28 h"] },
        series: [["Time to read the data", "var(--c-fail)"]],
        groups: [
          { label: "String-built query (value injection)", values: [300], notes: ["one request: rate limits are irrelevant"] },
          { label: "Blind ORDER BY, no rate limit (6,000 req/min)", values: [560000], notes: ["about 9 minutes"] },
          { label: "Blind ORDER BY, 120 req/min per account", values: [28000000], notes: ["about 8 hours: slower, still a breach"] }
        ],
        note: "Parameters plus an allowlist take this to 'never', which a log chart cannot draw. A rate limit moves the bar to the right; only fixing the code removes it." }
    ],
    grid: {
      title: "Which defence stops which attack",
      sub: "Stops = removes the attack · Limits = reduces impact or speed · None = no effect. For this module's preview feature.",
      lab: { Y: "Stops", S: "Limits", P: "None" },
      layers: ["Value injection (status)", "Identifier injection (sort)", "Tenant id taken from a header", "Forgotten tenant filter", "Blind extraction over many requests", "Destructive SQL through injection"],
      cols: ["Bound parameters", "Identifier allowlist", "Tenant from token", "RLS + FORCE", "Least-privilege role", "WAF", "Rate limit"],
      cells: [
        ["Y", "P", "P", "S", "S", "S", "P"],
        ["P", "Y", "P", "S", "S", "S", "S"],
        ["P", "P", "Y", "P", "P", "P", "P"],
        ["P", "P", "P", "Y", "P", "P", "P"],
        ["Y", "Y", "P", "S", "S", "S", "S"],
        ["Y", "Y", "P", "S", "S", "S", "P"]
      ],
      note: "No single column is all 'Stops'. Parameters and the allowlist remove injection; tenant-from-token and RLS remove cross-tenant leaks; the rest limit damage. That is defence in depth, and it is why the audit checks each layer separately."
    },
    tables: [
      { title: "The six audit statuses",
        head: ["Status", "Use when", "Evidence you must give", "Example"],
        rows: [
          ["ADDRESSED", "Implemented, configured and used on every path", "file / function / line, one-line explanation", "RLS: migrations/0007_rls.sql ENABLE + FORCE"],
          ["PARTIAL", "Some protection exists, gaps remain", "what exists (file:line) and exactly what is missing", "Params on 40 of 42 paths; export.py:88 ORDER BY"],
          ["NOT ADDRESSED", "Applies to the product, nothing implemented", "why it applies, where it should be", "No breached-password check on signup"],
          ["OUT OF SCOPE", "Deliberately excluded for now", "reason, risk, and when to revisit", "SAML SSO: no enterprise customers until Q3"],
          ["NOT APPLICABLE", "The feature or surface does not exist", "what you checked to confirm it is absent", "GraphQL: no GraphQL server in the repo"],
          ["CANNOT VERIFY", "Lives in infra, consoles, CI or env settings", "exactly where to look", "WAF mode: edge console, rule group, paths"]
        ] },
      { title: "Looks like proof, is not",
        head: ["Looks like proof", "Why it is not", "Cite instead"],
        rows: [
          ["SQLAlchemy in requirements.txt", "Raw text() and f-strings still work inside an ORM", "Every query site read; the lines that bind values"],
          ["A function called sanitize_input()", "Names lie; blocklists miss encodings", "What the function actually does, and where it is called"],
          ["'We have a WAF'", "Rules are outside the repo and bypassable", "The code fix; WAF as CANNOT VERIFY"],
          ["RLS policy exists", "Owner connection or missing FORCE bypasses it", "ENABLE + FORCE, app role grants, a cross-tenant test"],
          ["Scanner found nothing", "Scanners miss dynamic identifiers and second-order paths", "Your manual list of query sites"],
          ["README says 'secure by default'", "Documentation is a claim", "Config file and line, or CANNOT VERIFY"]
        ] },
      { title: "Your 18-category checklist, mapped to this course",
        head: ["Checklist category", "Module"],
        rows: [
          ["18 Threat model (STRIDE) · 4 SQL injection · 2 RLS and tenant filters", "1 (now)"],
          ["1 Authentication", "2"],
          ["2 Authorization and multi-tenancy", "3"],
          ["3 Sessions and tokens", "4"],
          ["4 Injection (rest) · 5 Browser and frontend", "5"],
          ["6 API · 7 Files and uploads", "6"],
          ["8 Secrets and crypto · 9 Data storage and cloud · 10 Server-side requests and network", "7"],
          ["11 ETL and product-specific · 12 AI and LLM features", "8"],
          ["13 Supply chain and CI/CD · 14 Logging and response · 18 Process and hygiene", "9"],
          ["15 Email and domain · 16 Payments and abuse · 17 Privacy and compliance · full audit capstone", "10"]
        ] },
      { title: "Where string-built SQL hides",
        head: ["Stack", "Risky", "Safe"],
        rows: [
          ["psycopg", "cur.execute(f\"… {x}\")", "cur.execute(\"… %s\", (x,)) · sql.Identifier for names"],
          ["SQLAlchemy", "text(f\"… {x}\") · order_by(text(sort))", "text(\"… :x\").bindparams(x=x) · column objects from an allowlist"],
          ["Django", "raw(f\"…\") · extra(where=[…]) · RawSQL with %", "ORM filters · raw(\"… %s\", [x])"],
          ["JDBC", "stmt.executeQuery(\"…\" + x)", "PreparedStatement with ?"],
          ["Node pg", "client.query(`… ${x}`)", "client.query(\"… $1\", [x])"],
          ["dbt / Jinja SQL", "{{ var('col') }} pasted into SQL from user config", "fixed lists, adapter.quote, no user-supplied vars"]
        ] }
    ]
  };

  M.lab = {
    title: "Lab 1 · Break and fix a preview query, then audit a 3-file repo",
    time: "about 25 minutes · free · Python 3.8 or newer, no extra packages, runs only on your machine",
    intro: "Part A runs a tiny local copy of the preview feature in an in-memory SQLite database with two tenants, and shows the textbook probe working against string-built SQL and failing against parameters. Part B creates a 3-file sample repo and scans it for string-built SQL, so you can practise turning leads into audit rows. Everything stays on your laptop; never point these techniques at systems you are not authorised to test.",
    steps: [
      { t: "A1 · Make a folder and check Python", body: "Any Python 3.8 or newer works.",
        code: "mkdir appsec-lab\ncd appsec-lab\npython --version        # Mac/Linux:  python3 --version",
        out: "Python 3.13.x   (any 3.8+ is fine)",
        fix: "'python' opens the Microsoft Store or is not recognized: use  py --version  and run the scripts with  py  instead." },
      { t: "A2 · Save the injection lab", body: "Save this as injection_lab.py. Two tenants share one orders table; preview_unsafe builds SQL with f-strings, preview_safe uses an allowlist for the sort and parameters for values.",
        code: "import sqlite3\n\n# A tiny local copy of DataFlow Studio's preview feature. Two tenants share one table.\ndb = sqlite3.connect(\":memory:\")\ndb.executescript(\"\"\"\nCREATE TABLE orders(id INTEGER, tenant_id TEXT, status TEXT, amount REAL, created_at TEXT);\nINSERT INTO orders VALUES\n (1,'acme','shipped',120.0,'2026-11-01'), (2,'acme','pending', 80.0,'2026-11-03'),\n (3,'acme','shipped', 45.5,'2026-11-07'), (4,'globex','shipped',990.0,'2026-11-02'),\n (5,'globex','refunded',310.0,'2026-11-05');\n\"\"\")\nSORTABLE = {\"created_at\", \"amount\", \"status\"}        # allowlist of column names\n\ndef preview_unsafe(tenant, status, sort):\n    sql = f\"SELECT id, tenant_id, status, amount FROM orders WHERE tenant_id = '{tenant}' AND status = '{status}' ORDER BY {sort}\"\n    return db.execute(sql).fetchall()\n\ndef preview_safe(tenant, status, sort):\n    if sort not in SORTABLE:                              # identifiers: allowlist, never bind\n        raise ValueError(f\"sort must be one of {sorted(SORTABLE)}\")\n    sql = f'SELECT id, tenant_id, status, amount FROM orders WHERE tenant_id = ? AND status = ? ORDER BY \"{sort}\"'\n    return db.execute(sql, (tenant, status)).fetchall()   # values: bound parameters\n\ndef show(label, fn, *args):\n    try:\n        rows = fn(*args)\n        tenants = sorted({r[1] for r in rows})\n        print(f\"{label:34} {len(rows)} rows · tenants seen: {tenants}\")\n    except Exception as e:\n        print(f\"{label:34} rejected: {type(e).__name__}: {e}\")\n\npayload = \"x' OR '1'='1\"                                  # classic textbook test string\nprint(\"Logged in as tenant 'acme'\\n\")\nshow(\"unsafe, normal filter\", preview_unsafe, \"acme\", \"shipped\", \"created_at\")\nshow(\"unsafe, filter = payload\", preview_unsafe, \"acme\", payload, \"created_at\")\nshow(\"safe,   normal filter\", preview_safe, \"acme\", \"shipped\", \"created_at\")\nshow(\"safe,   filter = payload\", preview_safe, \"acme\", payload, \"created_at\")\nprint()\n# ORDER BY cannot take a bound parameter, so the sort column is a second entry point.\nprobe = \"CASE WHEN 1=1 THEN amount ELSE created_at END\"\nshow(\"unsafe, sort = expression\", preview_unsafe, \"acme\", \"shipped\", probe)\nprint(\"  order of ids:\", [r[0] for r in preview_unsafe(\"acme\", \"shipped\", probe)], \"<- the attacker controls the ordering\")\nshow(\"safe,   sort = expression\", preview_safe, \"acme\", \"shipped\", probe)",
        out: "(no output, it is just saved)",
        fix: "Notepad saved it as injection_lab.py.txt: in Save As choose 'All files'.\nKeep the indentation exactly (4 spaces) when you paste." },
      { t: "A3 · Run it and read the four lines that matter", body: "Look at 'tenants seen'. The unsafe version leaks globex's orders to an acme user, because there is no RLS in SQLite and the payload's OR overrides the tenant filter.",
        code: "python injection_lab.py     # Mac/Linux:  python3 injection_lab.py",
        out: "Logged in as tenant 'acme'\n\nunsafe, normal filter              2 rows · tenants seen: ['acme']\nunsafe, filter = payload           5 rows · tenants seen: ['acme', 'globex']\nsafe,   normal filter              2 rows · tenants seen: ['acme']\nsafe,   filter = payload           0 rows · tenants seen: []\n\nunsafe, sort = expression          2 rows · tenants seen: ['acme']\n  order of ids: [3, 1] <- the attacker controls the ordering\nsafe,   sort = expression          rejected: ValueError: sort must be one of ['amount', 'created_at', 'status']",
        fix: "Different counts: you edited the INSERT rows. Copy the script again.\nThink: why did the payload return globex rows? SQL evaluates AND before OR, so the WHERE became (tenant = 'acme' AND status = 'x') OR '1'='1'." },
      { t: "A4 · Predict, then change one thing", body: "Predict first: if you change CASE WHEN 1=1 to CASE WHEN 1=2 in the probe, what happens to the order of ids? Then try it.",
        code: "probe = \"CASE WHEN 1=2 THEN amount ELSE created_at END\"",
        out: "order of ids: [1, 3]   (sorted by date instead of amount)\nThat flip is one yes/no answer per request: the basis of blind injection.",
        fix: "Do not go further than this toy condition. Turning it into data extraction is exploit work, which belongs only in an authorised test." },
      { t: "B1 · Create and scan the sample repo", body: "Save this as find_raw_sql.py and run it. It writes dataflow_mini/ with requirements.txt and three Python files, then prints every line that builds SQL from strings.",
        code: "import os, re, sys\n\n# Create a 3-file sample repo, then flag query code built from strings.\nFILES = {\n \"dataflow_mini/requirements.txt\": \"SQLAlchemy==2.0.36\\npsycopg[binary]==3.2.3\\n\",\n \"dataflow_mini/preview.py\":\n  'from psycopg import sql\\n\\ndef preview(cur, tenant_id, table, sort, status):\\n'\n  '    if sort not in ALLOWED_SORT[table]:\\n        raise ValueError(\"bad sort\")\\n'\n  '    q = sql.SQL(\"SELECT * FROM {} WHERE tenant_id = %s AND status = %s ORDER BY {} LIMIT 100\").format(\\n'\n  '        sql.Identifier(table), sql.Identifier(sort))\\n    cur.execute(q, (tenant_id, status))\\n',\n \"dataflow_mini/export.py\":\n  'from sqlalchemy import text\\n\\ndef export_csv(conn, tenant_id, sort):\\n'\n  '    q = text(f\"SELECT * FROM orders WHERE tenant_id = :t ORDER BY {sort}\")\\n'\n  '    return conn.execute(q, {\"t\": tenant_id}).fetchall()\\n',\n \"dataflow_mini/admin.py\":\n  'def find_user(cur, email):\\n    cur.execute(\"SELECT id FROM users WHERE email = \\'\" + email + \"\\'\")\\n    return cur.fetchone()\\n',\n}\nfor path, body in FILES.items():\n    os.makedirs(os.path.dirname(path), exist_ok=True)\n    with open(path, \"w\") as f:\n        f.write(body)\n\nRISKY = re.compile(r'(execute|text)\\(\\s*f[\"\\']|execute\\([^)]*[\"\\']\\s*\\+|\\.format\\(|%\\s*\\(')\nhits = 0\nfor root, _, names in os.walk(\"dataflow_mini\"):\n    for name in sorted(names):\n        if not name.endswith(\".py\"):\n            continue\n        p = os.path.join(root, name)\n        for n, line in enumerate(open(p), 1):\n            if RISKY.search(line):\n                hits += 1\n                print(f\"{p}:{n}: {line.strip()}\")\nprint(f\"\\n{hits} lines to read by hand. A match is a lead, not a finding: open each one.\")",
        out: "dataflow_mini/admin.py:2: cur.execute(\"SELECT id FROM users WHERE email = '\" + email + \"'\")\ndataflow_mini/export.py:4: q = text(f\"SELECT * FROM orders WHERE tenant_id = :t ORDER BY {sort}\")\ndataflow_mini/preview.py:6: q = sql.SQL(\"SELECT * FROM {} WHERE tenant_id = %s AND status = %s ORDER BY {} LIMIT 100\").format(\n\n3 lines to read by hand. A match is a lead, not a finding: open each one.",
        fix: "On Windows the paths print with backslashes (dataflow_mini\\admin.py): same result.\nThe files are only text; nothing connects to a database." },
      { t: "B2 · Turn leads into audit rows", body: "Open the three .py files and requirements.txt. Decide which hit is a false positive and why, then write the five rows of Mini-project 1 (Practice tab) in the brief's table format.",
        code: "# Mac/Linux\ncat dataflow_mini/*.py dataflow_mini/requirements.txt\n# Windows\ntype dataflow_mini\\*.py dataflow_mini\\requirements.txt",
        out: "Expected judgement: admin.py:2 real (value injection) · export.py:4 real (identifier injection) · preview.py:6 false positive (sql.SQL.format with Identifier), but ALLOWED_SORT is not defined in the repo: note it.",
        fix: "Stuck on a status? Re-read the six statuses table in the Charts + tables tab. Anything not in these four files is CANNOT VERIFY." }
    ],
    done: "Send me your A3 output, your A4 prediction and result, and your five audit rows in chat. I will mark them as a strict senior reviewer would."
  };

  M.quiz = { pass: 4, items: [
    { q: "A query uses %s placeholders for every value, but builds ORDER BY {sort} from the request. Is it safe from SQL injection?",
      options: ["Yes, it is parameterised", "No: identifiers cannot be bound, so sort needs an allowlist and identifier quoting", "Yes, if the WAF is in block mode"], answer: 1,
      explain: "Parameters only protect values. ORDER BY takes a name, which becomes part of the SQL text. The Sort-column replay shows blind extraction through exactly this gap." },
    { q: "RLS is enabled and forced on orders, but the handler reads tenant_id from an X-Tenant-Id header. What happens if a user sets it to another tenant?",
      options: ["RLS blocks it", "They see the other tenant's rows, because RLS filters to whatever tenant it is given", "Postgres returns an error"], answer: 1,
      explain: "RLS enforces the tenant setting; it cannot know the setting came from an untrusted header. The tenant must come only from the verified token." },
    { q: "Which is valid evidence that SQL injection is ADDRESSED?",
      options: ["SQLAlchemy is in requirements.txt", "A WAF with SQLi rules is enabled", "Every query site has been read; values are bound (e.g. preview.py:41) and names are allowlisted, and a CI rule blocks string-built SQL"], answer: 2,
      explain: "Evidence is code you have read on every path, ideally with a guard that keeps it true. Installed libraries and WAFs are not proof." },
    { q: "The WAF rules, the production DEBUG value and the database's network exposure are not in the repo. How do you record them?",
      options: ["NOT APPLICABLE", "CANNOT VERIFY, with the exact console or settings page to check", "ADDRESSED, assuming defaults are safe"], answer: 1,
      explain: "Your brief requires 'cannot verify from code' rather than guessing, plus where to look, such as the edge console's rule group or the hosting environment's variables." },
    { q: "Why should validation not reject or strip quote characters from the status filter?",
      options: ["Quotes are rare", "Legitimate values contain quotes, blocklists get bypassed, and bound parameters already make any characters harmless", "Postgres cannot store quotes"], answer: 1,
      explain: "Validation checks shape (type, length, allowlists). Safety for values comes from parameters, which work for every character, including the ones nobody thought to block." }
  ] };
})();
