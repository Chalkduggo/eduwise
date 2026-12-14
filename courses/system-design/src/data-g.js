/* ===== Module 1: compare tab, lab, quiz (part G). Lab outputs are real runs of lab1/*.py on Python 3.13 ===== */
(function () {
  var M = window.COURSE.modules.m1;

  M.compare = {
    bars: [
      { title: "Where the time goes: one hop vs another",
        sub: "E.G. orders of magnitude, log scale (each gridline is 10×). Bars in this module's scenario unless marked.",
        series: [["Time", "var(--primary)"]],
        groups: [
          { label: "SSD read (general)", values: [0.1] },
          { label: "Redis GET inside the data centre", values: [0.5] },
          { label: "Round trip Pune to the data centre", values: [30] },
          { label: "TCP + TLS 1.3 handshake", values: [60] },
          { label: "Indexed 30-day aggregate in Postgres", values: [85] },
          { label: "Round trip São Paulo to the data centre", values: [150] },
          { label: "Whole first tile, cold", values: [202], notes: ["DNS + handshakes + DB"] },
          { label: "Whole second tile, cache hit", values: [33], notes: ["one round trip + Redis"] },
          { label: "LLM summary of the tile", values: [2400], notes: ["time to first token + 60 tokens"] }
        ],
        note: "Three clusters: inside the data centre (under a millisecond), distance to the user (tens to hundreds of ms), and heavy work (a query, a model). Fix the biggest bar first." },
      { title: "Latency vs how busy the server is",
        sub: "Real output of queue_lab.py: one server, 10 ms of work per request, random arrivals.",
        series: [["Average time per request", "var(--c-write)"]],
        groups: [
          { label: "50% busy", values: [20.0], notes: ["2×"] },
          { label: "70% busy", values: [33.6], notes: ["3.4×"] },
          { label: "80% busy", values: [50.8], notes: ["5.1×"] },
          { label: "90% busy", values: [96.3], notes: ["9.6×"] },
          { label: "95% busy", values: [176.1], notes: ["17.6×"] }
        ],
        note: "The work per request never changed. Only the waiting did. This is why teams plan peaks at 60 to 70% and why a 'healthy' 90% CPU graph often comes with a slow p99." }
    ],
    grid: {
      title: "Which fix helps which problem",
      sub: "Fixes = removes the problem · Helps = reduces it · No = no effect. For this module's dashboard.",
      lab: { Y: "Fixes", S: "Helps", P: "No" },
      layers: ["Far-away user", "Slow aggregate query", "Monday 9:00 peak", "Cache down", "Database primary down", "Slow LLM summary"],
      cols: ["Cache + TTL", "Pre-aggregate table", "CDN / edge", "More API servers", "Read replica", "Short timeout + fallback", "Streaming"],
      cells: [
        ["P", "P", "Y", "P", "P", "P", "P"],
        ["Y", "Y", "P", "P", "S", "P", "P"],
        ["Y", "S", "S", "S", "S", "P", "P"],
        ["P", "S", "P", "P", "S", "Y", "P"],
        ["S", "P", "P", "P", "Y", "S", "P"],
        ["Y", "P", "P", "P", "P", "S", "S"]
      ],
      note: "More API servers fix almost nothing here, because the API tier is never the bottleneck at these loads. Find the busiest box before you add boxes."
    },
    tables: [
      { title: "The 5-step design round",
        head: ["Step", "What you produce", "Time in 45 min", "For this dashboard"],
        rows: [
          ["1 Requirements", "Must-do features, non-functional targets", "5 min", "Show revenue tiles; p99 < 300 ms; 99.9% in office hours"],
          ["2 Capacity", "Peak req/s, read:write, storage/yr", "5 min", "~71 req/s peak, almost all reads, ~47 GB logs/yr"],
          ["3 Architecture + data flow", "Boxes and one request's path", "10 min", "Browser → DNS → LB → API ×3 → Redis → Postgres"],
          ["4 API + storage", "Endpoints, schema, keys", "10 min", "GET /api/v1/revenue?range&region; fact_orders index; cache key"],
          ["5 Scale + trade-offs", "Bottleneck, 10× plan, what you give up", "15 min", "DB first; cache, pre-aggregate, replica; staleness vs load"]
        ] },
      { title: "Napkin maths you will reuse",
        head: ["Quantity", "Formula", "Example"],
        rows: [
          ["Requests a day", "users × actions × calls per action", "2,000 × 20 × 8 = 320,000"],
          ["Average req/s", "per day ÷ ~100,000", "≈ 3.7"],
          ["Peak req/s", "share in window ÷ window seconds", "40% in 30 min ≈ 71"],
          ["In flight", "req/s × seconds each", "71 × 0.2 ≈ 14"],
          ["Storage a year", "items/day × bytes × 365 × copies", "128 MB × 365 × 3 ≈ 140 GB"],
          ["DB load with cache", "req/s × (1 − hit ratio)", "71 × 0.1 ≈ 7 queries/s"]
        ] },
      { title: "A database call vs an LLM call",
        head: ["", "Postgres aggregate", "Hosted LLM summary"],
        rows: [
          ["Typical latency", "1–100 ms", "1–10 s"],
          ["Capacity limit", "CPU and I/O of your server", "Provider quota (calls and tokens per minute)"],
          ["Cost driver", "Server size, fixed", "Tokens in and out, per call"],
          ["Same input, same output?", "Yes", "Not guaranteed; set temperature low and validate"],
          ["When it fails", "Errors, timeouts", "429s, timeouts, wrong or unsafe text"],
          ["First moves", "Index, cache, replica", "Cache, stream, timeout + fallback, guardrails, gateway"]
        ] }
    ]
  };

  M.lab = {
    title: "Lab 1 · Time a real request, one tile three ways, and a queue that explodes",
    time: "about 25 minutes · free · curl plus Python 3.8 or newer, no extra packages, runs only on your machine",
    intro: "Part A measures where time goes in a real HTTPS request from your laptop. Part B builds a 400,000-row fact table in memory and times the same tile as a full scan, with an index, and from a cache. Part C simulates one server at rising load so you can see the latency curve yourself. Nothing is installed and nothing leaves your machine except the one curl request.",
    steps: [
      { t: "A1 · Time a real HTTPS request", body: "curl ships with Windows 10 and later, macOS and Linux. Run it twice and compare: the second run reuses the DNS answer your OS cached.",
        code: "curl -s -o NUL -w \"dns=%{time_namelookup} connect=%{time_connect} tls=%{time_appconnect} first_byte=%{time_starttransfer} total=%{time_total}\\n\" https://example.com\n# Mac/Linux: replace NUL with /dev/null",
        out: "dns=0.021 connect=0.048 tls=0.101 first_byte=0.154 total=0.155\n(E.G. your numbers will differ: these are seconds, and each value includes the ones before it)",
        fix: "On Windows PowerShell 'curl' can be an alias: type curl.exe instead.\nRead it like the waterfall in step 12: connect − dns = TCP round trip; tls − connect = TLS handshake; first_byte − tls = request + server time." },
      { t: "B1 · Save the tile lab", body: "Make a folder, then save this as latency_lab.py. It creates fact_orders with 400,000 orders across 4 regions and 365 days, then runs the 30-day EMEA tile 40 times each way and reports p50 and p99.",
        code: "import random, sqlite3, statistics, time\n\n# Module 1 lab: one dashboard tile, three ways. Runs only on your laptop.\nrandom.seed(7)\ndb = sqlite3.connect(\":memory:\")\ndb.execute(\"CREATE TABLE fact_orders(order_id INTEGER, region TEXT, order_day INTEGER, amount REAL)\")\nregions = [\"EMEA\", \"APAC\", \"AMER\", \"LATAM\"]\nrows = ((i, random.choice(regions), random.randrange(365), round(random.uniform(5, 500), 2))\n        for i in range(400_000))\ndb.executemany(\"INSERT INTO fact_orders VALUES (?,?,?,?)\", rows)\nprint(\"fact_orders rows:\", db.execute(\"SELECT COUNT(*) FROM fact_orders\").fetchone()[0])\n\nSQL = (\"SELECT order_day, SUM(amount) FROM fact_orders \"\n       \"WHERE region = ? AND order_day >= ? GROUP BY order_day\")\n\ndef tile(region=\"EMEA\", since=335):        # last 30 days of one region\n    return db.execute(SQL, (region, since)).fetchall()\n\ndef measure(label, fn, n=40):\n    times = []\n    for _ in range(n):\n        t0 = time.perf_counter(); fn(); times.append((time.perf_counter() - t0) * 1000)\n    times.sort()\n    p50 = statistics.median(times); p99 = times[int(0.99 * (n - 1))]\n    show = lambda v: f\"{v:8.2f} ms\" if v >= 1 else f\"{v * 1000:8.1f} \u00b5s\"\n    print(f\"{label:<28} p50 {show(p50)}   p99 {show(p99)}\")\n    return p50\n\nprint()\nno_index = measure(\"1. full scan, no index\", tile)\ndb.execute(\"CREATE INDEX ix_region_day ON fact_orders(region, order_day)\")\nwith_index = measure(\"2. with (region, day) index\", tile)\n\ncache = {}\ndef cached_tile(region=\"EMEA\", since=335):  # cache-aside: check, else query and fill\n    key = f\"rev:{region}:{since}\"\n    if key not in cache:\n        cache[key] = tile(region, since)\n    return cache[key]\ncached_tile()                               # first call is the miss that fills it\nfrom_cache = measure(\"3. cache hit (dict)\", cached_tile)\n\nprint()\nprint(f\"index speed-up : {no_index / with_index:6.1f}x\")\nprint(f\"cache speed-up : over {with_index / from_cache:,.0f}x (a real Redis adds ~0.5 ms of network)\")\nprint(f\"rows returned  : {len(tile())} (one per day), not {400_000:,}\")\n",
        out: "(no output, it is just saved)",
        fix: "Notepad saved it as latency_lab.py.txt: in Save As choose 'All files'.\nKeep the indentation exactly (4 spaces) when you paste." },
      { t: "B2 · Run it", body: "It takes a few seconds to build the table. Compare the three p50 lines.",
        code: "python latency_lab.py     # Mac/Linux:  python3 latency_lab.py\n# 'python' not found on Windows? use:  py latency_lab.py",
        out: "fact_orders rows: 400000\n\n1. full scan, no index       p50    22.38 ms   p99    25.74 ms\n2. with (region, day) index  p50     5.24 ms   p99     6.90 ms\n3. cache hit (dict)          p50      0.2 µs   p99      0.7 µs\n\nindex speed-up :    4.3x\ncache speed-up : over 26,545x (a real Redis adds ~0.5 ms of network)\nrows returned  : 30 (one per day), not 400,000\n(your ms values will differ with your laptop; the ratios are what matter)",
        fix: "Much slower numbers on an old laptop are fine.\nThe cache line is a Python dict in the same process, so it has no network hop. Real Redis is ~0.5 ms, still far faster than the query." },
      { t: "B3 · Predict, then change one thing", body: "Predict first: if the tile asks for the whole year instead of 30 days, does the index still help? Change since=335 to since=0 in both def lines and run again.",
        code: "def tile(region=\"EMEA\", since=0):\n...\ndef cached_tile(region=\"EMEA\", since=0):",
        out: "1. full scan, no index       p50    53.47 ms\n2. with (region, day) index  p50    67.13 ms\nindex speed-up :    0.8x\nrows returned  : 365 (one per day), not 400,000",
        fix: "Why slower? The query now needs a quarter of the whole table. Jumping around an index for 100,000 rows costs more than reading the table in order. Indexes help when you need a small slice: Module 4 goes deeper." },
      { t: "C1 · Watch a queue explode", body: "Save this as queue_lab.py and run it. One server, 10 ms of work per request, requests arriving at random. Only the arrival rate changes.",
        code: "import random\n\n# Module 1 lab: why latency explodes near 100% busy. One server, random arrivals.\nrandom.seed(1)\nSERVICE_MS = 10.0                     # one request takes 10 ms of work on average\n\ndef simulate(util, n=200_000):\n    arrival_gap = SERVICE_MS / util   # average time between arrivals\n    t = free_at = 0.0\n    total = 0.0\n    for _ in range(n):\n        t += random.expovariate(1 / arrival_gap)\n        start = max(t, free_at)\n        free_at = start + random.expovariate(1 / SERVICE_MS)\n        total += free_at - t          # waiting + service\n    return total / n\n\nprint(\"busy   simulated avg   formula base/(1-u)   x slower than idle\")\nfor u in (0.5, 0.7, 0.8, 0.9, 0.95):\n    sim = simulate(u)\n    print(f\"{u:4.0%}   {sim:9.1f} ms   {SERVICE_MS / (1 - u):12.1f} ms   {sim / SERVICE_MS:10.1f}x\")\n",
        out: "busy   simulated avg   formula base/(1-u)   x slower than idle\n 50%        20.0 ms           20.0 ms          2.0x\n 70%        33.6 ms           33.3 ms          3.4x\n 80%        50.8 ms           50.0 ms          5.1x\n 90%        96.3 ms          100.0 ms          9.6x\n 95%       176.1 ms          200.0 ms         17.6x",
        fix: "Exactly these numbers: the script fixes its random seed. A slightly different last digit on another Python version is fine." },
      { t: "C2 · Your own napkin estimate", body: "Pick one real dashboard at your work. Write down: daily users, views per user a day, tiles per view, and the share of views in the busiest hour. Work out the average and peak req/s, and the database queries/s at a 90% cache hit ratio. Use the formulas in the Charts + tables tab.",
        code: "users × views × tiles = requests a day\nrequests a day ÷ 100,000 = average req/s\nshare in busiest hour × requests a day ÷ 3,600 = peak req/s\npeak × 0.1 = DB queries/s with a 90% hit ratio",
        out: "Four numbers, each with the assumption behind it.",
        fix: "Do not know the real numbers? Guess, and say it is a guess. That is exactly what you do in an interview." }
    ],
    done: "Send me your A1 line, your B2 and B3 p50 numbers, and your C2 estimate in chat. I will check the reasoning, not only the arithmetic."
  };

  M.quiz = { pass: 4, items: [
    { q: "You double the number of API servers. What happens to the latency of a single cache-miss tile request?",
      options: ["It halves", "Almost nothing: the time is DNS, handshakes and the 85 ms query, none of which more API servers shorten", "It doubles"], answer: 1,
      explain: "More servers raise throughput, not single-request speed. Only when servers are near full and requests queue does adding servers cut latency, by cutting the wait." },
    { q: "320,000 requests a day, and 40% arrive in a 30-minute window. Roughly what is the peak?",
      options: ["About 4 req/s", "About 70 req/s", "About 3,200 req/s"], answer: 1,
      explain: "0.4 × 320,000 = 128,000 in 1,800 seconds ≈ 71 req/s. The average (about 4) would undersize the system by nearly 20×." },
    { q: "A server's work per request is 10 ms. At 90% busy, roughly what is the average time per request?",
      options: ["About 10 ms", "About 11 ms", "About 100 ms"], answer: 2,
      explain: "base ÷ (1 − utilisation) = 10 ÷ 0.1 = 100 ms. Your queue_lab.py measured 96 ms. The extra 90 ms is all waiting." },
    { q: "The São Paulo replay is slow, but server time is still 89 ms. What helps most?",
      options: ["A bigger Postgres", "Fewer round trips and an edge or region closer to the user", "A longer cache TTL"], answer: 1,
      explain: "The extra time is distance multiplied by round trips. Server-side fixes cannot shorten the path; connection reuse, fewer calls and a closer edge can." },
    { q: "In the AI summary replay, the tile takes 2.6 s. Which first move gives the biggest win for repeat viewers?",
      options: ["Cache the summary with the data under the same key and TTL", "Add a fourth API server", "Raise the database connection pool"], answer: 0,
      explain: "The LLM call is about 2.4 s of the 2.6 s. Analyst 2 asks the identical question, so an exact-match cache serves it in about 33 ms. Streaming helps the first viewer feel it sooner; a fallback protects you when the model is slow." }
  ] };
})();
