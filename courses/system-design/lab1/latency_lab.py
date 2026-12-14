import random, sqlite3, statistics, time

# Module 1 lab: one dashboard tile, three ways. Runs only on your laptop.
random.seed(7)
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE fact_orders(order_id INTEGER, region TEXT, order_day INTEGER, amount REAL)")
regions = ["EMEA", "APAC", "AMER", "LATAM"]
rows = ((i, random.choice(regions), random.randrange(365), round(random.uniform(5, 500), 2))
        for i in range(400_000))
db.executemany("INSERT INTO fact_orders VALUES (?,?,?,?)", rows)
print("fact_orders rows:", db.execute("SELECT COUNT(*) FROM fact_orders").fetchone()[0])

SQL = ("SELECT order_day, SUM(amount) FROM fact_orders "
       "WHERE region = ? AND order_day >= ? GROUP BY order_day")

def tile(region="EMEA", since=335):        # last 30 days of one region
    return db.execute(SQL, (region, since)).fetchall()

def measure(label, fn, n=40):
    times = []
    for _ in range(n):
        t0 = time.perf_counter(); fn(); times.append((time.perf_counter() - t0) * 1000)
    times.sort()
    p50 = statistics.median(times); p99 = times[int(0.99 * (n - 1))]
    show = lambda v: f"{v:8.2f} ms" if v >= 1 else f"{v * 1000:8.1f} µs"
    print(f"{label:<28} p50 {show(p50)}   p99 {show(p99)}")
    return p50

print()
no_index = measure("1. full scan, no index", tile)
db.execute("CREATE INDEX ix_region_day ON fact_orders(region, order_day)")
with_index = measure("2. with (region, day) index", tile)

cache = {}
def cached_tile(region="EMEA", since=335):  # cache-aside: check, else query and fill
    key = f"rev:{region}:{since}"
    if key not in cache:
        cache[key] = tile(region, since)
    return cache[key]
cached_tile()                               # first call is the miss that fills it
from_cache = measure("3. cache hit (dict)", cached_tile)

print()
print(f"index speed-up : {no_index / with_index:6.1f}x")
print(f"cache speed-up : over {with_index / from_cache:,.0f}x (a real Redis adds ~0.5 ms of network)")
print(f"rows returned  : {len(tile())} (one per day), not {400_000:,}")
