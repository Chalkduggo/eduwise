/* ===== Applied Maths 1.1 visuals: sorted sample with pointers, and the shape of the distribution (scenes.js: cells, curve) ===== */
(function () {
  var M = window.COURSE.modules[window.COURSE.current];
  var v15 = ["4", "7", "9", "15", "20", "26", "33", "38", "42", "44", "45", "46", "54", "57", "610"];
  var v14 = v15.slice(0, 14);
  M.viz = [{
    kind: "cells", title: "15 viewing sessions, sorted (minutes)", cells: v15, noaddr: true, w: 36,
    frames: [
      { at: 0, noaddr: true, note: "Fifteen real-looking sessions from episode 1. The dashboard says average 70 minutes." },
      { at: 3, mark: { 14: "fail" }, note: "One session is 610 minutes: longer than the episode is long. Flag it, do not delete it yet." },
      { at: 4, meter: { label: "min to max", value: "4 → 610" }, note: "Sorted: smallest 4, largest 610. The range is 606." },
      { at: 5, ptr: { mean: 14 }, meter: { label: "mean", value: "70.0" }, note: "The mean (70.0) is dragged to the far end: the 610 pulls it. It sits above 14 of 15 sessions." },
      { at: 6, ptr: { median: 7 }, meter: { label: "median", value: "38" }, note: "The median is the middle value, 8th of 15 = 38 minutes. One bot cannot move it far." },
      { at: 7, ptr: { Q1: 3, median: 7, Q3: 11 }, win: [3, 11], note: "Quartiles split the sorted list in four. The upper fence is 88.75, so 610 is an outlier." },
      { at: 8, cells: v14, mark: {}, ptr: { median: 6 }, win: null, meter: { label: "mean without bot", value: "31.4" }, note: "Without the bot: mean 31.4, median 35.5. Now mean and median agree." },
      { at: 9, win: [3, 11], ptr: {}, meter: { label: "middle half", value: "16 to 45 min" }, note: "Spread: the middle half of viewers watched 16 to 45 minutes." }
    ]
  }, {
    kind: "curve", title: "How many sessions per 10-minute bin", xmax: 60, ymax: 5, xLabel: "minutes watched", yLabel: "sessions",
    series: [{ name: "sessions", f: [[5, 3], [15, 1], [25, 2], [35, 2], [45, 4], [55, 2]], color: "#0a7e92" }],
    frames: [
      { at: 0, show: [], n: 0, note: "" },
      { at: 10, show: ["sessions"], n: 5, meter: { label: "bin", value: "0 to 10" }, note: "Three viewers left within 10 minutes." },
      { at: 11, show: ["sessions"], n: 45, meter: { label: "bin", value: "40 to 50" }, note: "Four viewers finished (the biggest bar). Two humps: early leavers and finishers. One average hid both." }
    ]
  }];
})();
