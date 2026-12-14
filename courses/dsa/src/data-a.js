/* ===== DSA COURSE: config, roadmap, tracker (part A) ===== */
(function () {
  function fmt(v) {
    v = v || 0;
    if (v === 0) return "0";
    if (v < 0.001) return Math.max(1, Math.round(v * 1e6)) + " ns";
    if (v < 1) return Math.round(v * 1000) + " µs";
    if (v < 1000) return (v < 10 ? Math.round(v * 10) / 10 : Math.round(v)) + " ms";
    if (v < 60000) return (Math.round(v / 100) / 10) + " s";
    if (v < 3600000) return Math.round(v / 60000) + " min";
    return (Math.round(v / 360000) / 10) + " h";
  }
  window.COURSE = {
    title: "Data Structures and Algorithms",
    current: "m1",
    storeKey: "dsax-",
    types: { req: "Read / request", resp: "Result / estimate", write: "Build / change", hit: "Fast path", fail: "Failure" },
    /* durations in this course are compute time, stored as ms */
    fmtDur: fmt,
    fmtAt: function (v) { return "t+" + fmt(v); },
    layers: [["all", "All"], ["caller", "Caller"], ["code", "Code"], ["struct", "Structures"], ["mem", "Memory"]],
    groups: [["all", "All"], ["core", "Core"], ["linear", "Linear"], ["nonlin", "Trees + graphs"], ["final", "Interview"]],
    factLabels: [["problem", "Problem it solves"], ["useWhen", "Use when"], ["avoidWhen", "Avoid when"], ["numbers", "Typical numbers"], ["tools", "Common tools"], ["failsHow", "Fails how"]],
    upcomingNote: "Modules open one at a time. Finish this one, take the 5-question quiz, send me your score and your teach-back in chat, then say \"next module\". The new module is added to this same Explorer, and earlier modules stay playable as revision notes.",
    searchHint: "No match. Try Big-O, array, hash, binary search, sorted, amortised, memory, collision or estimate.",
    roadmap: [
      { id: "m1", n: "1", title: "Big-O, arrays and the cost of a lookup", group: "core", gist: "Estimate before you code: Big-O, how arrays sit in memory, linear vs binary vs hash lookup", status: "active" },
      { id: "m2", n: "2", title: "Hash maps and sets", group: "core", gist: "Counting, grouping, dedupe and joins in memory; collisions, load factor, the most-used interview tool" },
      { id: "m3", n: "3", title: "Two pointers and sliding window", group: "linear", gist: "Scan once instead of twice: pairs, ranges, rolling windows over time series" },
      { id: "m4", n: "4", title: "Stacks, queues and linked lists", group: "linear", gist: "LIFO and FIFO, deques, monotonic stacks, pointer surgery, job queues" },
      { id: "m5", n: "5", title: "Sorting and binary search", group: "linear", gist: "Merge sort, quicksort, stability, n log n, and binary search on answers" },
      { id: "m6", n: "6", title: "Trees, BSTs and heaps", group: "nonlin", gist: "Traversals, balanced trees and B-trees under database indexes, top-k with a heap" },
      { id: "m7", n: "7", title: "Graphs: BFS, DFS, topological sort", group: "nonlin", gist: "Shortest hops, cycles, and ordering a pipeline DAG the way Airflow does" },
      { id: "m8", n: "8", title: "Recursion and backtracking", group: "nonlin", gist: "The call stack, base cases, subsets and permutations, pruning" },
      { id: "m9", n: "9", title: "Dynamic programming", group: "nonlin", gist: "Overlapping subproblems, memo tables, the classic patterns, and how to spot them" },
      { id: "m10", n: "10", title: "Interview framework and mock rounds", group: "final", gist: "Pattern recognition, the 45-minute coding round, talking while you code, capstone problems" }
    ],
    tracker: {
      rows: [
        ["Course", "Data structures and algorithms · 10 modules · started 19 Nov 2026"],
        ["Now", "Module 1 · Big-O, arrays and the cost of a lookup"],
        ["Modules done", "0 of 10"],
        ["Hands-on", "0 of 1 · Lab 1: time three lookups in Python and check them against Big-O"],
        ["Quizzes", "None taken · Quiz 1 (5 questions) is in the Teach panel"]
      ],
      weak: ["Not measured yet. Your pre-check, quiz score and exercise answers set the baseline."],
      note: "Updated after every module from your actual answers. Under 4 of 5 on a quiz means I re-teach the weak part before the next module."
    },
    modules: {}
  };
})();
