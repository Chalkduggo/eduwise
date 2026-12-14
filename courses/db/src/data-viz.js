/* ===== Database Session 1.1 visual: which store handles which job, step by step (scenes.js kind: lane) ===== */
(function () {
  var M = window.COURSE.modules[window.COURSE.current];
  M.viz = [{
    kind: "lane", title: "One shop, five stores", tmax: 21, tfmt: function (t) { return ""; },
    lanes: ["Search engine", "Document DB", "Key-value store", "Relational DBMS", "Disk + WAL", "Warehouse"],
    events: [
      { lane: 0, t0: 1, t1: 3.4, at: 2, cls: "req", label: "text match" },
      { lane: 0, t0: 3.6, t1: 5.6, at: 3, cls: "resp", label: "48 hits" },
      { lane: 1, t0: 5.8, t1: 8.2, at: 4, cls: "req", label: "get 20 docs" },
      { lane: 2, t0: 8.4, t1: 10.8, at: 7, cls: "write", label: "HSET cart" },
      { lane: 3, t0: 11, t1: 13.4, at: 9, cls: "write", label: "txn commit" },
      { lane: 4, t0: 12, t1: 14, at: 10, cls: "write", label: "fsync" },
      { lane: 3, t0: 13.6, t1: 15.4, at: 11, cls: "hit", label: "order ok" },
      { lane: 3, t0: 15.6, t1: 17.6, at: 13, cls: "hit", label: "extract" },
      { lane: 5, t0: 16.4, t1: 18.4, at: 14, cls: "write", label: "load" },
      { lane: 5, t0: 18.6, t1: 20.8, at: 15, cls: "req", label: "revenue Q" }
    ],
    frames: [
      { at: 0, note: "Each lane is a different kind of database. Watch which one answers each job." },
      { at: 3, note: "Search finds products by words. It is not where orders are stored." },
      { at: 4, note: "Product pages are whole documents: one lookup by id returns everything about a product." },
      { at: 7, note: "The cart is temporary and fast: a key with an expiry in a key-value store." },
      { at: 9, note: "The order must be right even if power fails: a relational transaction with a write-ahead log." },
      { at: 14, note: "Nightly, history moves to a column store built for scanning millions of rows." },
      { at: 16, note: "One question per job, one store per question." }
    ]
  }];
})();
