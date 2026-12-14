/* ===== Databricks Module 1 visual: job cluster, Unity Catalog and the Delta commit (scenes.js kind: lane) ===== */
(function () {
  var M = window.COURSE.modules[window.COURSE.current];
  M.viz = [{
    kind: "lane", title: "One nightly job, then the morning dashboard", tmax: 81, minw: 3380, tfmt: function () { return ""; },
    lanes: ["Jobs", "Cluster manager", "Driver", "Workers", "Unity Catalog", "Delta table", "SQL warehouse", "Power BI"],
    events: [
      {"lane": 0, "t0": 0.0, "t1": 4.8, "at": 2, "cls": "req", "label": "02:00 trigger"},
      {"lane": 1, "t0": 4.8, "t1": 8.1, "at": 3, "cls": "write", "label": "boot VMs"},
      {"lane": 3, "t0": 8.1, "t1": 13.5, "at": 4, "cls": "resp", "label": "2 workers ready"},
      {"lane": 2, "t0": 13.5, "t1": 18.0, "at": 5, "cls": "req", "label": "run notebook"},
      {"lane": 2, "t0": 18.0, "t1": 22.2, "at": 6, "cls": "req", "label": "can I read?"},
      {"lane": 4, "t0": 22.2, "t1": 27.6, "at": 7, "cls": "hit", "label": "allowed + token"},
      {"lane": 5, "t0": 27.6, "t1": 33.6, "at": 8, "cls": "hit", "label": "skip to 328 files"},
      {"lane": 3, "t0": 33.6, "t1": 39.6, "at": 9, "cls": "write", "label": "6 workers \u00b7 41 GB"},
      {"lane": 4, "t0": 39.6, "t1": 44.1, "at": 10, "cls": "req", "label": "can I write?"},
      {"lane": 3, "t0": 44.1, "t1": 49.8, "at": 11, "cls": "write", "label": "new Parquet file"},
      {"lane": 5, "t0": 49.8, "t1": 54.0, "at": 12, "cls": "write", "label": "commit v412"},
      {"lane": 4, "t0": 54.0, "t1": 57.0, "at": 13, "cls": "write", "label": "lineage"},
      {"lane": 0, "t0": 57.0, "t1": 59.7, "at": 14, "cls": "hit", "label": "run OK"},
      {"lane": 1, "t0": 59.7, "t1": 63.9, "at": 15, "cls": "resp", "label": "VMs deleted"},
      {"lane": 7, "t0": 63.9, "t1": 68.7, "at": 16, "cls": "req", "label": "05:30 refresh"},
      {"lane": 4, "t0": 68.7, "t1": 72.3, "at": 17, "cls": "hit", "label": "SELECT ok"},
      {"lane": 5, "t0": 72.3, "t1": 75.9, "at": 18, "cls": "hit", "label": "read v412"},
      {"lane": 6, "t0": 75.9, "t1": 80.4, "at": 19, "cls": "resp", "label": "102,400 rows"}
    ],
    frames: [
      {"at": 0, "note": "Eight lanes: the scheduler, the machines that compute, the permission layer, the stored table and the reader."},
      {"at": 4, "note": "A job cluster is created for this run only, and it deletes itself after."},
      {"at": 7, "note": "Unity Catalog checks the permission before any data is touched and hands out a short-lived credential."},
      {"at": 9, "note": "Workers read only the 328 files that the Delta statistics say can match, not all 61,400."},
      {"at": 11, "note": "New data files are written first, but nobody can see them yet."},
      {"at": 12, "note": "The commit is one small log entry. Only now do readers see the new rows, all at once."},
      {"at": 15, "note": "The cluster is gone and billing has stopped. The data stays."},
      {"at": 19, "note": "A different engine (the SQL warehouse) reads the same table through the same permission check."}
    ]
  }];
})();
