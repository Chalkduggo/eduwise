/* ===== Fabric Module 1 visual: the nightly run and the morning read (scenes.js kind: lane) ===== */
(function () {
  var M = window.COURSE.modules[window.COURSE.current];
  M.viz = [{
    kind: "lane", title: "One day of store sales, from the till to the report", tmax: 63, minw: 2660, tfmt: function () { return ""; },
    lanes: ["Sales DB", "Pipeline", "Notebook", "OneLake", "SQL endpoint", "Semantic model", "Report"],
    events: [
      {"lane": 0, "t0": 0.0, "t1": 4.2, "at": 1, "cls": "write", "label": "INSERT bill"},
      {"lane": 1, "t0": 4.2, "t1": 8.1, "at": 2, "cls": "req", "label": "02:00 copy"},
      {"lane": 0, "t0": 8.1, "t1": 12.3, "at": 3, "cls": "resp", "label": "48,210 rows"},
      {"lane": 3, "t0": 12.3, "t1": 17.4, "at": 4, "cls": "write", "label": "bronze parquet"},
      {"lane": 2, "t0": 17.4, "t1": 21.9, "at": 6, "cls": "req", "label": "Spark starts"},
      {"lane": 3, "t0": 21.9, "t1": 26.1, "at": 7, "cls": "req", "label": "read bronze"},
      {"lane": 3, "t0": 26.1, "t1": 30.6, "at": 8, "cls": "write", "label": "MERGE silver"},
      {"lane": 3, "t0": 30.6, "t1": 36.0, "at": 9, "cls": "write", "label": "gold fact_sales"},
      {"lane": 4, "t0": 36.0, "t1": 39.6, "at": 11, "cls": "hit", "label": "sees v213"},
      {"lane": 5, "t0": 39.6, "t1": 44.4, "at": 12, "cls": "hit", "label": "refresh model"},
      {"lane": 4, "t0": 44.4, "t1": 49.5, "at": 14, "cls": "resp", "label": "T-SQL check ok"},
      {"lane": 6, "t0": 49.5, "t1": 53.1, "at": 16, "cls": "req", "label": "09:00 DAX"},
      {"lane": 5, "t0": 53.1, "t1": 58.2, "at": 17, "cls": "req", "label": "load 3 columns"},
      {"lane": 6, "t0": 58.2, "t1": 62.1, "at": 18, "cls": "resp", "label": "bars drawn"}
    ],
    frames: [
      {"at": 0, "note": "Each lane is one Fabric item. Watch the data land in OneLake once, then the SQL endpoint, the model and the report all read that same copy."},
      {"at": 4, "note": "The pipeline copies yesterday's changed rows into the bronze folder as Parquet."},
      {"at": 8, "note": "The notebook cleans bronze into a silver Delta table with a MERGE, so a re-run does not duplicate rows."},
      {"at": 9, "note": "Gold is the star-shaped table the report needs: one fact and its dimensions."},
      {"at": 11, "note": "The SQL endpoint only needs a metadata sync: no data is copied."},
      {"at": 12, "note": "The Direct Lake model re-points to the new Delta version in seconds."},
      {"at": 16, "note": "At 09:00 the report asks the model, and the model reads columns straight from OneLake."},
      {"at": 18, "note": "One copy of the data served four tools: that is the point of OneLake."}
    ]
  }];
})();
