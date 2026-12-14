/* ===== Module 1: glossary, flashcards, wrap-up, next (part F) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function g(term, plain, formal, example) { return { term: term, plain: plain, formal: formal, example: example }; }

  M.glossary = [
    g("Algorithm", "A step-by-step recipe that turns an input into an answer.", "A finite, well-defined sequence of steps that solves a problem for every valid input.", "Check each order's customer id against the blocklist."),
    g("Data structure", "A way of arranging data so certain operations are fast.", "An organisation of data in memory with defined operations and costs.", "The same 50,000 ids as a list, a sorted list or a hash set."),
    g("Big-O", "How the work grows as the input grows, ignoring constants.", "f(n) is O(g(n)) if f(n) ≤ c·g(n) for some constant c and all n beyond some n0.", "Nested scan O(n·m); hash set O(n + m)."),
    g("Big-Theta, Big-Omega", "Tight bound and lower bound.", "Θ: bounded above and below by g(n) up to constants; Ω: bounded below. Interviewers usually say Big-O and mean the tight bound.", "Scanning every item is Θ(n)."),
    g("Time complexity", "How running time grows with input size.", "The number of basic operations as a function of n, usually worst or average case.", "Binary search: O(log n)."),
    g("Space complexity", "How much extra memory grows with input size.", "Auxiliary memory used beyond the input, as a function of n.", "Hash set of the blocklist: O(m) extra."),
    g("Array", "Items stored side by side in one block of memory.", "A contiguous sequence of equal-sized slots; address(i) = base + i × size.", "orders[1500000] in O(1)."),
    g("Dynamic array", "An array that grows itself when it runs out of room.", "Array with length and capacity; on overflow, allocates a block larger by a constant factor and copies.", "Python list, Java ArrayList, C++ vector."),
    g("Amortised cost", "The average cost per operation over a long sequence.", "Total cost of n operations divided by n, even if single operations are occasionally expensive.", "list.append: amortised O(1), single worst case O(n)."),
    g("Linear search", "Look at items one by one until you find it.", "Sequential scan; O(n) time, O(1) space; works on any order.", "cid in blocklist (list)."),
    g("Binary search", "Halve a sorted list each step to find a value.", "Compare with the middle element and discard the half that cannot contain the target; O(log n). Requires sorted input.", "16 looks to search 50,000 ids."),
    g("Hash function", "A rule that turns a key into a number.", "Deterministic map from keys to integers; equal keys must give equal hashes; good ones spread keys evenly.", "hash(45002) = 45002 in CPython."),
    g("Hash set / hash table", "A table where a key's hash says which slot it goes in.", "Array of slots indexed by hash mod size; O(1) average insert and lookup, O(n) worst case.", "set(blocklist): 131,072 slots."),
    g("Collision", "Two different keys pointing at the same slot.", "hash(a) mod size = hash(b) mod size for a ≠ b; resolved by chaining or open addressing.", "Every CustomerKey hashing to hash('IN')."),
    g("Load factor", "How full the hash table is.", "Items ÷ slots; tables resize when it passes a threshold to keep probes short.", "50,000 / 131,072 ≈ 0.38."),
    g("Cache line", "The chunk of memory the CPU fetches at once.", "Typically 64 bytes; neighbouring data in the same line is read almost for free.", "8 pointers per line in a Python list."),
    g("Precondition", "Something that must be true for an algorithm to work.", "A requirement on the input; violating it may give wrong results without an error.", "Binary search needs data sorted by the search key."),
    g("Oracle test", "Checking a fast version against a simple, obviously correct one.", "Differential testing: run both on many inputs and compare outputs.", "Hash-set result equals 'in list' result on 1,000 orders.")
  ];

  M.flashcards = [
    { q: "Big-O in one sentence?", a: "How work grows as input grows, keeping the largest term and dropping constants." },
    { q: "Nested loops over n and m?", a: "Multiply: O(n·m). Sequential phases add: O(n + m)." },
    { q: "log2 of 1 million? Of 1 billion?", a: "About 20 and about 30. O(log n) is nearly free." },
    { q: "Why is arr[i] O(1)?", a: "Address = base + i × item size: one calculation, no search." },
    { q: "Cost of 'x in list'? 'x in set'?", a: "List: O(n) scan. Set: O(1) average, O(n) worst case." },
    { q: "Binary search: cost and precondition?", a: "O(log n) per search; data must be sorted by the search key." },
    { q: "Sort once then search k times: total?", a: "O(n log n + k log n)." },
    { q: "Append vs insert at front on a dynamic array?", a: "Append amortised O(1); insert at index 0 O(n), because everything shifts." },
    { q: "Why does geometric growth give amortised O(1)?", a: "Copies form 1 + 2 + 4 + … < 2n, so about a constant per append." },
    { q: "When does a hash set degrade to O(n)?", a: "When many keys collide, for example a __hash__ that returns the same value." },
    { q: "Sorted array beats hash set when…", a: "You need ranges or order, memory is tight, or you need a guaranteed log n." },
    { q: "Python speed rule of thumb?", a: "About 10^7 simple loop steps per second; C-level operations are faster per element. Then measure." }
  ];

  M.summary = [
    "Start every problem with sizes and a time budget, then multiply the sizes: 2 M × 50 k = 10^11 rules out a nested scan before you write it.",
    "Big-O describes growth: nested loops multiply, phases add, keep the biggest term, drop constants. Use two letters when inputs differ.",
    "An array is one contiguous block: index O(1), search by value O(n), insert at front O(n), append amortised O(1).",
    "'in list', list.index, insert(0, x) and pop(0) are hidden loops.",
    "Sorting once costs O(m log m) and enables O(log m) binary search, but only if the data is sorted by the search key.",
    "A hash set computes where a value lives: O(1) average lookup, O(n) worst case, and several times the memory.",
    "Choose by access pattern: position → array, membership → hash set, order or range → sorted array or tree.",
    "Estimate with Big-O, measure with timeit on realistic sizes, and check the fast version against a brute-force oracle."
  ];

  M.cheatsheet = [
    "FIRST     write n, m and the time budget · multiply the sizes",
    "SPEED     Python ≈ 10^7 loop steps/s · compiled ≈ 10^8–10^9 · then measure",
    "GROWTH    1 · log n (≈20 @ 1M) · n · n log n · n² (10^12 @ 1M) · 2^n",
    "RULES     nested → multiply · sequential → add · keep largest term · drop constants",
    "ARRAY     index O(1) · search O(n) · append amortised O(1) · insert/pop at front O(n)",
    "SORTED    sort O(n log n) once · bisect O(log n) · ranges O(log n + k) · must be sorted by key",
    "HASH SET  build O(m) · lookup O(1) avg, O(m) worst · ≈5× memory of a list · no order",
    "HIDDEN    x in list · list.index · list.remove · insert(0,x) · pop(0) · set() inside a loop",
    "PICK      position → array · membership → set/dict · range/order → sorted or tree",
    "CHECK     timeit at real size · oracle test vs brute force · say the memory cost",
    "SCALE     O(n) too slow? precompute, or push the join to the warehouse"
  ];

  M.checklist = [
    { kind: "Explain", text: "what Big-O measures and what it hides, with the 17-minute versus 0.16-second example" },
    { kind: "Explain", text: "why array indexing is O(1) and searching is O(n), from how arrays sit in memory" },
    { kind: "Explain", text: "amortised O(1) append, and average versus worst case for a hash set" },
    { kind: "Do", text: "estimate an approach from n, m and a budget, and state time and space Big-O for list, sorted list and set" },
    { kind: "Do", text: "time three lookups in Python and confirm the ratios match Big-O (Lab 1)" },
    { kind: "Debug", text: "spot hidden loops (in list, insert(0, x)), a missing sort, and a broken __hash__" }
  ];

  M.teachBack = "In chat, explain in your own words: in the 'Binary search on unsorted data' replay, why did the code run fast and return no error, yet miss most fraudulent orders? And in the healthy flow, what did the hash set cost us in exchange for its speed?";

  M.whatChanged = "What changed: the same one-line fraud check went from about 17 minutes to about 0.16 seconds without a bigger machine. You estimated before coding (n × m = 10^11), saw why arrays index in O(1) but search in O(n), paid a one-time cost to organise the blocklist (sort or hash), and confirmed the choice by measuring and checking against a brute-force version.";

  M.progressNote = "PROGRESS NOTE · DSA course\nDone: Module 1 (Big-O, estimation, arrays and memory, linear vs binary vs hash lookup, amortised append, average vs worst case)\nLab 1: [done / not done]   Quiz 1: [score] of 5\nMy Lab 1 timings: A est. [__] s · B [__] ms · C [__] ms\nWeak spots: [fill in from quiz misses, or leave for me to fill]";

  M.next = { id: "m2", label: "Module 2", title: "Hash maps and sets",
    text: "We open the Hash set box. You will use dicts to count, group and dedupe (the in-memory version of GROUP BY), see how load factor and resizing keep lookups O(1), design good keys for composite ids, and solve the classic interview set: Two Sum, group anagrams, first unique item, longest run of consecutive ids. The scene follows one event stream being deduplicated and counted.",
    how: "Take the 5-question quiz, send me your score, your teach-back and your Lab 1 timings, then say \"next module\"." };
})();
