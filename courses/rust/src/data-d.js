/* ===== Module 1 steps 7-12 (part D) ===== */
(function () {
  var S = window.COURSE.modules.m1.steps;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 7, from: "stack", to: "summ", type: "req", ms: 45, info: "summarize(&orders) · shared borrow as a slice &[Order] (16 B: ptr + len) · one pass over 1,998,796 rows",
    caption: "main lends the orders read-only to summarize, which walks every row once and adds amount_cents into a running total per country. Many readers could do this at the same time; nobody may change the Vec while they do.",
    why: "Reading needs no ownership and no copy. A shared borrow is the cheapest way to give a function access to 140 MB of data: one pointer and a length.",
    deep: "&orders is a &Vec<Order>, which coerces automatically to &[Order], a slice: a 16-byte fat pointer (address of the first item plus length). Taking &[T] instead of &Vec<T> is idiomatic because it also accepts arrays and parts of a Vec (&orders[1000..2000]). Inside, `for o in orders` gives each o as &Order, so no Order is copied. The HashMap holds 5 entries; entry().or_insert(0) finds or creates the slot and += adds in place. About 45 ms for 2 M rows in Lab 1, roughly 22 ns per row including hashing the country.",
    say: "summarize takes a slice because it only reads; a shared borrow costs a pointer and a length, whatever the size of the data.",
    tip: "Take &[T], not &Vec<T>, when you only read.",
    decode: {
      parts: [{ name: "Borrow", share: 40, fields: [
        f("Parameter", "orders: &[Order]", "Read-only view of the items. 16 bytes."),
        f("Each row", "o: &Order", "A reference into the Vec's buffer. Nothing copied."),
        f("Other readers", "allowed", "Any number of & borrows may exist together.")
      ] }, { name: "Work", share: 60, fields: [
        f("HashMap", "5 keys", "One running total per country.", true),
        f("Cost", "O(n), ≈ 45 ms", "Measured in Lab 1.", true),
        f("Key type", "&str", "The key borrows the country text from inside orders. See the next step.")
      ] }],
      raw: "fn summarize(orders: &[Order]) -> HashMap<&str, i64> {\n    let mut totals = HashMap::new();\n    for o in orders {                                   // o: &Order\n        *totals.entry(o.country.as_str()).or_insert(0) += o.amount_cents;\n    }\n    totals\n}\n\nlet totals = summarize(&orders);   // &Vec<Order> coerces to &[Order]"
    }
  });

  S.push({
    n: 8, from: "summ", to: "stack", type: "resp", ms: 0, info: "returns HashMap<&str, i64> · its keys point into orders · so orders must stay put until totals is done",
    caption: "summarize returns five totals. The keys are not copies of \"IN\", \"GB\" and so on: they are references into the Strings inside orders. The compiler records that totals borrows from orders and holds main to it.",
    why: "References carry a promise: the thing they point to will outlive them. Here that means orders may not be moved or freed while totals is still in use.",
    deep: "The signature fn summarize(orders: &[Order]) -> HashMap<&str, i64> has an elided lifetime: written out, it is fn summarize<'a>(orders: &'a [Order]) -> HashMap<&'a str, i64>. The output borrows from the input (Module 6 covers the notation). So main must finish using totals before it moves orders into archive. If it does not, the build fails with E0505 'cannot move out of orders because it is borrowed'. main solves it by turning the five keys into owned Strings first (c.to_string()), which costs five tiny allocations and frees totals from any tie to orders.",
    say: "The returned keys borrow from orders, so the compiler will not let orders move until those borrows are finished.",
    tip: "A borrowed result ties you to its source.",
    predict: { question: "totals holds &str keys pointing into orders. What happens if main calls archive(orders) and prints totals afterwards?",
      options: ["It works: archive only counts the rows", "Build fails with E0505: cannot move orders while totals still borrows from it", "It runs, and the keys print as garbage"], answer: 1,
      explain: "Moving orders into archive would free the Strings the keys point to. The compiler sees the later use of totals and rejects the move. In C this would compile and read freed memory; in Rust it never builds." },
    decode: {
      parts: [{ name: "Result", share: 45, fields: [
        f("Type", "HashMap<&str, i64>", "Keys are borrowed text, values are owned integers."),
        f("Hidden lifetime", "<'a> … &'a [Order] → &'a str", "The output lives no longer than the input.")
      ] }, { name: "What main does", share: 55, fields: [
        f("Make keys owned", "c.to_string()", "Five small Strings. Now the result is independent of orders."),
        f("Then sort", "rows.sort()", "A Vec<(String, i64)>, sorted by country for a stable tile."),
        f("If you skip it", "E0505", "Real compiler error, shown in raw.")
      ] }],
      raw: "let mut rows: Vec<(String, i64)> = summarize(&orders)\n    .into_iter()\n    .map(|(c, v)| (c.to_string(), v))   // owned keys: borrow of orders ends here\n    .collect();\nrows.sort();\n\n# what rustc says if you keep the borrowed map and move orders first\nerror[E0505]: cannot move out of `orders` because it is borrowed\n   |\n11 |     let totals = summarize(&orders);\n   |                            ------- borrow of `orders` occurs here\n12 |     let n = archive(orders);\n   |                     ^^^^^^ move out of `orders` occurs here\n13 |     println!(\"{n} {:?}\", totals.get(\"IN\"));\n   |                          ------ borrow later used here"
    }
  });

  S.push({
    n: 9, from: "summ", to: "dash", type: "resp", ms: 1, info: "5 rows → revenue tile · DE, GB, IN, SG, US · about 100 million each (synthetic data)",
    caption: "The five owned (country, total) rows are written out as JSON for the dashboard's revenue tile. The tile now shows yesterday's revenue per country, deduplicated.",
    why: "The output is small and fully owned, so it can be sent anywhere, kept, or outlive the orders without any borrow ties.",
    deep: "Money is kept as i64 cents throughout and divided by 100 only for display, which avoids floating-point rounding errors in sums of 2 million values. Writing JSON by hand is fine for five rows; in Module 7 you add the serde and serde_json crates, which derive serialisation from the struct definition. Lab 1 prints the same five totals to the terminal.",
    say: "The summary is a small owned value, so it has no ties to the big Vec and can be handed to the dashboard directly.",
    tip: "Small owned outputs travel freely.",
    decode: {
      parts: [{ name: "Payload", share: 60, fields: [
        f("Rows", "5", "One per country.", true),
        f("IN", "100,244,535.71", "Synthetic total from Lab 1's generator, in currency units.", true),
        f("Format", "JSON", "Hand-written today; serde in Module 7.")
      ] }, { name: "Ownership", share: 40, fields: [
        f("rows", "Vec<(String, i64)>", "Owned by main. Independent of orders."),
        f("Money type", "i64 cents", "Exact integer sums. Divide by 100 only to display.")
      ] }],
      raw: "{\"date\":\"2026-11-18\",\"revenue\":[\n  {\"country\":\"DE\",\"total\":100117374.61},\n  {\"country\":\"GB\",\"total\":100410364.05},\n  {\"country\":\"IN\",\"total\":100244535.71},\n  {\"country\":\"SG\",\"total\":100303734.65},\n  {\"country\":\"US\",\"total\":100175297.35}\n]}\n# E.G. values from Lab 1's synthetic data"
    }
  });

  S.push({
    n: 10, from: "stack", to: "archive", type: "write", ms: 0, info: "archive(orders) · passed by value: ownership moves into archive() · main's orders is now moved-from",
    caption: "main hands the Vec over to archive by value. archive now owns the 1,998,796 orders; main's variable still exists in the source code but can no longer be used. Again only the 24-byte header moves.",
    why: "Take ownership when the function is the last user and should decide when the data dies. The signature says so: archive(orders: Vec<Order>) means 'give it to me'.",
    deep: "Three ways to accept data, and what they promise: fn f(x: Vec<T>) takes ownership (the caller loses it; f may keep, change or drop it); fn f(x: &[T]) borrows to read; fn f(x: &mut Vec<T>) borrows to change. Reading a signature tells you exactly what happens to your data, which is a big part of why Rust code is easy to review. Because archive is the last user, taking ownership lets the memory be freed as soon as archive finishes instead of at the end of main. If a teammate later adds orders.len() below this line, the build fails with E0382: replay 'Use after move' in What breaks.",
    say: "archive takes the Vec by value because it is the last user; after the call, main can no longer touch it.",
    tip: "By value = 'give it to me'. The caller is done with it.",
    decode: {
      parts: [{ name: "Signatures", share: 55, fields: [
        f("archive(orders: Vec<Order>)", "takes ownership", "Caller gives the data away."),
        f("summarize(orders: &[Order])", "shared borrow", "Caller keeps it, read-only access."),
        f("dedupe(orders: &mut Vec<Order>)", "exclusive borrow", "Caller keeps it, write access for the call.")
      ] }, { name: "After the call", share: 45, fields: [
        f("main::orders", "moved-from", "Any later use is E0382."),
        f("n", "1,998,796 (usize)", "archive returns the count, a Copy value.", true)
      ] }],
      raw: "fn archive(orders: Vec<Order>) -> usize {\n    // a real archive would write Parquet here (Module 9)\n    orders.len()\n}   // <- orders goes out of scope here: dropped\n\nlet n = archive(orders);   // move\n// orders.len();           // error[E0382]: borrow of moved value: `orders`"
    }
  });

  S.push({
    n: 11, from: "archive", to: "heap", type: "write", ms: 21, info: "archive() returns → its orders goes out of scope → Drop: 1,998,796 Strings freed, then the 84 MB buffer",
    caption: "When archive returns, its parameter goes out of scope and Rust drops the Vec on the spot: first every Order (which frees each country String), then the Vec's own buffer. About 140 MB goes back to the allocator in about 21 ms.",
    why: "This is rule 3 in action: memory is freed at a known line, automatically, with no garbage collector and no pause at an unpredictable time.",
    deep: "The compiler inserts a call to drop at the closing brace of archive. Vec's Drop implementation drops each element in order and then deallocates the buffer; String's Drop deallocates its bytes. Values are dropped in reverse order of declaration within a scope, and struct fields in declaration order. You can drop early with drop(x), which is just a function that takes ownership and does nothing. You can also run your own code at drop time by implementing the Drop trait, which is how files close themselves, locks release and database connections return to a pool: the RAII pattern. Lab 1 measures this step at about 21 ms.",
    say: "When the owner goes out of scope Rust calls drop, which frees every String and then the Vec's buffer, deterministically.",
    tip: "Owner leaves scope → memory freed, at that exact line.",
    decode: {
      parts: [{ name: "Drop order", share: 55, fields: [
        f("1", "each Order, first to last", "Each drops its country String: one free() per row."),
        f("2", "the Vec buffer", "One free() for the 84 MB block."),
        f("Time", "≈ 21 ms", "Measured in Lab 1, including the drops.", true)
      ] }, { name: "Same mechanism elsewhere", share: 45, fields: [
        f("File", "closed on drop", "No finally block needed."),
        f("MutexGuard", "unlocked on drop", "Module 8."),
        f("drop(x)", "drop early", "Takes ownership and ends it now.")
      ] }],
      raw: "fn archive(orders: Vec<Order>) -> usize {\n    orders.len()\n}   // compiler inserts: drop(orders)\n    //   -> drop(Order 0) -> drop(String \"IN\")\n    //   -> ...  1,998,796 times\n    //   -> dealloc(buffer, 2_097_152 * 40 bytes)\n\n# Lab 1 output\narchive   1998796 rows      21 ms  (includes the drop)"
    }
  });

  S.push({
    n: 12, from: "stack", to: "heap", type: "hit", ms: 1, info: "end of main · the 5 summary Strings dropped · heap back to ≈ 0 · exit 0 · total ≈ 390 ms, peak ≈ 140 MB",
    caption: "main finishes. Its remaining owned values (the five summary rows) are dropped in reverse order of declaration, the process exits with code 0, and the job is done in about 390 ms with one copy of the data at its peak.",
    why: "Every value had exactly one owner and was freed exactly once. No leaks, no double frees, no collector, and the compiler proved it before the job ever ran.",
    deep: "Nothing needs dropping for orders here because it was moved away; the compiler tracks that statically (and uses a hidden drop flag only when a move happens on some code paths but not others). Budget check for the worker: about 390 ms of a 5 s slot and about 140 MB of 2 GB. Slide Load to the right: past roughly 29 million rows one copy no longer fits, which is the cue to stream rows instead of collecting them all (Module 4). Compare the 'Clone to silence the compiler' replay, which reaches the memory cliff at about half that size.",
    say: "Each value was freed exactly once at a known point, with peak memory equal to one copy of the data.",
    tip: "One owner, one free. Peak = one copy.",
    decode: {
      parts: [{ name: "Run summary", share: 60, fields: [
        f("Time", "≈ 390 ms of 5 s", "Load 300 + dedupe 20 + summary 45 + drop 21.", true),
        f("Peak memory", "≈ 140 MB of 2 GB", "One copy of the orders.", true),
        f("Exit code", "0", "Success.")
      ] }, { name: "Ownership ledger", share: 40, fields: [
        f("orders", "moved to archive, dropped there", "Freed once."),
        f("rows", "dropped at end of main", "Five small Strings."),
        f("Leaks / double frees", "0 / 0", "Guaranteed by the rules, not by testing.")
      ] }],
      raw: "$ ./target/release/orders_summary\nsize_of::<Order>()      = 40 bytes\nsize_of::<Vec<Order>>() = 24 bytes (ptr, len, cap)\nsize_of::<&[Order]>()   = 16 bytes (ptr, len)\nload      2000000 rows     289 ms  (cap 2097152)\ndedupe       1204 dupes     20 ms\nsummary         5 keys      46 ms\n  DE    100117374.61\n  ...\narchive   1998796 rows      21 ms  (includes the drop)\n$ echo $?\n0"
    }
  });
})();
