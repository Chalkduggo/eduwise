import duckdb
db = duckdb.connect("platform.duckdb")
q = "SELECT count(*) FROM {} WHERE order_id = 88213"
print("order 88213 in raw:  ", db.execute(q.format("raw.orders")).fetchall()[0][0], "rows")
print("order 88213 in clean:", db.execute(q.format("clean.orders")).fetchall()[0][0], "row")
