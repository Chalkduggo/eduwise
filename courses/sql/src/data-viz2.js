/* ===== SQL Module 2 visual: who survives each join type, and the fan-out (scenes.js: stages + cells) ===== */
(function () {
  var M = window.COURSE.modules.m2;
  var ids = ["u11", "u12", "u13", "u14", "u15", "u16", "u17", "s6", "s7"];
  var lab = { u11: "11 Anika", u12: "12 Bimal", u13: "13 Chaitali", u14: "14 Debu", u15: "15 Esha", u16: "16 Faruk", u17: "17 Gita", s6: "sub 6 → user 99", s7: "sub 7 → NULL" };
  var sub = { u11: "Premium", u12: "Mobile", u13: "2 subscriptions", u14: "no subscription", u15: "Mobile", u16: "no subscription", u17: "no subscription", s6: "orphan", s7: "orphan" };
  function P(map, def) { var o = {}; ids.forEach(function (i) { o[i] = map[i] != null ? map[i] : def; }); return o; }
  function f(n, pos, drop, note, meter, extra) { var o = { at: n, pos: P(pos, 0), drop: drop, note: note, meter: meter }; for (var k in (extra || {})) o[k] = extra[k]; return o; }
  var nomatch = ["u14", "u16", "u17"], orph = ["s6", "s7"];
  var cls = { s6: "fail", s7: "fail" };
  M.viz = [{
    kind: "stages", title: "Who survives which join", waitNote: "tables", rows: ids.map(function (i) { return { id: i, label: lab[i], sub: sub[i] }; }),
    stages: [{ name: "Tables", sub: "users + subs" }, { name: "INNER", sub: "matches only" }, { name: "LEFT", sub: "keep users" }, { name: "FULL", sub: "keep both" }, { name: "EXISTS", sub: "has an active sub" }, { name: "NOT EXISTS", sub: "has none" }],
    frames: [
      { at: 0, pos: P({}, -1), drop: [], cls: {}, note: "Seven users and two orphan subscription rows wait. Each join type will keep a different set of them.", meter: { label: "rows", value: 9 } },
      f(2, {}, [], "Both tables are read: users 14, 16, 17 have no subscription, user 13 has two, and two subscription rows point at nobody.", { label: "rows", value: 9 }, { cls: cls }),
      f(3, P({ u14: 0, u16: 0, u17: 0, s6: 0, s7: 0 }, 1), nomatch.concat(orph), "INNER: only the four users with a subscription move on. 13 will appear twice. The three users without one and the two orphans stop here.", { label: "rows", value: 5 }, { cls: { u14: "fail", u16: "fail", u17: "fail", s6: "fail", s7: "fail" }, label: { u13: "13 Chaitali ×2" } }),
      f(4, P({ s6: 0, s7: 0 }, 2), orph, "LEFT: the three users come back with NULL plans. The orphans stay out because they are not on the left.", { label: "rows", value: 8 }, { cls: cls, label: { u13: "13 Chaitali ×2", u14: "14 Debu · NULL", u16: "16 Faruk · NULL", u17: "17 Gita · NULL" } }),
      f(6, P({}, 3), [], "FULL: the two orphan subscriptions join the output with NULL user columns. Ten rows in total (13 counted twice).", { label: "rows", value: 10 }, { label: { u13: "13 Chaitali ×2", u14: "14 Debu · NULL", u16: "16 Faruk · NULL", u17: "17 Gita · NULL" } }),
      f(7, P({ u14: 3, u16: 3, u17: 3, s6: 3, s7: 3 }, 4), ["u14", "u16", "u17", "s6", "s7"], "EXISTS: four users with an active subscription, one row each. Chaitali no longer repeats.", { label: "users", value: 4 }, { cls: { u14: "fail", u16: "fail", u17: "fail", s6: "fail", s7: "fail" } }),
      f(8, P({ u11: 4, u12: 4, u13: 4, u15: 4, s6: 4, s7: 4 }, 5), ["u11", "u12", "u13", "u15", "s6", "s7"], "NOT EXISTS: the opposite set. Debu, Faruk and Gita have no subscription.", { label: "users", value: 3 }, { cls: { u11: "fail", u12: "fail", u13: "fail", u15: "fail", s6: "fail", s7: "fail" } })
      , { at: 9, gone: true }
    ]
  }, {
    kind: "cells", title: "Bengali minutes per joined row (the fan-out check)", noaddr: true, w: 46,
    cells: ["52", "48", "95", "40", "35", "30"],
    frames: [
      { at: 0, gone: true, note: "" },
      { at: 9, gone: false, meter: { label: "sum", value: "300" }, note: "Six Bengali sessions, aggregated per user first and then joined: nothing is repeated and the total is 300." },
      { at: 12, meter: { label: "reconcile", value: "300 = 300" }, note: "The report's total equals the total from views. Safe to share." }
    ]
  }];
  M.vizFail = { fanout: { 1: [
    { at: 0, gone: true, note: "" },
    { at: 9, gone: false, cells: ["52", "48", "95", "40", "40", "35", "30"], mark: { 3: "fail", 4: "fail" }, meter: { label: "sum", value: "340" }, note: "Chaitali has two subscriptions, so her 40-minute view appears twice. The sum is 340 instead of 300." },
    { at: 12, meter: { label: "reconcile", value: "340 ≠ 300" }, note: "The reconciliation fails: the join multiplied a row." }
  ] } };
})();
