/* ===== Module 1 steps 8-14 (part D) ===== */
(function () {
  var S = window.COURSE.modules.m1.steps;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 8, from: "fn", to: "sorted", type: "req", ms: 55, info: "Binary search each order: ≤ 16 comparisons · 100k-order benchmark 55 ms → ≈ 1.1 s for 2 M",
    caption: "For each order, binary search the sorted blocklist: look at the middle, throw away the half that cannot contain the id, repeat. At most 16 looks per order. A benchmark on 100,000 orders takes 55 ms, so 2 million would take about 1.1 s.",
    why: "Halving the search space each step is what makes O(log m): 50,000 → 25,000 → ... → 1 in 16 steps. It fits the budget, but only just, because each Python-level step is slow.",
    deep: "Binary search keeps two bounds, lo and hi, and checks the middle. If the middle value is too small, move lo up; if too big, move hi down. Use Python's bisect module rather than writing your own: off-by-one bugs in hand-written binary search are famously common. Precondition: the list must be sorted by the same key you search on, or the search silently returns wrong answers (see What breaks). Total cost: O(m log m) to sort + O(n log m) to search ≈ 3.3 × 10^7 basic steps. In Python each bisect call has function-call overhead of a few hundred nanoseconds, so 2 million calls is about a second.",
    say: "Binary search on the sorted blocklist is O(log m) per order, about 16 comparisons, so n log m overall; it fits but with little headroom in Python.",
    tip: "Halve the search space each step: log2(50,000) ≈ 16.",
    decode: {
      parts: [{ name: "One search", share: 55, fields: [
        f("Target", "customer 45002", "One order's customer id.", true),
        f("Look 1", "lo 0 · hi 50,000 · mid 25,000 → 41,870 < 45002", "Too small: keep the right half.", true),
        f("Look 2", "mid 37,500 → 62,118 > 45002", "Too big: keep the left half.", true),
        f("…", "16 looks at most", "Each look halves what is left.")
      ] }, { name: "Cost", share: 45, fields: [
        f("Per order", "O(log m) ≤ 16 comparisons", "ceil(log2 50,000) = 16."),
        f("Benchmark", "100,000 orders in 55 ms", "Measured on a sample, then scaled linearly.", true),
        f("Projected", "≈ 1.1 s for 2,000,000", "Inside 2 s, but little room for growth.", true)
      ] }],
      raw: "from bisect import bisect_left\n\ndef blocked(cid, arr):           # arr must be sorted\n    i = bisect_left(arr, cid)    # O(log m)\n    return i < len(arr) and arr[i] == cid\n\nflagged = [cid for cid in orders if blocked(cid, sorted_block)]\n# 2e6 * 16 comparisons ≈ 3.2e7 · ≈ 1.1 s (E.G.)"
    }
  });

  S.push({
    n: 9, from: "block", to: "hset", type: "write", ms: 3, info: "Idea C: build a hash set once · O(m) · ≈ 3 ms · 131,072 slots ≈ 2 MB",
    caption: "Idea C: put the 50,000 blocked ids into a hash set. For each id, a hash function turns it into a slot number in a table, and the id is stored in that slot. Building it is one pass, about 3 ms.",
    why: "A hash set replaces 'search for the value' with 'compute where the value lives'. That is how it gets O(1) average lookups, the same trick as array indexing in step 4, applied to values.",
    deep: "slot = hash(key) mod table_size (CPython uses the low bits of the hash, because its table size is a power of two). When two keys land on the same slot, CPython probes other slots in a fixed sequence (open addressing); Java's HashMap instead keeps a small list per bucket (chaining) and turns long chains into trees. The table is kept at most about 60% full in CPython so probes stay short: 50,000 ids → 131,072 slots. That spare room is the memory cost: about 2 MB for the set's table versus about 0.4 MB for the list of pointers. Keys must be hashable and must not change while in the set (that is why lists cannot be set members in Python, but tuples can).",
    say: "Building a hash set from the blocklist is O(m) time and extra O(m) space; it turns each membership check into an average O(1) hash and compare.",
    tip: "Hash = compute where the value lives, instead of searching for it.",
    predict: { question: "If the blocklist grew from 50,000 to 5,000,000 ids, roughly how would one hash-set lookup change?",
      options: ["About 100 times slower, because there are 100 times more ids", "About the same: one hash, one or two probes, whatever the size", "About 7 times slower, like log n"], answer: 1,
      explain: "With the table kept partly empty, the expected number of probes depends on how full the table is, not on how many items it holds. That is O(1) on average. In practice a much bigger table misses the CPU cache more, so it is a little slower, but nowhere near 100 times." },
    decode: {
      parts: [{ name: "Hashing one id", share: 50, fields: [
        f("Key", "45002", "A blocked customer id.", true),
        f("hash(45002)", "45002", "In CPython small ints hash to themselves; strings use a randomised hash.", true),
        f("Slot", "45002 mod 131,072 = 45002", "Low 17 bits of the hash pick the slot.", true)
      ] }, { name: "Table", share: 50, fields: [
        f("Slots", "131,072 (2^17)", "Power of two, kept at most about 60% full.", true),
        f("Fill", "50,000 / 131,072 ≈ 38%", "Lots of empty slots means short probes."),
        f("Memory", "≈ 2 MB", "sys.getsizeof(set(range(50_000))) on 64-bit CPython is about 2.1 MB.", true),
        f("Build cost", "O(m) · ≈ 3 ms", "One hash and one insert per id.", true)
      ] }],
      raw: "block_set = set(blocklist)      # O(m), once per request\n\n# what happens inside, simplified\nslot = hash(45002) & (131072 - 1)   # = 45002\ntable[slot] = 45002                 # if occupied: probe the next slot in the sequence\n\nsys.getsizeof(block_set)            # ≈ 2,097,368 bytes  (E.G., 64-bit CPython)"
    }
  });

  S.push({
    n: 10, from: "fn", to: "hset", type: "hit", ms: 160, info: "2,000,000 lookups: hash, jump to slot, compare · O(1) average · ≈ 160 ms",
    caption: "Now each order's customer id is hashed, the code jumps straight to that slot and compares. Two million lookups take about 160 milliseconds, about seven times faster than binary search and roughly 6,000 times faster than the nested scan.",
    why: "O(n + m) total work: one pass to build, one pass to check. This is why 'put it in a set or dict' is the first move for most lookup, dedupe and join problems.",
    deep: "Average lookup cost is O(1): one hash, usually one or two probes, one equality check. The per-operation cost in CPython is about 50 to 100 ns including the loop around it. The same idea powers Python dicts, pandas isin and merge (hash joins), SQL hash joins in your warehouse, and Spark's broadcast joins, where the small table becomes an in-memory hash table on every worker. Module 2 goes deep: counting with dicts, grouping, load factor and resizing, and designing keys.",
    say: "With the set, each check is O(1) on average, so the whole job is O(n + m): about 160 ms here, well inside the budget.",
    tip: "Small side becomes a set; big side streams past it. That is a hash join.",
    decode: {
      parts: [{ name: "Code", share: 45, fields: [
        f("Line", "[cid for cid in orders if cid in block_set]", "Same shape as idea A; only the container changed."),
        f("Per order", "O(1) average", "hash → slot → compare.")
      ] }, { name: "Cost", share: 55, fields: [
        f("Total", "O(n + m) ≈ 2.05 × 10^6 operations", "Build plus check."),
        f("Time", "≈ 160 ms", "About 80 ns per order including the loop.", true),
        f("Matches", "1,840 orders", "About 0.09% of orders come from blocked customers.", true),
        f("Budget used", "≈ 8% of 2 s", "The check alone could grow about 10× and still fit.", true)
      ] }],
      raw: "block_set = set(blocklist)                       # O(m)\nflagged = [cid for cid in orders if cid in block_set]   # O(n)\n\nlen(flagged)   # 1840  (E.G.)\n\n# same idea in pandas: orders[orders.customer_id.isin(blocklist)]\n# same idea in SQL:    ... JOIN blocklist USING (customer_id)  -> hash join"
    }
  });

  S.push({
    n: 11, from: "hset", to: "ram", type: "resp", ms: 0, info: "Space cost: set ≈ 2 MB vs sorted list ≈ 0.4 MB · time bought with memory",
    caption: "The speed is not free. The hash set's table is about five times the size of the sorted list, because it keeps empty slots on purpose. Here 2 MB is nothing; with 500 million keys it would be the deciding factor.",
    why: "Every data structure trades time, memory and features. Saying the space cost out loud is what separates a good answer from a memorised one.",
    deep: "Space complexity counts extra memory as input grows. The set is O(m) extra space; the sorted copy is also O(m) but with a smaller constant; the nested scan uses O(1) extra space. Other costs of the set: no order (you cannot ask for 'ids between 40,000 and 45,000'; a sorted array can, with two binary searches), and the worst case of O(m) per lookup if many keys collide. For very large blocklists, other options include a sorted NumPy array (8 bytes per id, np.searchsorted), or a Bloom filter (a few bits per id, small false-positive rate) in front of the exact check.",
    say: "The set costs O(m) extra memory with a big constant and loses ordering; if memory or range queries mattered, I would keep the sorted array.",
    tip: "Faster usually means more memory. Say it.",
    decode: {
      parts: [{ name: "Memory", share: 55, fields: [
        f("Hash set", "≈ 2.1 MB", "131,072 slots × 16 bytes (hash + pointer).", true),
        f("Sorted list", "≈ 0.4 MB", "50,000 pointers × 8 bytes.", true),
        f("NumPy int64", "0.4 MB", "50,000 × 8 bytes, values stored directly.", true)
      ] }, { name: "Features lost", share: 45, fields: [
        f("Order", "none", "Iteration order of a set is not sorted."),
        f("Range query", "not possible", "Sorted array: two bisects find a range in O(log m)."),
        f("Worst case", "O(m) per lookup", "If many keys collide (see What breaks).")
      ] }],
      raw: "structure        lookup        extra space   ordered   range query\nlist (scan)      O(m)          O(1)          no        O(m)\nsorted + bisect  O(log m)      O(m) small    yes       O(log m + k)\nhash set         O(1) avg      O(m) large    no        no\n                 O(m) worst"
    }
  });

  S.push({
    n: 12, from: "fn", to: "result", type: "write", ms: 0.2, info: "Append 1,840 flagged ids to a dynamic array · amortised O(1) each",
    caption: "Each match is appended to the result list. Most appends just write into spare room at the end; once in a while the list is full, so it moves everything into a bigger block. Averaged over all appends, each costs O(1).",
    why: "Amortised O(1) is the second most asked complexity idea after Big-O itself. It explains why appending is fine and inserting at the front is not.",
    deep: "A dynamic array has a length and a capacity. When length reaches capacity it allocates a bigger block and copies every item: O(n) for that one append. Because capacity grows by a factor (textbooks use 2×; CPython's list over-allocates by about 1.125× plus a small constant; Java's ArrayList by 1.5×), the copies form a geometric series: with doubling, total copy work for n appends is less than 2n, so the average per append is constant. Growing by a fixed number instead (say +10 each time) would make appends O(n) on average. Inserting at index 0 is O(n) every time, because every item shifts one place: use collections.deque for a queue (Module 4).",
    say: "Append is amortised O(1) because the array grows geometrically; a resize is O(n) but rare enough that the average stays constant. Insert at the front is O(n).",
    tip: "Append: amortised O(1). Insert at front: O(n).",
    decode: {
      parts: [{ name: "Growth (doubling, textbook)", share: 55, fields: [
        f("Capacity", "1 → 2 → 4 → 8 → … → 2,048", "Doubles when full.", true),
        f("Resizes for 1,840 appends", "11", "Each copies the current items.", true),
        f("Total copies", "1 + 2 + 4 + … + 1,024 = 2,047", "Less than 2 × 1,840 = 3,680: about 1 copy per append on average.")
      ] }, { name: "Compared", share: 45, fields: [
        f("append(x)", "amortised O(1)", "Writes into spare room at the end."),
        f("insert(0, x)", "O(n)", "Shifts every item one place right."),
        f("pop()", "O(1)", "Removes from the end."),
        f("pop(0)", "O(n)", "Shifts everything left. Use deque.popleft().")
      ] }],
      raw: "flagged = []\nfor cid in orders:\n    if cid in block_set:\n        flagged.append(cid)       # amortised O(1)\n\n# never in a hot loop on a big list:\nflagged.insert(0, cid)            # O(n) shift every time\n\nappends: 1840   resizes (2x): 11   copies: 2047   avg copies/append ≈ 1.1"
    }
  });

  S.push({
    n: 13, from: "prof", to: "fn", type: "resp", ms: 0, info: "Measured: list scan est. ≈ 17 min · sort + bisect ≈ 1.1 s · hash set ≈ 0.16 s",
    caption: "The profiler confirms the estimates. Timed on the same machine: the nested scan was only run on a 1,000-order sample and scaled up (about 17 minutes), binary search projects to about 1.1 seconds, and the hash set takes about 0.16 seconds. The hash set ships.",
    why: "Big-O tells you which approaches can work; measurement on realistic sizes tells you which one to ship. Strong engineers do both, in that order.",
    deep: "Use timeit for small snippets (it runs them many times and reports the best) and cProfile or a line profiler to find where a real program spends time. Measure with realistic n, warm up first, and time the whole request, not only the loop you changed. Also check correctness: compare the fast version's output against the slow, obviously-correct version on a sample (a 'brute-force oracle'). Both B and C returned the same 1,840 ids on the sample. Lab 1 lets you reproduce these numbers on your own laptop; yours will differ, but the ratios should hold.",
    say: "I estimate with Big-O first, then confirm with timeit on realistic sizes and check the fast version against a brute-force version on a sample.",
    tip: "Estimate, then measure, then check against brute force.",
    decode: {
      parts: [{ name: "Timings", share: 60, fields: [
        f("A · nested scan", "0.5 s for 1,000 → ≈ 17 min for 2 M", "Scaled from a sample; never run at full size.", true),
        f("B · sort + bisect", "9 ms + ≈ 1.1 s", "Fits, about 55% of the budget.", true),
        f("C · hash set", "3 ms + ≈ 160 ms", "Ships. About 8% of the budget.", true)
      ] }, { name: "Checks", share: 40, fields: [
        f("Oracle check", "B and C match A on 1,000 orders", "Fast code is only useful if it is right."),
        f("Tool", "timeit, cProfile", "Built into Python.")
      ] }],
      raw: "$ python -m timeit -s 'from lab import *' 'flag_hash(orders, blocklist)'\n2 loops, best of 5: 163 msec per loop          (E.G.)\n\napproach         build    check      total     vs budget\nA nested scan    0        ~1000 s    ~17 min   x500  ✗\nB sort + bisect  9 ms     ~1.1 s     ~1.1 s    55%   ~\nC hash set       3 ms     160 ms     163 ms    8%    ✓"
    }
  });

  S.push({
    n: 14, from: "api", to: "dash", type: "resp", ms: 8, info: "200 OK · 1,840 flagged orders · request ≈ 0.3 s of the 2 s budget",
    caption: "The API returns 1,840 flagged orders and the fraud tile updates. The production request (load, build set, check, respond) takes about 0.3 seconds; the sorting and benchmark steps above were the comparison you did while choosing.",
    why: "The result looks the same whichever algorithm made it. The difference is whether the tile loads, and how much traffic the service can take before it falls over (slide Load to see).",
    deep: "Where to go from here: if orders grow 10× the hash set still fits; at about 100× even O(n) work in Python is too slow for 2 s, and the right move is to change where the work happens: precompute the flags as orders arrive, or push the join into the warehouse (a hash join in SQL). Algorithms and system design meet here: Big-O tells you when the single-process answer stops scaling.",
    say: "The final design is O(n + m) time and O(m) extra space with a hash set, about 0.3 s per request; past roughly 10× growth I would precompute or move the join to the warehouse.",
    tip: "Same answer, chosen for time, memory and headroom.",
    decode: {
      parts: [{ name: "Response", share: 50, fields: [
        f("Status", "200 OK", "Success."),
        f("count", "1,840", "Orders from blocked customers.", true),
        f("elapsed_ms", "≈ 300", "Load 120 + build 3 + check 160 + overhead.", true)
      ] }, { name: "Design", share: 50, fields: [
        f("Time", "O(n + m)", "Linear in the input."),
        f("Extra space", "O(m)", "The hash set."),
        f("Headroom", "≈ 6× before 2 s", "Then precompute or join in the warehouse.", true)
      ] }],
      raw: "HTTP/1.1 200 OK\nContent-Type: application/json\n\n{ \"date\": \"2026-11-18\", \"count\": 1840, \"algorithm\": \"hash_set\",\n  \"elapsed_ms\": 301, \"order_ids\": [\"O-7781203\", \"O-7781990\", ...] }   (E.G.)"
    }
  });
})();
