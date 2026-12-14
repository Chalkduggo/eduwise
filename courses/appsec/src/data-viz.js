/* ===== Application Security Module 1 visual: SQL injection meets layered defences (scenes.js kind: lane) ===== */
(function () {
  var M = window.COURSE.modules[window.COURSE.current];
  M.viz = [{
    kind: "lane", title: "One hostile request through every layer", tmax: 48, minw: 2060, tfmt: function () { return ""; },
    lanes: ["Browser", "Edge / WAF", "Gateway", "Handler", "Validation", "Query builder", "Database", "Audit log"],
    events: [
      {"lane": 0, "t0": 0.0, "t1": 7.2, "at": 2, "cls": "req", "label": "status = x' OR '1'='1"},
      {"lane": 1, "t0": 7.2, "t1": 8.8, "at": 3, "cls": "hit", "label": "WAF detect only"},
      {"lane": 2, "t0": 8.8, "t1": 13.3, "at": 4, "cls": "hit", "label": "JWT verified"},
      {"lane": 3, "t0": 13.3, "t1": 18.4, "at": 5, "cls": "hit", "label": "tenant owns it"},
      {"lane": 4, "t0": 18.4, "t1": 23.2, "at": 6, "cls": "hit", "label": "allow-list ok"},
      {"lane": 5, "t0": 23.2, "t1": 27.7, "at": 7, "cls": "write", "label": "placeholders"},
      {"lane": 6, "t0": 27.7, "t1": 31.9, "at": 8, "cls": "req", "label": "role app_rw"},
      {"lane": 6, "t0": 31.9, "t1": 36.1, "at": 9, "cls": "hit", "label": "RLS: 0 rows"},
      {"lane": 5, "t0": 36.1, "t1": 38.8, "at": 10, "cls": "resp", "label": "0 rows"},
      {"lane": 7, "t0": 38.8, "t1": 43.0, "at": 11, "cls": "write", "label": "audit event"},
      {"lane": 0, "t0": 43.0, "t1": 47.2, "at": 12, "cls": "resp", "label": "200 generic"}
    ],
    frames: [
      {"at": 0, "note": "A hostile string enters at the left. Each lane is a layer that can stop it or let it pass."},
      {"at": 3, "note": "The WAF only detects here and lets it pass. It is the weakest layer, never the only one."},
      {"at": 4, "note": "The token proves who the caller is and which tenant they belong to."},
      {"at": 6, "note": "Table and column names must be on an allow-list; free text is never a column name."},
      {"at": 7, "note": "Values travel as parameters, separate from the SQL text. The quote is just a 12-character string."},
      {"at": 9, "note": "Even if everything above failed, row-level security still limits the result to this tenant."},
      {"at": 11, "note": "The attempt is logged with the request id, so a reviewer can find it later."},
      {"at": 12, "note": "The user sees a generic answer. No stack trace, no column names."}
    ]
  }];
})();
