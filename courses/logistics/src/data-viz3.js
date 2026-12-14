/* ===== Logistics Module 3 visual: twelve weeks of demand, then the stock sawtooth with the reorder point (scenes.js: cells + curve) ===== */
(function () {
  var M = window.COURSE.modules.m3;
  var dem = ["62", "58", "71", "66", "80", "74", "69", "88", "95", "83", "91", "102"];
  /* deterministic sawtooth: demand 93 a week, lead time 2, reorder point 205, order 204 */
  var stock = 300, pipe = [], pts = [[0, 300]];
  for (var w = 1; w <= 26; w++) {
    pipe = pipe.map(function (p) { return [p[0] - 1, p[1]]; });
    pipe.filter(function (p) { return p[0] <= 0; }).forEach(function (p) { stock += p[1]; });
    pipe = pipe.filter(function (p) { return p[0] > 0; });
    stock = Math.max(0, stock - 93);
    var pos = stock + pipe.reduce(function (a, p) { return a + p[1]; }, 0);
    if (pos <= 205) pipe.push([2, 204]);
    pts.push([w, stock]);
  }
  M.viz = [{
    kind: "cells", title: "Twelve weeks of sales (units)", cells: dem.concat(["?"]), noaddr: true, w: 42,
    frames: [
      { at: 0, note: "Twelve weeks of sales, week 13 still unknown. The numbers climb from about 60 to about 100." },
      { at: 1, ptr: { avg: 11 }, meter: { label: "average", value: "78.2" }, note: "A flat average of 78 would sit far below the latest weeks: there is a trend." },
      { at: 2, win: [9, 11], ptr: { forecast: 12 }, meter: { label: "3-week MA", value: "92" }, note: "The 3-week average (weeks 10 to 12) gives 92, exponential smoothing 93, naive 102." },
      { at: 3, win: null, mark: { 11: "fail" }, meter: { label: "bias", value: "−3.4 to −7.8" }, note: "Replaying the past, every method came out below actual on average: a negative bias in a rising series." },
      { at: 4, gone: true }
    ]
  }, {
    kind: "curve", title: "Stock on hand over 26 weeks (units)", xmax: 26, ymax: 420, xLabel: "week", yLabel: "units",
    series: [{ name: "on hand", f: pts, color: "#0a7e92" }, { name: "reorder point 205", f: [[0, 205], [26, 205]], color: "#c4651f" }],
    frames: [
      { at: 0, gone: true, show: [], n: 0, note: "" },
      { at: 4, gone: false, show: ["on hand"], n: 0, meter: { label: "safety stock", value: "19" }, note: "Stock falls by about 93 a week. The safety stock of 19 units is the floor you never want to touch." },
      { at: 5, show: ["on hand", "reorder point 205"], n: 6, meter: { label: "reorder point", value: "205" }, note: "When stock plus orders on the way falls to 205, the order goes out. Two weeks of demand (186) plus 19 safety." },
      { at: 6, n: 12, meter: { label: "order size", value: "204" }, note: "Each order is the EOQ of 204 units, so the stock climbs by 204 when it arrives: a sawtooth." },
      { at: 8, n: 22, meter: { label: "fill rate", value: "95.8% → 100%" }, note: "In a noisy year, safety stock is what turns stock-outs into a few extra units on the shelf." }
    ]
  }];
})();
