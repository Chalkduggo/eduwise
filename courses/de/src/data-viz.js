/* ===== Data Engineering Module 1 visual: events through the medallion layers (scenes.js: stages) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  var rows = [{ id: "e1", label: "play A" }, { id: "e2", label: "play B" }, { id: "e3", label: "play C" }, { id: "e3d", label: "play C (dup)" }, { id: "e4", label: "play D" }, { id: "e5", label: "play E" }];
  function all(p) { var o = {}; rows.forEach(function (r) { o[r.id] = p; }); return o; }
  function mix(p, dupP) { var o = all(p); o.e3d = dupP; return o; }
  var lab = { e1: "session 1", e2: "session 1", e3: "session 2", e4: "session 3", e5: "session 3" };
  M.viz = [{
    kind: "stages", title: "Events up the medallion", waitNote: "viewers' apps", rows: rows,
    stages: [{ name: "Collector", sub: "validate, accept" }, { name: "Stream", sub: "topic partition" }, { name: "Bronze", sub: "raw, as received" }, { name: "Silver", sub: "clean, deduped" }, { name: "Gold", sub: "business tables" }, { name: "Dashboard", sub: "what people see" }],
    frames: [
      { at: 0, pos: all(-1), cls: {}, drop: [], note: "Six play events leave viewers' phones. One of them is sent twice by a retry." },
      { at: 2, pos: all(0), note: "The collector checks the schema and answers 202 Accepted." },
      { at: 3, pos: all(1), note: "Events are appended to a stream partition in arrival order." },
      { at: 4, pos: all(2), note: "Bronze stores everything exactly as it arrived, duplicates included. You can always replay from here." },
      { at: 8, pos: mix(3, 2), drop: ["e3d"], cls: { e3d: "fail" }, note: "Silver removes the duplicate (1.1M of 312M) and keeps one clean copy per event." },
      { at: 9, pos: mix(4, 2), drop: ["e3d"], cls: { e3d: "fail" }, label: lab, note: "Gold turns events into the table the business asks about: one row per viewing session." },
      { at: 12, pos: mix(5, 2), drop: ["e3d"], cls: { e3d: "fail" }, label: lab, note: "The dashboard refresh reads Gold only. Nobody queries raw events at 9:30." }
    ]
  }];
})();
