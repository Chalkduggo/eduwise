/* ===== Rust Module 1 visual: who owns the 84 MB buffer, and who is only borrowing it (scenes.js kind: stages) ===== */
(function () {
  var M = window.COURSE.modules[window.COURSE.current];
  var rows = [{ id: "own", label: "Vec 84 MB" }, { id: "mutb", label: "&mut" }, { id: "shr", label: "& slice" }, { id: "mv", label: "moved-from" }];
  function f(at, pos, extra) { var o = { at: at, pos: pos, hide: [], note: "" }; for (var k in extra) o[k] = extra[k]; return o; }
  var HID = ["mutb", "shr", "mv"];
  M.viz = [{
    kind: "stages", title: "Ownership: one owner at a time", waitNote: "not yet created", rows: rows,
    stages: [{ name: "load_orders", sub: "creates it" }, { name: "main", sub: "owns it" }, { name: "dedupe", sub: "&mut borrow" }, { name: "summarize", sub: "& borrow" }, { name: "archive", sub: "takes ownership" }, { name: "Dropped", sub: "memory freed" }],
    frames: [
      f(0, { own: -1, mutb: -1, shr: -1, mv: -1 }, { hide: ["mutb", "shr", "mv"], note: "Rust decides at compile time who owns each value. The checker verifies it before the program runs." }),
      f(3, { own: 0, mutb: -1, shr: -1, mv: -1 }, { hide: HID, cls: { own: "write" }, note: "load_orders builds the 2 million orders on the heap. It is the owner while it runs." }),
      f(4, { own: 1, mutb: -1, shr: -1, mv: -1 }, { hide: HID, cls: { own: "hit" }, note: "Returning the Vec moves ownership to main. 24 bytes of pointer are copied; the 84 MB stays where it is." }),
      f(5, { own: 1, mutb: 2, shr: -1, mv: -1 }, { hide: ["shr", "mv"], cls: { own: "hit", mutb: "write" }, note: "dedupe borrows exclusively (&mut). While it runs, nobody else may read or write the Vec." }),
      f(6, { own: 1, mutb: 2, shr: -1, mv: -1 }, { hide: HID, cls: { own: "hit" }, note: "The borrow ends when the function returns. main is the only owner again." }),
      f(7, { own: 1, mutb: 2, shr: 3, mv: -1 }, { hide: ["mutb", "mv"], cls: { own: "hit", shr: "req" }, note: "summarize takes a shared borrow (&): it can read, not change. Many readers at once are fine." }),
      f(10, { own: 4, mutb: 2, shr: 3, mv: 1 }, { hide: ["mutb", "shr"], cls: { own: "write", mv: "fail" }, note: "archive(orders) passes by value: ownership moves. main's variable is now moved-from, and using it is a compile error." }),
      f(11, { own: 5, mutb: 2, shr: 3, mv: 1 }, { hide: ["mutb", "shr"], cls: { own: "fail", mv: "fail" }, drop: ["own"], note: "archive() ends, its owner goes out of scope, and Rust frees the memory exactly once. No garbage collector, no leak." })
    ]
  }];
})();
