/* ===== Module 1: failures, practice, mistakes, interview (part E) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  var DEAD = ["load", "dedupe", "summ", "archive", "csv", "dash"];
  var nulls = { 2: null, 3: null, 4: null, 5: null, 6: null, 7: null, 8: null, 9: null, 10: null, 11: null, 12: null };
  function only(first) { var p = Object.assign({}, nulls); p[1] = first; return p; }

  M.failures = [
    { id: "none", label: "Healthy (borrow, then move once)", note: "" },
    { id: "moved", label: "Use after move (E0382)", killNodes: DEAD,
      note: "Rewind. A teammate wants a log line with the archived row count and adds println!(\"{}\", orders.len()) after archive(orders). In Python this would just work. In Rust, orders no longer owns anything at that line.",
      fix: "Fix: use the value archive already returns (let n = archive(orders); println!(\"{n}\")), or read orders.len() before the move. If archive only needs to read, change it to take &[Order]. Do not add .clone(): that copies 140 MB to print one number.",
      patch: only([
        { n: 1, from: "src", to: "rustc", type: "req", ms: 0, info: "cargo build · new line after archive(orders): println!(\"{}\", orders.len())",
          caption: "The edited main.rs goes to the compiler. The new log line reads orders after it was handed to archive.",
          why: "The checker tracks every move. After a move, the old name is treated as uninitialised." },
        { n: 2, from: "rustc", to: "src", type: "fail", ms: 0, info: "error[E0382]: borrow of moved value: `orders` · build stops, nothing is deployed",
          caption: "The build fails. rustc points at three places: where orders was declared, where it moved into archive, and where it was used after the move. It even suggests changing archive to borrow.",
          why: "In C this would read memory that archive had already freed: a use-after-free, the classic security bug. Rust refuses to build it.",
          decode: { parts: [{ name: "Error", share: 50, fields: [
            { k: "Code", v: "E0382", note: "Borrow of moved value. rustc --explain E0382 gives a full write-up." },
            { k: "Value moved here", v: "archive(orders)", note: "Passing by value moved ownership." },
            { k: "Borrowed here after move", v: "orders.len()", note: "len() needs &self, and there is nothing left to borrow." }
          ] }, { name: "Fixes", share: 50, fields: [
            { k: "Best", v: "let n = archive(orders);", note: "Use the count archive returns." },
            { k: "Also fine", v: "read len() before the move", note: "Reorder so the last use comes first." },
            { k: "Avoid", v: "archive(orders.clone())", note: "Compiles, copies 140 MB to log one number." }
          ] }],
          raw: "error[E0382]: borrow of moved value: `orders`\n --> move.rs:8:39\n  |\n6 |     let orders = vec![Order { id: 1, country: \"IN\".to_string() }];\n  |         ------ move occurs because `orders` has type `Vec<Order>`, which does not implement the `Copy` trait\n7 |     let n = archive(orders);          // ownership moves into archive()\n  |                     ------ value moved here\n8 |     println!(\"archived {n}, {} left\", orders.len()); // used after the move\n  |                                       ^^^^^^ value borrowed here after move\n  |\nnote: consider changing this parameter type in function `archive` to borrow instead if owning the value isn't necessary\n\n# real output, rustc 1.97, Lab 1 broken/move.rs" } },
        { n: 3, from: "src", to: "rustc", type: "hit", ms: 0, info: "Fix: println!(\"archived {n}\") using archive's return value · rebuild passes",
          caption: "The teammate logs n, the count archive returns, instead of touching orders. The build passes and the healthy flow runs as before.",
          why: "The fix follows the ownership story instead of fighting it: archive owns the data, so ask archive for the answer." }
      ]) },
    { id: "borrow", label: "Read while mutating (E0502)", killNodes: DEAD,
      note: "Rewind. Someone wants to log the first order and also append a late order that arrived after the export: let first = &orders[0]; orders.push(late); println!(\"{}\", first.id).",
      fix: "Fix: copy out what you need before mutating (let first_id = orders[0].id; it is a u64, so Copy), or do the push first and borrow afterwards. The rule: a shared borrow must end before a mutable one starts.",
      patch: only([
        { n: 1, from: "src", to: "rustc", type: "req", ms: 0, info: "cargo build · first = &orders[0] is held across orders.push(late)",
          caption: "The edited code keeps a reference to the first order, pushes a new order, then prints the reference.",
          why: "push may need to grow the buffer: allocate a bigger block, copy the Orders across and free the old one." },
        { n: 2, from: "rustc", to: "src", type: "fail", ms: 0, info: "error[E0502]: cannot borrow `orders` as mutable because it is also borrowed as immutable",
          caption: "The build fails. rustc shows the shared borrow, the mutable borrow by push while the first is still alive, and the later use that keeps it alive.",
          why: "If push reallocates, first would point into freed memory. In C++ this exact pattern is a dangling pointer bug that may only crash on large inputs. Rust rejects it at any size.",
          decode: { parts: [{ name: "Error", share: 50, fields: [
            { k: "Code", v: "E0502", note: "A mutable borrow while a shared borrow is alive." },
            { k: "Immutable borrow", v: "&orders[0]", note: "first points into the Vec's buffer." },
            { k: "Mutable borrow", v: "orders.push(...)", note: "push takes &mut self and may move the buffer." },
            { k: "Later used here", v: "first.id", note: "This use is what keeps the shared borrow alive." }
          ] }, { name: "Fixes", share: 50, fields: [
            { k: "Best", v: "let first_id = orders[0].id;", note: "u64 is Copy: no borrow is held." },
            { k: "Also fine", v: "push first, then borrow", note: "The borrows no longer overlap." },
            { k: "Index, not reference", v: "keep 0, read orders[0] later", note: "Store a position, not a pointer." }
          ] }],
          raw: "error[E0502]: cannot borrow `orders` as mutable because it is also borrowed as immutable\n --> borrow.rs:6:5\n  |\n5 |     let first = &orders[0];           // shared borrow of an element\n  |                  ------ immutable borrow occurs here\n6 |     orders.push(Order { id: 2, country: \"GB\".to_string() }); // push may reallocate\n  |     ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^ mutable borrow occurs here\n7 |     println!(\"first id is {}\", first.id); // the borrow is still in use here\n  |                                -------- immutable borrow later used here\n\n# real output, rustc 1.97, Lab 1 broken/borrow.rs" } },
        { n: 3, from: "src", to: "rustc", type: "hit", ms: 0, info: "Fix: let first_id = orders[0].id; then push · rebuild passes",
          caption: "Copying the u64 id out ends the borrow immediately, so the push is allowed. The build passes.",
          why: "Most borrow conflicts disappear when you copy out a small Copy value or reorder two lines." }
      ]) },
    { id: "clone", label: "Clone to silence the compiler", killNodes: [],
      note: "Rewind. Fighting E0382 and E0505, the team changes summarize to take Vec<Order> by value and calls summarize(orders.clone()) and archive(orders.clone()). It compiles, so it ships.",
      fix: "Fix: go back to borrowing. summarize(&orders) and a single move into archive(orders) do the same work with one copy of the data. Run cargo clippy: it flags many needless clones (redundant_clone). Clone only when two owners really need independent copies. Slide Load: this version hits the 2 GB wall at about 14 million rows, the borrowing version at about 29 million.",
      patch: {
        7: { type: "write", ms: 160, info: "summarize(orders.clone()) · deep copy: 1,998,796 Orders + 1,998,796 new Strings · +140 MB",
             caption: "Before summarize can even start, the whole Vec is copied: a new 80 MB buffer plus two million new String allocations. Peak memory doubles to about 280 MB.",
             why: "clone() on a Vec<Order> is a deep copy because Order derives Clone, and each String clones its bytes. Lab 1 measured about 110 ms for this.", tip: "clone() is a deep copy you pay for." },
        8: { type: "resp", ms: 21, info: "returns HashMap<String, i64> · the clone is dropped at the end of summarize (≈ 21 ms of frees)",
             caption: "summarize owns the copy, so it must return owned keys, and its copy is freed when it returns. Two million allocations made and freed just to read data.",
             why: "Taking ownership of data you only read forces a copy on every caller that still needs it." },
        10: { type: "write", ms: 115, info: "archive(orders.clone()) · a second full copy · main still owns the original",
              caption: "To keep using orders after archiving, the team clones again. Another 140 MB and 110 ms.",
              why: "The clone hides the ownership question instead of answering it: who is really the last user?" },
        12: { type: "write", ms: 22, info: "end of main · the original orders is only dropped now · total ≈ 660 ms, peak ≈ 280 MB",
              caption: "The original Vec sat in memory for the whole run and is only freed as main ends. The job still works at 2 million rows, using about 1.7 times the time and twice the memory.",
              why: "Clones do not fail loudly. They make the job slower and fatter until a bigger day pushes it over the memory limit." }
      } }
  ];

  M.practice = [
    { level: "Easy", task: "Which lines compile? let a = String::from(\"IN\"); let b = a; let c = b.clone(); println!(\"{a}\"); println!(\"{b} {c}\"); let x = 5; let y = x; println!(\"{x} {y}\");",
      hint1: "Track who owns each String after every line.",
      hint2: "String is not Copy, so let b = a moves. i32 is Copy.",
      solution: "println!(\"{a}\") fails with E0382: a moved into b. Everything else compiles: c is an independent deep copy of b, and x is still usable because integers are Copy.",
      why: "Move versus Copy is decided by the type, not by the syntax. The same let y = x means move for String and copy for i32." },
    { level: "Easy", task: "Choose the parameter type for each: (a) count_rows, which only reads the orders; (b) add_order, which appends one; (c) write_parquet_and_free, which is the last user; (d) print_title, which prints a text label.",
      hint1: "Ask of each function: does it read, change or consume?",
      hint2: "Read → &[T] or &str. Change → &mut. Consume → by value.",
      solution: "(a) orders: &[Order]. (b) orders: &mut Vec<Order> (a slice cannot grow). (c) orders: Vec<Order>. (d) title: &str, which also accepts &String and string literals.",
      why: "The signature is the contract. Getting it right removes most borrow errors before they appear." },
    { level: "Medium", task: "Fix without .clone(): fn total(orders: Vec<Order>) -> i64 { orders.iter().map(|o| o.amount_cents).sum() } then in main: let t = total(orders); let avg = t / orders.len() as i64;",
      hint1: "Does total need to own the orders?",
      hint2: "Change the parameter, then the call site.",
      solution: "fn total(orders: &[Order]) -> i64 { ... } and call total(&orders). Now orders still belongs to main, so orders.len() works. Alternative: compute let n = orders.len() before the call, but borrowing is the real fix because total only reads.",
      why: "E0382 usually means a function asked for more than it needed. Narrow the signature first, clone last." },
    { level: "Interview", task: "Explain why Rust rejects let first = &v[0]; v.push(x); println!(\"{}\", first); and what the same code does in C++.",
      hint1: "What can push do to the buffer?",
      hint2: "Reallocation: new block, copy, free the old block.",
      solution: "push takes &mut self and may reallocate the buffer when len reaches capacity, so first could point into freed memory. Rust's rule (no &mut while a & is alive) catches it at compile time as E0502. In C++ the same code with std::vector compiles and has undefined behaviour after a reallocation: it may work in tests and corrupt data or crash in production.",
      why: "Interviewers want the mechanism (reallocation) and the guarantee (compile-time), not just 'the borrow checker says no'." },
    { level: "Debug", task: "This does not build. Find both bugs and fix them: let first_country = orders[0].country; let mut total = 0; for o in orders { total += o.amount_cents; } println!(\"{first_country} {total} {}\", orders.len());",
      hint1: "rustc reports E0507 and E0382. Read the note on the for loop.",
      hint2: "Indexing gives a place, not an owned value. And for o in orders calls into_iter(), which takes the Vec.",
      solution: "Bug 1, E0507 'cannot move out of index of Vec<Order>': use let first_country = &orders[0].country; (borrow) or .clone() (5-byte copy, fine here). Bug 2, E0382: for o in orders consumes the Vec; write for o in &orders (o is &Order). Then orders.len() works.",
      why: "for x in v versus for x in &v is the most common ownership bug in week one. rustc's note says 'into_iter takes ownership of the receiver'." },
    { level: "Mini-project", task: "Pick one small step from your own BI work (a dedupe, a group-by total, a filter on a CSV export). Write it as a Rust function in Lab 1's project with the right signature, and add a 5-line ownership ledger as a comment: who owns the data, who borrows it, where it is dropped.",
      hint1: "Start from summarize() or dedupe() in Lab 1 and change the logic.",
      hint2: "Decide read, change or consume before you write the body.",
      solution: "A good answer has: a signature using & or &mut unless the function is the last user, no .clone() of the big collection, a ledger such as 'orders: owned by main; &mut to dedupe; & to filter_active; moved into write_out; dropped at end of write_out', and the cargo run output pasted in chat.",
      why: "Writing the ledger makes the compiler's reasoning yours. Send it to me with your teach-back." }
  ];

  M.mistakes = [
    { m: "Adding .clone() every time the compiler complains.", fix: "Ask first whether the function needs to own the data. Usually it should borrow (&) and the error disappears with no copy." },
    { m: "Writing for o in orders and then using orders again.", fix: "for o in &orders borrows; for o in orders consumes. Use &mut orders to change items in the loop." },
    { m: "Taking &Vec<T> or &String as a parameter.", fix: "Take &[T] and &str: they accept more callers (arrays, sub-slices, literals) and cost the same." },
    { m: "Thinking a move copies the data.", fix: "A move copies the stack header (24 bytes for a Vec). The heap data never moves." },
    { m: "Holding a reference across a push, insert or sort of the same Vec.", fix: "Copy out the small value you need, keep an index instead of a reference, or reorder so the borrow ends first." },
    { m: "Returning a reference to a local variable (E0106 / E0515).", fix: "The local is dropped when the function ends. Return the owned value (String, Vec) instead." },
    { m: "Storing references in structs in the first weeks.", fix: "Own the data in the struct (String, not &str) until Module 6. It removes most lifetime errors." }
  ];

  M.daily = [
    { p: "A Python job that loads a 5 GB CSV into pandas runs out of memory on the worker.", fix: "In Rust (or Polars, which is written in Rust) a typed row is often several times smaller than a pandas object row, and ownership makes the copies visible. Look for hidden copies first; then stream rows instead of collecting them (Module 4)." },
    { p: "A teammate's Rust PR has .clone() on a large Vec in three places.", fix: "Ask for each one: who is the last user? Replace reads with & borrows and the final hand-off with one move. Run cargo clippy, which flags clones it can prove are redundant." },
    { p: "The compiler says 'cannot borrow as mutable because it is also borrowed as immutable' in a loop that updates totals.", fix: "You are probably holding a reference from the map or Vec while inserting. Use the entry API (map.entry(k).or_insert(0)) or copy the value out first." }
  ];

  M.spoken60 = "Rust's core idea is ownership. Every value has exactly one owner, ownership can move, and when the owner goes out of scope the value is dropped, at a line the compiler knows. So memory is managed automatically like in Java, but without a garbage collector, and deterministically like in C, but without manual free. On top of that is borrowing: you can lend a value as many shared read-only references, or as one mutable reference, never both at once. The compiler checks this before the program runs, which rules out use-after-free, double free, dangling pointers and data races. In practice, for a 2-million-row Vec, a move copies only the 24-byte header, a borrow is a pointer, and clone is the explicit expensive deep copy. My default is: borrow to read, mutably borrow to change, take ownership only when the function is the last user, and clone only when two owners really need separate copies. The cost is a steeper learning curve and some fights with the borrow checker on graph-like data, where Rc, RefCell or Arc come in.";

  M.interview = [
    { q: "What problem does ownership solve, and how is it different from garbage collection?",
      a: "It gives memory safety without a runtime collector. Each value has one owner and is freed when the owner's scope ends, so the compiler knows exactly where every free happens. A GC finds garbage at run time, which costs CPU and causes pauses at unpredictable moments. Rust has no collector, no pauses, and frees memory as soon as it is unused, while still preventing use-after-free and double frees.",
      followUp: "Are there cases where Rust code leaks memory? (Yes: reference cycles with Rc, or Box::leak and mem::forget on purpose. Leaking is memory-safe in Rust's definition, just wasteful.)" },
    { q: "What actually happens in memory when you move a Vec?",
      a: "The 24-byte header, pointer, length and capacity, is copied to the new owner, often optimised away entirely. The heap buffer stays where it is. The old binding is marked moved, so it can be neither used nor dropped. That is why moving a 140 MB Vec into a function is as cheap as moving an integer.",
      followUp: "And what does clone do? (Allocates a new buffer and clones each element, so for Vec<Order> each String's bytes are copied too: a deep copy.)" },
    { q: "State the borrowing rules and explain one bug they prevent.",
      a: "At any time you can have either any number of shared references &T or exactly one mutable reference &mut T, and references must never outlive the value. Example: holding &v[0] while calling v.push(). push may reallocate the buffer, so the reference would dangle. Rust rejects it with E0502; C++ compiles it and has undefined behaviour.",
      followUp: "How does the same rule help with threads? (Two threads cannot both hold &mut to the same data, so data races are a compile error. Send and Sync extend it in Module 8.)",
      trap: "Saying 'you cannot have two references'. You can have as many shared references as you like; the restriction is on mixing them with a mutable one." },
    { q: "What is the difference between Copy and Clone?",
      a: "Copy is an implicit bitwise copy for small types with no heap data or Drop logic: integers, floats, bool, char, &T, and tuples of them. Assignment duplicates them instead of moving. Clone is an explicit .clone() call that can do any amount of work, such as allocating and copying a String's bytes. Every Copy type is also Clone, but String and Vec are Clone and never Copy.",
      followUp: "Why can't String be Copy? (A bitwise copy would give two owners of the same heap buffer, and both would free it: a double free.)",
      trap: "Claiming &mut T is Copy. Shared references are Copy; mutable references are not, because two copies would break exclusivity." },
    { q: "When should a function take T, &T or &mut T?",
      a: "Borrow with &T (or &[T], &str) when it only reads; that is the default. &mut T when it changes the caller's data in place. T by value when the function must keep the value (store it in a struct, send it to another thread) or is the last user and should free it. The signature then documents what happens to the caller's data.",
      followUp: "Why prefer &[T] over &Vec<T>? (It accepts arrays and sub-slices too, and &Vec coerces to it automatically.)" },
    { q: "Your colleague says the borrow checker slows the team down. How do you respond?",
      a: "It does slow the first weeks, and it rejects some correct programs. In exchange, use-after-free, double-free and data-race bugs, which are the most expensive class to find in production, become compile errors. Most fights come from a few patterns: cloning by reflex, storing references in structs, and holding a borrow across a mutation. Teaching those three patterns, using clippy, and owning data in structs at first removes most of the friction.",
      followUp: "When would you still pick Python over Rust for a data task? (One-off analysis, notebooks, glue scripts: development speed wins. Rust wins in hot paths, long-running services, CLIs and libraries, or through Rust-based tools like Polars from Python.)" }
  ];
})();
