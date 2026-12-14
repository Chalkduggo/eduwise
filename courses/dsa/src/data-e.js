/* ===== Module 1: failures, practice, mistakes, interview (part E) ===== */
(function () {
  var M = window.COURSE.modules.m1;

  M.failures = [
    { id: "none", label: "Healthy (hash set, O(n + m))", note: "" },
    { id: "naive", label: "Ship the nested scan", killNodes: ["sorted", "hset"],
      note: "Rewind. The one-line version passed review because it was fast on a 1,000-order test file. Nobody estimated n × m. It goes to production as is.",
      fix: "Fix: estimate n × m before shipping, then turn the blocklist into a set once, outside the loop: one changed line, from 17 minutes to 0.16 s. Add a test with realistic sizes and a time limit. Slide Load to see the budget vanish after about 4,000 orders.",
      patch: {
        5: { type: "fail", ms: 2000, info: "Runs `cid in blocklist` for real: after 2 s only ≈ 4,000 of 2,000,000 orders checked",
             caption: "The nested scan runs at full size. Each order scans up to 50,000 blocked ids. When the 2-second budget runs out, about 0.2% of the orders have been checked.",
             why: "O(n·m) at 10^11 comparisons cannot fit in 2 seconds on any single machine.", tip: "A hidden O(m) inside an O(n) loop." },
        6: null, 7: null, 8: null, 9: null, 10: null, 11: null, 12: null,
        13: { type: "fail", info: "Profile of the stuck worker: 99.9% of time in list.__contains__",
              caption: "The on-call engineer profiles the worker, which is still running after the request was abandoned. Almost all the time is inside the list membership check.",
              why: "Profilers point straight at the hidden loop. 'in' on a list is the line to change." },
        14: { type: "fail", info: "504 Gateway Timeout · tile shows 'timed out' · the worker burns CPU for ≈ 17 min",
              caption: "The dashboard gives up after 2 seconds. Worse, every 5-minute refresh starts another 17-minute job, so jobs pile up and the service slows for everyone.",
              why: "Slow algorithms do not only fail one request: repeated calls stack up and take down the service." }
      } },
    { id: "collide", label: "Hash set with a broken hash", killNodes: ["sorted"],
      note: "Same plan as the healthy flow, but the ids are wrapped in a CustomerKey class. Its __hash__ returns hash(self.country), and every customer is in India, so every key gets the same hash.",
      fix: "Fix: hash exactly the fields that __eq__ compares, for example return hash((self.country, self.id)), or use @dataclass(frozen=True), or just use the plain integer id. Average O(1) assumes keys spread across slots; a constant hash makes every operation O(m).",
      patch: {
        9: { type: "write", ms: 12500, info: "Build set of 50,000 CustomerKey objects: every key hashes to hash('IN') · ≈ m²/2 probes ≈ 12 s",
             caption: "Every key lands on the same starting slot, so each insert walks past all the keys already there before finding a free slot. Building the set alone takes about 12 seconds.",
             why: "With identical hashes, insert number k probes about k slots: 1 + 2 + … + m ≈ m²/2 = 1.25 × 10^9.", tip: "All keys collide: the set becomes a slow list." },
        10: { type: "fail", ms: 2000, info: "Each lookup probes the same chain of 50,000 keys · O(m) per order · budget gone",
              caption: "Each order's lookup starts at the same slot and has to compare against key after key. The 'O(1)' set behaves like the list from idea A.",
              why: "O(1) is an average that assumes a good hash. The worst case of a hash set is O(n) per lookup." },
        11: null, 12: null,
        13: { type: "fail", info: "Profile: 98% of time in CustomerKey.__eq__ · hash() is identical for every key",
              caption: "The profile shows millions of equality checks. Printing hash() for a few keys shows the same number every time.",
              why: "A flood of __eq__ calls is the fingerprint of hash collisions." },
        14: { type: "fail", info: "504 Gateway Timeout · same failure as the nested scan, harder to spot in review",
              caption: "The tile times out again. The code looked right in review because it used a set.", why: "The data structure was right; the key design was wrong." }
      } },
    { id: "unsorted", label: "Binary search on unsorted data", killNodes: ["hset"],
      note: "The team picks idea B and skips the sort, because the blocklist export 'comes out sorted'. It is sorted by date added, not by customer id.",
      fix: "Fix: sort by the search key right before searching (9 ms), or use a set, which has no ordering precondition. Add an oracle test: compare against the simple 'in list' version on a sample of 1,000 orders in CI. A fast wrong answer is worse than a slow right one.",
      patch: {
        7: { type: "fail", ms: 0, info: "Sort skipped: export is ordered by date added, not by customer id",
             caption: "The sort step is removed to save 9 ms. Nobody checks what the export is actually sorted by.",
             why: "Binary search is only correct when the data is sorted by the same key you search on." },
        8: { type: "fail", ms: 1100, info: "bisect runs fast on unsorted data and returns wrong positions: most matches missed",
             caption: "Binary search still takes 16 steps per order, but on unsorted data it throws away the half that actually holds the id. Most blocked customers are not found.",
             why: "Broken preconditions do not raise errors. They return plausible wrong answers." },
        9: null, 10: null, 11: null,
        12: { type: "write", info: "Only 37 of the 1,840 blocked orders appended",
              caption: "The result list has 37 orders instead of 1,840. On random data it can be even fewer: Lab 1 finds 1 match out of 5,003.", why: "Nothing looks wrong unless you know the right number." },
        13: { type: "resp", info: "Profiler: 1.1 s, 'within budget' · no correctness check in CI",
              caption: "The profiler measures speed only. It reports a healthy 1.1 seconds, and there is no test comparing the result with the simple version.",
              why: "Measure correctness, not only speed. An oracle test would have caught this in seconds." },
        14: { type: "fail", info: "200 OK · 37 flagged · 1,803 orders from blocked customers go through",
              caption: "The dashboard shows a number nobody questions, because fraud is supposed to be rare. Fraud losses rise for two weeks before Finance notices.",
              why: "The most expensive bugs are the silent ones." }
      } }
  ];

  M.practice = [
    { level: "Easy", task: "Give the Big-O time of each: (a) total = sum(orders); (b) orders[42]; (c) for a in orders: for b in orders: compare(a, b); (d) 'x in some_set' inside a loop over n items; (e) sorted(orders) followed by one binary search.",
      hint1: "Count the loop that runs most often; multiply nested loops; add phases one after another.",
      hint2: "A set lookup is O(1) on average. Sorting is O(n log n); the search after it is smaller and gets dropped.",
      solution: "(a) O(n) · (b) O(1) · (c) O(n²) · (d) O(n) average total, O(1) each · (e) O(n log n) + O(log n) = O(n log n).",
      why: "Reading Big-O off code fast is the first thing interviewers check, and the first thing you need when a job suddenly gets slow." },
    { level: "Easy", task: "Pick the best structure, with one reason each: (a) fetch the 1,000,000th row of a result; (b) check whether an email is among 10 million known emails, many times a second; (c) list every order id between 70,000 and 71,000; (d) keep adding new log lines at the end.",
      hint1: "Is the access by position, by value, by range, or at the end?",
      hint2: "Position → array. Value, many times → hash set. Range → sorted. End → dynamic array.",
      solution: "(a) array: O(1) index · (b) hash set: O(1) average membership, worth the memory for many lookups · (c) sorted array: two binary searches find the range in O(log n), then read the k items · (d) dynamic array (list): amortised O(1) append.",
      why: "Choosing by access pattern is the habit behind every data structure decision in this course." },
    { level: "Medium", task: "A table export has 10,000,000 order ids and you suspect duplicates. Give three ways to find them, with time and extra space for each, and say which you would use in Python and which in SQL.",
      hint1: "Compare every pair; sort and look at neighbours; or remember what you have seen.",
      hint2: "Sorting puts duplicates next to each other. A set of seen ids finds them in one pass.",
      solution: "1 Every pair: O(n²) time, O(1) space, 5 × 10^13 comparisons, no. 2 Sort then compare neighbours: O(n log n) time, O(1) to O(n) extra space, about 2.3 × 10^8 comparisons, fine and memory-light. 3 Seen set (or Counter): O(n) time, O(n) space, about 10^7 operations, fastest; in Python, collections.Counter or a set. In SQL: SELECT order_id, COUNT(*) FROM orders GROUP BY order_id HAVING COUNT(*) > 1, which the engine runs with a hash aggregate or a sort.",
      why: "Dedupe is everyday BI work. The same three shapes (all pairs, sort, hash) solve a large share of interview problems too." },
    { level: "Interview", task: "Interviewer: 'Given a list of daily revenue numbers and a target, return the indices of two days whose revenue adds up to the target. Assume exactly one answer.' Talk through brute force, then the optimal approach, with Big-O.",
      hint1: "Brute force checks every pair. What would you need to remember to do it in one pass?",
      hint2: "For each number x, the partner you need is target − x. Store what you have seen in a dict from value to index.",
      solution: "Brute force: two nested loops over pairs, O(n²) time, O(1) space. Optimal: one pass with a dict seen = {}. For each index i with value x: if target − x is in seen, return [seen[target − x], i]; otherwise store seen[x] = i. O(n) time on average, O(n) extra space. Mention: checking before inserting avoids pairing an element with itself; duplicates work because the earlier index is kept. If the list were already sorted, two pointers from both ends gives O(n) time and O(1) space (Module 3).",
      why: "This is Two Sum, probably the most common first interview question. The pattern, trading O(n) memory for removing a loop, is the same as the fraud check." },
    { level: "Debug", task: "This function is slow on 2 million orders. Find the two complexity problems and fix both:\n\ndef recent_blocked(orders, blocklist):\n    out = []\n    for o in orders:\n        if o.customer_id in blocklist:   # blocklist is a list\n            out.insert(0, o)             # newest first\n    return out",
      hint1: "Look for hidden loops on each line inside the for loop.",
      hint2: "'in' on a list is O(m). insert(0, …) shifts every item already in out.",
      solution: "1 'in blocklist' on a list is O(m) per order → O(n·m). Fix: block = set(blocklist) once before the loop. 2 out.insert(0, o) is O(k) per insert where k is the current length → O(k²) overall. Fix: out.append(o) then out.reverse() once at the end (O(k)), or use collections.deque with appendleft. New total: O(n + m) time, O(m + k) space.",
      why: "Both bugs are one-liners that read naturally. Spotting hidden loops is the most useful complexity skill at work." },
    { level: "Mini-project", task: "Mini-project 1 · Find a slow lookup in your own work. Pick one Python, pandas or SQL job from your BI or data work (or a made-up one with realistic sizes). Acceptance criteria: (1) state n and m and the time budget; (2) write the current approach and its Big-O; (3) estimate its operation count and time; (4) propose a better structure with its Big-O in time and space; (5) name one trade-off of your fix; (6) if you can, time both on a sample with timeit and report the ratio.",
      hint1: "Look for a lookup inside a loop: apply() with a filter inside, 'in list', a merge done row by row, a dashboard filter over a long list.",
      hint2: "Your fix is very often 'make the small side a set or dict', or 'sort once and bisect', or 'let the database do a join'.",
      solution: "A strong answer: 'A pandas job tags 3 million transactions with a region by calling df.apply on each row, and the function scans a 20,000-row list of postcode ranges. n = 3 M, m = 20 k, so O(n·m) = 6 × 10^10, about 10 minutes of Python. Fix: sort the ranges by start postcode and use np.searchsorted for all rows at once: O(m log m + n log m), vectorised, about 1 second. Trade-off: the ranges must not overlap and must be re-sorted when they change. Timed on 100 k rows: 21 s before, 0.04 s after.'",
      why: "Applying Big-O to your own code is what makes it stick, and it gives you a real story for the 'tell me about a performance problem you solved' interview question." }
  ];

  M.mistakes = [
    { m: "Testing on 1,000 rows and assuming it scales.", fix: "Write n and m down and multiply. Extrapolate from the sample using the Big-O, or test at realistic size." },
    { m: "Not seeing hidden loops: 'in list', list.index, list.remove, pop(0), insert(0, x).", fix: "Treat each of these as O(n). Switch to a set or dict for membership, a deque for queues." },
    { m: "Building the set inside the loop: for o in orders: if o in set(blocklist).", fix: "Build it once, before the loop. Inside the loop it is O(m) per iteration again." },
    { m: "Using binary search on data that is not sorted by the search key.", fix: "Sort right before, or assert sortedness in tests, or use a set. Add a brute-force oracle test." },
    { m: "Saying 'a hash lookup is O(1)' with no qualifier.", fix: "Say 'O(1) on average, O(n) worst case with bad hashing', and give the memory cost." },
    { m: "Keeping constants in Big-O, or dropping the wrong term: O(2n + n²) written as O(n).", fix: "Keep the largest term, drop constants: O(n²)." },
    { m: "Treating two different inputs as one n.", fix: "Use two letters when sizes differ: O(n + m) or O(n log m) is more precise and interviewers notice." }
  ];

  M.daily = [
    { p: "A pandas job got 50× slower after the source table grew 7×.", fix: "That ratio means growth worse than linear: look for an apply() or loop with a lookup inside (O(n·m) or O(n²)). Replace with merge, isin, or a dict lookup." },
    { p: "A dashboard filter with a long 'IN (...)' list of ids is slow.", fix: "Load the ids into a small table and join on it, so the database can use a hash join or an index instead of comparing each row against a long list." },
    { p: "A script that dedupes event ids uses list(set(...)) and the order of rows changes.", fix: "Sets are unordered. Use dict.fromkeys(ids) to dedupe while keeping first-seen order, both O(n)." }
  ];

  M.spoken60 = "When I get a problem like checking 2 million orders against 50 thousand blocked customers, I start with sizes and a budget. A nested scan is n times m, 10 to the 11, which is minutes, so I rule it out on paper. Then I compare two real options. Sort the blocklist once in m log m and binary search each order in log m, which is about 16 comparisons per order, around a second in Python. Or build a hash set in O(m) and check each order in O(1) on average, which is n plus m overall, about a sixth of a second. I would ship the hash set, and I would say its costs out loud: about five times the memory of the sorted list, no ordering or range queries, and an O(n) worst case if the hash is bad. Then I measure with timeit on realistic data and check the fast version against the brute-force one on a sample. If the data grew another hundred times, I would stop optimising the loop and move the join to the warehouse or precompute the flags.";

  M.interview = [
    { q: "What does Big-O actually tell you, and what does it not tell you?",
      a: "It describes how the running time or memory grows as the input grows, as an upper bound, ignoring constant factors and smaller terms. It tells me that an O(n²) approach will fall over long before an O(n log n) one as data grows, so I can rule ideas out before coding. It does not tell me the actual speed: constants, Python's per-operation overhead and CPU cache behaviour can make an O(n) scan of a small contiguous array beat an O(log n) tree in practice. So I use Big-O to pick candidates and measurement on realistic sizes to choose.",
      followUp: "Is a hash lookup O(1)? (On average, yes, with a good hash and a table kept partly empty. Worst case is O(n) per lookup if keys collide; Python randomises string hashes partly to stop attackers forcing that.)" },
    { q: "Why is accessing an array by index O(1) but searching it O(n)?",
      a: "An array is a contiguous block of equal-sized slots, so the address of item i is the start address plus i times the item size: one multiplication and one addition, whatever the size. Searching by value is different: nothing tells you where the value is, so in the worst case you look at every item. If I need fast search by value I change the structure: sort it for O(log n) binary search, or hash it for O(1) average.",
      followUp: "Why is inserting at the front of an array O(n)? (Every existing item has to shift one slot to keep the block contiguous.)" },
    { q: "Explain amortised O(1) append for a dynamic array.",
      a: "A dynamic array keeps spare capacity. Most appends write into that space in O(1). When it is full, it allocates a bigger block, typically a constant factor larger, and copies everything, which is O(n) for that append. Because the capacity grows geometrically, the total copying over n appends is bounded by a constant times n, for doubling less than 2n, so the average cost per append is constant. That is amortised O(1): any single append can be slow, but the average over a sequence is constant.",
      followUp: "What if it grew by a fixed amount, say 100 slots each time? (Then the copies are about n²/200 in total, so appends become O(n) amortised. The factor is what makes it work.)",
      trap: "Trap: saying 'append is always O(1)'. The precise answer is amortised O(1), O(n) worst case for a single append." },
    { q: "You need to check 2 million records against a list of 50 thousand ids. Walk me through your approach.",
      a: "I would first estimate: a nested scan is n times m, 10 to the 11, far too slow. Two good options: sort the 50 thousand ids once in m log m and binary search each record in log m, so n log m, about 3 times 10 to the 7 steps; or build a hash set in O(m) and check each record in O(1) average, so O(n + m). I would choose the hash set for speed, unless memory is tight or I need range queries, in which case the sorted array with binary search wins. I would measure both on a realistic sample and validate against a brute-force version on a small input. At much larger scale I would push this into the database as a join.",
      followUp: "What if the blocklist is 500 million ids and does not fit in memory? (Push it into the warehouse and join; or partition both sides by hash of id and process partition by partition; or put a Bloom filter in memory and check candidates against the store.)",
      trap: "Trap: jumping straight to 'use a hash map' without the estimate or the trade-off. The estimate and the trade-off are what is being scored." },
    { q: "When would you choose a sorted array with binary search over a hash set?",
      a: "When I need ordering or range queries, such as all ids between two values or the nearest value, when memory is tight, because a sorted array of ints is several times smaller than a hash table, when I need a guaranteed log n worst case rather than an average, or when the data is already sorted and rarely changes. A hash set wins when I only need exact membership, there are many lookups, and the extra memory is acceptable. Inserts matter too: inserting into a sorted array is O(n), into a hash set O(1) average.",
      followUp: "What structure gives ordered data with fast inserts too? (A balanced binary search tree or a B-tree, O(log n) for search, insert and delete. Database indexes are B-trees: Module 6.)" },
    { q: "Your fast version and the slow version disagree on a few records. How do you debug it?",
      a: "I treat the slow, obviously correct version as the oracle. I shrink the input to the smallest case where they disagree, then check preconditions first: is the data sorted by the search key, are the keys the same type (an int 45002 versus a string '45002' never match), are there leading spaces or different cases, and is the hash consistent with equality for custom keys. Then I step through the fast version on that small case. Once fixed, I keep the comparison as a test on random samples.",
      followUp: "Name a precondition bug that returns wrong answers without an error. (Binary search on unsorted data, or ids stored as strings in one list and ints in the other.)" }
  ];
})();
