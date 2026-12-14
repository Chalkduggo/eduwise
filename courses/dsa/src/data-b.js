/* ===== Module 1 core: overview, scene layout, load model (part B) ===== */
window.COURSE.modules.m1 = {
  id: "m1",
  label: "Module 1",
  duration: "about 35 minutes plus a 25-minute lab",
  title: "Big-O, arrays and the cost of a lookup",
  subtitle: "One fraud check on 2 million orders, solved three ways",
  scenario: "Your BI team runs a fraud tile on the operations dashboard. Every refresh, an API must check yesterday's 2,000,000 orders against a blocklist of 50,000 customer ids and return the orders that match, within a 2-second budget. Follow one request from the dashboard into the code: you estimate the cost before writing anything, see how an array sits in memory, reject the obvious nested scan on paper, then compare binary search on a sorted list with a hash set, measure both, and return the answer. The decode shows the real artifact at every hop: the request, the memory layout, the operation count, the code, the timer output.",
  fits: "Module 1 is the toolkit every later module uses: Big-O to compare ideas before coding, arrays as the base of most structures, and the first look at hashing (Module 2) and binary search (Module 5). Trees, graphs and dynamic programming later all start with the same question asked here: how does the work grow when the input grows?",
  whyDefault: "A lookup problem is the smallest problem where the choice of data structure changes the answer from 17 minutes to a fraction of a second. Once you have felt that gap with real numbers, Big-O stops being notation and becomes a tool you reach for.",
  goal: [
    "Estimate the cost of an approach before coding it: input sizes, operation count, and whether it fits a time budget",
    "State the Big-O of common operations on arrays, sorted arrays and hash sets, and explain why from how they sit in memory",
    "Choose between a linear scan, binary search and a hash lookup for a given size and access pattern, and defend the trade-off in time and memory",
    "Explain amortised O(1) append and average versus worst case, with one example each"
  ],
  essential: [
    ["Essential", "Big-O describes how work grows as input grows; constants and small terms are dropped"],
    ["Essential", "Back-of-envelope: about 10^7 to 10^8 simple steps per second in Python, 10^8 to 10^9 in compiled code"],
    ["Essential", "Array: contiguous memory, index in O(1), search by value O(n), insert at front O(n)"],
    ["Essential", "Sorted array + binary search: O(log n) per lookup, but sorting costs O(n log n) once"],
    ["Essential", "Hash set: O(1) average lookup, O(n) worst case, costs extra memory"],
    ["Good to know", "Amortised O(1) append on a dynamic array, and why growth by a factor matters"],
    ["Good to know", "Cache lines: why scanning an array is faster than its Big-O suggests compared with pointer-chasing"],
    ["Optional now", "Formal definitions of Big-Theta and Big-Omega: one line in the glossary is enough for interviews"]
  ],
  preCheck: [
    { q: "You must check 2,000,000 orders against 50,000 blocked ids by scanning the whole blocklist for each order. Roughly how many comparisons is that?",
      options: ["About 2 million", "About 100 million (10^8)", "About 100 billion (10^11)"], answer: 2,
      explain: "2,000,000 × 50,000 = 10^11. Multiplying the two sizes is the whole trick of back-of-envelope estimation, and it tells you this approach is dead before you write it." },
    { q: "Reading arr[1500000] from a Python list or Java array of 2 million items takes about the same time as reading arr[0]. Why?",
      options: ["The computer reads the list from the start very fast", "The address is computed directly: start + index × item size", "Big lists are cached"], answer: 1,
      explain: "An array is one contiguous block, so the position of any item is one multiplication and one addition away. That is what O(1) random access means." },
    { q: "Which question best predicts whether a hash set will speed up a lookup?",
      options: ["Is the data sorted?", "Will I look up the same collection many times, and can I afford the extra memory?", "Is the data numeric?"], answer: 1,
      explain: "Building the set costs O(m) time and extra memory once; it pays off when many lookups follow. Sorting does not matter to a hash set, and any hashable key works." }
  ],
  analogy: {
    text: "Finding one customer in the blocklist is like finding one name in a stack of 50,000 paper forms. A linear scan is reading every form from the top until you find it. Binary search is the same forms filed alphabetically: open the middle, decide left or right, and you are done in about 16 flips. A hash set is a wall of 131,072 numbered pigeonholes where a rule turns any name into a hole number: walk straight to the hole and look. Filing the forms (sorting) or building the pigeonhole wall (hashing) takes effort once; it pays back when thousands of lookups follow.",
    breaksWhen: "Pigeonholes sometimes get two names (collisions), and with a bad rule every name lands in the same hole, so you are back to reading every form. And a computer's memory is not a wall of equal pigeonholes: neighbouring items are fetched together in 64-byte cache lines, which is why scanning a small array can beat a clever structure in practice."
  },
  overview: {
    simple: "An algorithm is a recipe, and a data structure is how you arrange the ingredients so the recipe is quick. Big-O is a way to say how much slower the recipe gets as you add more ingredients: O(1) means the same time no matter how many, O(log n) means one extra step each time the data doubles, O(n) means twice the data takes twice the time, and O(n²) means twice the data takes four times as long. In this module one fraud check runs three ways. Checking every order against every blocked id would take about 17 minutes. Sorting the blocklist and halving the search each time takes about a second. Putting the blocklist into a hash set takes about a sixth of a second. Same answer, same computer, very different arrangement.",
    detailed: "Big-O gives an upper bound on growth: f(n) is O(g(n)) if f(n) ≤ c·g(n) for some constant c once n is large enough. In practice: count the loop that runs the most, multiply nested loops, add sequential phases, keep the biggest term and drop constants. With n = 2,000,000 orders and m = 50,000 blocked ids: nested scan O(n·m) = 10^11 comparisons; sort plus binary search O(m log m + n log m) ≈ 0.8 M + 32 M; hash set O(m + n) ≈ 2 M operations on average. An array (Python list, Java array, NumPy array) is a contiguous block, so arr[i] is base + i × item size: O(1). Searching it by value is O(n). Inserting at the front shifts every item: O(n). Appending to a dynamic array is amortised O(1): it occasionally copies everything into a bigger block, but grows by a factor, so the copies average out to a constant per append. A hash set computes hash(key) mod table size to find a slot: O(1) on average when the table is kept less than about two-thirds full, but O(n) per lookup if many keys collide. Memory is the price: CPython's set for 50,000 ints uses about 2 MB of table, against about 0.4 MB for the list's pointers.",
    interview: "Open every coding answer with sizes and a budget: 'n is 2 million, m is 50 thousand, a nested scan is 10^11, too slow; I can sort and binary search for n log m, or hash for n plus m.' Say the trade-off out loud: the hash set is fastest on average but uses extra memory and has an O(n) worst case under bad hashing; the sorted array is smaller, gives ordered iteration and range queries, and has a guaranteed log bound. Mention preconditions: binary search needs sorted input, and hashing needs a good, stable hash of an immutable key. Name amortised versus worst case for dynamic arrays. Strong candidates also say when Big-O misleads: small n, cache effects, and Python's per-operation overhead, so they measure on realistic data before deciding."
  },
  tradeoffs: [
    "Time vs memory: the hash set answers in O(1) on average but needs several times the memory of a plain list; on a memory-tight worker the sorted array may be the better choice",
    "Build cost vs query cost: sorting (m log m) or hashing (m) only pays off when many lookups follow. For one lookup, a single linear scan is cheapest",
    "Average vs worst case: hash lookups are O(1) on average and O(n) in the worst case; binary search is O(log n) every time",
    "Ordered vs unordered: a sorted array supports 'all ids between X and Y' and in-order iteration; a hash set does not",
    "Big-O vs reality: for small n (say under a few hundred items) a simple scan of a contiguous array is often fastest, because of low overhead and cache-friendly memory"
  ],
  facts: {
    problem: "Code that works on a sample of 1,000 rows and times out on 2 million. Big-O and the right data structure let you predict that before shipping, and fix it by changing the arrangement of data, not by buying a bigger machine.",
    useWhen: "Any loop over a large collection, lookups inside loops, joins and dedupes in Python or pandas code, API endpoints with a latency budget, and every coding interview.",
    avoidWhen: "Do not micro-optimise code that runs once on 500 rows. Do not pick a structure on Big-O alone when n is tiny or memory is the real constraint: measure.",
    numbers: "E.G. Python: about 10^7 simple loop steps per second, a set lookup about 50 to 100 ns, a list scan about 10 ns per item. log2 of 1 million ≈ 20, log2 of 1 billion ≈ 30. A CPU cache line is 64 bytes.",
    tools: "Python list, set, dict and the bisect module; NumPy arrays; Java ArrayList and HashSet; C++ vector and unordered_set; timeit and cProfile for measurement; pandas isin and merge, which use hashing under the hood.",
    failsHow: "Nested loops hidden inside an 'in list' check, inserting at the front of a large array, binary search on data that is not sorted, a broken hash function that sends every key to the same slot, and building a lookup structure inside the loop instead of once outside it."
  },
  layers: { caller: ["dash", "api", "result"], code: ["fn", "prof"], struct: ["orders", "block", "sorted", "hset"], mem: ["ram"] },
  seqOrder: ["dash", "api", "fn", "orders", "ram", "block", "sorted", "hset", "prof", "result"],
  zones: [
    { id: "callerz", x: 12, y: 18, w: 136, h: 470, label: "CALLER", cls: "az" },
    { id: "codez", x: 156, y: 18, w: 144, h: 470, label: "CODE", cls: "region" },
    { id: "structz", x: 308, y: 18, w: 332, h: 470, label: "DATA STRUCTURES", cls: "region" },
    { id: "memz", x: 648, y: 18, w: 220, h: 470, label: "MEMORY", cls: "az" }
  ],
  nodes: [
    { id: "dash", kind: "chart", label: "Ops dashboard", short: "Dashboard", sub: "fraud tile · 5 min refresh", x: 80, y: 110 },
    { id: "api", kind: "gateway", label: "Fraud API", short: "API", sub: "/flag-orders · 2 s budget", x: 80, y: 262 },
    { id: "result", kind: "doc", label: "Flagged orders", short: "Result", sub: "dynamic array", x: 80, y: 412 },
    { id: "fn", kind: "laptop", label: "flag_orders()", short: "Code", sub: "Python 3", x: 228, y: 200 },
    { id: "prof", kind: "lens", label: "Profiler", short: "Profiler", sub: "timeit · op counts", x: 228, y: 400 },
    { id: "orders", kind: "tray", label: "Orders array", short: "Orders", sub: "n = 2,000,000", x: 400, y: 95 },
    { id: "block", kind: "cylinder", label: "Blocklist (list)", short: "Blocklist", sub: "m = 50,000 ids", x: 400, y: 420 },
    { id: "sorted", kind: "scale", label: "Sorted blocklist", short: "Sorted", sub: "binary search", x: 560, y: 230 },
    { id: "hset", kind: "chip", label: "Hash set", short: "Hash set", sub: "131,072 slots · 2 MB", x: 560, y: 382 },
    { id: "ram", kind: "fleet", label: "RAM + CPU cache", short: "Memory", sub: "64-byte cache lines", x: 770, y: 250 }
  ],
  links: [
    { from: "dash", to: "api" }, { from: "api", to: "fn" }, { from: "fn", to: "orders" }, { from: "orders", to: "ram" },
    { from: "fn", to: "block" }, { from: "fn", to: "prof" }, { from: "block", to: "sorted" }, { from: "fn", to: "sorted" },
    { from: "block", to: "hset" }, { from: "fn", to: "hset" }, { from: "hset", to: "ram" }, { from: "fn", to: "result" }
  ],
  infoAt: [14, 508],
  load: { min: 10000, max: 100000000, start: 58, unit: "orders to check" },
  loadModel: function (n, f) {
    var B = 2000, m = 50000, use = {}, id = f.id, t;
    var load = n * 60e-6, ram = (n * 36 + 2.1e6) / 2e9;
    if (id === "naive") { t = n * m * 1e-5; use.block = t / B; }
    else if (id === "collide") { t = n * m * 1e-5 + m * m * 5e-6; use.hset = t / B; }
    else if (id === "unsorted") { t = n * 5.5e-4; use.sorted = t / B; }
    else { t = n * 8e-5 + 3; use.hset = t / B; use.sorted = n * 5.5e-4 / B; }
    use.api = (t + load + 20) / B; use.ram = ram;
    var over = use.api >= 1 || ram >= 1, fmt = window.COURSE.fmtDur;
    return { use: use, ok: !over,
      line1: (id === "naive" ? "NESTED SCAN O(n·m)" : id === "collide" ? "BROKEN HASH, ALL COLLIDE" : id === "unsorted" ? "BISECT ON UNSORTED DATA" : "HASH SET O(n + m)") + " · E.G. " + fmt(t + load + 20) + " OF 2 s",
      line2: id === "naive" ? (over ? "E.G. 10 ns × n × m comparisons. Past about 4,000 orders the 2-second budget is gone" : "Fits only because n is tiny. Multiply n by m before you trust a sample") :
        id === "collide" ? "Every lookup walks the same probe chain: O(m) per lookup, as slow as the list" :
        id === "unsorted" ? (over ? "Too slow and wrong: binary search on unsorted data misses matches" : "Fast, and silently wrong: matches are missed because the input is not sorted") :
        ram >= 1 ? "Time still fits, but the orders array no longer fits a 2 GB worker: stream it in chunks" :
        over ? "E.G. past about 14 million orders even O(n) work is too much for 2 s: precompute, or move the join into the warehouse" :
        use.sorted >= 1 ? "Hash set still fits; binary search (busy bar on Sorted) would already be over budget" : "E.G. healthy: the hash set does one O(1) average lookup per order"
    };
  },
  steps: []
};
