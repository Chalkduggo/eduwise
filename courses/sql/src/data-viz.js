/* ===== SQL Module 1 visual: rows flowing through the logical order of a query (scenes.js kind: stages) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  var ids = ["v101", "v102", "v103", "v104", "v105", "v106", "v107", "v108", "v109", "v110", "v111", "v112"];
  var genre = { v101: "Thriller", v102: "Thriller", v103: "Thriller", v109: "Thriller", v104: "Drama", v105: "Drama", v110: "Drama", v106: "Family", v108: "Comedy" };
  function pos(map, def) { var o = {}; ids.forEach(function (i) { o[i] = map[i] != null ? map[i] : def; }); return o; }
  var gone1 = ["v112"], gone2 = ["v112", "v107", "v111"], gone3 = ["v112", "v107", "v111", "v106", "v108"];
  var keep = ["v101", "v102", "v103", "v104", "v105", "v109", "v110"];
  function at(n, stage, drop, note, meter, extra) {
    var m = {}; ids.forEach(function (i) { m[i] = drop.indexOf(i) >= 0 ? Math.max(0, stage - 1) : stage; });
    if (drop.indexOf("v112") >= 0) m.v112 = 0; if (drop.indexOf("v107") >= 0) m.v107 = Math.min(m.v107, 1); if (drop.indexOf("v111") >= 0) m.v111 = Math.min(m.v111, 1);
    if (drop.indexOf("v106") >= 0) m.v106 = Math.min(m.v106, 3); if (drop.indexOf("v108") >= 0) m.v108 = Math.min(m.v108, 3);
    var f = { at: n, pos: m, drop: drop, note: note, meter: meter };
    for (var k in (extra || {})) f[k] = extra[k];
    return f;
  }
  var cls = { v112: "fail", v107: "fail", v111: "fail", v106: "fail", v108: "fail" };
  M.viz = [{
    kind: "stages", title: "Rows through the logical order", waitNote: "views table", rows: ids.map(function (i) { return { id: i, label: i, sub: "one viewing event" }; }),
    stages: [{ name: "FROM + JOIN", sub: "views ⋈ titles" }, { name: "WHERE", sub: "row filter" }, { name: "GROUP BY", sub: "rows → groups" }, { name: "HAVING", sub: "group filter" }, { name: "SELECT", sub: "columns + aliases" }, { name: "ORDER + LIMIT", sub: "sort, cap" }],
    frames: [
      { at: 0, pos: pos({}, -1), drop: [], cls: {}, note: "Twelve sample viewing rows wait outside the query. The engine runs the clauses in a fixed order, not the order you type.", meter: { label: "rows", value: 12 } },
      at(4, 0, [], "FROM reads the views table: all 12 rows enter the first box.", { label: "rows", value: 12 }),
      at(5, 0, gone1, "JOIN titles: view 112 has no matching title, so it cannot continue (12 → 11).", { label: "rows", value: 11 }, { cls: cls }),
      at(6, 1, gone2, "WHERE: the Hindi view (107) and the 16 Nov view (111) are filtered out (11 → 9).", { label: "rows", value: 9 }, { cls: cls }),
      at(7, 2, gone2, "GROUP BY genre: nine rows become four groups. Rows now carry their group name.", { label: "groups", value: 4 }, { cls: cls, label: genre }),
      at(8, 3, gone3, "HAVING needs 2 or more viewers: Family and Comedy had one viewer each, so both groups drop (4 → 2).", { label: "groups", value: 2 }, { cls: cls, label: genre }),
      at(9, 4, gone3, "SELECT computes watch_hours and gives columns their aliases. Aliases do not exist before this box.", { label: "groups", value: 2 }, { cls: cls, label: genre }),
      at(11, 5, gone3, "Window rank and ORDER BY (alias allowed here) work on the 2 surviving groups, not on 48M rows.", { label: "groups", value: 2 }, { cls: cls, label: genre }),
      at(13, 6, gone3, "Two rows come back. LIMIT 3 is a cap, not a promise.", { label: "rows returned", value: 2 }, { cls: cls, label: genre })
    ]
  }];
})();
