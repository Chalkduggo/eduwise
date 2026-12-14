import os, re, sys

# Create a 3-file sample repo, then flag query code built from strings.
FILES = {
 "dataflow_mini/requirements.txt": "SQLAlchemy==2.0.36\npsycopg[binary]==3.2.3\n",
 "dataflow_mini/preview.py":
  'from psycopg import sql\n\ndef preview(cur, tenant_id, table, sort, status):\n'
  '    if sort not in ALLOWED_SORT[table]:\n        raise ValueError("bad sort")\n'
  '    q = sql.SQL("SELECT * FROM {} WHERE tenant_id = %s AND status = %s ORDER BY {} LIMIT 100").format(\n'
  '        sql.Identifier(table), sql.Identifier(sort))\n    cur.execute(q, (tenant_id, status))\n',
 "dataflow_mini/export.py":
  'from sqlalchemy import text\n\ndef export_csv(conn, tenant_id, sort):\n'
  '    q = text(f"SELECT * FROM orders WHERE tenant_id = :t ORDER BY {sort}")\n'
  '    return conn.execute(q, {"t": tenant_id}).fetchall()\n',
 "dataflow_mini/admin.py":
  'def find_user(cur, email):\n    cur.execute("SELECT id FROM users WHERE email = \'" + email + "\'")\n    return cur.fetchone()\n',
}
for path, body in FILES.items():
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w") as f:
        f.write(body)

RISKY = re.compile(r'(execute|text)\(\s*f["\']|execute\([^)]*["\']\s*\+|\.format\(|%\s*\(')
hits = 0
for root, _, names in os.walk("dataflow_mini"):
    for name in sorted(names):
        if not name.endswith(".py"):
            continue
        p = os.path.join(root, name)
        for n, line in enumerate(open(p), 1):
            if RISKY.search(line):
                hits += 1
                print(f"{p}:{n}: {line.strip()}")
print(f"\n{hits} lines to read by hand. A match is a lead, not a finding: open each one.")
