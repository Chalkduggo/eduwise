/* ===== Behavioural Module 1 visual: one question, from the interviewer's rubric to the debrief (scenes.js lane) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  var E = [[0, "ask", "req", 1], [0, "rubric", "wait", 2], [1, "pick story", "req", 3], [1, "S + T", "write", 4], [1, "actions", "write", 5], [1, "result", "hit", 6], [1, "learning", "resp", 7], [0, "probe", "req", 8], [1, "answer", "resp", 9], [2, "score", "hit", 10], [2, "debrief", "hit", 11], [1, "self review", "write", 12]];
  M.viz = [{
    kind: "lane", title: "One question, start to decision", tmax: 30, minw: 1050, tfmt: function () { return ""; },
    lanes: ["Interviewer", "You", "Scorecard + debrief"],
    events: E.map(function (e, i) { var t0 = 0.5 + i * 2.35; return { lane: e[0], t0: t0, t1: t0 + 2.2, at: e[3], cls: e[2], label: e[1] }; }),
    frames: [
      { at: 0, note: "Every box is something the interviewer can write down. What never reaches the scorecard cannot help you." },
      { at: 2, note: "The rubric is hidden from you: it lists the signals that count as strong evidence." },
      { at: 3, note: "You pause and choose the story that proves the competency, not the biggest project." },
      { at: 5, note: "Most of your time goes here: what you did, in 'I', in order." },
      { at: 6, note: "A number or a before/after turns effort into a result." },
      { at: 8, note: "A probe tests whether the story is real. Your numbers and objections carry you." },
      { at: 10, note: "Scores come only from the notes. Then the debrief decides." },
      { at: 12, note: "You close the loop with your own debrief: what to fix before the next round." }
    ]
  }];
})();
