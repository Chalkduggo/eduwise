import sqlite3

# A tiny local copy of DataFlow Studio's preview feature. Two tenants share one table.
db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE orders(id INTEGER, tenant_id TEXT, status TEXT, amount REAL, created_at TEXT);
INSERT INTO orders VALUES
 (1,'acme','shipped',120.0,'2026-11-01'), (2,'acme','pending', 80.0,'2026-11-03'),
 (3,'acme','shipped', 45.5,'2026-11-07'), (4,'globex','shipped',990.0,'2026-11-02'),
 (5,'globex','refunded',310.0,'2026-11-05');
""")
SORTABLE = {"created_at", "amount", "status"}        # allowlist of column names

def preview_unsafe(tenant, status, sort):
    sql = f"SELECT id, tenant_id, status, amount FROM orders WHERE tenant_id = '{tenant}' AND status = '{status}' ORDER BY {sort}"
    return db.execute(sql).fetchall()

def preview_safe(tenant, status, sort):
    if sort not in SORTABLE:                              # identifiers: allowlist, never bind
        raise ValueError(f"sort must be one of {sorted(SORTABLE)}")
    sql = f'SELECT id, tenant_id, status, amount FROM orders WHERE tenant_id = ? AND status = ? ORDER BY "{sort}"'
    return db.execute(sql, (tenant, status)).fetchall()   # values: bound parameters

def show(label, fn, *args):
    try:
        rows = fn(*args)
        tenants = sorted({r[1] for r in rows})
        print(f"{label:34} {len(rows)} rows · tenants seen: {tenants}")
    except Exception as e:
        print(f"{label:34} rejected: {type(e).__name__}: {e}")

payload = "x' OR '1'='1"                                  # classic textbook test string
print("Logged in as tenant 'acme'\n")
show("unsafe, normal filter", preview_unsafe, "acme", "shipped", "created_at")
show("unsafe, filter = payload", preview_unsafe, "acme", payload, "created_at")
show("safe,   normal filter", preview_safe, "acme", "shipped", "created_at")
show("safe,   filter = payload", preview_safe, "acme", payload, "created_at")
print()
# ORDER BY cannot take a bound parameter, so the sort column is a second entry point.
probe = "CASE WHEN 1=1 THEN amount ELSE created_at END"
show("unsafe, sort = expression", preview_unsafe, "acme", "shipped", probe)
print("  order of ids:", [r[0] for r in preview_unsafe("acme", "shipped", probe)], "<- the attacker controls the ordering")
show("safe,   sort = expression", preview_safe, "acme", "shipped", probe)
