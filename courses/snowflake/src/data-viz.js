/* ===== Snowflake Module 1 visual: pruning, the three caches and auto-suspend (scenes.js kind: lane) ===== */
(function () {
  var M = window.COURSE.modules[window.COURSE.current];
  M.viz = [{
    kind: "lane", title: "One morning dashboard: first viewer, second viewer, a drill-down", tmax: 58, minw: 2460, tfmt: function () { return ""; },
    lanes: ["ETL warehouse", "Fact table", "Cloud services", "Result cache", "BI warehouse", "SSD cache", "Power BI"],
    events: [
      {"lane": 0, "t0": 0.0, "t1": 1.8, "at": 1, "cls": "write", "label": "14.2M rows"},
      {"lane": 2, "t0": 1.8, "t1": 7.2, "at": 2, "cls": "write", "label": "metadata commit"},
      {"lane": 6, "t0": 7.2, "t1": 11.7, "at": 4, "cls": "req", "label": "09:00 report"},
      {"lane": 2, "t0": 11.7, "t1": 16.5, "at": 6, "cls": "hit", "label": "99.3% skipped"},
      {"lane": 3, "t0": 16.5, "t1": 20.4, "at": 7, "cls": "fail", "label": "cache MISS"},
      {"lane": 4, "t0": 20.4, "t1": 24.6, "at": 8, "cls": "write", "label": "auto-resume"},
      {"lane": 5, "t0": 24.6, "t1": 28.2, "at": 9, "cls": "fail", "label": "SSD empty"},
      {"lane": 1, "t0": 28.2, "t1": 32.4, "at": 10, "cls": "hit", "label": "read 341 MB"},
      {"lane": 4, "t0": 32.4, "t1": 38.1, "at": 12, "cls": "write", "label": "join + aggregate"},
      {"lane": 6, "t0": 38.1, "t1": 40.5, "at": 14, "cls": "resp", "label": "4.7 s"},
      {"lane": 3, "t0": 40.5, "t1": 44.1, "at": 16, "cls": "hit", "label": "HIT 60 ms"},
      {"lane": 4, "t0": 44.1, "t1": 48.0, "at": 17, "cls": "req", "label": "drill-down"},
      {"lane": 5, "t0": 48.0, "t1": 52.5, "at": 18, "cls": "hit", "label": "81% from SSD"},
      {"lane": 4, "t0": 52.5, "t1": 57.0, "at": 19, "cls": "wait", "label": "auto-suspend"}
    ],
    frames: [
      {"at": 0, "note": "Lanes are the pieces of Snowflake: storage, the control layer, three kinds of cache and the compute warehouse."},
      {"at": 2, "note": "Every load records min and max for each column of each micro-partition. That metadata is what makes skipping possible."},
      {"at": 6, "note": "Pruning: only 96 of 14,200 micro-partitions can match, so 99.3% of the table is never read."},
      {"at": 8, "note": "The warehouse was suspended, so the first viewer pays the wake-up and has empty caches."},
      {"at": 14, "note": "First viewer: about 4.7 seconds."},
      {"at": 16, "note": "Second viewer, same SQL: answered from the result cache in 60 ms, with no warehouse at all."},
      {"at": 18, "note": "A new query on the same data is partly served from the warm SSD cache."},
      {"at": 19, "note": "After 10 idle minutes the warehouse suspends, the SSD cache is dropped, and billing stops."}
    ]
  }];
})();
