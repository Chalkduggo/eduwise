/* ===== Module 1 steps 1-6 (part C). t is computed from ms (run time). ===== */
(function () {
  var S = window.COURSE.modules.m1.steps;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 1, from: "src", to: "rustc", type: "hit", at: 0, ms: 0, info: "cargo build --release · every move and borrow checked · 0 errors",
    caption: "Before anything runs, cargo hands main.rs to the compiler. The borrow checker walks every function and works out who owns each value, who borrows it, and for how long. This version passes.",
    why: "Rust's memory safety is decided at compile time. If the ownership story of a value does not add up, the program does not build, so the bug never reaches the worker.",
    deep: "The checker reasons about each binding: where it is created, where it is moved, where it is borrowed (&) or mutably borrowed (&mut), and where each borrow is last used. Three rules: each value has one owner; there is one owner at a time; when the owner goes out of scope the value is dropped. Plus the borrowing rule: at any moment either any number of &T or exactly one &mut T, and no reference may outlive its value. None of this costs anything at run time: no reference counts, no collector, no checks in the binary. A clean build of this tool took about 3 s in Lab 1; cargo check (no code generation) is faster and is what your editor runs on every save.",
    say: "Ownership and borrowing are checked at compile time, so the safety costs nothing at run time.",
    tip: "Safety is checked when you build, not when you run.",
    decode: {
      parts: [{ name: "Ownership rules", share: 50, fields: [
        f("Rule 1", "every value has one owner", "The owner is a variable, a struct field or a collection slot."),
        f("Rule 2", "one owner at a time", "Ownership can move to a new owner; the old one can no longer use the value."),
        f("Rule 3", "owner out of scope → value dropped", "Memory is freed at that exact line. No garbage collector.")
      ] }, { name: "Borrowing rule", share: 30, fields: [
        f("Readers", "any number of &T", "Shared, read-only references."),
        f("Writer", "exactly one &mut T", "Exclusive: while it lives, nobody else may read or write.")
      ] }, { name: "Build", share: 20, fields: [
        f("Command", "cargo build --release", "Optimised build. Debug builds are faster to compile but slower to run."),
        f("Result", "Finished, 0 errors", "The checker found a consistent owner for every value.", true)
      ] }],
      raw: "$ cargo build --release\n   Compiling orders_summary v0.1.0\n    Finished `release` profile [optimized] target(s) in 2.63s   (E.G.)\n\n// main.rs, the part this scene follows\nlet mut orders = load_orders(\"orders.csv\")?;   // owner: orders\nlet removed = dedupe(&mut orders);             // exclusive borrow\nlet totals = summarize(&orders);               // shared borrow\nlet n = archive(orders);                       // move: archive() owns it now\n// orders cannot be used below this line"
    }
  });

  S.push({
    n: 2, from: "csv", to: "load", type: "req", ms: 60, info: "load_orders(\"orders.csv\") · path is a borrowed &str · read through an 8 KB BufReader",
    caption: "The program starts and main calls load_orders with the file path. The path is a string literal that main only lends; load_orders opens the 32 MB file and reads it line by line through a small buffer.",
    why: "Functions that only need to look at data take a reference. The path is &str: load_orders can read it but does not own it, and nothing is copied.",
    deep: "\"orders.csv\" is a &'static str: the bytes live inside the program binary and a &str is a 16-byte fat pointer (address plus length). String is the owned, growable version on the heap. Rule of thumb for parameters: take &str when you only read text, take String when the function must keep it. BufReader holds an 8 KB buffer (the default capacity) so the file is read in chunks rather than one system call per line. Each call to lines() yields a new owned String for that line, which is dropped at the end of each loop iteration, so the reader never holds more than one line plus its buffer.",
    say: "load_orders borrows the path as &str because it only reads it; ownership stays with the caller.",
    tip: "Only reading? Borrow it.",
    decode: {
      parts: [{ name: "Call", share: 40, fields: [
        f("Signature", "fn load_orders(path: &str) -> io::Result<Vec<Order>>", "In: a borrowed path. Out: an owned Vec, or an I/O error (Module 3)."),
        f("path", "&str, 16 bytes", "Pointer plus length. The text itself is not copied.")
      ] }, { name: "Reading", share: 35, fields: [
        f("BufReader", "8 KB buffer", "The file is read in chunks, not byte by byte."),
        f("lines()", "one owned String per line", "Each line String is dropped at the end of its loop iteration.")
      ] }, { name: "File", share: 25, fields: [
        f("orders.csv", "2,000,000 rows · 32 MB", "Generated by Lab 1's gen command.", true),
        f("Header", "id,country,amount_cents", "Skipped with .skip(1).")
      ] }],
      raw: "fn load_orders(path: &str) -> std::io::Result<Vec<Order>> {\n    let reader = BufReader::new(File::open(path)?);\n    let mut orders = Vec::new();          // empty: no heap allocation yet\n    for line in reader.lines().skip(1) {\n        let line = line?;                  // owned String, dropped each iteration\n        ...\n    }\n    Ok(orders)\n}\n\n# orders.csv\nid,country,amount_cents\n0,IN,23871\n1,GB,4410\n..."
    }
  });

  S.push({
    n: 3, from: "load", to: "heap", type: "write", ms: 240, info: "push 2,000,000 Orders · buffer grows to 2,097,152 slots × 40 B ≈ 84 MB · + 2 M small String buffers",
    caption: "For each line, load_orders builds an Order and pushes it into the Vec. The Vec's buffer lives on the heap and doubles in size when it runs out of room. Each Order owns its country String, whose few bytes sit in their own small heap allocation.",
    why: "Data whose size is only known at run time lives on the heap. Ownership forms a tree: the Vec owns its Orders, each Order owns its String. Free the root and everything under it is freed.",
    deep: "size_of::<Order>() is 40 bytes: id u64 (8) + country String header (24: pointer, length, capacity) + amount_cents i64 (8). The Vec started empty and grew by doubling, so after 2,000,000 pushes its capacity is 2,097,152 (2^21), about 84 MB, with about 4.6% unused. Growth copies the old Orders into the new buffer, which is just a memcpy because moving an Order moves its String header, not the text. Each \"IN\" or \"GB\" is a separate tiny heap allocation, typically 16 to 32 bytes with allocator overhead, so about 2 M × 32 B ≈ 64 MB more. Total ≈ 140 MB. In Module 2 you will replace country: String with a 1-byte enum and save most of that.",
    say: "The Vec owns its Orders and each Order owns its String, so ownership is a tree rooted in one variable.",
    tip: "Vec on the stack, items on the heap, owned as a tree.",
    decode: {
      parts: [{ name: "One Order (40 B)", share: 40, fields: [
        f("id: u64", "8 bytes", "Stored inline in the Vec slot."),
        f("country: String", "24 bytes header", "Pointer, length, capacity. The bytes \"IN\" are in a separate heap allocation."),
        f("amount_cents: i64", "8 bytes", "Money as integer cents, so no float rounding.")
      ] }, { name: "The Vec buffer", share: 35, fields: [
        f("len", "2,000,000", "Slots in use.", true),
        f("cap", "2,097,152", "Slots allocated. Doubling growth leaves some room spare.", true),
        f("Bytes", "cap × 40 ≈ 84 MB", "One contiguous block on the heap.", true)
      ] }, { name: "Small Strings", share: 25, fields: [
        f("Allocations", "2,000,000", "One per country value.", true),
        f("Bytes", "≈ 64 MB", "Mostly allocator overhead for 2-byte strings. Module 2 fixes this with an enum.", true)
      ] }],
      raw: "#[derive(Debug, Clone)]\nstruct Order {\n    id: u64,\n    country: String,        // owned: dropped with the Order\n    amount_cents: i64,\n}\n\nlet country = parts.next().unwrap().to_string(); // new heap String\norders.push(Order { id, country, amount_cents }); // country MOVES into the Order\n\n# Lab 1 output\nsize_of::<Order>()      = 40 bytes\nload      2000000 rows     289 ms  (cap 2097152)"
    }
  });

  S.push({
    n: 4, from: "load", to: "stack", type: "write", ms: 0, info: "return Ok(orders) · ownership moves to main's orders · 24 bytes copied, 84 MB not",
    caption: "load_orders returns the Vec. Its local variable is gone, and main's orders is the new owner. Only the 24-byte header (pointer, length, capacity) travels; the 140 MB on the heap stays exactly where it is.",
    why: "A move transfers ownership, not data. That is why returning or passing a huge Vec in Rust is cheap, and why exactly one variable is ever responsible for freeing it.",
    deep: "At the machine level a move is at most a copy of the stack bytes of the value, here 24 bytes, and the optimiser often builds the value directly in the caller's slot so nothing is copied at all. The old binding is marked moved-from: the compiler will not let you use it and will not drop it, so there is no double free. Contrast: Python's return hands back a reference to a refcounted object; C++ copies by default unless you write std::move. In Rust, move is the default for any type that is not Copy. Copy types (integers, floats, bool, char, shared references, and tuples or arrays of them) are duplicated instead, because duplicating them is just as cheap and nothing on the heap would be shared.",
    say: "Returning the Vec moves ownership to the caller by copying its 24-byte header; the heap buffer never moves.",
    tip: "Move = hand over the deed. The warehouse stays put.",
    predict: { question: "load_orders returns a Vec holding 2 million Orders (about 140 MB). What does the return actually copy?",
      options: ["All 140 MB, because the local variable is about to disappear", "Only the 24-byte header: pointer, length, capacity", "Nothing: main gets a garbage-collected reference"], answer: 1,
      explain: "A move copies the value's stack part, the 24-byte header, and the old owner is invalidated. The heap buffer is untouched. That is how Rust makes ownership transfer cheap without a garbage collector." },
    decode: {
      parts: [{ name: "Stack header (24 B)", share: 55, fields: [
        f("ptr", "0x7f3a_1c00_0010", "Address of the heap buffer. The same before and after the move.", true),
        f("len", "2,000,000", "Items in use.", true),
        f("cap", "2,097,152", "Items the buffer can hold before it must grow.", true)
      ] }, { name: "After the move", share: 45, fields: [
        f("load_orders::orders", "moved-from", "Cannot be used, and will not be dropped. No double free."),
        f("main::orders", "owner", "Responsible for freeing the buffer, unless it moves the Vec on."),
        f("Copy types", "i64, f64, bool, char, &T", "These are duplicated instead of moved.")
      ] }],
      raw: "let mut orders = load_orders(\"orders.csv\")?;\n//      ^^^^^^ new owner. `mut` because dedupe will change it.\n\n// stack (main frame)            heap\n// orders ┌──────────────┐      ┌────────────────────────────┐\n//        │ ptr ─────────┼────▶ │ Order │ Order │ ... × 2 M   │\n//        │ len 2000000  │      └────────────────────────────┘\n//        │ cap 2097152  │\n//        └──────────────┘\nprintln!(\"{}\", std::mem::size_of::<Vec<Order>>()); // 24"
    }
  });

  S.push({
    n: 5, from: "stack", to: "dedupe", type: "write", ms: 20, info: "dedupe(&mut orders) · exclusive borrow · sort_by_key(id) + dedup_by_key(id) · 1,204 duplicates removed",
    caption: "main lends the Vec to dedupe with &mut, an exclusive, writable borrow. dedupe sorts the orders by id in place and removes rows with a repeated id. main still owns the Vec; it has only lent the only key.",
    why: "Changing data in place is fast and uses no extra memory, but it is only safe if nobody else is looking at the same time. &mut guarantees that: one writer, no readers.",
    deep: "&mut Vec<Order> is an 8-byte pointer to main's header, so dedupe can change the length (and could even grow the buffer). sort_by_key is a stable sort, O(n log n), and very fast here (about 20 ms in Lab 1) because the generated file is almost sorted already; dedup_by_key removes consecutive repeats in one O(n) pass and drops each removed Order, which frees its String. While the &mut borrow is alive, main cannot read orders, print it, or lend it to anyone else: the compiler rejects it with E0502 or E0499. The same rule is what makes threads safe in Module 8: two threads can never hold &mut to the same data.",
    say: "dedupe takes &mut because it changes the Vec in place; while it holds that borrow nobody else may read or write the orders.",
    tip: "&mut = the only key. One writer, zero readers.",
    predict: { question: "While dedupe holds &mut orders, could another line in main call summarize(&orders) at the same moment?",
      options: ["Yes, reading is always safe", "No: a &mut borrow excludes every other borrow until it ends", "Only if summarize finishes first"], answer: 1,
      explain: "One writer or many readers, never both. A reader could see the Vec half-sorted, or hold a pointer into a buffer that the writer reallocates. The compiler refuses it, so the race cannot exist." },
    decode: {
      parts: [{ name: "Borrow", share: 45, fields: [
        f("Parameter", "orders: &mut Vec<Order>", "An exclusive, writable reference. 8 bytes."),
        f("Why Vec, not slice", "needs to change len", "A &mut [Order] could sort but not remove items."),
        f("Owner during call", "still main", "Lending is not giving.")
      ] }, { name: "Work", share: 55, fields: [
        f("sort_by_key(|o| o.id)", "O(n log n), stable", "Sorted in place. No second Vec."),
        f("dedup_by_key(|o| o.id)", "O(n)", "Keeps the first of each run of equal ids. Removed Orders are dropped on the spot."),
        f("Removed", "1,204 rows", "Lab 1's generator plants a duplicate about every 1,661 rows.", true),
        f("Time", "≈ 20 ms", "Measured in Lab 1. Near-sorted input sorts fast.", true)
      ] }],
      raw: "fn dedupe(orders: &mut Vec<Order>) -> usize {\n    let before = orders.len();\n    orders.sort_by_key(|o| o.id);\n    orders.dedup_by_key(|o| o.id);\n    before - orders.len()\n}\n\nlet removed = dedupe(&mut orders);\n\n# Lab 1 output\ndedupe       1204 dupes     20 ms"
    }
  });

  S.push({
    n: 6, from: "dedupe", to: "stack", type: "resp", ms: 0, info: "returns 1,204 (a usize, Copy) · &mut borrow ends · len 1,998,796, cap still 2,097,152",
    caption: "dedupe returns the number of rows it removed and its borrow ends. main can use orders again: 1,998,796 rows. The buffer kept its capacity, because removing items does not shrink a Vec.",
    why: "A borrow is temporary by design. When it ends, full rights return to the owner without any copying, and the count comes back as a plain Copy integer.",
    deep: "With non-lexical lifetimes (Rust 2018 onwards) a borrow ends at its last use, not at a closing brace, which is why most code needs no lifetime annotations. The return value usize is Copy, so it is simply duplicated into removed. Capacity stays 2,097,152: Vec never shrinks on its own, because a later push would only grow it again. If memory matters, orders.shrink_to_fit() would release the spare room (about 4 MB here). That is the general Rust attitude: no hidden work, you ask for it when you want it.",
    say: "When dedupe returns, its mutable borrow ends and main has full access again; nothing was copied either way.",
    tip: "Borrows end at their last use. Then the owner is back in charge.",
    decode: {
      parts: [{ name: "Returned", share: 40, fields: [
        f("removed", "1,204 (usize)", "Copy type: duplicated, not moved.", true),
        f("Borrow", "ended", "Its last use was inside dedupe.")
      ] }, { name: "Vec state", share: 60, fields: [
        f("len", "1,998,796", "2,000,000 − 1,204.", true),
        f("cap", "2,097,152", "Unchanged. Vec never shrinks by itself."),
        f("shrink_to_fit()", "optional", "Would hand back ≈ 4 MB of spare slots. Only worth it for long-lived data.")
      ] }],
      raw: "let removed = dedupe(&mut orders);   // borrow starts and ends on this line\nprintln!(\"{removed} dupes, {} left\", orders.len()); // owner can read again\n// 1204 dupes, 1998796 left\nassert_eq!(orders.capacity(), 2_097_152);"
    }
  });
})();
