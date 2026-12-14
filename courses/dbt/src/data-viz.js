/* ===== dbt Module 1 visual: one build from pull request to dashboard (scenes.js kind: lane) ===== */
(function () {
  var M = window.COURSE.modules[window.COURSE.current];
  M.viz = [{
    kind: "lane", title: "One dbt build, from pull request to dashboard", tmax: 31, minw: 2062, tfmt: function () { return ""; },
    lanes: ["You", "CI on the pull request", "Scheduler", "dbt", "Warehouse", "Power BI"],
    events: [
      { lane: 0, t0: 0, t1: 2, at: 1, cls: "req", label: "PR #318" },
      { lane: 1, t0: 2, t1: 4, at: 2, cls: "hit", label: "11 tests PASS" },
      { lane: 2, t0: 4, t1: 6, at: 3, cls: "req", label: "06:00 job" },
      { lane: 3, t0: 6, t1: 8, at: 3, cls: "write", label: "parse DAG" },
      { lane: 4, t0: 8, t1: 9.5, at: 4, cls: "req", label: "fresh?" },
      { lane: 4, t0: 9.5, t1: 11, at: 5, cls: "hit", label: "18 min old" },
      { lane: 3, t0: 11, t1: 12.5, at: 6, cls: "write", label: "compile" },
      { lane: 4, t0: 12.5, t1: 14, at: 7, cls: "write", label: "create view" },
      { lane: 4, t0: 14, t1: 15.5, at: 8, cls: "resp", label: "view stored" },
      { lane: 4, t0: 15.5, t1: 17, at: 9, cls: "req", label: "3 tests" },
      { lane: 4, t0: 17, t1: 18.5, at: 10, cls: "hit", label: "PASS ×3" },
      { lane: 4, t0: 18.5, t1: 20, at: 11, cls: "req", label: "MERGE" },
      { lane: 4, t0: 20, t1: 23.5, at: 12, cls: "write", label: "1,236 upd · 409 ins" },
      { lane: 4, t0: 23.5, t1: 25, at: 13, cls: "hit", label: "4 tests PASS" },
      { lane: 3, t0: 25, t1: 26.5, at: 14, cls: "hit", label: "PASS=558" },
      { lane: 5, t0: 26.5, t1: 28, at: 15, cls: "req", label: "07:30 refresh" },
      { lane: 5, t0: 28, t1: 30, at: 16, cls: "resp", label: "completion rate" }
    ],
    frames: [
      { at: 0, note: "One column of work becomes a table in the warehouse: you, the pull request, the scheduler, dbt, the warehouse and the dashboard are six lanes." },
      { at: 2, note: "CI builds only the three changed models and their tests in a throw-away schema before anything is merged." },
      { at: 4, note: "dbt checks the raw data is fresh before building: 18 minutes old, well inside the 6-hour warning." },
      { at: 7, note: "dbt compiles Jinja into plain SQL and sends it to the warehouse. The warehouse does all the data work; dbt only orders and runs the statements." },
      { at: 10, note: "Tests run straight after the model they check. A failing test would stop everything downstream here." },
      { at: 12, note: "The fact table is incremental: it re-reads 3 days and merges, not the whole history." },
      { at: 14, note: "Build finished with 0 errors. Results and lineage are written as files." },
      { at: 16, note: "Power BI reads the finished mart at 07:30 and the new completion-rate column appears." }
    ]
  }];
})();
