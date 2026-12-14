/* ===== DevOps Session 0 visual: one feature from request to feedback (scenes.js kind: lane) ===== */
(function () {
  var M = window.COURSE.modules[window.COURSE.current];
  var E = [[0, "ask", "req", 1], [0, "ticket", "req", 2], [1, "UI commit", "write", 3], [1, "API commit", "write", 4], [1, "SQL commit", "write", 5], [2, "PR opens", "hit", 6], [3, "tests", "hit", 7], [3, "scans", "hit", 8], [4, "deploy", "hit", 9], [4, "06:00 ETL", "write", 10], [4, "email", "resp", 11], [5, "metrics", "write", 12], [5, "green", "hit", 13], [0, "feedback", "resp", 14]];
  M.viz = [{
    kind: "lane", title: "One feature, start to finish", tmax: 30, minw: 1050, tfmt: function () { return ""; },
    lanes: ["Product", "Developers", "Git repo", "CI/CD pipeline", "Production", "Monitoring"],
    events: E.map(function (e, i) { var t0 = 0.6 + i * 2.05; return { lane: e[0], t0: t0, t1: t0 + 1.95, at: e[3], cls: e[2], label: e[1] }; }),
    frames: [
      { at: 0, note: "One request travels left to right. In the old way each hand-off was a wall; here the pipeline carries it." },
      { at: 5, note: "Three developers commit small changes to one shared repo." },
      { at: 6, note: "Opening the pull request starts the pipeline by itself. Nobody has to remember to test." },
      { at: 8, note: "Tests, staging checks and the security scan run on every change, in the same order every time." },
      { at: 9, note: "A merge deploys automatically in a rolling update, so users never see the site go down." },
      { at: 13, note: "Monitoring closes the loop: the dashboard is green and an alert is armed." },
      { at: 14, note: "Feedback goes back to Product, and the next change starts the cycle again." }
    ]
  }];
})();
