/* ===== Module 1 steps 1-7 (part C). t is computed from ms. ===== */
(function () {
  var S = window.COURSE.modules.m1.steps;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 1, from: "dash", to: "api", type: "req", at: 0, ms: 12, info: "GET /flag-orders?date=2026-11-18 · budget 2 s",
    caption: "The operations dashboard refreshes its fraud tile and asks the Fraud API which of yesterday's orders came from blocked customers. The API has 2 seconds before the tile shows a timeout.",
    why: "Every algorithm decision starts with two facts: how big the input is and how much time you have. Without a budget, 'fast enough' has no meaning.",
    deep: "In interviews the budget is implicit (an online judge allows about 1 to 2 seconds), at work it is explicit: an API timeout, a dashboard refresh, a nightly batch window. Write the budget down next to the input sizes before you choose anything. Here the budget is 2,000 ms for the whole request, and the network, authentication and loading data take part of it, so the algorithm itself gets maybe 1.5 s.",
    say: "Before choosing an approach I pin down the input sizes and the time budget, because they decide which complexity is acceptable.",
    tip: "Sizes and a time budget come first.",
    decode: {
      parts: [{ name: "Request", share: 40, fields: [
        f("Method + path", "GET /flag-orders", "Read-only call: give me the flagged orders."),
        f("date", "2026-11-18", "Which day's orders to check.", true)
      ] }, { name: "Budget", share: 35, fields: [
        f("Timeout", "2,000 ms", "After this the dashboard shows 'timed out'. This is the number every choice is checked against.", true),
        f("Network + auth", "about 12 ms", "Already spent before your code runs.", true)
      ] }, { name: "Caller", share: 25, fields: [
        f("Refresh", "every 5 minutes", "The same check runs about 288 times a day, so a slow version wastes compute all day.", true)
      ] }],
      raw: "GET /flag-orders?date=2026-11-18 HTTP/1.1\nHost: fraud-api.internal\nAuthorization: Bearer eyJ... (E.G.)\nX-Request-Timeout: 2000\n\n# dashboard tile: 'Orders from blocked customers (yesterday)'"
    }
  });

  S.push({
    n: 2, from: "api", to: "fn", type: "req", ms: 1, info: "Sizes: n = 2,000,000 orders · m = 50,000 blocked ids",
    caption: "The API calls flag_orders() with yesterday's 2 million orders and the 50,000-id blocklist. Before writing a line, you write the two sizes and the budget on a note.",
    why: "Big-O only becomes useful when you plug in real sizes. n and m together decide whether n·m, n log m or n + m is fine.",
    deep: "Back-of-envelope rule: Python runs about 10^7 simple steps per second in a plain loop (C-level operations such as 'x in list' or set lookups are faster per element). Compiled languages run about 10^8 to 10^9. So within about 1.5 s of Python you can afford roughly 10^7 Python-level steps, or about 10^8 to 10^9 cheap C-level ones. Compare: n·m = 10^11 (impossible), n·log2(m) ≈ 3.2 × 10^7 (borderline), n + m ≈ 2 × 10^6 (easy).",
    say: "n is 2 million and m is 50 thousand, so anything proportional to n times m is 10^11 and out; n log m is about 3 × 10^7 and n plus m is about 2 × 10^6.",
    tip: "Multiply the sizes. That one number rules approaches in or out.",
    predict: { question: "With n = 2,000,000, m = 50,000 and about 1.5 s of Python time, which growth rate is safe?",
      options: ["O(n · m): about 10^11 steps", "O(n + m): about 2 × 10^6 steps", "All of them, computers are fast"], answer: 1,
      explain: "10^11 steps at even 10^8 per second is about 17 minutes. 2 × 10^6 steps is milliseconds to a fraction of a second. O(n log m) at about 3 × 10^7 sits in between and will turn out to be borderline in Python." },
    decode: {
      parts: [{ name: "Inputs", share: 40, fields: [
        f("n (orders)", "2,000,000", "One customer id per order, yesterday only.", true),
        f("m (blocklist)", "50,000", "Customer ids blocked for fraud or chargebacks.", true)
      ] }, { name: "Estimates", share: 60, fields: [
        f("n × m", "10^11", "Every order against every blocked id."),
        f("n × log2 m", "≈ 3.2 × 10^7", "log2(50,000) ≈ 15.6, so about 16 steps per order."),
        f("n + m", "≈ 2.05 × 10^6", "One pass to build, one pass to check."),
        f("Python speed", "≈ 10^7 loop steps / s", "A rule of thumb, not a law. Measure to confirm (step 13).", true)
      ] }],
      raw: "# the note you write before coding\nn = 2_000_000   # orders\nm = 50_000      # blocked ids\nbudget ≈ 1.5 s  # for the algorithm itself\n\nn*m        = 100,000,000,000   ✗\nn*log2(m)  ≈  32,000,000       ?\nn + m      ≈   2,050,000       ✓"
    }
  });

  S.push({
    n: 3, from: "fn", to: "orders", type: "req", ms: 120, info: "Load 2,000,000 customer ids into a list (an array of pointers)",
    caption: "The code loads yesterday's orders into a Python list: one block of memory holding 2 million references to customer ids, one after another.",
    why: "An array is the base of almost every data structure. Knowing it is one contiguous block explains every cost that follows: why indexing is instant, why searching is slow, why inserting at the front hurts.",
    deep: "A Python list is a dynamic array of 8-byte pointers to objects; a NumPy array or a Java int[] stores the numbers themselves, packed. Either way the items sit side by side. Cost to load is O(n): every id has to be read once. Memory: 2 million × 8 bytes = 16 MB for the pointers, plus the int objects themselves (about 28 bytes each in CPython), so roughly 70 MB. A NumPy int64 array would be 16 MB in total, which is one reason pandas and NumPy are so much faster and smaller for data work.",
    say: "The orders are an array, contiguous in memory, so loading is O(n) and indexing is O(1).",
    tip: "Array = one contiguous block. Everything else follows from that.",
    decode: {
      parts: [{ name: "Layout", share: 45, fields: [
        f("Type", "Python list (dynamic array)", "Grows automatically; stores pointers to objects."),
        f("Start address", "0x7f3a 1000 0000", "Where the block begins in memory.", true),
        f("Item size", "8 bytes", "One pointer per item on a 64-bit machine.")
      ] }, { name: "Cost", share: 55, fields: [
        f("Load time", "O(n) · ≈ 120 ms", "Each of the 2 million ids is read once.", true),
        f("Memory", "≈ 16 MB pointers + ≈ 56 MB ints", "NumPy int64 would be 16 MB in total.", true),
        f("Capacity", "≥ 2,000,000", "A dynamic array keeps some spare room for appends.")
      ] }],
      raw: "orders = load_customer_ids('2026-11-18')   # list of int\nlen(orders)          # 2000000\norders[:5]           # [80412, 11873, 99021, 80412, 30577]  (E.G.)\n\nindex:   0        1        2        3\naddr:    base+0   base+8   base+16  base+24 ...\nvalue:  →80412   →11873   →99021   →80412"
    }
  });

  S.push({
    n: 4, from: "orders", to: "ram", type: "req", ms: 0.0001, info: "orders[1500000]: address = base + 1,500,000 × 8 · O(1)",
    caption: "Reading any position in the array is one calculation: start address plus index times 8 bytes. Position 1,500,000 costs the same as position 0.",
    why: "This is what O(1) means: the cost does not depend on n. It is also why searching by value is different: the computer knows where position i is, but not where the value 80412 is.",
    deep: "The CPU fetches memory in 64-byte cache lines, so reading orders[i] also brings orders[i+1] to orders[i+7] (for 8-byte items) into the fast L1 cache. Scanning an array front to back therefore runs at close to full speed: the hardware even prefetches the next lines. Structures that scatter items across memory, like linked lists or trees of separate objects, pay a cache miss of about 100 ns per hop instead. This is why Big-O is about growth, not exact speed: two O(n) scans can differ by 10× in practice.",
    say: "Index access is O(1) because the address is computed directly; sequential scans are also cache-friendly because neighbouring items share cache lines.",
    tip: "Index → address in one step. Value → address needs a search.",
    decode: {
      parts: [{ name: "Address maths", share: 55, fields: [
        f("base", "0x7f3a10000000", "Start of the array's block.", true),
        f("index × size", "1,500,000 × 8 = 12,000,000", "Offset in bytes."),
        f("address", "0x7f3a10b71b00", "base + offset. One add, one multiply.", true)
      ] }, { name: "Hardware", share: 45, fields: [
        f("Cache line", "64 bytes = 8 pointers", "Neighbours come for free on the same fetch."),
        f("L1 hit vs RAM miss", "≈ 1 ns vs ≈ 100 ns", "Order-of-magnitude figures; varies by CPU.", true)
      ] }],
      raw: "address(i) = base + i * itemsize\n           = 0x7f3a10000000 + 1_500_000 * 8\n           = 0x7f3a10b71b00\n\norders[1_500_000]   # O(1): no loop, no search\norders.index(80412) # O(n): must look item by item"
    }
  });

  S.push({
    n: 5, from: "fn", to: "block", type: "resp", ms: 0, info: "Idea A on paper: `if cid in blocklist` → n × m = 10^11 comparisons ≈ 17 min. Rejected",
    caption: "The obvious code is one line: for each order, check whether its customer id is in the blocklist list. You estimate it first: each check scans up to 50,000 items, so 2 million checks is 10^11 comparisons.",
    why: "'x in list' looks like one step but is a hidden loop. Estimating before running saves you from shipping code that takes 17 minutes and from waiting 17 minutes to find out.",
    deep: "A miss (most orders are not blocked) scans all m items; a hit stops early, on average halfway. So the cost per order is O(m), and the total is O(n·m). At about 10 ns per comparison inside CPython's list search, 10^11 comparisons is about 1,000 seconds, or 17 minutes. The same code on a 1,000-order sample takes 0.5 s and looks fine, which is how this bug reaches production. Watch for hidden loops: 'in' on a list, list.index, list.remove, string concatenation in a loop, and pandas apply with a lookup inside.",
    say: "Membership on a list is O(m), so doing it for every order is O(n·m), about 10^11 here: I reject it on paper.",
    tip: "'in list' is a loop in disguise.",
    predict: { question: "On a 1,000-order test sample the nested scan finished in about 0.5 s. What will 2,000,000 orders take?",
      options: ["About 1 second: it is only one line of code", "About 2,000 × 0.5 s ≈ 17 minutes", "About 4 seconds"], answer: 1,
      explain: "The work grows with n (times a fixed m), so 2,000 times more orders means 2,000 times longer: about 1,000 s. Big-O lets you extrapolate from a sample instead of being fooled by it." },
    decode: {
      parts: [{ name: "Code", share: 40, fields: [
        f("Line", "[o for o in orders if o in blocklist]", "Reads like one pass, but 'in' on a list scans it."),
        f("Per order", "O(m) = up to 50,000 comparisons", "A miss checks every item.")
      ] }, { name: "Estimate", share: 60, fields: [
        f("Total", "O(n · m) = 10^11", "2,000,000 × 50,000."),
        f("Speed", "≈ 10 ns per comparison", "CPython's C-level list scan; order of magnitude only.", true),
        f("Time", "≈ 1,000 s ≈ 17 min", "500 times over the 2-second budget.", true),
        f("Decision", "Rejected before writing it", "The cheapest bug is the one you never run.")
      ] }],
      raw: "# Idea A: nested scan (do not ship)\nflagged = [cid for cid in orders if cid in blocklist]   # blocklist is a list\n\n# cost\nper order : O(m)  ~ 50,000 comparisons\ntotal     : O(n*m) = 2e6 * 5e4 = 1e11\ntime      : 1e11 * 10 ns ≈ 1,000 s ≈ 17 min   (E.G.)"
    }
  });

  S.push({
    n: 6, from: "prof", to: "fn", type: "resp", ms: 0, info: "Growth table for n = 2,000,000: O(1) 1 · O(log n) 21 · O(n) 2 M · O(n log n) 42 M · O(n²) 4 × 10^12",
    caption: "To compare ideas you translate each Big-O class into a step count for your n. The table makes the cliff obvious: O(n log n) is fine, O(n²) is not.",
    why: "Big-O classes are only useful if you know roughly what each costs at your size. This table is the mental lookup you use in every interview and design review.",
    deep: "Rules for finding Big-O: (1) sequential phases add: O(m) to build plus O(n) to check is O(n + m); (2) nested loops multiply: O(n) × O(m) is O(n·m); (3) keep the biggest term and drop constants: 3n + 500 is O(n); (4) halving each step gives log n. log2 of a million is about 20 and of a billion about 30, so O(log n) is almost free. Big-O is an upper bound; Big-Theta is a tight bound and Big-Omega a lower bound, but interviewers almost always say Big-O and mean the tight worst-case or average-case growth.",
    say: "I keep a rough table in my head: log n is about 20 for a million, n log n is tens of millions, n squared at a million is 10^12 and out.",
    tip: "Know what each Big-O class costs at your n.",
    decode: {
      parts: [{ name: "Classes", share: 60, fields: [
        f("O(1)", "1", "Array index, hash lookup (average)."),
        f("O(log n)", "≈ 21", "Binary search, balanced tree lookup."),
        f("O(n)", "2,000,000", "One pass: scan, sum, build a set."),
        f("O(n log n)", "≈ 42,000,000", "Good sorting algorithms."),
        f("O(n²)", "4 × 10^12", "Every pair: nested loops over the same data.")
      ] }, { name: "Rules", share: 40, fields: [
        f("Sequential", "add", "build O(m) + check O(n) = O(n + m)"),
        f("Nested", "multiply", "loop over n containing a scan of m = O(n·m)"),
        f("Simplify", "drop constants, keep the largest term", "5n² + 3n + 7 = O(n²)")
      ] }],
      raw: "n = 2,000,000                 steps      at 10^7/s (Python)\nO(1)                              1      instant\nO(log n)                         21      instant\nO(n)                      2,000,000      0.2 s\nO(n log n)               42,000,000      4 s\nO(n^2)            4,000,000,000,000      ~4.6 days"
    }
  });

  S.push({
    n: 7, from: "block", to: "sorted", type: "write", ms: 9, info: "Idea B, step 1: sort the blocklist once · O(m log m) ≈ 780,000 comparisons ≈ 9 ms",
    caption: "Idea B: sort the 50,000 blocked ids once. Sorting costs about m × log2 m ≈ 780,000 comparisons, roughly 9 milliseconds, and it only has to happen once per request.",
    why: "Paying a one-time cost to organise data is the central trade in algorithms. It is worth it here because 2 million lookups will use the sorted list.",
    deep: "Python's sort (Timsort, a merge-sort and insertion-sort hybrid; since 3.11 with the Powersort merge policy) is O(m log m) in the worst case and close to O(m) on data that is already partly sorted. It is stable: equal items keep their order. Sorting 50,000 ints in CPython takes a few milliseconds; the exact number depends on the machine. Module 5 builds merge sort and quicksort from scratch and explains why no comparison sort can beat n log n in the worst case.",
    say: "I sort the smaller collection once, in m log m, so that each of the n lookups can be a binary search.",
    tip: "Organise once, query many times.",
    decode: {
      parts: [{ name: "Operation", share: 50, fields: [
        f("Call", "sorted_block = sorted(blocklist)", "Returns a new sorted list; blocklist.sort() sorts in place."),
        f("Algorithm", "Timsort", "Python's built-in; Java uses a Timsort for objects too.")
      ] }, { name: "Cost", share: 50, fields: [
        f("Comparisons", "≈ 50,000 × 15.6 ≈ 780,000", "m log2 m."),
        f("Time", "≈ 9 ms", "Machine-dependent; measure with timeit.", true),
        f("Extra memory", "≈ 0.4 MB", "A new list of 50,000 pointers.", true)
      ] }],
      raw: "blocklist[:6]       # [88120, 3071, 45002, 119, 77310, 45001]  (E.G.)\nsorted_block = sorted(blocklist)\nsorted_block[:6]    # [3, 17, 119, 204, 311, 590]\n\ncost: O(m log m) = 50,000 * 15.6 ≈ 780,000 comparisons ≈ 9 ms (E.G.)"
    }
  });
})();
