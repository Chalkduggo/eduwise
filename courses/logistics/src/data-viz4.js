/* ===== Logistics Module 4 visual: ten stops ordered three ways, then cost per kg by freight mode (scenes.js: cells + curve) ===== */
(function () {
  var M = window.COURSE.modules.m4;
  var L = "ABCDEFGHIJ".split("");
  M.viz = [{
    kind: "cells", title: "The route as an ordering of stops (depot at both ends)", cells: L, noaddr: true, w: 40,
    frames: [
      { at: 0, note: "Ten stops, A to J. A route is just the order you visit them in." },
      { at: 1, cells: L, meter: { label: "upload order", value: "94.4 km" }, note: "Listed order: nothing about it is near. 94.4 km of riding." },
      { at: 2, cells: "CAIBFHDJGE".split(""), meter: { label: "nearest neighbour", value: "61.4 km" }, note: "Always the nearest next stop: 35% shorter, but 15.9% above the best." },
      { at: 3, cells: "FGJHDEAICB".split(""), meter: { label: "after 2-opt", value: "52.9 km" }, note: "Reversing stretches that cross brings it to 52.9 km." },
      { at: 4, cells: "BCIAEDHJGF".split(""), meter: { label: "brute force", value: "52.9 km" }, note: "All 3,628,800 orders checked: the best is also 52.9 km. The heuristic found it." },
      { at: 5, cells: "BFGJH|DEAIC".split(""), mark: { 5: "fail" }, meter: { label: "longest shift", value: "35.3 km" }, note: "Two riders (the bar splits them): the longest shift drops from 52.9 to 35.3 km, total distance rises to 66.5 km." },
      { at: 6, gone: true }
    ]
  }, {
    kind: "curve", title: "Freight cost per kg by mode, Kolkata to Delhi (₹ per kg)", xmax: 8000, ymax: 60, xLabel: "load (kg)", yLabel: "₹ per kg",
    series: [
      { name: "courier", f: [[0, 38], [8000, 38]], color: "#c4651f" },
      { name: "part-load (PTL)", f: [[50, 14], [100, 11.5], [250, 10], [500, 9.5], [2000, 9.1], [8000, 9]], color: "#0a7e92" },
      { name: "full truck (FTL)", f: [[700, 60], [1000, 42], [2000, 21], [4000, 10.5], [7000, 6], [8000, 6]], color: "#2a8a5a" }
    ],
    frames: [
      { at: 0, gone: true, show: [], n: 0, note: "" },
      { at: 7, gone: false, show: ["courier", "part-load (PTL)", "full truck (FTL)"], n: 100, meter: { label: "at 100 kg", value: "PTL ₹11.5" }, note: "Courier is flat. Part-load falls with weight. A full truck is a fixed price, so its cost per kg falls fastest." },
      { at: 8, n: 7000, meter: { label: "at 7,000 kg", value: "FTL ₹6 vs ₹38" }, note: "At 7,000 kg the full truck costs ₹6 a kg, part-load ₹9, courier ₹38. The lines cross near 4,600 kg." },
      { at: 9, show: ["full truck (FTL)", "part-load (PTL)"], n: 4600, meter: { label: "break-even", value: "≈ 4,600 kg" }, note: "A carrier scorecard then decides who gets the lane, balancing this price against on-time delivery." }
    ]
  }];
})();
