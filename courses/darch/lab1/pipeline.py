import duckdb
db = duckdb.connect("platform.duckdb")
def run(sql):
    return db.execute(sql).fetchall()

# 1. RAW (bronze): land the sources exactly as they arrived
run("CREATE SCHEMA IF NOT EXISTS raw")
run("CREATE OR REPLACE TABLE raw.orders AS SELECT * FROM read_csv_auto('orders.csv')")
run("CREATE OR REPLACE TABLE raw.payments AS SELECT * FROM read_json_auto('payments.json')")
print("raw.orders rows:", run("SELECT count(*) FROM raw.orders")[0][0])

# 2. CLEAN (silver): remove duplicates, keep only real orders, join payments
run("CREATE SCHEMA IF NOT EXISTS clean")
run("""
CREATE OR REPLACE TABLE clean.orders AS
SELECT DISTINCT o.order_id, o.customer_id, o.city,
       CAST(o.placed_at AS DATE) AS order_date,
       p.captured_inr, p.refunded_inr
FROM raw.orders o
JOIN raw.payments p USING (order_id)
WHERE o.status = 'delivered'
""")
print("clean.orders rows:", run("SELECT count(*) FROM clean.orders")[0][0])

# 3. TESTS: stop before publishing if the data is wrong
dupes = run("SELECT count(*) - count(DISTINCT order_id) FROM clean.orders")[0][0]
nulls = run("SELECT count(*) FROM clean.orders WHERE captured_inr IS NULL")[0][0]
assert dupes == 0, f"{dupes} duplicate order_id values"
assert nulls == 0, f"{nulls} orders with no captured amount"
print("tests passed: unique order_id, no missing amounts")

# 4. SERVE (gold): one agreed definition of net revenue
run("CREATE SCHEMA IF NOT EXISTS gold")
run("""
CREATE OR REPLACE TABLE gold.daily_city_revenue AS
SELECT order_date, city,
       count(*)                          AS orders,
       sum(captured_inr - refunded_inr)  AS net_revenue_inr
FROM clean.orders
GROUP BY order_date, city
""")
for row in run("SELECT * FROM gold.daily_city_revenue ORDER BY city"):
    print(row)

# 5. SANITY TEST on the published number (added in step A5)
aov = run("SELECT sum(net_revenue_inr) / sum(orders) FROM gold.daily_city_revenue")[0][0]
assert 50 <= aov <= 5000, f"average order value {aov:.0f} INR looks wrong: check units at the source"
print("sanity test passed: average order value", round(aov), "INR")
