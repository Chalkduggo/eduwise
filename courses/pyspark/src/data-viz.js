/* ===== PySpark Module 1 visual: driver, cluster manager, executors and storage over time (scenes.js: lane) ===== */
(function () {
  var M = window.COURSE.modules[window.COURSE.current];
  M.viz = [{
    kind: "lane", title: "One Spark job, six workers", tmax: 30, tfmt: function () { return ""; },
    lanes: ["Driver", "Cluster manager", "Executor 1", "Executor 2", "Executor 3", "Lake storage"],
    events: [
      { lane: 0, t0: 0.5, t1: 2.8, at: 1, cls: "req", label: "submit" },
      { lane: 0, t0: 2.9, t1: 5.2, at: 2, cls: "req", label: "request" },
      { lane: 1, t0: 5.3, t1: 7.6, at: 3, cls: "write", label: "start 3" },
      { lane: 5, t0: 5.5, t1: 7.7, at: 4, cls: "resp", label: "list files" },
      { lane: 0, t0: 7.8, t1: 10.1, at: 5, cls: "wait", label: "plan only" },
      { lane: 0, t0: 10.2, t1: 12.5, at: 6, cls: "write", label: "action" },
      { lane: 0, t0: 12.6, t1: 14.9, at: 8, cls: "resp", label: "broadcast" },
      { lane: 0, t0: 15, t1: 17.3, at: 9, cls: "req", label: "2 stages" },
      { lane: 2, t0: 17.5, t1: 21.5, at: 10, cls: "req", label: "read tasks" }, { lane: 3, t0: 17.5, t1: 21.5, at: 10, cls: "req", label: "read tasks" }, { lane: 4, t0: 17.5, t1: 21.5, at: 10, cls: "req", label: "read tasks" },
      { lane: 5, t0: 17.5, t1: 21.5, at: 10, cls: "resp", label: "7.4 GB read" },
      { lane: 2, t0: 21.7, t1: 24, at: 11, cls: "write", label: "partial" }, { lane: 3, t0: 21.7, t1: 24, at: 11, cls: "write", label: "partial" }, { lane: 4, t0: 21.7, t1: 24, at: 11, cls: "write", label: "partial" },
      { lane: 4, t0: 24.2, t1: 26.4, at: 12, cls: "req", label: "fetch" },
      { lane: 4, t0: 26.6, t1: 28.8, at: 13, cls: "write", label: "final" },
      { lane: 0, t0: 28.9, t1: 30, at: 14, cls: "hit", label: "done" }
    ],
    frames: [
      { at: 0, note: "Each lane is a worker. Spark does nothing until you ask for a result." },
      { at: 3, note: "The cluster manager hands out machines. The driver only coordinates." },
      { at: 5, note: "filter, join and groupBy only build a plan. No data has been read: the plan stays lazy." },
      { at: 6, note: "write() is an action. Now the plan is optimised and turned into stages." },
      { at: 10, note: "Stage 1: all three executors read their share of the 328 files in parallel. This is where the speed comes from." },
      { at: 12, note: "Stage 2 needs rows grouped by key, so partial results travel across the network: the shuffle." },
      { at: 14, note: "One small file out. The big input never reached the driver." }
    ]
  }];
})();
