/* ===== RUST COURSE: config, roadmap, tracker (part A) ===== */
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
    title: "Rust",
    current: "m1",
    storeKey: "rustx-",
    types: { req: "Read / borrow", resp: "Return / result", write: "Move / mutate / allocate", hit: "Check passed", fail: "Compile error / failure" },
    /* durations are program run time, stored as ms; compile-time steps cost 0 */
    fmtDur: fmt,
    fmtAt: function (v) { return "t+" + fmt(v); },
    layers: [["all", "All"], ["build", "Build"], ["code", "Functions"], ["mem", "Memory"], ["io", "Files + dashboard"]],
    groups: [["all", "All"], ["core", "Core language"], ["abstr", "Abstractions"], ["sys", "Systems + services"], ["final", "Capstone"]],
    factLabels: [["problem", "Problem it solves"], ["useWhen", "Use when"], ["avoidWhen", "Avoid when"], ["numbers", "Typical numbers"], ["tools", "Common tools"], ["failsHow", "Fails how"]],
    upcomingNote: "Modules open one at a time. Finish this one, run Lab 1, take the 5-question quiz, send me your score and your teach-back in chat, then say \"next module\". The new module is added to this same Explorer, and earlier modules stay playable as revision notes.",
    searchHint: "No match. Try ownership, move, borrow, &mut, clone, drop, stack, heap, Vec, E0382 or E0502.",
    roadmap: [
      { id: "m1", n: "1", title: "Ownership, borrowing and memory", group: "core", gist: "Stack vs heap, move, & and &mut, drop, and the two compiler errors you will meet first", status: "active" },
      { id: "m2", n: "2", title: "Structs, enums and pattern matching", group: "core", gist: "Model data with types: Option instead of null, match, impl blocks, a typed order record" },
      { id: "m3", n: "3", title: "Error handling: Result and ?", group: "core", gist: "Recoverable vs panics, the ? operator, custom errors, thiserror and anyhow, bad-row handling in a parser" },
      { id: "m4", n: "4", title: "Collections, iterators and closures", group: "core", gist: "Vec, HashMap, slices, iterator chains as a mini query engine, zero-cost abstractions" },
      { id: "m5", n: "5", title: "Traits and generics", group: "abstr", gist: "Shared behaviour, trait bounds, Display, From, Iterator, static vs dynamic dispatch" },
      { id: "m6", n: "6", title: "Lifetimes and smart pointers", group: "abstr", gist: "Reading lifetime annotations, Box, Rc, Arc, RefCell, and when each is the answer" },
      { id: "m7", n: "7", title: "Cargo, modules, testing and tooling", group: "sys", gist: "Crates and workspaces, unit and integration tests, clippy, rustfmt, release builds, benchmarks" },
      { id: "m8", n: "8", title: "Concurrency without data races", group: "sys", gist: "Threads, channels, Arc<Mutex>, Send and Sync, rayon for parallel data work" },
      { id: "m9", n: "9", title: "Async services and data tooling", group: "sys", gist: "tokio, an axum API, sqlx, and Rust in data: Polars, Arrow, DataFusion" },
      { id: "m10", n: "10", title: "Capstone and interview round", group: "final", gist: "Build a CSV-to-summary CLI end to end, then the common Rust interview questions and traps" }
    ],
    tracker: {
      rows: [
        ["Course", "Rust · 10 modules · started 19 Nov 2026"],
        ["Now", "Module 1 · Ownership, borrowing and memory"],
        ["Modules done", "0 of 10"],
        ["Hands-on", "0 of 1 · Lab 1: build the orders CLI and trigger E0382 and E0502 yourself"],
        ["Quizzes", "None taken · Quiz 1 (5 questions) is in the Teach panel"]
      ],
      weak: ["Not measured yet. Your pre-check, quiz score and exercise answers set the baseline."],
      note: "Updated after every module from your actual answers. Under 4 of 5 on a quiz means I re-teach the weak part before the next module."
    },
    modules: {}
  };
})();
