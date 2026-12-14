/* ===== Module 1 core: overview, scene layout, load model (part B) ===== */
window.COURSE.modules.m1 = {
  id: "m1",
  label: "Module 1",
  duration: "about 35 minutes plus a 25-minute lab",
  title: "Ownership, borrowing and memory",
  subtitle: "One Vec of 2 million orders, followed from file to free()",
  scenario: "Your BI team wants a small, fast command-line tool, orders_summary, that reads yesterday's orders.csv (2,000,000 rows), removes duplicate order ids, totals revenue per country for the dashboard, and hands the rows to an archive step. It runs every 5 minutes on a 2 GB worker with a 5-second budget. Follow one value, the orders Vec, through its whole life: the compiler checks the rules before anything runs, the Vec is built on the heap, its owner changes, functions borrow it to read or to change it, the compiler stops two classic bugs, and the memory is freed at an exact line with no garbage collector. The decode shows the real artifact at every hop: the code, the memory layout, the compiler's own error text, the timer output.",
  fits: "Ownership is the one idea that makes Rust different from Python, Java or Go, and every later module leans on it: structs and enums (Module 2) own their fields, Result (Module 3) moves values out of functions, iterators (Module 4) borrow collections, lifetimes (Module 6) are the formal version of today's borrows, and threads (Module 8) are safe because ownership forbids shared mutation.",
  whyDefault: "Rust gives you C-like speed and memory control without a garbage collector, and without the use-after-free and data-race bugs of C. The price is three ownership rules checked at compile time. Learn them once with a real value and most compiler errors become readable.",
  goal: [
    "State the three ownership rules and predict, line by line, who owns a value, when it moves and the exact line where it is dropped",
    "Draw a Vec or String in memory: a 24-byte header on the stack (pointer, length, capacity) and a buffer on the heap, and say what a move copies",
    "Choose between passing a value, &T or &mut T to a function, and explain the borrowing rule: many readers or one writer, never both",
    "Read and fix E0382 (use after move) and E0502 (borrow conflict) without reaching for .clone() by reflex"
  ],
  essential: [
    ["Essential", "Three rules: every value has one owner; ownership can move; when the owner goes out of scope the value is dropped"],
    ["Essential", "Stack holds fixed-size data and headers; the heap holds growable data such as a Vec's items or a String's bytes"],
    ["Essential", "Assigning or passing a Vec or String moves it: 24 bytes are copied, the heap data is not, and the old name becomes unusable"],
    ["Essential", "&T is a shared, read-only borrow (many allowed); &mut T is an exclusive borrow (exactly one, and no &T at the same time)"],
    ["Essential", "Copy types (integers, floats, bool, char, &T) are copied instead of moved"],
    ["Good to know", "Borrows end at their last use (non-lexical lifetimes), not at the closing brace"],
    ["Good to know", "Drop runs in reverse order of declaration; the Drop trait is Rust's version of a destructor"],
    ["Optional now", "Lifetime annotations such as 'a: Module 6 covers them; today the compiler infers them all"]
  ],
  preCheck: [
    { q: "In Python, b = a for a list makes both names point at the same list. In Rust, let b = a; for a Vec. What happens?",
      options: ["Both names share the Vec, like Python", "The whole Vec is deep-copied", "Ownership moves to b, and using a afterwards is a compile error"], answer: 2,
      explain: "A Vec has exactly one owner. Assignment moves ownership, copies only the 24-byte header, and the compiler forbids using a afterwards. No sharing, no hidden deep copy." },
    { q: "Python and Java free memory with a garbage collector. When does Rust free a Vec's memory?",
      options: ["When a background collector notices it is unused", "At the end of the owner's scope, at a line the compiler knows", "Only when you call free() yourself"], answer: 1,
      explain: "The compiler inserts the drop where the owner goes out of scope. It is automatic like a GC, but deterministic like C, and costs nothing at run time to decide." },
    { q: "Two functions want the orders at the same time: one reads them, one removes duplicates in place. What does Rust allow?",
      options: ["Both at once, as long as the code is careful", "Either many readers, or one writer, but not a reader and a writer at once", "Only one function may ever see the Vec"], answer: 1,
      explain: "The borrowing rule: any number of &T, or exactly one &mut T. That one rule removes a whole class of bugs, from dangling pointers to data races." }
  ],
  analogy: {
    text: "Think of the orders as a warehouse of boxes (the heap) and the variable as the one signed deed to that warehouse (the stack header: address, how many boxes, how much room). Moving the value hands over the deed: the new owner has it, the old one has nothing, and the boxes never move. A shared borrow is a visitor's pass: many visitors may look at once, nobody may rearrange. A mutable borrow is the only key to the loading dock: while one person has it, nobody else may even look in. When the deed holder leaves the building (the scope ends), the warehouse is emptied on the spot.",
    breaksWhen: "Real deeds can be photocopied; in Rust some values really are copied (integers, floats, bool, &T), because copying them is as cheap as a move and nothing on the heap is shared. And sometimes you genuinely need several owners, for example a cache shared by threads: then Rust uses explicit reference counting (Rc, Arc) from Module 6, which is a different deal from the single deed."
  },
  overview: {
    simple: "Most languages clean up memory in one of two ways. Python and Java run a garbage collector that tidies up later. C asks you to free memory yourself and crashes if you get it wrong. Rust takes a third way: every value has exactly one owner, and the moment the owner is finished, the memory is freed. The compiler checks this before your program runs. You can lend a value out: to many readers at once, or to one writer at a time, never both. In this module a 2-million-row orders list is loaded, lent to a function that cleans it, lent to a function that totals it, then handed over to an archive step that frees it. The compiler also refuses two bugs that would crash or corrupt a C program, and shows you exactly why.",
    detailed: "Ownership rules: each value has one owner; there is one owner at a time; the value is dropped when its owner goes out of scope. A Vec<Order> is a 24-byte header (pointer, len, cap) wherever its owner lives, plus a heap buffer of cap × size_of::<Order>() bytes; here Order { id: u64, country: String, amount_cents: i64 } is 40 bytes, so 2,097,152 slots are about 84 MB, plus one small heap allocation per country String. let b = a, passing a to a function by value, or returning it all move the header (a 24-byte memcpy at most, often optimised away) and mark the old binding as moved; the heap buffer never moves. Types that implement Copy (i64, f64, bool, char, &T, tuples of Copy) are duplicated instead. A borrow &orders is a pointer (for a slice &[Order], a 16-byte pointer plus length) that must not outlive the owner; &mut orders is the only access while it is alive. The borrow checker enforces: many &T or one &mut T, and no reference outliving its value. Borrows end at their last use (non-lexical lifetimes), so most code needs no annotation. At scope end the compiler inserts drop calls in reverse declaration order: Vec's Drop frees each element (each String's buffer) and then its own buffer. Measured in Lab 1 on a 4-core cloud container: load 2 M rows about 300 ms, dedupe 20 ms, summary 45 ms, a full .clone() about 110 ms and a second 130 MB, dropping everything about 20 ms.",
    interview: "Lead with the guarantee: 'Rust gives memory safety and data-race freedom without a garbage collector, by checking ownership and borrowing at compile time.' Then the rules in one breath: one owner, moves transfer ownership, drop at scope end; many shared borrows or one mutable borrow. Show you know the cost model: a move copies the stack header, not the heap; Copy types are bitwise copies; clone is an explicit deep copy you pay for. Have one concrete bug ready: holding &v[0] while v.push() can reallocate the buffer, which in C++ is a dangling pointer and in Rust is E0502 at compile time. Be honest about the cost: the learning curve, fighting the borrow checker on graph-like data, and the escape hatches (Rc, RefCell, Arc<Mutex>, unsafe) with their trade-offs. Strong candidates say 'borrow by default, take ownership when the function must keep or free it, clone only when two owners genuinely need independent copies.'"
  },
  tradeoffs: [
    "Borrow vs move: &T keeps the caller's ownership and costs a pointer; taking T by value lets the function keep or free the data but the caller loses it",
    "Clone vs borrow: .clone() makes the compiler happy instantly but doubles memory and adds time (about 110 ms and 130 MB more for 2 M orders in Lab 1); a borrow costs nothing",
    "Compile-time checks vs speed of writing: the borrow checker rejects some correct programs and slows the first week; in exchange whole bug classes never reach production",
    "Single owner vs shared ownership: one owner is free and predictable; Rc and Arc allow many owners at the cost of a reference count and, for Arc, atomic operations",
    "Rust vs Python for data work: Rust is often many times faster and uses far less memory per row, but for a one-off analysis pandas or SQL are quicker to write. Rust shines in hot paths, CLIs, services and libraries such as Polars"
  ],
  facts: {
    problem: "Memory bugs (use after free, double free, dangling pointers, data races) without paying for a garbage collector. Ownership makes memory management automatic and predictable, and the compiler proves it correct before the program runs.",
    useWhen: "Every Rust program uses it. It matters most in data-heavy code: large Vecs, parsers, pipelines and services where you want low memory, no GC pauses and predictable latency.",
    avoidWhen: "You cannot opt out of ownership, but you can avoid fighting it: do not clone by reflex, do not store references in long-lived structs in your first weeks (own the data instead), and do not reach for unsafe to silence the checker.",
    numbers: "E.G. Vec and String headers 24 bytes on a 64-bit machine, a slice &[T] 16 bytes, &T 8 bytes. Order here: 40 bytes. Main thread stack on Linux typically 8 MB, spawned Rust threads 2 MB by default. Lab 1: 2 M rows ≈ 140 MB, ≈ 280 MB with one clone.",
    tools: "rustc (the compiler and borrow checker), cargo build / run / check, rust-analyzer in VS Code for inline errors, rustc --explain E0382, cargo clippy (flags needless clones), std::mem::size_of to see layouts.",
    failsHow: "Use after move (E0382), a borrow conflict such as reading while mutating (E0502) or two mutable borrows (E0499), returning a reference to a local (E0106 / E0515), and the run-time failure the compiler cannot stop: cloning large data everywhere until the worker runs out of memory."
  },
  layers: { build: ["src", "rustc"], code: ["load", "dedupe", "summ", "archive"], mem: ["stack", "heap"], io: ["csv", "dash"] },
  seqOrder: ["src", "rustc", "csv", "load", "stack", "heap", "dedupe", "summ", "archive", "dash"],
  zones: [
    { id: "buildz", x: 12, y: 18, w: 136, h: 470, label: "BUILD (COMPILE TIME)", cls: "az" },
    { id: "codez", x: 156, y: 18, w: 300, h: 470, label: "FUNCTIONS (RUN TIME)", cls: "region" },
    { id: "memz", x: 464, y: 18, w: 220, h: 470, label: "MEMORY", cls: "region" },
    { id: "ioz", x: 692, y: 18, w: 176, h: 470, label: "FILES + DASHBOARD", cls: "az" }
  ],
  nodes: [
    { id: "src", kind: "laptop", label: "main.rs", short: "Source", sub: "your code · edition 2024", x: 80, y: 130 },
    { id: "rustc", kind: "lens", label: "rustc borrow checker", short: "rustc", sub: "cargo build · compile time", x: 80, y: 380 },
    { id: "load", kind: "gateway", label: "load_orders()", short: "load", sub: "returns Vec<Order>", x: 235, y: 110 },
    { id: "dedupe", kind: "chip", label: "dedupe()", short: "dedupe", sub: "takes &mut Vec<Order>", x: 380, y: 200 },
    { id: "summ", kind: "scale", label: "summarize()", short: "summarize", sub: "takes &[Order]", x: 235, y: 300 },
    { id: "archive", kind: "cylinder", label: "archive()", short: "archive", sub: "takes Vec<Order> (owns)", x: 380, y: 410 },
    { id: "stack", kind: "tray", label: "main() stack frame", short: "Stack", sub: "orders: 24-byte header", x: 574, y: 140 },
    { id: "heap", kind: "fleet", label: "Heap", short: "Heap", sub: "≈ 140 MB · 2 GB worker", x: 574, y: 370 },
    { id: "csv", kind: "doc", label: "orders.csv", short: "CSV", sub: "2,000,000 rows · 32 MB", x: 780, y: 120 },
    { id: "dash", kind: "chart", label: "Revenue tile", short: "Dashboard", sub: "per-country totals", x: 780, y: 380 }
  ],
  links: [
    { from: "src", to: "rustc" }, { from: "csv", to: "load" }, { from: "load", to: "heap" }, { from: "load", to: "stack" },
    { from: "stack", to: "dedupe" }, { from: "dedupe", to: "heap" }, { from: "stack", to: "summ" }, { from: "summ", to: "dash" },
    { from: "stack", to: "archive" }, { from: "archive", to: "heap" }
  ],
  infoAt: [14, 508],
  load: { min: 10000, max: 100000000, start: 58, unit: "orders in the CSV" },
  loadModel: function (n, f) {
    var B = 5000, RAM = 2e9, use = {}, id = f.id, fmt = window.COURSE.fmtDur;
    if (id === "moved" || id === "borrow") {
      use.rustc = 1;
      return { use: use, ok: false,
        line1: "BUILD FAILS · " + (id === "moved" ? "E0382 USE AFTER MOVE" : "E0502 BORROW CONFLICT") + " · NOTHING RUNS",
        line2: "Any size, " + n.toLocaleString("en-IN") + " rows or 10: the compiler stops this bug before it can reach the worker" };
    }
    var per = 69, t = n * 200e-6 + 5, mem = n * per + 2e6;
    if (id === "clone") { t += n * 60e-6 * 2; mem = n * per * 2 + 2e6; }
    use.load = (n * 150e-6) / B; use.heap = mem / RAM; use.stack = 0.01; use.archive = t / B;
    var over = t >= B || mem >= RAM;
    return { use: use, ok: !over,
      line1: (id === "clone" ? "CLONE TO SILENCE THE COMPILER · 2 COPIES AT PEAK" : "BORROW, THEN MOVE ONCE") + " · E.G. " + fmt(t) + " OF 5 s · " + Math.round(mem / 1e6) + " MB OF 2 GB",
      line2: id === "clone" ? (mem >= RAM ? "OOM: two full copies of the orders no longer fit the 2 GB worker. The kernel kills the job" : over ? "Over the 5 s budget: copying every row twice costs more than the work itself" : "Fits today, but uses 2× the memory and clones twice of the borrowing version. Slide right to find the cliff") :
        mem >= RAM ? "E.G. past about 29 million rows even one copy no longer fits 2 GB: stream rows instead of collecting them (Module 4)" :
        over ? "E.G. over the 5 s budget: parallelise the parse (Module 8) or read Parquet instead of CSV" : "E.G. healthy: one owner, borrows for reading and cleaning, one move to archive, one drop"
    };
  },
  steps: []
};
