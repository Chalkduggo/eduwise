/* ===== Module 1: compare tab, lab, quiz (part G). Generated from lab1/*.py ===== */
(function () {
  var M = window.COURSE.modules.m1;

  M.compare = {
    bars: [
      { title: "Time to check 2,000,000 orders against 50,000 blocked ids",
        sub: "E.G. CPython on a laptop-class CPU, log scale. Each gridline is 10× the one before. Your numbers will differ; the ratios should hold.",
        series: [["Total time", "var(--c-req)"]],
        groups: [
          { label: "A · nested scan (list)", values: [1000000], notes: ["O(n·m) = 10^11 comparisons · 500× over budget"] },
          { label: "B · sort + binary search", values: [1109], notes: ["O(m log m + n log m) · fits, about 55% of 2 s"] },
          { label: "C · hash set", values: [163], notes: ["O(m + n) · ships, about 8% of 2 s"] },
          { label: "Budget for the whole request", values: [2000] }
        ],
        note: "Bars B and C are 7× apart; A is 6,000× slower than C. On a log scale, an extra power of n is a cliff, while a constant factor is a small step." },
      { title: "How the hash-set check grows with the number of orders",
        sub: "E.G. about 80 ns per order in CPython, log scale. O(n): 10× the orders, 10× the time.",
        series: [["Check time", "var(--c-hit)"]],
        groups: [
          { label: "20,000 orders", values: [1.6] },
          { label: "200,000 orders", values: [16] },
          { label: "2,000,000 orders (today)", values: [160] },
          { label: "20,000,000 orders", values: [1600], notes: ["the check alone nearly fills the 2 s budget: precompute or join in the warehouse"] }
        ],
        note: "Linear growth looks like evenly spaced steps on a log scale. Compare with Load in the scene, which shows the same growth on the nodes." }
    ],
    grid: {
      title: "Which structure is good at what",
      sub: "Fast = O(1) or O(log n) · OK = O(n log n) or amortised · Slow = O(n) per operation. Average case.",
      lab: { Y: "Fast", S: "OK", P: "Slow" },
      layers: ["Read by position", "Find a value", "Add at the end", "Add at the front", "Delete from the middle", "Range query (between X and Y)", "Iterate in sorted order", "Memory per item"],
      cols: ["Array / list", "Sorted array", "Hash set", "Linked list (Module 4)", "Balanced tree (Module 6)"],
      cells: [
        ["Y", "Y", "P", "P", "Y"],
        ["P", "Y", "Y", "P", "Y"],
        ["Y", "P", "Y", "Y", "Y"],
        ["P", "P", "Y", "Y", "Y"],
        ["P", "P", "Y", "S", "Y"],
        ["P", "Y", "P", "P", "Y"],
        ["S", "Y", "S", "S", "Y"],
        ["Y", "Y", "P", "S", "S"]
      ],
      note: "No structure is fast at everything. Hash sets win on membership, sorted arrays on ranges and memory, trees balance both at O(log n). Linked list 'add at front' is O(1) and 'delete from middle' is O(1) only once you already hold the node, hence OK. Read 'Add at the front' for a hash set as just 'add'; a set has no front."
    },
    tables: [
      { title: "Big-O at your size",
        head: ["Class", "Typical code", "n = 1,000", "n = 1,000,000", "At 10^7 steps/s, n = 1 M"],
        rows: [
          ["O(1)", "arr[i], dict lookup", "1", "1", "instant"],
          ["O(log n)", "binary search", "10", "20", "instant"],
          ["O(n)", "one loop, build a set", "1,000", "10^6", "0.1 s"],
          ["O(n log n)", "sort", "10^4", "2 × 10^7", "2 s"],
          ["O(n²)", "all pairs", "10^6", "10^12", "≈ 28 h"],
          ["O(2^n)", "all subsets", "10^301", "—", "never"]
        ] },
      { title: "The three lookups in this module",
        head: ["", "A · nested scan", "B · sort + bisect", "C · hash set"],
        rows: [
          ["Time", "O(n·m)", "O(m log m + n log m)", "O(n + m) average"],
          ["Extra space", "O(1)", "O(m), small", "O(m), ≈ 5× bigger"],
          ["Precondition", "none", "sorted by the search key", "hashable keys, good __hash__"],
          ["Worst case", "same as average", "O(log m) per lookup, guaranteed", "O(m) per lookup if keys collide"],
          ["Ranges / order", "slow", "yes", "no"],
          ["E.G. time here", "≈ 17 min", "≈ 1.1 s", "≈ 0.16 s"]
        ] },
      { title: "Hidden loops in everyday Python",
        head: ["Looks like", "Actually", "Use instead"],
        rows: [
          ["x in my_list", "O(n) scan", "x in my_set: O(1) average"],
          ["my_list.index(x) / .remove(x)", "O(n) scan", "dict from value to position"],
          ["my_list.insert(0, x) / .pop(0)", "O(n) shift", "collections.deque: O(1) at both ends"],
          ["s = s + piece, in a loop", "O(n) copy each time, O(n²) total", "''.join(pieces): O(n)"],
          ["df.apply(row-by-row lookup)", "Python loop × lookup", "merge, isin, map with a dict"],
          ["set(big_list) inside the loop", "O(m) per iteration", "build once, before the loop"]
        ] }
    ]
  };

  M.lab = {
    title: "Lab 1 · Time three lookups and break two of them",
    time: "about 25 minutes · free · needs Python 3.8 or newer (no extra packages)",
    intro: "Part A reproduces the scene at a laptop-friendly size: 200,000 orders and 50,000 blocked ids, looked up three ways, with an oracle check. Part B reproduces two What-breaks replays: binary search on unsorted data and a broken hash. Your timings will differ from mine; check that the ratios match Big-O.",
    steps: [
      { t: "A1 · Make a folder and check Python", body: "Any Python 3.8 or newer works.",
        code: "mkdir dsa-lab\ncd dsa-lab\npython --version        # Mac/Linux:  python3 --version",
        out: "Python 3.12.x   (any 3.8+ is fine)",
        fix: "'python' opens the Microsoft Store or is not recognized: use  py --version  and run the scripts with  py  instead.\n'mkdir: already exists': just run  cd dsa-lab ." },
      { t: "A2 · Save the lookup script", body: "Save this as lookup_lab.py in dsa-lab. It builds random data with a fixed seed, so everyone gets the same matches.",
        code: "import random, time\nfrom bisect import bisect_left\n\nrandom.seed(7)\nN, M = 200_000, 50_000                      # orders, blocked ids\nblocklist = random.sample(range(1, 2_000_000), M)\norders = [random.randint(1, 2_000_000) for _ in range(N)]\n\ndef flag_list(orders, blocklist):           # A: O(n*m)\n    return [c for c in orders if c in blocklist]\n\ndef flag_bisect(orders, blocklist):         # B: O(m log m + n log m)\n    arr = sorted(blocklist)\n    out = []\n    for c in orders:\n        i = bisect_left(arr, c)\n        if i < len(arr) and arr[i] == c:\n            out.append(c)\n    return out\n\ndef flag_set(orders, blocklist):            # C: O(n + m)\n    s = set(blocklist)\n    return [c for c in orders if c in s]\n\ndef timed(fn, *args):\n    t = time.perf_counter()\n    result = fn(*args)\n    return result, (time.perf_counter() - t) * 1000\n\nsample = orders[:1000]\na, ta = timed(flag_list, sample, blocklist)\nb, tb = timed(flag_bisect, orders, blocklist)\nc, tc = timed(flag_set, orders, blocklist)\nprint(f\"A nested scan on 1,000 orders: {ta:7.1f} ms  -> estimate for {N:,}: {ta * N / 1000 / 1000:5.1f} s\")\nprint(f\"B sort + bisect, {N:,} orders: {tb:7.1f} ms\")\nprint(f\"C hash set,      {N:,} orders: {tc:7.1f} ms\")\nprint(f\"Matches: B {len(b):,} · C {len(c):,} · same answer: {b == c}\")\nprint(f\"Oracle check on the 1,000-order sample: {a == flag_set(sample, blocklist)}\")",
        out: "(no output, it is just saved)",
        fix: "Notepad saved it as lookup_lab.py.txt: in Save As choose 'All files'.\nKeep the indentation exactly (4 spaces) when you paste." },
      { t: "A3 · Run it", body: "The nested scan only runs on 1,000 orders, then the script scales it up using Big-O: n times more orders, n times longer.",
        code: "python lookup_lab.py     # Mac/Linux:  python3 lookup_lab.py",
        out: "A nested scan on 1,000 orders:   265.3 ms  -> estimate for 200,000:  53.1 s\nB sort + bisect, 200,000 orders:    74.9 ms\nC hash set,      200,000 orders:      9.8 ms\nMatches: B 5,003 · C 5,003 · same answer: True\nOracle check on the 1,000-order sample: True",
        fix: "Your times differ: expected. Check the ratios: C should be several times faster than B, and A's estimate hundreds of times slower than B.\nMatches are not 5,003: you changed the seed or the sizes. Put random.seed(7) back." },
      { t: "A4 · Double n and predict first", body: "Before running, write down your prediction for each line if N doubles to 400,000. Then change N on line 5 and run again.",
        code: "N, M = 400_000, 50_000",
        out: "A estimate doubles (O(n) orders × fixed m) · B about doubles (n log m, m fixed) · C about doubles (O(n)).\nE.G. A ≈ 106 s · B ≈ 150 ms · C ≈ 20 ms",
        fix: "Times jump around by 20 to 30%: other programs are running. Run twice and take the faster.\nThink: what would change if M doubled instead? (A doubles, B barely moves, C barely moves.)" },
      { t: "B1 · Save the break-it script", body: "Save this as break_it.py. Part 1 runs binary search without sorting; part 2 builds sets from a key class with a good and a bad __hash__.",
        code: "import random, time\nfrom bisect import bisect_left\n\nrandom.seed(7)\nblocklist = random.sample(range(1, 2_000_000), 50_000)\norders = [random.randint(1, 2_000_000) for _ in range(200_000)]\n\n# 1) Binary search WITHOUT sorting first\ndef flag_bisect(orders, arr):\n    return [c for c in orders if (i := bisect_left(arr, c)) < len(arr) and arr[i] == c]\n\nright = flag_bisect(orders, sorted(blocklist))\nwrong = flag_bisect(orders, blocklist)          # not sorted!\nprint(f\"Binary search, sorted input:   {len(right):,} matches\")\nprint(f\"Binary search, unsorted input: {len(wrong):,} matches  <- no error, just wrong\")\n\n# 2) A key class with a bad hash\nclass BadKey:\n    def __init__(self, cid): self.country, self.cid = \"IN\", cid\n    def __eq__(self, other): return (self.country, self.cid) == (other.country, other.cid)\n    def __hash__(self): return hash(self.country)            # same for every key!\n\nclass GoodKey(BadKey):\n    def __hash__(self): return hash((self.country, self.cid))\n\nfor cls in (GoodKey, BadKey):\n    keys = [cls(c) for c in blocklist[:5_000]]\n    t = time.perf_counter(); s = set(keys); ms = (time.perf_counter() - t) * 1000\n    print(f\"Build a set of 5,000 {cls.__name__:7}: {ms:8.1f} ms\")",
        out: "(no output, it is just saved)",
        fix: "SyntaxError at ':=': your Python is older than 3.8. Install a current Python 3." },
      { t: "B2 · Run it and read the two failures", body: "Same data. Look at the match count for unsorted input, and at the gap between the two set builds.",
        code: "python break_it.py",
        out: "Binary search, sorted input:   5,003 matches\nBinary search, unsorted input: 1 matches  <- no error, just wrong\nBuild a set of 5,000 GoodKey:      0.6 ms\nBuild a set of 5,000 BadKey :   1043.7 ms",
        fix: "The BadKey line takes several seconds: fine, your machine is slower. It grows with the square of the key count, so do not raise 5,000.\nThink: with 50,000 BadKeys the build would be about 100× slower, not 10×. Why? (m² growth.)" }
    ],
    done: "Send me your four A3 lines and your two B2 timings in chat. If your A4 prediction matched, you can estimate from Big-O, which is the main skill of this module."
  };

  M.quiz = { pass: 4, items: [
    { q: "A job loops over 3,000,000 rows and, inside, checks membership in a list of 20,000 items. What is its Big-O and is it OK?",
      options: ["O(n): fine", "O(n·m) ≈ 6 × 10^10: too slow, turn the list into a set", "O(log n): fine"], answer: 1,
      explain: "'in list' scans the list: O(m) per row, so O(n·m). Building a set once makes each check O(1) on average: O(n + m)." },
    { q: "Why is reading arr[900000] O(1)?",
      options: ["The array is cached", "Its address is base + 900,000 × item size, computed directly", "Python searches very fast"], answer: 1,
      explain: "Contiguous layout means position becomes address with one calculation. Searching by value has no such shortcut." },
    { q: "Binary search returned far fewer matches than expected, with no error. Most likely cause?",
      options: ["The list is too large", "The list was not sorted by the search key", "Binary search is O(log n)"], answer: 1,
      explain: "Sorted input is a precondition. Without it, the search discards the wrong halves and silently misses matches." },
    { q: "Appending 1,000,000 items to a Python list one by one costs…",
      options: ["O(n²), because the list is copied on each append", "O(n) total, amortised O(1) per append", "O(n log n)"], answer: 1,
      explain: "The list grows by a factor when full, so total copying is a constant times n. Single appends can be O(n), but the average is O(1)." },
    { q: "You need exact membership for 50,000 ids AND queries like 'all ids between 40,000 and 45,000'. Best choice?",
      options: ["Hash set", "Sorted array with binary search", "Unsorted list"], answer: 1,
      explain: "Two binary searches find the range ends in O(log m), and membership is O(log m) too. A hash set has no order, so ranges need a full scan." }
  ] };
})();
